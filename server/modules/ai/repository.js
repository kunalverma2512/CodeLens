import User from "../../models/User.js";
import CodeforcesProfile from "../../models/CodeforcesProfile.js";
import GithubData from "../../models/GithubData.js";
import ApexConversation from "../../models/ApexConversation.js";

class AiRepository {
  static async findUserContextMeta(userId) {
    const [userMeta, cfMeta, ghMeta] = await Promise.all([
      User.findById(userId).select("updatedAt").lean(),
      CodeforcesProfile.findOne({ user: userId })
        .select("lastSyncedAt updatedAt isVerified")
        .lean(),
      GithubData.findOne({ userId }).select("lastSyncedAt updatedAt").lean(),
    ]);
    return { userMeta, cfMeta, ghMeta };
  }

  static async findUserForDashboardSummary(userId) {
    const [user, cfMeta, ghMeta] = await Promise.all([
      User.findById(userId).select("name email oauth.github.id dashboardSummary").lean(),
      CodeforcesProfile.findOne({ user: userId })
        .select("isVerified handle lastSyncedAt updatedAt")
        .lean(),
      GithubData.findOne({ userId }).select("lastSyncedAt updatedAt").lean(),
    ]);
    return { user, cfMeta, ghMeta };
  }

  static async saveDashboardSummary(userId, { summaryText, report, updatedSignature, effectivePlatforms, now }) {
    return User.findByIdAndUpdate(userId, {
      $set: {
        "dashboardSummary.content": summaryText,
        "dashboardSummary.structured": report,
        "dashboardSummary.dataSignature": updatedSignature,
        "dashboardSummary.connectedPlatforms": effectivePlatforms,
        "dashboardSummary.lastGeneratedAt": now,
      },
    });
  }

  static async createConversation({ userId, raw, promptBlock }) {
    return ApexConversation.create({
      user: userId,
      title: "New Conversation",
      messages: [],
      contextSnapshot: raw,
      contextPromptBlock: promptBlock,
    });
  }

  static async listConversationsPaginated(userId, { skip = 0, limit = 50 } = {}) {
    return ApexConversation.find(
      { user: userId, isDeleted: false },
      {
        title: 1,
        pinned: 1,
        createdAt: 1,
        updatedAt: 1,
        messages: { $slice: -1 },
      }
    )
      .sort({ pinned: -1, updatedAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();
  }

  static async countConversations(userId) {
    return ApexConversation.countDocuments({ user: userId, isDeleted: false });
  }

  static async findConversationById(conversationId, userId) {
    return ApexConversation.findOne({
      _id: { $eq: String(conversationId) },
      user: userId,
      isDeleted: false,
    }).lean();
  }

  static async findConversationDocById(conversationId, userId) {
    return ApexConversation.findOne({
      _id: { $eq: String(conversationId) },
      user: userId,
      isDeleted: false,
    });
  }

  static async softDeleteConversation(conversationId, userId) {
    return ApexConversation.findOneAndUpdate(
      {
        _id: { $eq: String(conversationId) },
        user: userId,
        isDeleted: false,
      },
      { $set: { isDeleted: true, deletedAt: new Date() } }
    );
  }

  static async setConversationPinned(conversationId, userId, pinned) {
    return ApexConversation.findOneAndUpdate(
      {
        _id: { $eq: String(conversationId) },
        user: userId,
        isDeleted: false,
      },
      { $set: { pinned: Boolean(pinned) } },
      { new: true }
    );
  }

  static async findUserEncryptedAiKey(userId) {
    const user = await User.findById(userId)
      .select("+aiConfig.gemini.encryptedApiKey aiConfig.gemini.status aiConfig.gemini.keyHint")
      .lean();
    return user?.aiConfig?.gemini || null;
  }

  static async markUserAiKeyInvalid(userId) {
    return User.findByIdAndUpdate(userId, {
      $set: { "aiConfig.gemini.status": "invalid" },
    });
  }
}

export default AiRepository;
