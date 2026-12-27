import api, { getCsrfToken, clearCsrfToken, refreshSession } from "./api.js";

// ── Base URL for SSE (native fetch — axios doesn't support streaming) ──────────
const SSE_BASE = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/+$/, "");

// ─────────────────────────────────────────────────────────────────────────────
// Standard REST endpoints (use axios via the shared `api` instance)
// ─────────────────────────────────────────────────────────────────────────────

export const createConversation = () =>
  api.post("/ai/apex/conversations");

export const listConversations = () =>
  api.get("/ai/apex/conversations");

export const loadConversation = (conversationId) =>
  api.get(`/ai/apex/conversations/${encodeURIComponent(conversationId)}`);

export const deleteConversation = (conversationId) =>
  api.delete(`/ai/apex/conversations/${encodeURIComponent(conversationId)}`);

export const togglePinConversation = (conversationId, pinned) =>
  api.patch(`/ai/apex/conversations/${encodeURIComponent(conversationId)}/pin`, { pinned });

// ─────────────────────────────────────────────────────────────────────────────
// SSE streaming endpoint (native fetch — NOT axios)
// ─────────────────────────────────────────────────────────────────────────────

/**
 * POST /api/ai/apex/conversations/:id/message
 *
 * Sends a user message and streams APEX's response chunk-by-chunk.
 * Includes a single automatic CSRF-refresh retry on 403 CSRF failures and
 * reports unexpected stream EOF via `onError`.
 */
export const sendMessage = (
  conversationId,
  message,
  onChunk,
  onDone,
  onError,
  onStatus = null
) => {
  const controller = new AbortController();
  const url = `${SSE_BASE}/ai/apex/conversations/${encodeURIComponent(conversationId)}/message`;

  const doFetch = async (csrfToken) =>
    fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(csrfToken ? { "X-CSRF-Token": csrfToken } : {}),
      },
      credentials: "include",
      signal: controller.signal,
      body: JSON.stringify({ message }),
    });

  const processEventBlock = (eventBlock, state) => {
    const lines = eventBlock.split(/\r?\n/);
    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line.startsWith("data:")) continue;
      const jsonStr = line.slice(5).trim();
      if (!jsonStr) continue;

      try {
        const parsed = JSON.parse(jsonStr);

        if (parsed.error) {
          state.receivedError = true;
          onError(parsed.error);
          return true; // stop processing
        }

        if (parsed.toolStatus && typeof onStatus === "function") {
          onStatus(parsed.toolStatus);
        }

        if (parsed.content) {
          onChunk(parsed.content);
        }

        if (parsed.done) {
          state.receivedDone = true;
          onDone({ title: parsed.title ?? null });
        }
      } catch {
        console.warn("[apexService] Failed to parse SSE chunk:", jsonStr);
      }
    }
    return false;
  };

  const run = async () => {
    try {
      const csrfToken = await getCsrfToken();
      let response = await doFetch(csrfToken);

      // Single retry on 401 by refreshing the session once before streaming begins
      if (response.status === 401) {
        try {
          await refreshSession();
          const freshToken = await getCsrfToken();
          response = await doFetch(freshToken);
        } catch {
          clearCsrfToken();
          if (typeof window !== "undefined") {
            window.dispatchEvent(new CustomEvent("codelens:session-expired"));
          }
          onError("Session expired. Please log in again.");
          return;
        }
      }

      // Single retry if CSRF cookie/token went stale
      if (response.status === 403) {
        let errorBody = null;
        try {
          errorBody = await response.json();
        } catch {
          errorBody = null;
        }
        const msg = String(errorBody?.message || "");
        if (errorBody?.code === "EBADCSRFTOKEN" || msg.toLowerCase().includes("csrf")) {
          clearCsrfToken();
          const freshToken = await getCsrfToken();
          response = await doFetch(freshToken);
        } else {
          onError(msg || "Request failed (403)");
          return;
        }
      }

      if (!response.ok) {
        let errorMsg = `Request failed (${response.status})`;
        try {
          const errorBody = await response.json();
          errorMsg = errorBody?.message || errorMsg;
        } catch {
          // Body wasn't JSON — use default message
        }
        onError(errorMsg);
        return;
      }

      if (!response.body) {
        onError("Streaming is not supported in this browser.");
        return;
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder("utf-8");
      const state = { receivedDone: false, receivedError: false };
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split(/\r?\n\r?\n/);
        buffer = events.pop() ?? "";

        for (const event of events) {
          if (processEventBlock(event, state)) return;
        }
      }

      // Flush remaining UTF-8 bytes and process any final unterminated event
      buffer += decoder.decode();
      if (buffer.trim()) {
        if (processEventBlock(buffer, state)) return;
      }

      if (!state.receivedDone && !state.receivedError && !controller.signal.aborted) {
        onError("Connection interrupted before the response finished. Please try again.");
      }
    } catch (err) {
      if (err.name === "AbortError") return;
      console.error("[apexService] Stream error:", err);
      onError("Connection lost. Please check your network and try again.");
    }
  };

  run();

  return () => controller.abort();
};
