import GitHubService from "./service.js";
import ApiResponse from "../../utils/ApiResponse.js";

class GitHubController {
  static async getDashboard(req, res, next) {
    try {
      const data = await GitHubService.getDashboard(req.user._id);
      res.status(200).json(ApiResponse.success("GitHub dashboard loaded", data));
    } catch (err) {
      next(err);
    }
  }

  static async syncDashboard(req, res, next) {
    try {
      const data = await GitHubService.syncDashboard(req.user._id);
      res.status(200).json(ApiResponse.success("GitHub dashboard synced successfully", data));
    } catch (err) {
      next(err);
    }
  }

  static async getProfile(req, res, next) {
    try {
      const data = await GitHubService.getProfile(req.user._id);
      res.status(200).json(ApiResponse.success("GitHub profile loaded", data));
    } catch (err) {
      next(err);
    }
  }

  static async getRepositories(req, res, next) {
    try {
      const parsedPage = Number.parseInt(req.query.page, 10);
      const page = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;
      const parsedLimit = Number.parseInt(req.query.limit, 10);
      const limit = Number.isFinite(parsedLimit) && parsedLimit > 0 ? Math.min(parsedLimit, 300) : 100;
      const language = typeof req.query.language === "string" && req.query.language.trim()
        ? req.query.language.trim()
        : undefined;
      const sort = req.query.sort === "stars" || req.query.sort === "updated" ? req.query.sort : undefined;

      const data = await GitHubService.getRepositories(req.user._id, { page, limit, language, sort });
      res.status(200).json(ApiResponse.success("Repositories loaded", data));
    } catch (err) {
      next(err);
    }
  }

  static async getContributions(req, res, next) {
    try {
      const data = await GitHubService.getContributions(req.user._id);
      res.status(200).json(ApiResponse.success("Contributions loaded", data));
    } catch (err) {
      next(err);
    }
  }

  static async getActivity(req, res, next) {
    try {
      const data = await GitHubService.getActivity(req.user._id);
      res.status(200).json(ApiResponse.success("Activity loaded", data));
    } catch (err) {
      next(err);
    }
  }

  static async disconnect(req, res, next) {
    try {
      const result = await GitHubService.disconnect(req.user._id);
      res.status(200).json(ApiResponse.success(result.message));
    } catch (err) {
      next(err);
    }
  }
}

export default GitHubController;
