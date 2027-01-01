import UserService from "./service.js";
import ApiResponse from "../../utils/ApiResponse.js";
import { clearAuthCookies } from "../../utils/tokenHelper.js";
import { clearCsrfCookie } from "../../middlewares/csrfProtection.js";

class UserController {
  static async getProfile(req, res, next) {
    try {
      const userId = req.user._id;
      const profile = await UserService.getProfile(userId);
      return res.status(200).json(
        ApiResponse.success("Profile retrieved successfully", profile)
      );
    } catch (error) {
      next(error);
    }
  }

  static async updateProfile(req, res, next) {
    try {
      const userId = req.user._id;
      const updateData = req.body;
      const updatedProfile = await UserService.updateProfile(userId, updateData);
      return res.status(200).json(
        ApiResponse.success("Profile updated successfully", updatedProfile)
      );
    } catch (error) {
      next(error);
    }
  }

  static async deleteAccount(req, res, next) {
    try {
      const userId = req.user._id;
      await UserService.deleteAccount(userId);
      clearAuthCookies(res);
      clearCsrfCookie(res);
      return res.status(200).json(
        ApiResponse.success("Account deleted successfully")
      );
    } catch (error) {
      next(error);
    }
  }

  static async getGoals(req, res, next) {
    try {
      const goals = await UserService.getGoals(req.user._id);
      return res.status(200).json(ApiResponse.success("Goals retrieved successfully", { goals }));
    } catch (error) {
      next(error);
    }
  }

  static async createGoal(req, res, next) {
    try {
      const goals = await UserService.createGoal(req.user._id, req.body);
      return res.status(201).json(ApiResponse.success("Goal created successfully", { goals }));
    } catch (error) {
      next(error);
    }
  }

  static async updateGoal(req, res, next) {
    try {
      const goals = await UserService.updateGoal(req.user._id, req.params.goalId, req.body);
      return res.status(200).json(ApiResponse.success("Goal updated successfully", { goals }));
    } catch (error) {
      next(error);
    }
  }

  static async deleteGoal(req, res, next) {
    try {
      const goals = await UserService.deleteGoal(req.user._id, req.params.goalId);
      return res.status(200).json(ApiResponse.success("Goal deleted successfully", { goals }));
    } catch (error) {
      next(error);
    }
  }

  static async getAiKeyStatus(req, res, next) {
    try {
      const status = await UserService.getAiKeyStatus(req.user._id);
      return res.status(200).json(ApiResponse.success("AI key status retrieved", status));
    } catch (error) {
      next(error);
    }
  }

  static async saveAiKey(req, res, next) {
    try {
      const status = await UserService.saveAiKey(req.user._id, req.body.apiKey);
      return res
        .status(200)
        .json(ApiResponse.success("Gemini API key verified and saved", status));
    } catch (error) {
      next(error);
    }
  }

  static async deleteAiKey(req, res, next) {
    try {
      const status = await UserService.deleteAiKey(req.user._id);
      return res
        .status(200)
        .json(ApiResponse.success("Removed custom key; reverted to shared key", status));
    } catch (error) {
      next(error);
    }
  }
}

export default UserController;
