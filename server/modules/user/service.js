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
}

export default UserService;
