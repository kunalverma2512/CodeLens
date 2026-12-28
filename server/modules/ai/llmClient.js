import { GoogleGenAI } from "@google/genai";
import logger from "../../utils/logger.js";

const DEFAULT_PRIMARY_MODEL = "gemini-2.5-flash";
const DEFAULT_FALLBACK_MODEL = "gemini-2.5-flash-lite";
const DEFAULT_THINKING_BUDGET = 512;
const DEFAULT_TIMEOUT_MS = 35_000;

let aiClient = null;
let overrideClient = null;

export const getPrimaryModel = () =>
  (process.env.GEMINI_MODEL || "").trim() || DEFAULT_PRIMARY_MODEL;

export const getFallbackModel = () => {
  const raw = (process.env.GEMINI_FALLBACK_MODEL || "").trim();
  if (raw.toLowerCase() === "none") return null;
  const model = raw || DEFAULT_FALLBACK_MODEL;
  return model === getPrimaryModel() ? null : model;
};

export const getThinkingBudget = () => {
  const raw = process.env.GEMINI_THINKING_BUDGET;
  if (raw === undefined || raw === "") return DEFAULT_THINKING_BUDGET;
  const parsed = Number.parseInt(raw, 10);
  if (!Number.isFinite(parsed) || parsed < 0) return DEFAULT_THINKING_BUDGET;
  return parsed;
};

export const getLlmTimeoutMs = () => {
  const raw = process.env.GEMINI_TIMEOUT_MS;
  if (raw === undefined || raw === "") return DEFAULT_TIMEOUT_MS;
  const parsed = Number.parseInt(raw, 10);
  if (!Number.isFinite(parsed) || parsed <= 0) return DEFAULT_TIMEOUT_MS;
  return parsed;
};

export const getAiClient = () => {
  if (overrideClient) return overrideClient;
  if (!aiClient) {
    aiClient = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  }
  return aiClient;
};

export const setAiClientForTests = (client) => {
  overrideClient = client;
};

export const resetAiClientForTests = () => {
  overrideClient = null;
};

export const isRateLimitLlmError = (err) => {
  if (!err) return false;
  if (err.name === "AbortError") return false;
  const status = err.status ?? err.statusCode ?? err.response?.status;
  if (status === 429) return true;
  const code = String(err.code || "").toUpperCase();
  if (code === "RESOURCE_EXHAUSTED") return true;
  const msg = String(err.message || "").toLowerCase();
  return /resource_exhausted|rate limit|\b429\b/.test(msg);
};

export const isRetryableLlmError = (err) => {
  if (!err) return false;
  if (err.name === "AbortError") return false;

  const status = err.status ?? err.statusCode ?? err.response?.status;
  if (typeof status === "number") {
    if ([400, 401, 403, 404].includes(status)) return false;
    if ([429, 500, 502, 503, 504].includes(status)) return true;
  }

  const code = String(err.code || "").toUpperCase();
  if (["ETIMEDOUT", "ECONNRESET", "EAI_AGAIN", "RESOURCE_EXHAUSTED", "UNAVAILABLE"].includes(code)) {
    return true;
  }

  const msg = String(err.message || "").toLowerCase();
  return /resource_exhausted|rate limit|overloaded|unavailable|503|502|504|429|etimedout|econnreset/.test(
    msg
  );
};

export const createLinkedAbortController = (parentSignal = null, timeoutMs = getLlmTimeoutMs()) => {
  const controller = new AbortController();
  let timedOut = false;

  const onParentAbort = () => {
    controller.abort(parentSignal?.reason || new Error("Client disconnected"));
  };

  if (parentSignal) {
    if (parentSignal.aborted) {
      onParentAbort();
    } else {
      parentSignal.addEventListener("abort", onParentAbort, { once: true });
    }
  }

  const timer =
    Number.isFinite(timeoutMs) && timeoutMs > 0
      ? setTimeout(() => {
          timedOut = true;
          controller.abort(new Error(`LLM request timed out after ${timeoutMs}ms`));
        }, timeoutMs)
      : null;

  if (timer && typeof timer.unref === "function") {
    timer.unref();
  }

  const cleanup = () => {
    if (timer) clearTimeout(timer);
    if (parentSignal) {
      parentSignal.removeEventListener("abort", onParentAbort);
    }
  };

  return {
    controller,
    didTimeout: () => timedOut,
    cleanup,
  };
};

export const extractUsageMetrics = (responseOrChunk) => {
  const meta = responseOrChunk?.usageMetadata || null;
  const finishReason = responseOrChunk?.candidates?.[0]?.finishReason || null;
  return {
    promptTokenCount: typeof meta?.promptTokenCount === "number" ? meta.promptTokenCount : null,
    candidatesTokenCount:
      typeof meta?.candidatesTokenCount === "number" ? meta.candidatesTokenCount : null,
    thoughtsTokenCount:
      typeof meta?.thoughtsTokenCount === "number" ? meta.thoughtsTokenCount : null,
    totalTokenCount: typeof meta?.totalTokenCount === "number" ? meta.totalTokenCount : null,
    finishReason,
  };
};

const waitMs = (ms, signal) =>
  new Promise((resolve, reject) => {
    if (signal?.aborted) {
      const err = new Error("Aborted");
      err.name = "AbortError";
      reject(err);
      return;
    }
    const timer = setTimeout(() => {
      if (signal) signal.removeEventListener("abort", onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(timer);
      const err = new Error("Aborted");
      err.name = "AbortError";
      reject(err);
    };
    if (signal) {
      signal.addEventListener("abort", onAbort, { once: true });
    }
  });

const buildEffectiveConfig = (config, abortSignal) => {
  const next = { ...config };
  if (next.thinkingConfig === undefined) {
    next.thinkingConfig = { thinkingBudget: getThinkingBudget() };
  }
  if (abortSignal) {
    next.abortSignal = abortSignal;
  }
  return next;
};

const buildModelCandidates = () => {
  const primary = getPrimaryModel();
  const fallback = getFallbackModel();
  return fallback ? [primary, fallback] : [primary];
};

/**
 * Calls Gemini `generateContent` with bounded retry, fallback model,
 * timeout/AbortSignal linking, default thinkingBudget, and token logging.
 */
export async function generateContentWithRetry({
  contents,
  config = {},
  operation = "generate",
  signal = null,
  retryDelaysMs = [500],
  timeoutMs = getLlmTimeoutMs(),
}) {
  const candidates = buildModelCandidates();
  const { controller, cleanup } = createLinkedAbortController(signal, timeoutMs);
  let lastError = null;

  try {
    for (let mIdx = 0; mIdx < candidates.length; mIdx += 1) {
      const model = candidates[mIdx];
      const delays = mIdx === 0 ? retryDelaysMs : [];

      for (let attempt = 0; attempt <= delays.length; attempt += 1) {
        const startedAtMs = Date.now();
        try {
          const response = await getAiClient().models.generateContent({
            model,
            contents,
            config: buildEffectiveConfig(config, controller.signal),
          });
          const durationMs = Date.now() - startedAtMs;
          const usage = extractUsageMetrics(response);

          logger.info(
            {
              operation,
              model,
              attempt,
              durationMs,
              promptTokens: usage.promptTokenCount,
              outputTokens: usage.candidatesTokenCount,
              thinkingTokens: usage.thoughtsTokenCount,
              totalTokens: usage.totalTokenCount,
              finishReason: usage.finishReason,
            },
            "llm_generate_complete"
          );

          return { response, model, usage, durationMs };
        } catch (err) {
          lastError = err;
          if (signal?.aborted || !isRetryableLlmError(err)) {
            throw err;
          }
          // Skip retrying the same model on 429 quota errors; jump straight to fallback
          if (isRateLimitLlmError(err)) {
            if (mIdx < candidates.length - 1) {
              logger.warn(
                { operation, fromModel: model, toModel: candidates[mIdx + 1], err: err.message },
                "llm_rate_limit_fallback"
              );
              break;
            }
            throw err;
          }
          if (attempt < delays.length) {
            logger.warn(
              { operation, model, attempt, delayMs: delays[attempt], err: err.message },
              "llm_generate_retry"
            );
            await waitMs(delays[attempt], controller.signal);
          } else if (mIdx < candidates.length - 1) {
            logger.warn(
              { operation, fromModel: model, toModel: candidates[mIdx + 1], err: err.message },
              "llm_model_fallback"
            );
          }
        }
      }
    }

    throw lastError || new Error("LLM request failed");
  } finally {
    cleanup();
  }
}

/**
 * Opens a Gemini `generateContentStream` with initial-connection retry,
 * fallback model, timeout/AbortSignal linking, and default thinkingBudget.
 */
export async function generateContentStreamWithRetry({
  contents,
  config = {},
  operation = "stream",
  signal = null,
  retryDelaysMs = [500],
  timeoutMs = getLlmTimeoutMs(),
}) {
  const candidates = buildModelCandidates();
  const { controller, cleanup } = createLinkedAbortController(signal, timeoutMs);
  let lastError = null;

  for (let mIdx = 0; mIdx < candidates.length; mIdx += 1) {
    const model = candidates[mIdx];
    const delays = mIdx === 0 ? retryDelaysMs : [];

    for (let attempt = 0; attempt <= delays.length; attempt += 1) {
      const startedAtMs = Date.now();
      try {
        const stream = await getAiClient().models.generateContentStream({
          model,
          contents,
          config: buildEffectiveConfig(config, controller.signal),
        });
        return { stream, model, startedAtMs, cleanup };
      } catch (err) {
        lastError = err;
        if (signal?.aborted || !isRetryableLlmError(err)) {
          cleanup();
          throw err;
        }
        // Skip retrying the same model on 429 quota errors; jump straight to fallback
        if (isRateLimitLlmError(err)) {
          if (mIdx < candidates.length - 1) {
            logger.warn(
              { operation, fromModel: model, toModel: candidates[mIdx + 1], err: err.message },
              "llm_stream_rate_limit_fallback"
            );
            break;
          }
          cleanup();
          throw err;
        }
        if (attempt < delays.length) {
          logger.warn(
            { operation, model, attempt, delayMs: delays[attempt], err: err.message },
            "llm_stream_retry"
          );
          try {
            await waitMs(delays[attempt], controller.signal);
          } catch (abortErr) {
            cleanup();
            throw abortErr;
          }
        } else if (mIdx < candidates.length - 1) {
          logger.warn(
            { operation, fromModel: model, toModel: candidates[mIdx + 1], err: err.message },
            "llm_stream_model_fallback"
          );
        }
      }
    }
  }

  cleanup();
  throw lastError || new Error("LLM stream failed to start");
}
