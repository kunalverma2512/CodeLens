import User from "../../models/User.js";

export const PUBLIC_USER_PROJECTION =
  "-password -security -dashboardSummary -oauth.github.accessToken -aiConfig.gemini.encryptedApiKey -__v";

const CLEAR_DASHBOARD_SUMMARY = {
  "dashboardSummary.content": null,
  "dashboardSummary.structured": null,
  "dashboardSummary.dataSignature": null,
  "dashboardSummary.lastGeneratedAt": null,
};

class UserRepository {
  static async findById(id) {
    return await User.findById(id).select(PUBLIC_USER_PROJECTION);
  }

  static async findByIdForDeletion(id, session = null) {
    const query = User.findById(id).select("_id email");
    if (session && typeof query.session === "function") {
      query.session(session);
    }
    return await query;
  }

  static async updateProfile(id, updateData) {
    return await User.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    ).select(PUBLIC_USER_PROJECTION);
  }

  static async deleteUser(id, session = null) {
    const options = session ? { session } : {};
    return await User.findByIdAndDelete(id, options);
  }

  // ── Goals ─────────────────────────────────────────────────────────────────

  static async getGoals(userId) {
    const user = await User.findById(userId).select("goals").lean();
    return user ? user.goals || [] : null;
  }

  static async addGoal(userId, goalData) {
    const updated = await User.findByIdAndUpdate(
      userId,
      {
        $push: { goals: goalData },
        $set: CLEAR_DASHBOARD_SUMMARY,
      },
      { new: true, runValidators: true }
    )
      .select("goals")
      .lean();
    if (!updated) return null;
    return updated.goals || [];
  }

  static async updateGoal(userId, goalId, fields) {
    const setFields = { ...CLEAR_DASHBOARD_SUMMARY };
    for (const key of ["title", "type", "target", "progress", "deadline"]) {
      if (fields[key] !== undefined) {
        setFields[`goals.$.${key}`] = fields[key];
      }
    }
    const updated = await User.findOneAndUpdate(
      { _id: userId, "goals._id": { $eq: String(goalId) } },
      { $set: setFields },
      { new: true, runValidators: true }
    )
      .select("goals")
      .lean();
    return updated ? updated.goals || [] : null;
  }

  static async deleteGoal(userId, goalId) {
    const updated = await User.findOneAndUpdate(
      { _id: userId, "goals._id": { $eq: String(goalId) } },
      {
        $pull: { goals: { _id: { $eq: String(goalId) } } },
        $set: CLEAR_DASHBOARD_SUMMARY,
      },
      { new: true }
    )
      .select("goals")
      .lean();
    return updated ? updated.goals || [] : null;
  }

  // ── Optional BYOK Gemini API Key ──────────────────────────────────────────

  static async getAiKeyStatus(userId) {
    const user = await User.findById(userId)
      .select("aiConfig.gemini.keyHint aiConfig.gemini.status aiConfig.gemini.addedAt aiConfig.gemini.lastValidatedAt")
      .lean();
    return user ? user.aiConfig?.gemini || null : undefined;
  }

  static async saveAiKey(userId, { encryptedApiKey, keyHint, now = new Date() }) {
    const updated = await User.findByIdAndUpdate(
      userId,
      {
        $set: {
          "aiConfig.gemini.encryptedApiKey": encryptedApiKey,
          "aiConfig.gemini.keyHint": keyHint,
          "aiConfig.gemini.status": "active",
          "aiConfig.gemini.addedAt": now,
          "aiConfig.gemini.lastValidatedAt": now,
        },
      },
      { new: true }
    )
      .select("aiConfig.gemini.keyHint aiConfig.gemini.status aiConfig.gemini.addedAt aiConfig.gemini.lastValidatedAt")
      .lean();
    return updated ? updated.aiConfig?.gemini || null : null;
  }

  static async markAiKeyStatus(userId, status) {
    return User.findByIdAndUpdate(
      userId,
      { $set: { "aiConfig.gemini.status": status } },
      { new: true }
    )
      .select("aiConfig.gemini.status")
      .lean();
  }

  static async deleteAiKey(userId) {
    return User.findByIdAndUpdate(
      userId,
      { $unset: { "aiConfig.gemini": "" } },
      { new: true }
    )
      .select("_id")
      .lean();
  }
}

export default UserRepository;
