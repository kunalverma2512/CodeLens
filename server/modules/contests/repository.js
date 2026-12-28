import Contest from "../../models/Contest.js";
import ContestReminder from "../../models/ContestReminder.js";
import ApiError from "../../utils/ApiError.js";

const toSafeContestId = (contestId) => {
  const num = Number(contestId);
  if (!Number.isInteger(num) || num <= 0) {
    throw new ApiError(400, "Invalid contest ID.", "INVALID_ID");
  }
  return num;
};

class ContestRepository {
  static async bulkUpsertContests(contests) {
    if (!contests.length) return;

    const ops = contests.map((c) => ({
      updateOne: {
        filter: { platform: c.platform, contestId: c.contestId },
        update: { $set: c },
        upsert: true,
      },
    }));

    return Contest.bulkWrite(ops, { ordered: false });
  }

  static async getUpcomingContests(platform = "codeforces") {
    return Contest.find({
      platform,
      phase: { $in: ["BEFORE", "CODING", "PENDING_SYSTEM_TEST", "SYSTEM_TEST"] },
    })
      .sort({ startTimeSeconds: 1 })
      .lean();
  }

  static async findByContestId(platform, contestId) {
    const safePlatform = String(platform);
    const safeContestId = toSafeContestId(contestId);
    return Contest.findOne({
      platform: { $eq: safePlatform },
      contestId: { $eq: safeContestId },
    }).lean();
  }

  static async getNonFinishedContestIds(platform = "codeforces") {
    const docs = await Contest.find({
      platform,
      phase: { $ne: "FINISHED" },
    })
      .select("contestId -_id")
      .lean();
    return new Set(docs.map((d) => d.contestId));
  }

  static async addReminder(userId, platform, contestId) {
    const safePlatform = String(platform);
    const safeContestId = toSafeContestId(contestId);
    return ContestReminder.findOneAndUpdate(
      {
        user: userId,
        platform: { $eq: safePlatform },
        contestId: { $eq: safeContestId },
      },
      { $setOnInsert: { user: userId, platform: safePlatform, contestId: safeContestId } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  }

  static async removeReminder(userId, platform, contestId) {
    const safePlatform = String(platform);
    const safeContestId = toSafeContestId(contestId);
    return ContestReminder.findOneAndDelete({
      user: userId,
      platform: { $eq: safePlatform },
      contestId: { $eq: safeContestId },
    });
  }

  static async getReminderContestIds(userId, platform = "codeforces") {
    const reminders = await ContestReminder.find({ user: userId, platform })
      .select("contestId -_id")
      .lean();
    return reminders.map((r) => r.contestId);
  }

  static async getActiveReminderContests(userId, platform = "codeforces") {
    const reminders = await ContestReminder.find({ user: userId, platform }).lean();
    if (!reminders.length) return [];

    const contestIds = reminders.map((r) => r.contestId);
    const contests = await Contest.find({
      platform,
      contestId: { $in: contestIds },
      phase: { $in: ["BEFORE", "CODING"] },
    }).lean();

    const reminderByContestId = new Map(reminders.map((r) => [r.contestId, r]));

    return contests
      .map((contest) => ({
        ...contest,
        notifiedAt: reminderByContestId.get(contest.contestId)?.notifiedAt ?? null,
      }))
      .sort((a, b) => a.startTimeSeconds - b.startTimeSeconds);
  }

  static async markNotified(userId, platform, contestId) {
    const safePlatform = String(platform);
    const safeContestId = toSafeContestId(contestId);
    const updated = await ContestReminder.findOneAndUpdate(
      {
        user: userId,
        platform: { $eq: safePlatform },
        contestId: { $eq: safeContestId },
        notifiedAt: null,
      },
      { $set: { notifiedAt: new Date() } },
      { new: true }
    );
    if (updated) return updated;

    // Idempotent check: if the reminder exists and was already notified, return it
    return ContestReminder.findOne({
      user: userId,
      platform: { $eq: safePlatform },
      contestId: { $eq: safeContestId },
    });
  }

  static async pruneStaleReminders(platform = "codeforces") {
    const staleContestIds = await Contest.find({
      platform,
      phase: { $nin: ["BEFORE", "CODING"] },
    })
      .select("contestId -_id")
      .lean();

    if (!staleContestIds.length) return;

    await ContestReminder.deleteMany({
      platform,
      contestId: { $in: staleContestIds.map((c) => c.contestId) },
    });
  }

  static async removeCancelledContests(platform, contestIds) {
    if (!contestIds.length) return;
    await Promise.all([
      Contest.deleteMany({ platform, contestId: { $in: contestIds } }),
      ContestReminder.deleteMany({ platform, contestId: { $in: contestIds } }),
    ]);
  }

  static async pruneOldFinishedContests(platform = "codeforces", keepCount = 20) {
    const oldFinished = await Contest.find({ platform, phase: "FINISHED" })
      .sort({ startTimeSeconds: -1 })
      .skip(keepCount)
      .select("contestId -_id")
      .lean();

    if (!oldFinished.length) return;

    const oldIds = oldFinished.map((c) => c.contestId);
    await Promise.all([
      Contest.deleteMany({ platform, contestId: { $in: oldIds } }),
      ContestReminder.deleteMany({ platform, contestId: { $in: oldIds } }),
    ]);
  }
}

export default ContestRepository;
