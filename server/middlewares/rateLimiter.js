import rateLimit, { ipKeyGenerator } from "express-rate-limit";

// Global rate limiter for all routes
export const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1000, // Limit each IP to 1000 requests per `window` (here, per 15 minutes)
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
  message: {
    success: false,
    message: "Too many requests from this IP, please try again after 15 minutes",
  },
});

// Stricter rate limiter for API routes
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 300, // Limit each IP to 300 requests per `window` (here, per 15 minutes)
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many API requests from this IP, please try again after 15 minutes",
  },
});

// Specific rate limiter for GitHub Sync (1 request per 15 mins)
export const githubSyncLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1, // Limit each IP/user to 1 request per `window`
  skipFailedRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "GitHub data can only be synced once every 15 minutes. Please wait before syncing again.",
  },
  // Key generator uses user ID if available, otherwise fallback to IP
  keyGenerator: (req) => {
    if (req.user && req.user._id) {
      return req.user._id.toString();
    }
    return ipKeyGenerator(req.ip || req.socket?.remoteAddress || "unknown");
  }
});

export const cfAuthLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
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

export const cfRefreshLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 6,
  skipFailedRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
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

export const aiInsightLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour window
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "You have reached the AI insight limit of 15 requests per hour. Please wait before trying again.",
  },
  keyGenerator: (req) => {
    if (req.user && req.user._id) {
      return `ai-insight:${req.user._id.toString()}`;
    }
    return ipKeyGenerator(req.ip || req.socket?.remoteAddress || "unknown");
  },
});

export const dashboardSummaryLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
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

export const dashboardSummaryRefreshLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour window
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "You can manually re-analyze your briefing up to 5 times per hour. Please wait before trying again.",
  },
  keyGenerator: (req) => {
    if (req.user && req.user._id) {
      return `dash-summary-refresh:${req.user._id.toString()}`;
    }
    return ipKeyGenerator(req.ip || req.socket?.remoteAddress || "unknown");
  },
});

export const apexCreateConvLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour window
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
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
// Mounted directly on POST /api/ai/apex/conversations/:id/message so Express
// trailing-slash or case variants can never bypass it.
export const apexChatLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour window
  max: 20,                   // 20 messages per user per hour
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "You have reached the APEX chat limit of 20 messages per hour. Please wait before sending more messages.",
  },
  keyGenerator: (req) => {
    if (req.user && req.user._id) {
      return `apex:${req.user._id.toString()}`;
    }
    return ipKeyGenerator(req.ip || req.socket?.remoteAddress || "unknown");
  },
});

