import CodeforcesProfile from "../../models/CodeforcesProfile.js";
import CodeforcesSubmission from "../../models/CodeforcesSubmission.js";
import CodeforcesRatingHistory from "../../models/CodeforcesRatingHistory.js";
import GithubData from "../../models/GithubData.js";
import ApexConversation from "../../models/ApexConversation.js";
import ContestReminder from "../../models/ContestReminder.js";
import Session from "../../models/Session.js";
import Otp from "../../models/Otp.js";
import UserRepository from "./repository.js";
import ApiError from "../../utils/ApiError.js";
import withTransaction from "../../utils/withTransaction.js";
import { encryptUserAiKey, maskApiKey } from "../../utils/cryptoHelper.js";
import { validateGeminiApiKey } from "../ai/llmClient.js";

const MAX_GOALS_PER_USER = 20;
const PLATFORM_LIMITS = { apexMessagesPerHour: 20, summaryRefreshesPerHour: 5 };
const BYOK_LIMITS = { apexMessagesPerHour: 100, summaryRefreshesPerHour: 20 };

const formatAiKeyStatus = (geminiConfig) => {
  const hasCustomKey = Boolean(geminiConfig?.keyHint && geminiConfig?.status);
  const isActiveByok = hasCustomKey && geminiConfig.status === "active";
  return {
    mode: isActiveByok ? "byok" : "platform",
    hasCustomKey,
    keyHint: hasCustomKey ? geminiConfig.keyHint : null,
    status: hasCustomKey ? geminiConfig.status : null,
    addedAt: hasCustomKey ? geminiConfig.addedAt || null : null,
    lastValidatedAt: hasCustomKey ? geminiConfig.lastValidatedAt || null : null,
    limits: isActiveByok ? BYOK_LIMITS : PLATFORM_LIMITS,
  };
};

class UserService {
  static async getProfile(userId) {
    const user = await UserRepository.findById(userId);
    if (!user) {
      throw new ApiError(404, "User not found", "USER_NOT_FOUND");
    }
    return user;
  }

  static buildProfileSetFields(updateData = {}) {
    const setFields = {};

    if (updateData.name !== undefined) {
      setFields.name = updateData.name;
    }

    if (updateData.profile) {
      for (const key of ["avatar", "bio", "college", "location", "skills"]) {
        if (updateData.profile[key] !== undefined) {
          setFields[`profile.${key}`] = updateData.profile[key];
        }
      }
    }

    if (updateData.handles?.leetcode !== undefined) {
      setFields["handles.leetcode"] = updateData.handles.leetcode;
    }

    if (updateData.preferences) {
      for (const key of ["theme", "emailNotifications"]) {
        if (updateData.preferences[key] !== undefined) {
          setFields[`preferences.${key}`] = updateData.preferences[key];
        }
      }
    }

    return setFields;
  }

  static async updateProfile(userId, updateData) {
    const setFields = UserService.buildProfileSetFields(updateData);

    if (Object.keys(setFields).length === 0) {
      return await UserService.getProfile(userId);
    }

    const user = await UserRepository.updateProfile(userId, { $set: setFields });
    if (!user) {
      throw new ApiError(404, "User not found", "USER_NOT_FOUND");
    }
    return user;
  }

  static async deleteAccount(userId) {
    return withTransaction(async (session) => {
      const existingUser = await UserRepository.findByIdForDeletion(userId, session);
      if (!existingUser) {
        throw new ApiError(404, "User not found", "USER_NOT_FOUND");
      }

      const opts = session ? { session } : {};

      // Cascade delete all user-owned records atomically when transactions are supported
      await Promise.all([
        CodeforcesProfile.deleteOne({ user: userId }, opts),
        CodeforcesSubmission.deleteMany({ user: userId }, opts),
        CodeforcesRatingHistory.deleteMany({ user: userId }, opts),
        GithubData.deleteOne({ userId }, opts),
        ApexConversation.deleteMany({ user: userId }, opts),
        ContestReminder.deleteMany({ user: userId }, opts),
        Session.deleteMany({ user: userId }, opts),
        existingUser.email
          ? Otp.deleteMany({ email: { $eq: String(existingUser.email) } }, opts)
          : Promise.resolve(),
      ]);

      const user = await UserRepository.deleteUser(userId, session);
      if (!user) {
        throw new ApiError(404, "User not found", "USER_NOT_FOUND");
      }
      return user;
    });
  }

  // ── Goals CRUD ────────────────────────────────────────────────────────────

  static async getGoals(userId) {
    const goals = await UserRepository.getGoals(userId);
    if (!goals) {
      throw new ApiError(404, "User not found", "USER_NOT_FOUND");
    }
    return goals;
  }

  static async createGoal(userId, goalData) {
    const existing = await UserRepository.getGoals(userId);
    if (!existing) {
      throw new ApiError(404, "User not found", "USER_NOT_FOUND");
    }
    if (existing.length >= MAX_GOALS_PER_USER) {
      throw new ApiError(
        400,
        `You can keep up to ${MAX_GOALS_PER_USER} active goals. Remove one before adding another.`,
        "MAX_GOALS_REACHED"
      );
    }

    const payload = {
      title: goalData.title,
      type: goalData.type || "general",
      ...(goalData.target !== undefined ? { target: goalData.target } : {}),
      progress: goalData.progress ?? 0,
      ...(goalData.deadline ? { deadline: new Date(goalData.deadline) } : {}),
    };

    const goals = await UserRepository.addGoal(userId, payload);
    if (!goals) {
      throw new ApiError(404, "User not found", "USER_NOT_FOUND");
    }
    return goals;
  }

  static async updateGoal(userId, goalId, fields) {
    const normalized = { ...fields };
    if (fields.deadline !== undefined) {
      normalized.deadline = fields.deadline ? new Date(fields.deadline) : null;
    }

    const goals = await UserRepository.updateGoal(userId, goalId, normalized);
    if (!goals) {
      throw new ApiError(404, "Goal not found", "GOAL_NOT_FOUND");
    }
    return goals;
  }

  static async deleteGoal(userId, goalId) {
    const goals = await UserRepository.deleteGoal(userId, goalId);
    if (!goals) {
      throw new ApiError(404, "Goal not found", "GOAL_NOT_FOUND");
    }
    return goals;
  }

  // ── Optional BYOK Gemini API Key ──────────────────────────────────────────

  static async getAiKeyStatus(userId) {
    const geminiConfig = await UserRepository.getAiKeyStatus(userId);
    if (geminiConfig === undefined) {
      throw new ApiError(404, "User not found", "USER_NOT_FOUND");
    }
    return formatAiKeyStatus(geminiConfig);
  }

  static async saveAiKey(userId, rawApiKey) {
    const cleanKey = typeof rawApiKey === "string" ? rawApiKey.trim() : "";
    await validateGeminiApiKey(cleanKey);

    const encryptedApiKey = encryptUserAiKey(cleanKey, userId);
    const keyHint = maskApiKey(cleanKey);
    const saved = await UserRepository.saveAiKey(userId, {
      encryptedApiKey,
      keyHint,
      now: new Date(),
    });
    if (!saved) {
      throw new ApiError(404, "User not found", "USER_NOT_FOUND");
    }
    return formatAiKeyStatus(saved);
  }

  static async deleteAiKey(userId) {
    const updated = await UserRepository.deleteAiKey(userId);
    if (!updated) {
      throw new ApiError(404, "User not found", "USER_NOT_FOUND");
    }
    return formatAiKeyStatus(null);
  }
}

export default UserService;
