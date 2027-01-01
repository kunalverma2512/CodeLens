import { rateLimit, ipKeyGenerator } from "express-rate-limit";
import { createFailOpenRateLimitStore } from "../config/redis.js";

const buildLimiter = (prefix, options) =>
  rateLimit({
    standardHeaders: true,
    legacyHeaders: false,
    passOnStoreError: true,
    store: createFailOpenRateLimitStore(`rl:${prefix}:`),
    ...options,
  });

// Global rate limiter for all routes
export const globalLimiter = buildLimiter("global", {
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1000,
  message: {
    success: false,
    message: "Too many requests from this IP, please try again after 15 minutes",
  },
});

// Stricter rate limiter for API routes
export const apiLimiter = buildLimiter("api", {
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 300,
  message: {
    success: false,
    message: "Too many API requests from this IP, please try again after 15 minutes",
  },
});

// Specific rate limiter for GitHub Sync (1 request per 15 mins)
export const githubSyncLimiter = buildLimiter("gh-sync", {
  windowMs: 15 * 60 * 1000,
  max: 1,
  skipFailedRequests: true,
  message: {
    success: false,
    message: "GitHub data can only be synced once every 15 minutes. Please wait before syncing again.",
  },
  keyGenerator: (req) => {
    if (req.user && req.user._id) {
      return req.user._id.toString();
    }
    return ipKeyGenerator(req.ip || req.socket?.remoteAddress || "unknown");
  },
});

export const cfAuthLimiter = buildLimiter("cf-auth", {
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: {
    success: false,
    message: "Too many Codeforces verification attempts. Please try again later.",
  },
  keyGenerator: (req) => {
    if (req.user && req.user._id) {
      return `cf-auth:${req.user._id.toString()}`;
    }
    return ipKeyGenerator(req.ip || req.socket?.remoteAddress || "unknown");
  },
});

export const cfRefreshLimiter = buildLimiter("cf-refresh", {
  windowMs: 15 * 60 * 1000,
  max: 6,
  skipFailedRequests: true,
  message: {
    success: false,
    message: "Too many Codeforces refresh requests. Please wait before refreshing again.",
  },
  keyGenerator: (req) => {
    if (req.user && req.user._id) {
      return `cf-refresh:${req.user._id.toString()}`;
    }
    return ipKeyGenerator(req.ip || req.socket?.remoteAddress || "unknown");
  },
});

export const dashboardSummaryLimiter = buildLimiter("dash-summary", {
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: {
    success: false,
    message: "Too many dashboard briefing requests. Please wait a few minutes before trying again.",
  },
  keyGenerator: (req) => {
    if (req.user && req.user._id) {
      return `dash-summary:${req.user._id.toString()}`;
    }
    return ipKeyGenerator(req.ip || req.socket?.remoteAddress || "unknown");
  },
});

export const dashboardSummaryRefreshLimiter = buildLimiter("dash-refresh", {
  windowMs: 60 * 60 * 1000,
  limit: (req) => (req.user?.aiConfig?.gemini?.status === "active" ? 20 : 5),
  message: (req) => ({
    success: false,
    message:
      req.user?.aiConfig?.gemini?.status === "active"
        ? "You can manually re-analyze your briefing up to 20 times per hour with your own key. Please wait before trying again."
        : "You can manually re-analyze your briefing up to 5 times per hour. Add your own free Gemini API key in Account Center for higher limits.",
  }),
  keyGenerator: (req) => {
    if (req.user && req.user._id) {
      return `dash-summary-refresh:${req.user._id.toString()}`;
    }
    return ipKeyGenerator(req.ip || req.socket?.remoteAddress || "unknown");
  },
});

export const aiKeyManageLimiter = buildLimiter("ai-key", {
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: {
    success: false,
    message: "Too many API key changes. Please wait a few minutes and try again.",
  },
  keyGenerator: (req) => {
    if (req.user && req.user._id) {
      return `ai-key:${req.user._id.toString()}`;
    }
    return ipKeyGenerator(req.ip || req.socket?.remoteAddress || "unknown");
  },
});

export const apexCreateConvLimiter = buildLimiter("apex-conv", {
  windowMs: 60 * 60 * 1000,
  max: 30,
  message: {
    success: false,
    message: "You have created too many conversations this hour. Please wait before starting another.",
  },
  keyGenerator: (req) => {
    if (req.user && req.user._id) {
      return `apex-conv:${req.user._id.toString()}`;
    }
    return ipKeyGenerator(req.ip || req.socket?.remoteAddress || "unknown");
  },
});

// ── APEX Chat rate limiter ─────────────────────────────────────────────────────
export const apexChatLimiter = buildLimiter("apex-chat", {
  windowMs: 60 * 60 * 1000,
  limit: (req) => (req.user?.aiConfig?.gemini?.status === "active" ? 100 : 20),
  message: (req) => ({
    success: false,
    message:
      req.user?.aiConfig?.gemini?.status === "active"
        ? "You have reached the hourly limit of 100 APEX messages with your own key. Please wait before sending more."
        : "You have reached the shared limit of 20 APEX messages per hour. Add your own free Gemini API key in Key Settings for up to 100 messages/hour.",
  }),
  keyGenerator: (req) => {
    if (req.user && req.user._id) {
      return `apex:${req.user._id.toString()}`;
    }
    return ipKeyGenerator(req.ip || req.socket?.remoteAddress || "unknown");
  },
});

// ── Auth route rate limiters (shared via Redis when configured) ────────────────
export const authRateLimit = buildLimiter("auth", {
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { success: false, message: "Too many attempts. Please try again in 15 minutes." },
});

export const githubConnectRateLimit = buildLimiter("gh-connect", {
  windowMs: 60 * 1000,
  max: 20,
  message: { success: false, message: "Too many GitHub connect attempts. Please try again shortly." },
});

export const refreshRateLimit = buildLimiter("refresh", {
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: { success: false, message: "Too many token refresh attempts. Please try again later." },
});

export const githubOAuthRateLimit = buildLimiter("gh-oauth", {
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: { success: false, message: "Too many GitHub OAuth attempts. Please try again later." },
});
