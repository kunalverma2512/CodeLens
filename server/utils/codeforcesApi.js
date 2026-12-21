import axios from "axios";

const CF_BASE_URL = "https://codeforces.com/api";
const DEFAULT_TIMEOUT_MS = 15_000;
const STATUS_TIMEOUT_MS = 35_000;

// Codeforces strictly enforces 1 request per 2 seconds per IP.
let minRequestIntervalMs = 2100;
let retryDelaysMs = [2500, 5000];
let lastRequestFinishedAt = 0;
let requestQueue = Promise.resolve();

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const normalizeCfError = (err) => {
  const status = err.response?.status ?? null;
  const comment = err.response?.data?.comment || err.message || "Codeforces API error";
  const normalized = new Error(comment);
  normalized.cfError = true;
  normalized.httpStatus = status;
  normalized.statusCode = status || 502;
  normalized.code = err.code;
  normalized.isNotFound = status === 400 && /not found/i.test(comment);
  normalized.isRateLimited =
    status === 429 ||
    status === 503 ||
    /call limit exceeded/i.test(comment);
  return normalized;
};

const isRetryableError = (err) => {
  if (err.isRateLimited) return true;
  if (err.httpStatus === 502 || err.httpStatus === 503 || err.httpStatus === 504) return true;
  return (
    err.code === "ECONNABORTED" ||
    err.code === "ETIMEDOUT" ||
    err.code === "ECONNRESET" ||
    err.code === "EAI_AGAIN"
  );
};

const enqueueCfCall = (fn) => {
  const run = async () => {
    const elapsed = Date.now() - lastRequestFinishedAt;
    const waitMs = minRequestIntervalMs - elapsed;
    if (waitMs > 0) {
      await sleep(waitMs);
    }
    try {
      return await fn();
    } finally {
      lastRequestFinishedAt = Date.now();
    }
  };

  const resultPromise = requestQueue.then(run, run);
  // Keep queue chain alive even if an individual call rejects
  requestQueue = resultPromise.then(
    () => undefined,
    () => undefined
  );
  return resultPromise;
};

/**
 * Generic Codeforces API caller with global rate-limit queueing, bounded
 * retries, and normalized error metadata.
 *
 * @param {string} method  - e.g. "user.info"
 * @param {object} params  - Query params
 * @param {object} [opts]
 * @param {number} [opts.timeout]
 */
const cfRequest = async (method, params = {}, { timeout = DEFAULT_TIMEOUT_MS } = {}) => {
  const url = `${CF_BASE_URL}/${method}`;
  const maxAttempts = retryDelaysMs.length + 1;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    try {
      const response = await enqueueCfCall(() =>
        axios.get(url, {
          params,
          timeout,
          headers: { "Accept-Encoding": "gzip, deflate" },
        })
      );

      const data = response?.data;
      if (!data || data.status !== "OK") {
        const comment = data?.comment || "Codeforces API error";
        const err = new Error(comment);
        err.cfError = true;
        err.httpStatus = 400;
        err.statusCode = 400;
        err.isNotFound = /not found/i.test(comment);
        err.isRateLimited = /call limit exceeded/i.test(comment);
        throw err;
      }

      return data.result;
    } catch (rawErr) {
      const err = rawErr?.cfError ? rawErr : normalizeCfError(rawErr);
      const canRetry = attempt < retryDelaysMs.length && isRetryableError(err);
      if (!canRetry) {
        throw err;
      }
      const delay = retryDelaysMs[attempt];
      if (delay > 0) {
        await sleep(delay);
      }
    }
  }
};

// ── Test Hooks (never used in production) ───────────────────────────────────
export const _setMinIntervalMsForTests = (ms) => {
  minRequestIntervalMs = ms;
};
export const _setRetryDelaysForTests = (delays) => {
  retryDelaysMs = delays;
};
export const _resetQueueForTests = () => {
  lastRequestFinishedAt = 0;
  requestQueue = Promise.resolve();
};

// ── Public API methods ──────────────────────────────────────────────────────

/**
 * Fetch user profile info.
 * @param {string} handle
 */
export const cfGetUserInfo = (handle) =>
  cfRequest("user.info", { handles: handle });

/**
 * Fetch all rating history for a user.
 * @param {string} handle
 */
export const cfGetUserRating = (handle) =>
  cfRequest("user.rating", { handle });

/**
 * Fetch submissions for a user (paginated, longer timeout for large payloads).
 * @param {string} handle
 * @param {number} from   1-based start index
 * @param {number} count  max items per page
 */
export const cfGetUserStatus = (handle, from = 1, count = 5000) =>
  cfRequest("user.status", { handle, from, count }, { timeout: STATUS_TIMEOUT_MS });

/**
 * Fetch user's blog entries.
 * @param {string} handle
 */
export const cfGetUserBlogEntries = (handle) =>
  cfRequest("user.blogEntries", { handle });

/**
 * Fetch all problems in the problemset (optionally filter by tags).
 * @param {string[]} tags
 */
export const cfGetProblemset = (tags = []) =>
  cfRequest("problemset.problems", tags.length ? { tags: tags.join(";") } : {});

/**
 * Fetch recent contest list.
 * @param {boolean} gym
 */
export const cfGetContestList = (gym = false) =>
  cfRequest("contest.list", { gym });

/**
 * Fetch rating changes for a specific contest.
 * @param {number} contestId
 */
export const cfGetContestRatingChanges = (contestId) =>
  cfRequest("contest.ratingChanges", { contestId });
