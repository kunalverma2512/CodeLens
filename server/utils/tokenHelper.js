import crypto from "crypto";
import jwt from "jsonwebtoken";
import "dotenv/config";

// ── Token Generation ─────────────────────────────────────────────────────────

export const generateAccessToken = (payload) => {
  return jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_ACCESS_EXPIRES_IN || "15m"
  });
};

export const generateRefreshToken = (payload) => {
  // JWT_REFRESH_SECRET is a required env var — no fallback to JWT_SECRET.
  // Using the same key for both tokens would allow a compromised access token
  // to be used to forge a 30-day refresh token.
  // Random jti ensures every refresh token has a distinct hash even within the same second.
  return jwt.sign(
    { ...payload, jti: crypto.randomUUID() },
    process.env.JWT_REFRESH_SECRET,
    {
      expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || "30d"
    }
  );
};

export const verifyToken = (token, options) => {
  return jwt.verify(token, process.env.JWT_SECRET, options);
};

export const verifyRefreshToken = (token, options) => {
  return jwt.verify(token, process.env.JWT_REFRESH_SECRET, options);
};

// ── Refresh Token Hashing (SHA-256 + timing-safe compare) ───────────────────
// JWTs exceed bcrypt's 72-byte input limit, so hashing them with bcrypt silently
// ignores the signature and expiry claims. High-entropy signed JWTs with random
// jti should be hashed with SHA-256 and compared in constant time.

const SHA256_HEX_REGEX = /^[a-f0-9]{64}$/i;

export const hashRefreshToken = (token) => {
  return crypto.createHash("sha256").update(String(token)).digest("hex");
};

export const verifyRefreshTokenHash = (token, storedHash) => {
  if (typeof token !== "string" || !token || typeof storedHash !== "string" || !SHA256_HEX_REGEX.test(storedHash)) {
    return false;
  }
  const computed = hashRefreshToken(token);
  const computedBuf = Buffer.from(computed, "hex");
  const storedBuf = Buffer.from(storedHash, "hex");
  if (computedBuf.length !== storedBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(computedBuf, storedBuf);
};

// ── Cookie Helpers ────────────────────────────────────────────────────────────

// Explicit inline options are passed to each res.cookie/res.clearCookie call so
// static analyzers (CodeQL) can verify httpOnly and secure directly at the sink.
export const setAuthCookies = (res, accessToken, refreshToken) => {
  const isProd = process.env.NODE_ENV === "production";
  // Access token — short lived (15 min)
  res.cookie("accessToken", accessToken, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? "None" : "Lax",
    path: "/",
    maxAge: 15 * 60 * 1000,           // 15 minutes in ms
  });

  // Refresh token — long lived (30 days)
  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? "None" : "Lax",
    path: "/",
    maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days in ms
  });
};

/**
 * Sets only the access token cookie.
 * Used during silent refresh (middleware) where only the access token is rotated.
 */
export const setAccessTokenCookie = (res, accessToken) => {
  const isProd = process.env.NODE_ENV === "production";
  res.cookie("accessToken", accessToken, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? "None" : "Lax",
    path: "/",
    maxAge: 15 * 60 * 1000, // 15 minutes in ms
  });
};

/**
 * Clears both auth cookies (used on logout).
 */
export const clearAuthCookies = (res) => {
  const isProd = process.env.NODE_ENV === "production";
  res.clearCookie("accessToken", {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? "None" : "Lax",
    path: "/",
  });
  res.clearCookie("refreshToken", {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? "None" : "Lax",
    path: "/",
  });
};

export const GITHUB_OAUTH_NONCE_COOKIE = "gh_oauth_nonce";

export const setGithubOAuthNonceCookie = (res, nonce) => {
  const isProd = process.env.NODE_ENV === "production";
  res.cookie(GITHUB_OAUTH_NONCE_COOKIE, nonce, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? "None" : "Lax",
    path: "/",
    maxAge: 10 * 60 * 1000, // 10 minutes
  });
};

export const clearGithubOAuthNonceCookie = (res) => {
  const isProd = process.env.NODE_ENV === "production";
  res.clearCookie(GITHUB_OAUTH_NONCE_COOKIE, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? "None" : "Lax",
    path: "/",
  });
};
