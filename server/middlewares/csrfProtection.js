import crypto from "crypto";
import { doubleCsrf } from "csrf-csrf";
import { verifyToken, verifyRefreshToken } from "../utils/tokenHelper.js";

const isProd = process.env.NODE_ENV === "production";

export const CSRF_COOKIE_NAME = isProd ? "__Host-codelens.csrf" : "codelens.csrf";

let warnedFallbackSecret = false;

const getCsrfSecret = () => {
  const configured = process.env.CSRF_SECRET;
  if (typeof configured === "string" && configured.trim().length > 0) {
    return configured.trim();
  }

  if (!warnedFallbackSecret) {
    warnedFallbackSecret = true;
    console.warn(
      "[csrfProtection] CSRF_SECRET is not set; using a domain-separated HMAC fallback secret. Set a dedicated CSRF_SECRET in production."
    );
  }

  return crypto
    .createHmac("sha256", process.env.JWT_SECRET || "dev-fallback-secret")
    .update("codelens-csrf-secret-v1")
    .digest("hex");
};

/**
 * Binds CSRF tokens to the authenticated user & tokenVersion (stable across
 * 15-min access-token refreshes and refresh-token rotation, invalidated on
 * logout, password reset, token reuse revocation, or account switch).
 */
export const getSessionIdentifier = (req) => {
  const candidates = [
    { token: req.cookies?.refreshToken, verifier: verifyRefreshToken },
    { token: req.cookies?.accessToken, verifier: verifyToken },
  ];

  for (const { token, verifier } of candidates) {
    if (!token || typeof token !== "string") continue;
    try {
      const decoded = verifier(token);
      const userId = decoded?.userId || decoded?.id || decoded?._id;
      if (userId) {
        return `user:${String(userId)}:v${decoded.tv ?? 0}`;
      }
    } catch {
      // Ignore expired/invalid cookies and check next candidate
    }
  }

  return "anon";
};

const {
  invalidCsrfTokenError,
  generateCsrfToken: rawGenerateCsrfToken,
  doubleCsrfProtection,
} = doubleCsrf({
  getSecret: getCsrfSecret,
  getSessionIdentifier,
  cookieName: CSRF_COOKIE_NAME,
  cookieOptions: {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? "None" : "Lax",
    path: "/",
  },
  getCsrfTokenFromRequest: (req) => req.headers["x-csrf-token"],
  errorConfig: {
    statusCode: 403,
    message: "Invalid CSRF token.",
    code: "EBADCSRFTOKEN",
  },
});

export const generateCsrfToken = (req, res, options) =>
  rawGenerateCsrfToken(req, res, options);

const SAFE_HTTP_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

const verifyCsrfCookiePresent = (csrfCookieValue, csrfHeaderValue) =>
  typeof csrfCookieValue === "string" &&
  csrfCookieValue.length > 0 &&
  typeof csrfHeaderValue === "string" &&
  csrfHeaderValue.length > 0;

/**
 * Enforces signed Double Submit Cookie CSRF protection on all cookie-based
 * unsafe requests. Pure Authorization Bearer requests with no auth cookies
 * bypass CSRF because browsers never attach Bearer headers cross-site.
 */
export const csrfProtection = (req, res, next) => {
  const hasBearerHeader =
    typeof req.headers?.authorization === "string" &&
    req.headers.authorization.startsWith("Bearer ");
  const hasAuthCookies = Boolean(req.cookies?.accessToken || req.cookies?.refreshToken);

  if (hasBearerHeader && !hasAuthCookies) {
    return next();
  }

  if (!SAFE_HTTP_METHODS.has(req.method)) {
    if (!req.cookies) {
      return next(invalidCsrfTokenError);
    }
    const prodCsrfCookie = req.cookies["__Host-codelens.csrf"];
    const devCsrfCookie = req.cookies["codelens.csrf"];
    const csrfHeader = req.headers?.["x-csrf-token"];

    const hasCookieAndHeader = isProd
      ? prodCsrfCookie !== undefined && verifyCsrfCookiePresent(prodCsrfCookie, csrfHeader)
      : devCsrfCookie !== undefined && verifyCsrfCookiePresent(devCsrfCookie, csrfHeader);

    if (!hasCookieAndHeader) {
      return next(invalidCsrfTokenError);
    }
  }

  return doubleCsrfProtection(req, res, next);
};

export const clearCsrfCookie = (res) => {
  res.clearCookie(CSRF_COOKIE_NAME, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? "None" : "Lax",
    path: "/",
  });
  res.clearCookie("_csrf", {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? "None" : "Lax",
    path: "/",
  });
};
