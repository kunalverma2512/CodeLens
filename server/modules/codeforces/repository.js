import CodeforcesProfile from "../../models/CodeforcesProfile.js";
import CodeforcesSubmission from "../../models/CodeforcesSubmission.js";
import CodeforcesRatingHistory from "../../models/CodeforcesRatingHistory.js";
import User from "../../models/User.js";
import ApiError from "../../utils/ApiError.js";

const BULK_BATCH_SIZE = 500;
const SYNC_LOCK_STALE_MS = 10 * 60 * 1000;

const executeBatchedBulkWrite = async (model, ops) => {
  for (let i = 0; i < ops.length; i += BULK_BATCH_SIZE) {
    const chunk = ops.slice(i, i + BULK_BATCH_SIZE);
    await model.bulkWrite(chunk, { ordered: false });
  }
};

class CodeforcesRepository {
  // ── Profile ─────────────────────────────────────────────────────────────

  static async findProfileByUserId(userId) {
    return CodeforcesProfile.findOne({ user: userId });
  }

  static async findVerifiedProfileByUserId(userId) {
    return CodeforcesProfile.findOne({ user: userId, isVerified: true });
  }

  static async findProfileByHandle(handle) {
    if (typeof handle !== "string") {
      throw new ApiError(400, "Invalid Codeforces handle.");
    }
    return CodeforcesProfile.findOne({ handle: { $eq: String(handle).toLowerCase() } });
  }

  static async findVerifiedProfileByHandle(handle) {
    if (typeof handle !== "string") {
      throw new ApiError(400, "Invalid Codeforces handle.");
    }
    return CodeforcesProfile.findOne({
      handle: { $eq: String(handle).toLowerCase() },
      isVerified: true,
    });
  }

  static async upsertProfile(userId, data) {
    return CodeforcesProfile.findOneAndUpdate(
      { user: userId },
      { $set: data },
      { new: true, upsert: true, runValidators: true }
    );
  }

  // Updates ONLY an existing verified profile — never resurrects a disconnected account.
  static async updateVerifiedProfile(userId, data) {
    return CodeforcesProfile.findOneAndUpdate(
      { user: userId, isVerified: true },
      { $set: data },
      { new: true, runValidators: true }
    );
  }

  static async acquireSyncLock(userId, staleAfterMs = SYNC_LOCK_STALE_MS) {
    const now = new Date();
    const staleCutoff = new Date(now.getTime() - staleAfterMs);
    return CodeforcesProfile.findOneAndUpdate(
      {
        user: userId,
        isVerified: true,
        $or: [
          { syncStatus: { $ne: "syncing" } },
          { syncStartedAt: { $lt: staleCutoff } },
          { syncStartedAt: null },
        ],
      },
      {
        $set: {
          syncStatus: "syncing",
          syncStartedAt: now,
          syncError: null,
        },
      },
      { new: true }
    );
  }

  static async deleteProfileByUserId(userId) {
    return CodeforcesProfile.findOneAndDelete({ user: userId });
  }

  static async updateSyncStatus(userId, status, error = null) {
    return CodeforcesProfile.findOneAndUpdate(
      { user: userId, isVerified: true },
      {
        $set: {
          syncStatus: status,
          syncError: error,
          syncStartedAt: status === "syncing" ? new Date() : null,
          ...(status === "success" ? { lastSyncedAt: new Date() } : {}),
        },
      }
    );
  }

  // ── Submissions ──────────────────────────────────────────────────────────

  static async bulkUpsertSubmissions(submissions) {
    if (!submissions.length) return;
    const ops = submissions.map((s) => ({
      updateOne: {
        filter: { user: s.user, submissionId: s.submissionId },
        update: { $set: s },
        upsert: true,
      },
    }));
    return executeBatchedBulkWrite(CodeforcesSubmission, ops);
  }

  static async getSubmissions(userId, options = {}) {
    const {
      limit = 50,
      skip = 0,
      verdict,
      tag,
      sort = { creationTimeSeconds: -1 },
    } = options;

    const filter = { user: userId };
    if (verdict) {
      if (typeof verdict !== "string") throw new ApiError(400, "Invalid verdict filter.");
      filter.verdict = { $eq: String(verdict) };
    }
    if (tag) {
      if (typeof tag !== "string") throw new ApiError(400, "Invalid tag filter.");
      filter["problem.tags"] = { $eq: String(tag) };
    }

    return CodeforcesSubmission.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean();
  }

  static async countSubmissions(userId, filter = {}) {
    return CodeforcesSubmission.countDocuments({ user: userId, ...filter });
  }

  static async getRecentSubmissions(userId, count = 20) {
    return CodeforcesSubmission.find({ user: userId })
      .sort({ creationTimeSeconds: -1 })
      .limit(count)
      .lean();
  }

  static async getSubmissionsForStats(userId) {
    return CodeforcesSubmission.find(
      { user: userId },
      {
        submissionId: 1,
        creationTimeSeconds: 1,
        verdict: 1,
        programmingLanguage: 1,
        problem: 1,
        "author.participantType": 1,
        _id: 0,
      }
    ).lean();
  }

  static async getTagLastSolvedMap(userId) {
    const rows = await CodeforcesSubmission.aggregate([
      {
        $match: {
          user: userId,
          verdict: "OK",
          "problem.tags.0": { $exists: true },
        },
      },
      { $unwind: "$problem.tags" },
      {
        $group: {
          _id: "$problem.tags",
          lastSolvedSeconds: { $max: "$creationTimeSeconds" },
        },
      },
    ]);
    const map = {};
    for (const row of rows || []) {
      if (row?._id) map[String(row._id)] = row.lastSolvedSeconds;
    }
    return map;
  }

  static async deleteSubmissionsByUserId(userId) {
    return CodeforcesSubmission.deleteMany({ user: userId });
  }

  // ── Rating History ────────────────────────────────────────────────────────

  static async bulkUpsertRatingHistory(records) {
    if (!records.length) return;
    const ops = records.map((r) => ({
      updateOne: {
        filter: { user: r.user, contestId: r.contestId },
        update: { $set: r },
        upsert: true,
      },
    }));
    return executeBatchedBulkWrite(CodeforcesRatingHistory, ops);
  }

  static async getRatingHistory(userId) {
    return CodeforcesRatingHistory.find({ user: userId })
      .sort({ ratingUpdateTimeSeconds: 1 })
      .lean();
  }

  static async deleteRatingHistoryByUserId(userId) {
    return CodeforcesRatingHistory.deleteMany({ user: userId });
  }

  // ── User handles ──────────────────────────────────────────────────────────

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

  static async setUserCodeforcesHandle(userId, handle) {
    if (typeof handle !== "string") {
      throw new ApiError(400, "Invalid Codeforces handle.");
    }
    return User.findByIdAndUpdate(
      userId,
      {
        $set: {
          "handles.codeforces": String(handle).toLowerCase(),
          "dashboardSummary.content": null,
          "dashboardSummary.structured": null,
          "dashboardSummary.dataSignature": null,
          "dashboardSummary.lastGeneratedAt": null,
        },
      },
      { new: true }
    );
  }

  static async clearUserCodeforcesHandle(userId) {
    return User.findByIdAndUpdate(
      userId,
      {
        $unset: { "handles.codeforces": "" },
        $set: {
          "dashboardSummary.content": null,
          "dashboardSummary.structured": null,
          "dashboardSummary.dataSignature": null,
          "dashboardSummary.lastGeneratedAt": null,
        },
      },
      { new: true }
    );
  }
}

export default CodeforcesRepository;
