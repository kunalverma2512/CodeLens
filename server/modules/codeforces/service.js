import crypto from "crypto";
import ApiError from "../../utils/ApiError.js";
import logger from "../../utils/logger.js";
import withTransaction from "../../utils/withTransaction.js";
import CodeforcesRepository from "./repository.js";
import {
  cfGetUserInfo,
  cfGetUserRating,
  cfGetUserStatus,
} from "../../utils/codeforcesApi.js";
import {
  analyzeCodeforcesTags,
  classifyConsistency,
} from "../../utils/apexContextCompiler.js";

const DAY_MS = 86_400_000;
const STATUS_PAGE_SIZE = 5000;
const STATUS_INCREMENTAL_PAGE_SIZE = 500;
const STATUS_MAX_PAGES = 5; // Up to 25,000 submissions
const SYNC_STALE_MS = 10 * 60 * 1000;

// ── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Generates a unique 8-char alphanumeric code for surname verification.
 */
const generateVerificationCode = () =>
  crypto.randomBytes(5).toString("hex").toUpperCase().slice(0, 8);

const toUtcDateKey = (ms) => new Date(ms).toISOString().slice(0, 10);

const safeMapKey = (raw) =>
  String(raw).replace(/\./g, "_").replace(/^\$+/, "");

const toPlainObject = (value) => {
  if (!value) return {};
  if (value instanceof Map) return Object.fromEntries(value);
  return typeof value === "object" ? value : {};
};

/**
 * Computes the current UTC streak from a dailyActivity map/object.
 * Starts at today (UTC) if active today, otherwise yesterday (UTC) so a user's
 * streak does not drop to 0 simply because they haven't submitted yet today.
 * Future-dated entries are ignored.
 */
export const computeCurrentStreakFromDailyActivity = (dailyActivity, nowMs = Date.now()) => {
  const activity = toPlainObject(dailyActivity);
  const todayKey = toUtcDateKey(nowMs);
  const yesterdayKey = toUtcDateKey(nowMs - DAY_MS);

  let cursorMs;
  if (activity[todayKey] > 0) {
    cursorMs = nowMs;
  } else if (activity[yesterdayKey] > 0) {
    cursorMs = nowMs - DAY_MS;
  } else {
    return 0;
  }

  let streak = 0;
  // Bound loop to prevent runaway iteration on malformed data
  for (let i = 0; i < 3650; i++) {
    const key = toUtcDateKey(cursorMs);
    if (activity[key] > 0) {
      streak++;
      cursorMs -= DAY_MS;
    } else {
      break;
    }
  }
  return streak;
};

/**
 * Computes the activity heatmap and streak from raw submissions.
 * Returns { dailyActivity, currentStreak, longestStreak }
 */
const computeActivityData = (submissions, nowMs = Date.now()) => {
  const dailyActivity = {};
  const todayKey = toUtcDateKey(nowMs);

  for (const sub of submissions) {
    if (!Number.isFinite(sub?.creationTimeSeconds)) continue;
    const dateKey = toUtcDateKey(sub.creationTimeSeconds * 1000);
    if (dateKey > todayKey) continue;
    dailyActivity[dateKey] = (dailyActivity[dateKey] || 0) + 1;
  }

  const dates = Object.keys(dailyActivity).sort();
  const currentStreak = computeCurrentStreakFromDailyActivity(dailyActivity, nowMs);

  let longestStreak = 0;
  let tempStreak = 0;
  for (let i = 0; i < dates.length; i++) {
    if (i === 0) {
      tempStreak = 1;
    } else {
      const diff = (Date.parse(`${dates[i]}T00:00:00Z`) - Date.parse(`${dates[i - 1]}T00:00:00Z`)) / DAY_MS;
      tempStreak = diff === 1 ? tempStreak + 1 : 1;
    }
    longestStreak = Math.max(longestStreak, tempStreak);
  }

  return { dailyActivity, currentStreak, longestStreak };
};

/**
 * Aggregates full submission array into stats buckets.
 */
const computeStats = (submissions) => {
  const langCounts = new Map();
  const stats = {
    totalSubmissions: submissions.length,
    acceptedSubmissions: 0,
    wrongAnswers: 0,
    timeLimitExceeded: 0,
    runtimeErrors: 0,
    compilationErrors: 0,
    byRating: {},
    byTag: {},
    byVerdict: {},
    byLanguage: [],
    solvedSet: new Set(),
    contestSolvedSet: new Set(),
    practiceSolvedSet: new Set(),
    virtualSolvedSet: new Set(),
  };

  for (const sub of submissions) {
    const verdict = sub?.verdict;

    // Verdict counts (skip missing/queued undefined verdicts)
    if (verdict) {
      const verdictKey = safeMapKey(verdict);
      stats.byVerdict[verdictKey] = (stats.byVerdict[verdictKey] || 0) + 1;
      if (verdict === "OK") stats.acceptedSubmissions++;
      else if (verdict === "WRONG_ANSWER") stats.wrongAnswers++;
      else if (verdict === "TIME_LIMIT_EXCEEDED") stats.timeLimitExceeded++;
      else if (verdict === "RUNTIME_ERROR") stats.runtimeErrors++;
      else if (verdict === "COMPILATION_ERROR") stats.compilationErrors++;
    }

    // Language counts (stored as [{ name, count }] so dotted names like "Node.js" work in MongoDB)
    if (sub?.programmingLanguage) {
      const lang = String(sub.programmingLanguage).trim();
      if (lang) {
        langCounts.set(lang, (langCounts.get(lang) || 0) + 1);
      }
    }

    // Solved problem deduplication (include problemsetName/name when contestId is absent)
    if (verdict === "OK" && sub?.problem) {
      const p = sub.problem;
      const key = p.contestId != null
        ? `${p.contestId}_${p.index || ""}`
        : `${p.problemsetName || "unknown"}_${p.index || ""}_${p.name || ""}`;

      if (!stats.solvedSet.has(key)) {
        stats.solvedSet.add(key);

        // By difficulty rating (bucket <800 explicitly instead of letting Mongoose drop it)
        const r = p.rating;
        if (Number.isFinite(r) && r > 0) {
          const bucket =
            r < 800
              ? "under800"
              : r >= 2500
                ? "2500plus"
                : String(Math.floor(r / 100) * 100);
          stats.byRating[bucket] = (stats.byRating[bucket] || 0) + 1;
        } else {
          stats.byRating["unrated"] = (stats.byRating["unrated"] || 0) + 1;
        }

        // By tag
        for (const tag of p.tags || []) {
          const tagKey = safeMapKey(tag);
          if (tagKey) {
            stats.byTag[tagKey] = (stats.byTag[tagKey] || 0) + 1;
          }
        }
      }

      // Contest vs practice breakdown (independent unique problem sets per mode)
      const pType = sub.author?.participantType;
      if (pType === "CONTESTANT") stats.contestSolvedSet.add(key);
      else if (pType === "PRACTICE") stats.practiceSolvedSet.add(key);
      else if (pType === "VIRTUAL") stats.virtualSolvedSet.add(key);
    }
  }

  stats.byLanguage = Array.from(langCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([name, count]) => ({ name, count }));

  const totalSolved = stats.solvedSet.size;
  const contestVsPractice = {
    contestSolved: stats.contestSolvedSet.size,
    practiceSolved: stats.practiceSolvedSet.size,
    virtualSolved: stats.virtualSolvedSet.size,
  };
  const successRate =
    stats.totalSubmissions > 0
      ? Math.round((stats.acceptedSubmissions / stats.totalSubmissions) * 100)
      : 0;

  delete stats.solvedSet;
  delete stats.contestSolvedSet;
  delete stats.practiceSolvedSet;
  delete stats.virtualSolvedSet;
  return { ...stats, totalSolved, successRate, contestVsPractice };
};

/**
 * Fetches only submissions newer than `lastSubmissionId` when available,
 * falling back to full history pagination on initial sync or handle switch.
 */
export const fetchIncrementalSubmissions = async (
  handle,
  lastSubmissionId = null,
  fetchStatusFn = cfGetUserStatus
) => {
  const isIncremental = Number.isFinite(lastSubmissionId) && lastSubmissionId > 0;
  const pageSize = isIncremental ? STATUS_INCREMENTAL_PAGE_SIZE : STATUS_PAGE_SIZE;
  const collected = [];

  for (let page = 0; page < STATUS_MAX_PAGES; page++) {
    const from = page * pageSize + 1;
    const batch = await fetchStatusFn(handle, from, pageSize);
    if (!Array.isArray(batch) || batch.length === 0) break;

    if (isIncremental) {
      let reachedKnown = false;
      for (const sub of batch) {
        if (Number.isFinite(sub?.id) && sub.id <= lastSubmissionId) {
          reachedKnown = true;
          continue;
        }
        collected.push(sub);
      }
      if (reachedKnown || batch.length < pageSize) break;
    } else {
      collected.push(...batch);
      if (batch.length < pageSize) break;
    }
  }

  return { submissions: collected, isIncremental };
};

// ── Service Class ─────────────────────────────────────────────────────────────

class CodeforcesService {
  /**
   * Step 1: User provides their handle.
   * We verify it exists on CF and generate a surname verification code.
   */
  static async initiateConnection(userId, handle) {
    // 1. Validate handle exists on Codeforces
    let cfUsers;
    try {
      cfUsers = await cfGetUserInfo(handle);
    } catch (err) {
      if (err.isNotFound) {
        throw new ApiError(404, `Codeforces handle "${handle}" not found.`);
      }
      throw new ApiError(503, "Codeforces API is temporarily unavailable. Please try again shortly.");
    }

    if (!Array.isArray(cfUsers) || cfUsers.length !== 1 || !cfUsers[0]?.handle) {
      throw new ApiError(404, `Codeforces handle "${handle}" not found.`);
    }

    const cfUser = cfUsers[0];
    const canonicalHandle = cfUser.handle.toLowerCase();

    // 2. Check handle not already VERIFIED by another CodeLens user
    const existingVerified = await CodeforcesRepository.findVerifiedProfileByHandle(canonicalHandle);
    if (existingVerified && String(existingVerified.user) !== String(userId)) {
      throw new ApiError(
        409,
        "This Codeforces handle is already connected to another account."
      );
    }

    // 3. Generate unique verification code
    const verificationCode = generateVerificationCode();
    const verificationExpiry = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes

    // 4. Save minimal profile as "pending verification"
    await CodeforcesRepository.upsertProfile(userId, {
      user: userId,
      handle: canonicalHandle,
      avatar: cfUser.avatar || "",
      titlePhoto: cfUser.titlePhoto || "",
      firstName: cfUser.firstName,
      lastName: cfUser.lastName,
      rating: cfUser.rating || 0,
      maxRating: cfUser.maxRating || 0,
      rank: cfUser.rank || "unrated",
      maxRank: cfUser.maxRank || "unrated",
      isVerified: false,
      verificationCode,
      verificationExpiry,
    });

    return {
      handle: canonicalHandle,
      verificationCode,
      message: `Set your Codeforces Last Name to "${verificationCode}" and click Verify.`,
      expiresInMinutes: 15,
    };
  }

  /**
   * Step 2: User confirms they updated their surname.
   * Always verifies against the stored pending `profile.handle` — never trusts client handle.
   */
  static async verifyConnection(userId, clientHandle) {
    // 1. Fetch our pending profile
    const profile = await CodeforcesRepository.findProfileByUserId(userId);
    if (!profile || !profile.verificationCode || !profile.handle) {
      throw new ApiError(400, "No pending verification. Please re-initiate connection.");
    }

    if (profile.verificationExpiry && new Date() > profile.verificationExpiry) {
      throw new ApiError(400, "Verification code expired. Please re-initiate connection.");
    }

    const handleToVerify = profile.handle.toLowerCase();

    // Reject client attempts to swap the handle during verification
    if (
      clientHandle !== undefined &&
      clientHandle !== null &&
      String(clientHandle).trim().toLowerCase() !== handleToVerify
    ) {
      throw new ApiError(400, "Handle does not match your pending verification.");
    }

    // Re-check uniqueness before completing verification
    const existingVerified = await CodeforcesRepository.findVerifiedProfileByHandle(handleToVerify);
    if (existingVerified && String(existingVerified.user) !== String(userId)) {
      throw new ApiError(
        409,
        "This Codeforces handle is already connected to another account."
      );
    }

    // 2. Re-fetch strictly the pending handle from Codeforces
    let cfUsers;
    try {
      cfUsers = await cfGetUserInfo(handleToVerify);
    } catch {
      throw new ApiError(502, "Could not contact Codeforces API. Try again.");
    }

    if (!Array.isArray(cfUsers) || cfUsers.length !== 1 || !cfUsers[0]?.handle) {
      throw new ApiError(404, `Codeforces handle "${handleToVerify}" not found.`);
    }

    const cfUser = cfUsers[0];
    const cfLastName = (cfUser.lastName || "").trim().toUpperCase();
    const expected = profile.verificationCode.toUpperCase();

    if (cfLastName !== expected) {
      throw new ApiError(
        400,
        `Verification failed. Your Codeforces Last Name is "${cfUser.lastName || "(empty)"}". Expected "${profile.verificationCode}".`
      );
    }

    const canonicalHandle = cfUser.handle.toLowerCase();

    // 3. Check if switching away from a previously linked different handle
    const existingProfile = await CodeforcesRepository.findProfileByUserId(userId);
    const prevHandle =
      typeof existingProfile?.handle === "string"
        ? existingProfile.handle.toLowerCase()
        : null;
    const isSwitchingHandle = Boolean(prevHandle && prevHandle !== canonicalHandle);

    // 4. Mark verified, clear verification code, persist canonical handle
    try {
      await CodeforcesRepository.upsertProfile(userId, {
        handle: canonicalHandle,
        isVerified: true,
        verificationCode: null,
        verificationExpiry: null,
        syncStatus: "idle",
        syncError: null,
        ...(isSwitchingHandle ? { lastSubmissionId: null } : {}),
      });
    } catch (err) {
      if (err?.code === 11000) {
        throw new ApiError(409, "This Codeforces handle is already connected to another account.");
      }
      throw err;
    }

    // Purge old handle's submissions & rating history so two accounts never mix
    if (isSwitchingHandle) {
      await Promise.all([
        CodeforcesRepository.deleteSubmissionsByUserId(userId),
        CodeforcesRepository.deleteRatingHistoryByUserId(userId),
      ]);
    }

    // 5. Update user handle
    await CodeforcesRepository.setUserCodeforcesHandle(userId, canonicalHandle);

    // 6. Trigger background full sync (sequentially, reusing prefetched cfUser)
    CodeforcesService.syncUserData(userId, canonicalHandle, { prefetchedUser: cfUser }).catch((err) =>
      logger.error({ err, userId: String(userId) }, "Codeforces background sync failed")
    );

    return {
      message: "Codeforces account connected successfully! Data is syncing in the background.",
      handle: canonicalHandle,
      isVerified: true,
    };
  }

  /**
   * Full data sync: fetch submissions, rating history, and update stats.
   * Uses an atomic DB sync lock and sequential CF API calls to respect 1 req/2s.
   */
  static async syncUserData(userId, handle, { prefetchedUser = null } = {}) {
    const lockedProfile = await CodeforcesRepository.acquireSyncLock(userId, SYNC_STALE_MS);
    if (!lockedProfile) {
      return { message: "Sync skipped (already running or account disconnected)." };
    }

    const targetHandle = lockedProfile.handle || String(handle).toLowerCase();

    try {
      // 1. Fetch sequentially (global queue in codeforcesApi also enforces >=2.1s spacing)
      let cfUser = prefetchedUser;
      if (!cfUser) {
        const cfUsers = await cfGetUserInfo(targetHandle);
        if (!Array.isArray(cfUsers) || cfUsers.length !== 1 || !cfUsers[0]?.handle) {
          throw new ApiError(404, `Codeforces handle "${targetHandle}" not found.`);
        }
        cfUser = cfUsers[0];
      }

      const ratingHistory = await cfGetUserRating(targetHandle);
      const { submissions: fetchedSubmissions, isIncremental } = await fetchIncrementalSubmissions(
        targetHandle,
        lockedProfile.lastSubmissionId
      );

      // Abort writes if the user disconnected while CF API calls were in flight
      const stillVerified = await CodeforcesRepository.findVerifiedProfileByUserId(userId);
      if (!stillVerified) {
        return { message: "Sync aborted (account disconnected)." };
      }

      const safeFetched = Array.isArray(fetchedSubmissions) ? fetchedSubmissions : [];
      const safeRatingHistory = Array.isArray(ratingHistory) ? ratingHistory : [];

      // 2. Persist only newly fetched submissions (batched upsert so updated verdicts persist)
      const submissionDocs = safeFetched
        .filter((sub) => Number.isFinite(sub?.id) && Number.isFinite(sub?.creationTimeSeconds))
        .map((sub) => ({
          user: userId,
          submissionId: sub.id,
          contestId: sub.contestId,
          creationTimeSeconds: sub.creationTimeSeconds,
          relativeTimeSeconds: sub.relativeTimeSeconds,
          problem: sub.problem,
          programmingLanguage: sub.programmingLanguage,
          verdict: sub.verdict,
          testset: sub.testset,
          passedTestCount: sub.passedTestCount,
          timeConsumedMillis: sub.timeConsumedMillis,
          memoryConsumedBytes: sub.memoryConsumedBytes,
          points: sub.points,
          author: sub.author
            ? {
                participantType: sub.author.participantType,
                ghost: sub.author.ghost,
                room: sub.author.room,
                startTimeSeconds: sub.author.startTimeSeconds,
              }
            : undefined,
        }));

      if (submissionDocs.length > 0) {
        await CodeforcesRepository.bulkUpsertSubmissions(submissionDocs);
      }

      // Compute stats from full stored history when syncing incrementally
      let statsSubmissions = safeFetched;
      if (isIncremental && typeof CodeforcesRepository.getSubmissionsForStats === "function") {
        const storedSubs = await CodeforcesRepository.getSubmissionsForStats(userId);
        if (Array.isArray(storedSubs) && storedSubs.length > 0) {
          statsSubmissions = storedSubs;
        }
      }

      const maxNewSubId = submissionDocs.reduce(
        (max, doc) => (doc.submissionId > max ? doc.submissionId : max),
        Number.isFinite(lockedProfile.lastSubmissionId) ? lockedProfile.lastSubmissionId : 0
      );
      const nextLastSubmissionId = maxNewSubId > 0 ? maxNewSubId : lockedProfile.lastSubmissionId || null;

      // 3. Compute stats & activity
      const stats = computeStats(statsSubmissions);
      const activityData = computeActivityData(statsSubmissions);

      // 4. Contest participation stats
      stats.contestsParticipated = safeRatingHistory.length;
      if (safeRatingHistory.length > 0) {
        const ranks = safeRatingHistory.map((r) => r.rank).filter(Boolean);
        stats.bestRank = ranks.length ? Math.min(...ranks) : null;
        stats.worstRank = ranks.length ? Math.max(...ranks) : null;
      }

      // 5. Persist rating history (batched upsert with $set so re-rated contests persist)
      const canonicalHandle = cfUser.handle.toLowerCase();
      const ratingDocs = safeRatingHistory.map((r) => ({
        user: userId,
        handle: canonicalHandle,
        contestId: r.contestId,
        contestName: r.contestName,
        rank: r.rank,
        ratingUpdateTimeSeconds: r.ratingUpdateTimeSeconds,
        oldRating: r.oldRating,
        newRating: r.newRating,
        ratingChange: r.newRating - r.oldRating,
      }));

      await CodeforcesRepository.bulkUpsertRatingHistory(ratingDocs);

      // 6. Final check before updating profile (never upsert after disconnect)
      const updated = await CodeforcesRepository.updateVerifiedProfile(userId, {
        handle: canonicalHandle,
        email: cfUser.email,
        firstName: cfUser.firstName,
        lastName: cfUser.lastName,
        country: cfUser.country,
        city: cfUser.city,
        organization: cfUser.organization,
        contribution: cfUser.contribution || 0,
        rank: cfUser.rank || "unrated",
        rating: cfUser.rating || 0,
        maxRank: cfUser.maxRank || "unrated",
        maxRating: cfUser.maxRating || 0,
        lastOnlineTimeSeconds: cfUser.lastOnlineTimeSeconds,
        registrationTimeSeconds: cfUser.registrationTimeSeconds,
        friendOfCount: cfUser.friendOfCount || 0,
        avatar: cfUser.avatar || "",
        titlePhoto: cfUser.titlePhoto || "",
        stats: {
          ...stats,
          dailyActivity: activityData.dailyActivity,
          currentStreak: activityData.currentStreak,
          longestStreak: activityData.longestStreak,
        },
        syncStatus: "success",
        syncError: null,
        syncStartedAt: null,
        lastSubmissionId: nextLastSubmissionId,
        lastSyncedAt: new Date(),
      });

      if (!updated) {
        // Account was disconnected while bulk upserts were running — clean up orphaned records
        await Promise.all([
          CodeforcesRepository.deleteSubmissionsByUserId(userId),
          CodeforcesRepository.deleteRatingHistoryByUserId(userId),
        ]).catch((cleanErr) =>
          logger.error({ err: cleanErr, userId: String(userId) }, "Failed to clean orphaned CF sync rows")
        );
        return { message: "Sync aborted (account disconnected)." };
      }

      if (typeof CodeforcesRepository.clearDashboardSummary === "function") {
        await CodeforcesRepository.clearDashboardSummary(userId).catch((clearErr) =>
          logger.error({ err: clearErr, userId: String(userId) }, "Failed to clear dashboard summary after CF sync")
        );
      }

      return { message: "Sync complete." };
    } catch (err) {
      await CodeforcesRepository.updateSyncStatus(userId, "failed", err.message).catch((updateErr) =>
        logger.error({ err: updateErr, userId: String(userId) }, "Failed to update CF sync failure status")
      );
      throw err;
    }
  }

  /**
   * Get the full stored profile for a user (with live-computed currentStreak).
   */
  static async getProfile(userId) {
    const profile = await CodeforcesRepository.findProfileByUserId(userId);
    if (!profile) {
      return { connected: false };
    }
    if (!profile.isVerified) {
      return {
        connected: false,
        pendingVerification: true,
        handle: profile.handle,
        verificationCode: profile.verificationCode,
      };
    }

    const plainProfile = profile.toObject ? profile.toObject() : profile;
    if (plainProfile.stats?.dailyActivity) {
      plainProfile.stats.currentStreak = computeCurrentStreakFromDailyActivity(
        plainProfile.stats.dailyActivity
      );
    }

    return { connected: true, profile: plainProfile };
  }

  /**
   * Get rating history for charting.
   */
  static async getRatingHistory(userId) {
    const profile = await CodeforcesRepository.findProfileByUserId(userId);
    if (!profile || !profile.isVerified) {
      return [];
    }
    return CodeforcesRepository.getRatingHistory(userId);
  }

  /**
   * Get recent submissions (legacy array helper).
   */
  static async getRecentSubmissions(userId, count = 20) {
    const profile = await CodeforcesRepository.findProfileByUserId(userId);
    if (!profile || !profile.isVerified) {
      return [];
    }
    return CodeforcesRepository.getRecentSubmissions(userId, count);
  }

  /**
   * Get paginated submissions with optional verdict/tag filters.
   */
  static async getRecentSubmissionsPaginated(
    userId,
    { page = 1, limit = 20, verdict, tag } = {}
  ) {
    const safePage = Number.isFinite(page) && page > 0 ? Math.floor(page) : 1;
    const safeLimit = Number.isFinite(limit) && limit > 0 ? Math.min(Math.floor(limit), 100) : 20;
    const skip = (safePage - 1) * safeLimit;

    const profile = await CodeforcesRepository.findProfileByUserId(userId);
    if (!profile || !profile.isVerified) {
      return {
        submissions: [],
        pagination: { page: safePage, limit: safeLimit, total: 0, totalPages: 0, hasMore: false },
      };
    }

    const filter = {};
    if (verdict) filter.verdict = { $eq: String(verdict) };
    if (tag) filter["problem.tags"] = { $eq: String(tag) };

    const [submissions, total] = await Promise.all([
      CodeforcesRepository.getSubmissions(userId, { limit: safeLimit, skip, verdict, tag }),
      CodeforcesRepository.countSubmissions(userId, filter),
    ]);
    const totalPages = total > 0 ? Math.ceil(total / safeLimit) : 0;

    return {
      submissions,
      pagination: {
        page: safePage,
        limit: safeLimit,
        total,
        totalPages,
        hasMore: skip + submissions.length < total,
      },
    };
  }

  /**
   * Manual data refresh trigger.
   */
  static async refreshData(userId) {
    const profile = await CodeforcesRepository.findProfileByUserId(userId);
    if (!profile || !profile.isVerified) {
      throw new ApiError(400, "Connect and verify your Codeforces account first.");
    }

    if (profile.syncStatus === "syncing") {
      const startedAt = profile.syncStartedAt ? new Date(profile.syncStartedAt).getTime() : 0;
      if (Date.now() - startedAt < SYNC_STALE_MS) {
        throw new ApiError(429, "A sync is already in progress. Please wait.");
      }
    }

    const lastSync = profile.lastSyncedAt;
    if (lastSync) {
      const minutesSince = (Date.now() - lastSync.getTime()) / 60_000;
      if (minutesSince < 5) {
        throw new ApiError(
          429,
          `Data was synced ${Math.round(minutesSince)} minute(s) ago. Please wait before refreshing.`
        );
      }
    }

    // Kick off async sync
    CodeforcesService.syncUserData(userId, profile.handle).catch((err) =>
      logger.error({ err, userId: String(userId) }, "Codeforces background sync failed")
    );

    return { message: "Sync started. Refresh in a few seconds." };
  }

  /**
   * Disconnect Codeforces account.
   */
  static async disconnect(userId) {
    await withTransaction(async () => {
      await Promise.all([
        CodeforcesRepository.deleteProfileByUserId(userId),
        CodeforcesRepository.deleteSubmissionsByUserId(userId),
        CodeforcesRepository.deleteRatingHistoryByUserId(userId),
        CodeforcesRepository.clearUserCodeforcesHandle(userId),
      ]);
    });
    return { message: "Codeforces account disconnected." };
  }

  /**
   * Get the dashboard summary widget data — lightweight (with live currentStreak).
   */
  static async getDashboardSummary(userId) {
    const profile = await CodeforcesRepository.findProfileByUserId(userId);
    if (!profile || !profile.isVerified) {
      return { connected: false };
    }

    const currentStreak = profile.stats?.dailyActivity
      ? computeCurrentStreakFromDailyActivity(profile.stats.dailyActivity)
      : (profile.stats?.currentStreak || 0);

    return {
      connected: true,
      handle: profile.handle,
      rating: profile.rating,
      maxRating: profile.maxRating,
      rank: profile.rank,
      maxRank: profile.maxRank,
      totalSolved: profile.stats?.totalSolved || 0,
      contestsParticipated: profile.stats?.contestsParticipated || 0,
      currentStreak,
      longestStreak: profile.stats?.longestStreak || 0,
      lastSyncedAt: profile.lastSyncedAt,
      syncStatus: profile.syncStatus,
      avatar: profile.avatar,
    };
  }

  /**
   * Exposes richer Codeforces analytics (tag decay, 30-day consistency,
   * contest-vs-practice split) previously locked inside APEX prompts.
   */
  static async getAnalytics(userId) {
    const profile = await CodeforcesRepository.findVerifiedProfileByUserId(userId);
    if (!profile) {
      return { connected: false };
    }

    const lastSolvedByTag =
      typeof CodeforcesRepository.getTagLastSolvedMap === "function"
        ? await CodeforcesRepository.getTagLastSolvedMap(profile.user || userId)
        : {};
    const dailyActivity = toPlainObject(profile.stats?.dailyActivity);

    return {
      connected: true,
      handle: profile.handle,
      tagDecay: analyzeCodeforcesTags(profile.stats?.byTag, lastSolvedByTag),
      consistencyType: classifyConsistency(dailyActivity),
      contestVsPractice: profile.stats?.contestVsPractice || {
        contestSolved: 0,
        practiceSolved: 0,
        virtualSolved: 0,
      },
      currentStreak: computeCurrentStreakFromDailyActivity(dailyActivity),
      longestStreak: profile.stats?.longestStreak || 0,
      lastSyncedAt: profile.lastSyncedAt || null,
    };
  }

  // Test helpers (pure computation)
  static _testComputeStats(submissions) {
    return computeStats(submissions);
  }

  static _testComputeActivityData(submissions, nowMs) {
    return computeActivityData(submissions, nowMs);
  }
}

export default CodeforcesService;
