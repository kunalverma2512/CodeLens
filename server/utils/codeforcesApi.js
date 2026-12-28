import axios from "axios";

const CF_BASE_URL = "https://codeforces.com/api";
const DEFAULT_TIMEOUT_MS = 15_000;
const STATUS_TIMEOUT_MS = 35_000;

// Codeforces strictly enforces 1 request per 2 seconds per IP.
// Two priority lanes ("high" for interactive connect/verify, "normal" for background syncs)
// share the same pacing gate so interactive requests never get stuck behind large sync batches.
let minRequestIntervalMs = 2100;
let retryDelaysMs = [2500, 5000];
let lastRequestFinishedAt = 0;
let drainingQueue = false;
const highQueue = [];
const normalQueue = [];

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

const drainCfQueue = async () => {
  if (drainingQueue) return;
  drainingQueue = true;
  try {
    while (highQueue.length > 0 || normalQueue.length > 0) {
      const task = highQueue.length > 0 ? highQueue.shift() : normalQueue.shift();
      const elapsed = Date.now() - lastRequestFinishedAt;
      const waitMs = minRequestIntervalMs - elapsed;
      if (waitMs > 0) {
        await sleep(waitMs);
      }
      try {
        const result = await task.fn();
        task.resolve(result);
      } catch (err) {
        task.reject(err);
      } finally {
        lastRequestFinishedAt = Date.now();
      }
    }
  } finally {
    drainingQueue = false;
    if (highQueue.length > 0 || normalQueue.length > 0) {
      void drainCfQueue();
    }
  }
};

const enqueueCfCall = (fn, { priority = "normal" } = {}) =>
  new Promise((resolve, reject) => {
    const lane = priority === "high" ? highQueue : normalQueue;
    lane.push({ fn, resolve, reject });
    void drainCfQueue();
  });

/**
 * Generic Codeforces API caller with priority-queued rate-limit pacing,
 * bounded retries, and normalized error metadata.
 *
 * @param {string} method  - e.g. "user.info"
 * @param {object} params  - Query params
 * @param {object} [opts]
 * @param {number} [opts.timeout]
 * @param {"high"|"normal"} [opts.priority]
 */
const cfRequest = async (
  method,
  params = {},
  { timeout = DEFAULT_TIMEOUT_MS, priority = "normal" } = {}
) => {
  const url = `${CF_BASE_URL}/${method}`;
  const maxAttempts = retryDelaysMs.length + 1;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    try {
      const response = await enqueueCfCall(
        () =>
          axios.get(url, {
            params,
            timeout,
            headers: { "Accept-Encoding": "gzip, deflate" },
          }),
        { priority }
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
  highQueue.length = 0;
  normalQueue.length = 0;
  drainingQueue = false;
};

// ── Public API methods ──────────────────────────────────────────────────────

/**
 * Fetch user profile info (high priority by default for interactive connect/verify).
 * @param {string} handle
 * @param {object} [opts]
 */
export const cfGetUserInfo = (handle, opts = {}) =>
  cfRequest("user.info", { handles: handle }, { priority: "high", ...opts });

/**
 * Fetch all rating history for a user.
 * @param {string} handle
 * @param {object} [opts]
 */
export const cfGetUserRating = (handle, opts = {}) =>
  cfRequest("user.rating", { handle }, { priority: "normal", ...opts });

/**
 * Fetch submissions for a user (paginated, longer timeout for large payloads).
 * @param {string} handle
 * @param {number} from   1-based start index
 * @param {number} count  max items per page
 * @param {object} [opts]
 */
export const cfGetUserStatus = (handle, from = 1, count = 5000, opts = {}) =>
  cfRequest(
    "user.status",
    { handle, from, count },
    { timeout: STATUS_TIMEOUT_MS, priority: "normal", ...opts }
  );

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
