import CodeforcesRepository from "../codeforces/repository.js";
import GithubData from "../../models/GithubData.js";
import ApexConversation from "../../models/ApexConversation.js";
import ContestReminder from "../../models/ContestReminder.js";
import Otp from "../../models/Otp.js";
import UserRepository from "./repository.js";
import ApiError from "../../utils/ApiError.js";

class UserService {
  static async getProfile(userId) {
    const user = await UserRepository.findById(userId);
    if (!user) {
      throw new ApiError(404, "User not found");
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
      throw new ApiError(404, "User not found");
    }
    return user;
  }

  static async deleteAccount(userId) {
    const existingUser = await UserRepository.findById(userId);
    if (!existingUser) {
      throw new ApiError(404, "User not found");
    }

    // Cascade delete all user-owned records across collections
    await Promise.all([
      CodeforcesRepository.deleteProfileByUserId(userId),
      CodeforcesRepository.deleteSubmissionsByUserId(userId),
      CodeforcesRepository.deleteRatingHistoryByUserId(userId),
      GithubData.deleteOne({ userId }),
      ApexConversation.deleteMany({ user: userId }),
      ContestReminder.deleteMany({ user: userId }),
      existingUser.email ? Otp.deleteMany({ email: { $eq: String(existingUser.email) } }) : Promise.resolve()
    ]);

    const user = await UserRepository.deleteUser(userId);
    if (!user) {
      throw new ApiError(404, "User not found");
    }
    return user;
  }
}

export default UserService;
