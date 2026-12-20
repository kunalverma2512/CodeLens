import User from "../../models/User.js";
import Otp from "../../models/Otp.js";

class AuthRepository {
  static async createUser(userData) {
    const user = new User(userData);
    return await user.save();
  }

  static async findUserByEmail(email) {
    return await User.findOne({ email }).select("+password");
  }

  static async findUserByEmailWithoutPassword(email) {
    return await User.findOne({ email });
  }

  static async findUserById(id) {
    return await User.findById(id);
  }

  static async findUserByGithubId(githubId) {
    return await User.findOne({ "oauth.github.id": githubId });
  }

  static async updateUserVerification(email) {
    return await User.findOneAndUpdate(
      { email },
      { isVerified: true },
      { new: true }
    );
  }

  static async updateUserPassword(email, hashedPassword) {
    return await User.findOneAndUpdate(
      { email },
      {
        $set: { password: hashedPassword },
        $unset: { "security.refreshTokenHash": "" },
        $inc: { "security.tokenVersion": 1 }
      },
      { new: true }
    );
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

    return await User.findByIdAndUpdate(
      userId,
      updateData,
      { new: true, runValidators: true }
    );
  }

  static async createOtp({ email, otp, purpose }) {
    // Delete any existing OTPs for same email+purpose
    await Otp.deleteMany({ email, purpose });
    
    const otpRecord = new Otp({
      email,
      otp,
      purpose,
      attempts: 0,
      expiresAt: new Date(Date.now() + 10 * 60 * 1000)
    });
    return await otpRecord.save();
  }

  static async findOtp(email, purpose) {
    return await Otp.findOne({ email, purpose }).sort({ createdAt: -1 });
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
    return await Otp.deleteMany({ email, purpose });
  }
}

export default AuthRepository;
