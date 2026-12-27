import axios from "axios";

const API_BASE = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/+$/, "");

const api = axios.create({
  baseURL: API_BASE,
  headers: { "Content-Type": "application/json" },
  withCredentials: true, // sends HttpOnly cookies with every request automatically
});

const csrfClient = axios.create({
  baseURL: API_BASE,
  withCredentials: true,
});

let csrfToken = null;
let csrfTokenRequest = null;
let refreshRequest = null;

const UNSAFE_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

const PUBLIC_PREAUTH_PATHS = [
  "/auth/csrf-token",
  "/auth/login",
  "/auth/register",
  "/auth/verify-otp",
  "/auth/forgot-password",
  "/auth/reset-password",
  "/auth/resend-otp",
];

const isCsrfTokenRequest = (url = "") => url.includes("/auth/csrf-token");
const isPublicPreAuthRequest = (url = "") =>
  PUBLIC_PREAUTH_PATHS.some((path) => url.includes(path));

const isCsrfError = (status, data) =>
  status === 403 &&
  (data?.code === "EBADCSRFTOKEN" ||
    String(data?.message || "").toLowerCase().includes("csrf"));

const shouldSkipRefreshOn401 = (url = "", err = null) =>
  url.includes("/auth/") || err?.response?.data?.code === "GITHUB_TOKEN_INVALID";

const notifySessionExpired = () => {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("codelens:session-expired"));
  }
};

const ensureCsrfToken = async () => {
  if (csrfToken) return csrfToken;
  if (csrfTokenRequest) return csrfTokenRequest;

  csrfTokenRequest = csrfClient
    .get("/auth/csrf-token")
    .then((response) => {
      csrfToken = response.data?.data?.csrfToken ?? null;
      return csrfToken;
    })
    .finally(() => {
      csrfTokenRequest = null;
    });

  return csrfTokenRequest;
};

export const getCsrfToken = ensureCsrfToken;

export const clearCsrfToken = () => {
  csrfToken = null;
  csrfTokenRequest = null;
};

/**
 * Single-flight session refresh helper shared by axios and SSE fetch callers.
 * Retries once if the CSRF cookie/token is stale.
 */
export const refreshSession = async () => {
  if (refreshRequest) return refreshRequest;

  refreshRequest = (async () => {
    const doRefresh = async (token) =>
      csrfClient.post(
        "/auth/refresh",
        {},
        { headers: token ? { "X-CSRF-Token": token } : {} }
      );

    let token = await ensureCsrfToken();
    try {
      await doRefresh(token);
      clearCsrfToken();
      return true;
    } catch (err) {
      if (isCsrfError(err.response?.status, err.response?.data)) {
        clearCsrfToken();
        token = await ensureCsrfToken();
        await doRefresh(token);
        clearCsrfToken();
        return true;
      }
      throw err;
    }
  })().finally(() => {
    refreshRequest = null;
  });

  return refreshRequest;
};

// ── Request interceptor ───────────────────────────────────────────────────────
api.interceptors.request.use(async (config) => {
  const method = (config.method || "GET").toUpperCase();
  const shouldAttachCsrf =
    UNSAFE_METHODS.has(method) && !isPublicPreAuthRequest(config.url);

  if (shouldAttachCsrf) {
    const token = await ensureCsrfToken();
    if (token) {
      config.headers = config.headers || {};
      config.headers["X-CSRF-Token"] = token;
    }
  }

  return config;
});

// ── Response interceptor ──────────────────────────────────────────────────────
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const status = error.response?.status;
    const requestUrl = error.config?.url || "";

    if (
      error.config &&
      !isCsrfTokenRequest(requestUrl) &&
      !error.config._csrfRetried &&
      isCsrfError(status, error.response?.data)
    ) {
      error.config._csrfRetried = true;
      clearCsrfToken();
      const token = await ensureCsrfToken();
      if (token) {
        error.config.headers = error.config.headers || {};
        error.config.headers["X-CSRF-Token"] = token;
      }
      return api(error.config);
    }

    if (
      status === 401 &&
      error.config &&
      !error.config._authRetried &&
      !shouldSkipRefreshOn401(requestUrl, error)
    ) {
      error.config._authRetried = true;
      try {
        await refreshSession();
        return api(error.config);
      } catch {
        clearCsrfToken();
        notifySessionExpired();
        return Promise.reject(error);
      }
    }

    return Promise.reject(error);
  }
);

export default api;
