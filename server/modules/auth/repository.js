import User from "../../models/User.js";
import Otp from "../../models/Otp.js";
import Session from "../../models/Session.js";
import ApiError from "../../utils/ApiError.js";

class AuthRepository {
  static async createUser(userData) {
    const user = new User(userData);
    return await user.save();
  }

  static async findUserByEmail(email) {
    if (typeof email !== "string") {
      throw new ApiError(400, "Invalid email");
    }
    return await User.findOne({ email: { $eq: String(email) } }).select("+password");
  }

  static async findUserByEmailWithoutPassword(email) {
    if (typeof email !== "string") {
      throw new ApiError(400, "Invalid email");
    }
    return await User.findOne({ email: { $eq: String(email) } });
  }

  static async findUserById(id) {
    return await User.findById(id);
  }

  static async findUserByGithubId(githubId) {
    if (typeof githubId !== "string") {
      throw new ApiError(400, "Invalid GitHub ID");
    }
    return await User.findOne({ "oauth.github.id": { $eq: String(githubId) } });
  }

  static async updateUserVerification(email) {
    if (typeof email !== "string") {
      throw new ApiError(400, "Invalid email");
    }
    return await User.findOneAndUpdate(
      { email: { $eq: String(email) } },
      { isVerified: true },
      { new: true }
    );
  }

  static async updateUserPassword(email, hashedPassword) {
    if (typeof email !== "string") {
      throw new ApiError(400, "Invalid email");
    }
    const updated = await User.findOneAndUpdate(
      { email: { $eq: String(email) } },
      {
        $set: { password: hashedPassword },
        $unset: { "security.refreshTokenHash": "" },
        $inc: { "security.tokenVersion": 1 }
      },
      { new: true }
    );
    if (updated?._id) {
      await Session.deleteMany({ user: updated._id });
    }
    return updated;
  }

  static async deleteUserById(id) {
    return await User.findByIdAndDelete(id);
  }

  static async updateUserGithubIdentity(userId, githubIdentity = {}) {
    const updateData = {
      "oauth.github.id":          githubIdentity.id,
      "oauth.github.username":    githubIdentity.username,
      "oauth.github.profileUrl":  githubIdentity.profileUrl,
      "handles.github":           githubIdentity.username,
    };

    if (githubIdentity.avatarUrl) {
      updateData["profile.avatar"] = githubIdentity.avatarUrl;
    }
    if (githubIdentity.accessToken) {
      updateData["oauth.github.accessToken"] = githubIdentity.accessToken;
    }
    if (githubIdentity.lastActive) {
      updateData["activity.lastActive"] = githubIdentity.lastActive;
    }

    return await User.findByIdAndUpdate(
      userId,
      { $set: updateData },
      { new: true, runValidators: true }
    );
  }

  static async claimUnverifiedLocalAccountForGithub(userId, { hashedPassword, githubIdentity = {} }) {
    const setData = {
      password:                   hashedPassword,
      authProvider:               "github",
      isVerified:                 true,
      "oauth.github.id":          githubIdentity.id,
      "oauth.github.username":    githubIdentity.username,
      "oauth.github.profileUrl":  githubIdentity.profileUrl,
      "handles.github":           githubIdentity.username,
      "activity.lastActive":      new Date(),
    };

    if (githubIdentity.avatarUrl) {
      setData["profile.avatar"] = githubIdentity.avatarUrl;
    }
    if (githubIdentity.accessToken) {
      setData["oauth.github.accessToken"] = githubIdentity.accessToken;
    }

    return await User.findByIdAndUpdate(
      userId,
      {
        $set: setData,
        $unset: { "security.refreshTokenHash": "" },
        $inc: { "security.tokenVersion": 1 }
      },
      { new: true, runValidators: true }
    );
  }

  static async createOtp({ email, otp, purpose }) {
    if (typeof email !== "string" || typeof purpose !== "string") {
      throw new ApiError(400, "Invalid OTP parameters");
    }
    const safeEmail = String(email);
    const safePurpose = String(purpose);

    // Delete any existing OTPs for same email+purpose
    await Otp.deleteMany({ email: { $eq: safeEmail }, purpose: { $eq: safePurpose } });
    
    const otpRecord = new Otp({
      email: safeEmail,
      otp,
      purpose: safePurpose,
      attempts: 0,
      expiresAt: new Date(Date.now() + 10 * 60 * 1000)
    });
    return await otpRecord.save();
  }

  static async findOtp(email, purpose) {
    if (typeof email !== "string" || typeof purpose !== "string") {
      throw new ApiError(400, "Invalid OTP parameters");
    }
    return await Otp.findOne({
      email: { $eq: String(email) },
      purpose: { $eq: String(purpose) }
    }).sort({ createdAt: -1 });
  }

  static async incrementOtpAttempts(otpId) {
    return await Otp.findByIdAndUpdate(
      otpId,
      { $inc: { attempts: 1 } },
      { new: true }
    );
  }

  static async claimOtp(otpId) {
    return await Otp.findOneAndDelete({ _id: otpId });
  }

  static async deleteOtp(email, purpose) {
    if (typeof email !== "string" || typeof purpose !== "string") {
      throw new ApiError(400, "Invalid OTP parameters");
    }
    return await Otp.deleteMany({
      email: { $eq: String(email) },
      purpose: { $eq: String(purpose) }
    });
  }
}

export default AuthRepository;
