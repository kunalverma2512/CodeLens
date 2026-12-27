import crypto from "crypto";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import mongoose from "mongoose";
import ApiError from "./utils/ApiError.js";
import logger from "./utils/logger.js";
import errorHandler from "./middlewares/errorHandler.js";
import authRoutes from "./modules/auth/routes.js";
import userRoutes from "./modules/user/routes.js";
import codeforcesRoutes from "./modules/codeforces/routes.js";
import aiRoutes from "./modules/ai/routes.js";
import githubRoutes from "./modules/github/routes.js";
import contestRoutes from "./modules/contests/routes.js";
import { globalLimiter, apiLimiter } from "./middlewares/rateLimiter.js";
import { runLockedReminderDispatch } from "./jobs/contestReminderJob.js";

const app = express();
app.disable("x-powered-by");

// ── Security Headers ──────────────────────────────────────────────────────────
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" }
  })
);

// ── Trust Proxy (env-driven; defaults to 1 hop in production for Render) ──────
const trustProxySetting =
  process.env.TRUST_PROXY_HOPS !== undefined && process.env.TRUST_PROXY_HOPS !== ""
    ? Number(process.env.TRUST_PROXY_HOPS)
    : process.env.NODE_ENV === "production"
      ? 1
      : false;
app.set("trust proxy", Number.isFinite(trustProxySetting) ? trustProxySetting : false);

// ── Allowed CORS origins ──────────────────────────────────────────────────────
const normalizeOrigin = (url) => (typeof url === "string" ? url.trim().replace(/\/+$/, "") : "");
const allowedOrigins = [
  normalizeOrigin(process.env.CLIENT_URL),
  ...(process.env.NODE_ENV !== "production" ? ["http://localhost:5173"] : [])
].filter(Boolean);

const corsOptions = {
  origin: function (origin, callback) {
    // Allow requests with no origin (curl, Postman, server-to-server)
    if (!origin || allowedOrigins.includes(normalizeOrigin(origin))) {
      callback(null, true);
    } else {
      callback(new ApiError(403, "CORS origin not allowed"));
    }
  },
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
  credentials: true,             // Required for cookies to be sent cross-origin
  allowedHeaders: ["Content-Type", "Authorization", "x-csrf-token"],
  exposedHeaders: ["RateLimit-Limit", "RateLimit-Remaining", "RateLimit-Reset", "X-Request-Id"]
};

app.use(cors(corsOptions));

// ── Request ID & Structured Access Logging ────────────────────────────────────
const SAFE_REQUEST_ID_REGEX = /^[a-zA-Z0-9._-]{1,64}$/;
app.use((req, res, next) => {
  const incomingId = req.headers["x-request-id"];
  const requestId =
    typeof incomingId === "string" && SAFE_REQUEST_ID_REGEX.test(incomingId.trim())
      ? incomingId.trim()
      : crypto.randomUUID();
  req.id = requestId;
  res.setHeader("X-Request-Id", requestId);

  const startedAt = process.hrtime.bigint();
  res.on("finish", () => {
    const durationMs = Number(process.hrtime.bigint() - startedAt) / 1e6;
    const level = res.statusCode >= 500 ? "error" : res.statusCode >= 400 ? "warn" : "info";
    logger[level](
      {
        requestId,
        method: req.method,
        path: req.originalUrl?.split("?")[0] || req.path,
        statusCode: res.statusCode,
        durationMs: Math.round(durationMs * 100) / 100,
      },
      "http_request"
    );
  });

  next();
});

app.use(express.json({ limit: "32kb" }));

// ── NoSQL Operator Key Guard (read-only traversal for Express 5) ──────────────
const hasUnsafeKey = (value, seen = new WeakSet()) => {
  if (!value || typeof value !== "object") return false;
  if (seen.has(value)) return false;
  seen.add(value);

  if (Array.isArray(value)) {
    return value.some((item) => hasUnsafeKey(item, seen));
  }

  for (const key of Object.keys(value)) {
    if (key.startsWith("$") || key.includes(".")) {
      return true;
    }
    if (hasUnsafeKey(value[key], seen)) {
      return true;
    }
  }
  return false;
};

app.use((req, res, next) => {
  if (hasUnsafeKey(req.body) || hasUnsafeKey(req.params) || hasUnsafeKey(req.query)) {
    return res.status(400).json({
      success: false,
      message: "Invalid input payload."
    });
  }
  next();
});

// Apply global rate limiter to all requests
app.use(globalLimiter);

// ── Internal Cron Trigger (header-secret only, mounted BEFORE cookieParser) ───
const verifyCronSecret = (provided, expected) => {
  if (typeof provided !== "string" || typeof expected !== "string" || !expected.trim()) {
    return false;
  }
  const digestA = crypto.createHash("sha256").update(provided).digest();
  const digestB = crypto.createHash("sha256").update(expected.trim()).digest();
  return crypto.timingSafeEqual(digestA, digestB);
};

app.post("/api/internal/jobs/contest-reminders", async (req, res, next) => {
  try {
    const expectedSecret = process.env.CRON_SECRET;
    if (!expectedSecret || !expectedSecret.trim()) {
      return res.status(503).json({
        success: false,
        code: "CRON_NOT_CONFIGURED",
        message: "Cron trigger is not configured.",
      });
    }
    const provided = req.headers["x-cron-secret"];
    if (!verifyCronSecret(provided, expectedSecret)) {
      return res.status(401).json({
        success: false,
        code: "INVALID_CRON_SECRET",
        message: "Unauthorized.",
      });
    }
    const result = await runLockedReminderDispatch();
    return res.status(200).json({ success: true, data: result });
  } catch (err) {
    return next(err);
  }
});

// ── Cookie Parser ─────────────────────────────────────────────────────────────
// Must come BEFORE routes so req.cookies is populated
app.use(cookieParser());

app.get("/api/health", (req, res) => {
  res.status(200).json({
    status: "ok",
    message: "CodeLens API is running",
    uptimeSeconds: Math.round(process.uptime()),
  });
});

app.get("/api/ready", (req, res) => {
  const isConnected = mongoose.connection.readyState === 1;
  if (!isConnected) {
    return res.status(503).json({
      status: "not_ready",
      database: "disconnected",
    });
  }
  return res.status(200).json({
    status: "ready",
    database: "connected",
  });
});

// ── Routes ────────────────────────────────────────────────────────────────────
app.use("/api", apiLimiter); // Apply API limiter to all /api routes
app.use("/api/auth",       authRoutes);
app.use("/api/user",       userRoutes);
app.use("/api/codeforces", codeforcesRoutes);
app.use("/api/ai",         aiRoutes);
app.use("/api/github",     githubRoutes);
app.use("/api/contests",   contestRoutes);

// ── 404 catch-all ─────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ success: false, message: "Route not found" });
});

// ── Global error handler ──────────────────────────────────────────────────────
app.use(errorHandler);

export default app;
