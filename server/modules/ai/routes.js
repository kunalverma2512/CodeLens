import { Router } from "express";
import authMiddleware from "../../middlewares/authMiddleware.js";
import { csrfProtection } from "../../middlewares/csrfProtection.js";
import AiController from "./controller.js";
import {
  aiInsightLimiter,
  dashboardSummaryLimiter,
  dashboardSummaryRefreshLimiter,
  apexCreateConvLimiter,
  apexChatLimiter,
} from "../../middlewares/rateLimiter.js";
import {
  validateConversationId,
  validateSendMessage,
  validatePinConversation,
} from "./validation.js";

const router = Router();

// All AI routes require authentication
router.use(csrfProtection);
router.use(authMiddleware);

// ── Insight & Dashboard Summary ────────────────────────────────────────────────

/**
 * GET /api/ai/insight/stream
 * Returns a Server-Sent Events stream of personalized AI growth insight.
 */
router.get("/insight/stream", aiInsightLimiter, AiController.streamInsight);

/**
 * GET /api/ai/dashboard-summary
 * Fetches the cached structured reality briefing (24h TTL, invalidated on sync)
 * or generates a new one. Returns status "unlinked" without calling Gemini if
 * neither Codeforces nor GitHub is connected.
 */
router.get("/dashboard-summary", dashboardSummaryLimiter, AiController.getDashboardSummary);

/**
 * POST /api/ai/dashboard-summary/refresh
 * Forces a fresh reality briefing generation (rate-limited).
 */
router.post(
  "/dashboard-summary/refresh",
  dashboardSummaryRefreshLimiter,
  AiController.refreshDashboardSummary
);

// ── APEX Conversation routes ───────────────────────────────────────────────────

/**
 * POST /api/ai/apex/conversations
 * Creates a new APEX conversation and compiles fresh user context.
 */
router.post("/apex/conversations", apexCreateConvLimiter, AiController.createConversation);

/**
 * GET /api/ai/apex/conversations
 * Lists all conversations for the authenticated user (sidebar data).
 */
router.get("/apex/conversations", AiController.listConversations);

/**
 * GET /api/ai/apex/conversations/:id
 * Loads the full message history of a specific conversation.
 * Returns 404 if the conversation does not exist or belongs to another user.
 */
router.get("/apex/conversations/:id", validateConversationId, AiController.loadConversation);

/**
 * POST /api/ai/apex/conversations/:id/message
 * Sends a user message and streams APEX's reply via SSE.
 * Rate limiter mounted directly here to avoid trailing-slash/case bypass.
 */
router.post(
  "/apex/conversations/:id/message",
  validateConversationId,
  validateSendMessage,
  apexChatLimiter,
  AiController.sendMessage
);

/**
 * PATCH /api/ai/apex/conversations/:id/pin
 * Pins or unpins a conversation in the sidebar.
 */
router.patch(
  "/apex/conversations/:id/pin",
  validateConversationId,
  validatePinConversation,
  AiController.pinConversation
);

/**
 * DELETE /api/ai/apex/conversations/:id
 * Soft-deletes a conversation (sets isDeleted: true).
 * Returns 404 if the conversation does not exist or belongs to another user.
 */
router.delete("/apex/conversations/:id", validateConversationId, AiController.deleteConversation);

export default router;
