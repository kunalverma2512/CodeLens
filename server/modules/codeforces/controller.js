import ApiResponse from "../../utils/ApiResponse.js";
import CodeforcesService from "./service.js";

class CodeforcesController {
  /**
   * POST /api/codeforces/connect
   * Body: { handle }
   * Initiates the surname-verification flow.
   */
  static async initiateConnection(req, res, next) {
    try {
      const result = await CodeforcesService.initiateConnection(
        req.user._id,
        req.body.handle
      );
      res.status(200).json(ApiResponse.success(result.message, result));
    } catch (err) {
      next(err);
    }
  }

  /**
   * POST /api/codeforces/verify
   * Body: { handle }
   * Checks CF surname matches verification code.
   */
  static async verifyConnection(req, res, next) {
    try {
      const result = await CodeforcesService.verifyConnection(
        req.user._id,
        req.body.handle
      );
      res.status(200).json(ApiResponse.success(result.message, result));
    } catch (err) {
      next(err);
    }
  }

  /**
   * GET /api/codeforces/profile
   * Returns the full stored CF profile.
   */
  static async getProfile(req, res, next) {
    try {
      const result = await CodeforcesService.getProfile(req.user._id);
      res.status(200).json(ApiResponse.success("Codeforces profile fetched.", result));
    } catch (err) {
      next(err);
    }
  }

  /**
   * GET /api/codeforces/rating-history
   * Returns sorted rating history for charting.
   */
  static async getRatingHistory(req, res, next) {
    try {
      const history = await CodeforcesService.getRatingHistory(req.user._id);
      res.status(200).json(ApiResponse.success("Rating history fetched.", history));
    } catch (err) {
      next(err);
    }
  }

  /**
   * GET /api/codeforces/submissions?page=1&limit=20&verdict=...&tag=...
   * Also supports legacy ?count=50 while returning backward-compatible `data` array + `pagination`.
   */
  static async getRecentSubmissions(req, res, next) {
    try {
      const rawLimit = req.query.limit ?? req.query.count;
      const parsedLimit = Number.parseInt(rawLimit, 10);
      const limit = Number.isFinite(parsedLimit) && parsedLimit > 0 ? Math.min(parsedLimit, 100) : 20;
      const parsedPage = Number.parseInt(req.query.page, 10);
      const page = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;
      const verdict = typeof req.query.verdict === "string" && req.query.verdict.trim()
        ? req.query.verdict.trim()
        : undefined;
      const tag = typeof req.query.tag === "string" && req.query.tag.trim()
        ? req.query.tag.trim()
        : undefined;

      const { submissions, pagination } = await CodeforcesService.getRecentSubmissionsPaginated(
        req.user._id,
        { page, limit, verdict, tag }
      );
      res.status(200).json({
        success: true,
        message: "Recent submissions fetched.",
        data: submissions,
        pagination,
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * POST /api/codeforces/refresh
   * Triggers a manual data sync.
   */
  static async refreshData(req, res, next) {
    try {
      const result = await CodeforcesService.refreshData(req.user._id);
      res.status(200).json(ApiResponse.success(result.message));
    } catch (err) {
      next(err);
    }
  }

  /**
   * DELETE /api/codeforces/disconnect
   * Removes all CF data for the user.
   */
  static async disconnect(req, res, next) {
    try {
      const result = await CodeforcesService.disconnect(req.user._id);
      res.status(200).json(ApiResponse.success(result.message));
    } catch (err) {
      next(err);
    }
  }

  /**
   * GET /api/codeforces/dashboard
   * Lightweight summary for dashboard widget.
   */
  static async getDashboardSummary(req, res, next) {
    try {
      const summary = await CodeforcesService.getDashboardSummary(req.user._id);
      res.status(200).json(ApiResponse.success("Dashboard summary fetched.", summary));
    } catch (err) {
      next(err);
    }
  }

  /**
   * GET /api/codeforces/analytics
   * Tag decay, 30-day consistency classification, and contest-vs-practice split.
   */
  static async getAnalytics(req, res, next) {
    try {
      const analytics = await CodeforcesService.getAnalytics(req.user._id);
      res.status(200).json(ApiResponse.success("Codeforces analytics fetched.", analytics));
    } catch (err) {
      next(err);
    }
  }
}

export default CodeforcesController;
