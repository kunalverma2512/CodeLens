import AiService from "./service.js";
import ApiError from "../../utils/ApiError.js";
import ApiResponse from "../../utils/ApiResponse.js";

class AiController {
  /**
   * GET /api/ai/insight/stream
   * Streams a personalized AI growth insight using SSE.
   */
  static async streamInsight(req, res, next) {
    try {
      await AiService.streamInsight(req.user._id, req, res);
    } catch (err) {
      if (res.headersSent) {
        console.error("[AI Controller] Error after headers sent:", err.message);
        return;
      }
      next(err);
    }
  }

  /**
   * GET /api/ai/dashboard-summary
   * Fetches the cached dashboard summary (24h TTL, invalidated on sync) or generates a new one.
   */
  static async getDashboardSummary(req, res, next) {
    try {
      const result = await AiService.getDashboardSummary(req.user._id);
      res.json(ApiResponse.success("Dashboard summary retrieved successfully.", result));
    } catch (err) {
      next(err);
    }
  }

  /**
   * POST /api/ai/dashboard-summary/refresh
   * Forces regeneration of the Command Center reality briefing.
   */
  static async refreshDashboardSummary(req, res, next) {
    try {
      const result = await AiService.getDashboardSummary(req.user._id, { forceRefresh: true });
      res.json(ApiResponse.success("Dashboard summary refreshed successfully.", result));
    } catch (err) {
      next(err);
    }
  }

  // ══════════════════════════════════════════════════════════════════════════
  // APEX CHAT HANDLERS
  // ══════════════════════════════════════════════════════════════════════════

  /**
   * POST /api/ai/apex/conversations
   * Creates a new APEX conversation. Compiles fresh user context on creation.
   */
  static async createConversation(req, res, next) {
    try {
      const conversation = await AiService.createConversation(req.user._id);
      res
        .status(201)
        .json(ApiResponse.success("Conversation created successfully.", { conversation }));
    } catch (err) {
      next(err);
    }
  }

  /**
   * GET /api/ai/apex/conversations
   * Returns all conversations for the authenticated user (sidebar data).
   */
  static async listConversations(req, res, next) {
    try {
      const conversations = await AiService.listConversations(req.user._id);
      res.json(ApiResponse.success("Conversations retrieved successfully.", { conversations }));
    } catch (err) {
      next(err);
    }
  }

  /**
   * GET /api/ai/apex/conversations/:id
   * Loads a specific conversation's full message history.
   * Returns 404 if the conversation does not exist or belongs to another user.
   */
  static async loadConversation(req, res, next) {
    try {
      const conversation = await AiService.loadConversation(req.params.id, req.user._id);
      res.json(ApiResponse.success("Conversation loaded successfully.", { conversation }));
    } catch (err) {
      next(err);
    }
  }

  /**
   * POST /api/ai/apex/conversations/:id/message
   * Sends a user message and streams APEX's response via SSE.
   */
  static async sendMessage(req, res, next) {
    try {
      const message = req.body?.message;

      if (!message || typeof message !== "string" || !message.trim()) {
        return next(new ApiError(400, "Message body is required and must be a non-empty string."));
      }

      if (message.trim().length > 4000) {
        return next(new ApiError(400, "Message is too long. Please keep it under 4000 characters."));
      }

      await AiService.sendMessage(req.params.id, req.user._id, message.trim(), req, res);
    } catch (err) {
      if (res.headersSent) {
        console.error("[APEX Controller] Error after SSE headers sent:", err.message);
        return;
      }
      next(err);
    }
  }

  /**
   * DELETE /api/ai/apex/conversations/:id
   * Soft-deletes a conversation.
   * Returns 404 if the conversation does not exist or belongs to another user.
   */
  static async deleteConversation(req, res, next) {
    try {
      await AiService.deleteConversation(req.params.id, req.user._id);
      res.json(ApiResponse.success("Conversation deleted successfully.", { deleted: true }));
    } catch (err) {
      next(err);
    }
  }

  /**
   * PATCH /api/ai/apex/conversations/:id/pin
   * Pins or unpins a conversation owned by the authenticated user.
   */
  static async pinConversation(req, res, next) {
    try {
      const conversation = await AiService.setConversationPinned(
        req.params.id,
        req.user._id,
        req.body.pinned
      );
      res.json(ApiResponse.success("Conversation pin updated.", { conversation }));
    } catch (err) {
      next(err);
    }
  }
}

export default AiController;
