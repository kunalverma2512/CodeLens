import User from "../../models/User.js";
import GithubData from "../../models/GithubData.js";

class GithubRepository {
  static async findUserGithubAuth(userId) {
    return User.findById(userId)
      .select("oauth.github.accessToken oauth.github.username oauth.github.id handles.github authProvider")
      .lean();
  }

  static async isGithubStillLinked(userId) {
    const user = await User.findById(userId).select("oauth.github.id").lean();
    return Boolean(user?.oauth?.github?.id);
  }

  static async findUserAuthProvider(userId) {
    return User.findById(userId).select("authProvider oauth.github.id").lean();
  }

  static async findGithubData(userId) {
    return GithubData.findOne({ userId }).lean();
  }

  static async upsertGithubData(userId, compactData, now = new Date()) {
    return GithubData.findOneAndUpdate(
      { userId },
      { $set: { userId, data: compactData, lastSyncedAt: now } },
      { upsert: true, new: true }
    );
  }

  static async clearDashboardSummary(userId) {
    return User.findByIdAndUpdate(userId, {
      $set: {
        "dashboardSummary.content": null,
        "dashboardSummary.structured": null,
        "dashboardSummary.dataSignature": null,
        "dashboardSummary.lastGeneratedAt": null,
      },
    });
  }

  static async updateGithubHandle(userId, liveUsername, profileUrl) {
    return User.findByIdAndUpdate(userId, {
      $set: {
        "oauth.github.username": liveUsername,
        "oauth.github.profileUrl": profileUrl,
        "handles.github": liveUsername,
      },
    });
  }

  static async disconnectGithubAccount(userId) {
    return Promise.all([
      User.findByIdAndUpdate(userId, {
        $unset: { "oauth.github": "", "handles.github": "" },
        $set: {
          "dashboardSummary.content": null,
          "dashboardSummary.structured": null,
          "dashboardSummary.dataSignature": null,
          "dashboardSummary.lastGeneratedAt": null,
        },
      }),
      GithubData.deleteOne({ userId }),
    ]);
  }
}

export default GithubRepository;
