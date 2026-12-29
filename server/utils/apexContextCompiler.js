import CodeforcesProfile from "../models/CodeforcesProfile.js";
import CodeforcesSubmission from "../models/CodeforcesSubmission.js";
import CodeforcesRatingHistory from "../models/CodeforcesRatingHistory.js";
import GithubData from "../models/GithubData.js";
import User from "../models/User.js";
import ContestRepository from "../modules/contests/repository.js";
import GitHubService, { hydrateGithubDashboard } from "../modules/github/service.js";
import { computeCurrentStreakFromDailyActivity } from "../modules/codeforces/service.js";

// ─── Constants ────────────────────────────────────────────────────────────────

const NOW_SECONDS = () => Math.floor(Date.now() / 1000);
const SECONDS_PER_DAY = 86400;
const MIN_TAG_SOLVES_FOR_DECAY = 3;
const GITHUB_ON_DEMAND_TIMEOUT_MS = 6000;

// ─── Internal helpers ─────────────────────────────────────────────────────────

/**
 * Strips ASCII control characters, collapses whitespace, neutralizes
 * `<user_telemetry>` boundary tags, and caps length for safe prompt inclusion.
 */
export function sanitizeTelemetryText(value, maxLen = 160) {
  if (value === null || value === undefined) return "";
  const raw = String(value);
  let cleaned = "";
  for (let i = 0; i < raw.length; i++) {
    const code = raw.charCodeAt(i);
    if (
      (code >= 0 && code <= 8) ||
      code === 11 ||
      code === 12 ||
      (code >= 14 && code <= 31) ||
      code === 127
    ) {
      continue;
    }
    cleaned += raw[i];
  }
  return cleaned
    .replace(/\s+/g, " ")
    .replace(/<\/?user_telemetry\b[^>]*>/gi, "[redacted]")
    .trim()
    .slice(0, maxLen);
}

function toPlainObject(value) {
  if (!value) return {};
  if (value instanceof Map) return Object.fromEntries(value);
  return typeof value === "object" ? value : {};
}

function daysSince(unixSeconds) {
  if (!Number.isFinite(unixSeconds) || unixSeconds <= 0) return null;
  return Math.max(0, Math.floor((NOW_SECONDS() - unixSeconds) / SECONDS_PER_DAY));
}

function daysSinceDate(date) {
  if (!date) return null;
  const ms = new Date(date).getTime();
  if (!Number.isFinite(ms)) return null;
  return Math.max(0, Math.floor((Date.now() - ms) / (1000 * SECONDS_PER_DAY)));
}

function formatTimeUntil(unixSeconds) {
  if (!Number.isFinite(unixSeconds)) return "unknown";
  const diffSeconds = unixSeconds - NOW_SECONDS();
  if (diffSeconds <= 0) return "in progress";
  const hours = Math.floor(diffSeconds / 3600);
  if (hours < 24) return `in ${Math.max(1, hours)}h`;
  const days = Math.floor(hours / 24);
  const remHours = hours % 24;
  return remHours > 0 ? `in ${days}d ${remHours}h` : `in ${days}d`;
}

function computeDecayScore(totalSolved, daysSinceLastSolve) {
  if (!daysSinceLastSolve && daysSinceLastSolve !== 0) return null;
  return parseFloat((totalSolved / (1 + daysSinceLastSolve)).toFixed(3));
}

export function classifyConsistency(dailyActivity) {
  if (!dailyActivity || typeof dailyActivity !== "object") return "unknown";

  const thirtyDaysAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;
  const recentDays = Object.entries(dailyActivity)
    .filter(([dateStr]) => {
      const ts = Date.parse(dateStr);
      return Number.isFinite(ts) && ts >= thirtyDaysAgo;
    })
    .map(([, count]) => Number(count) || 0);

  if (recentDays.length === 0) return "inactive";

  const activeDays = recentDays.filter((c) => c > 0).length;
  const totalSubmissions = recentDays.reduce((a, b) => a + b, 0);
  const avgPerActiveDay = activeDays > 0 ? totalSubmissions / activeDays : 0;

  if (activeDays < 5) return "inactive";
  if (activeDays >= 18) return "steady";
  if (avgPerActiveDay > 8 && activeDays < 12) return "binge";
  return "moderate";
}

function computeRatingTrajectory(recentContests) {
  if (!recentContests || recentContests.length < 2) return "insufficient_data";

  const last3 = recentContests.slice(0, 3);
  const changes = last3.map((c) => (c.newRating ?? 0) - (c.oldRating ?? 0));
  const netChange = changes.reduce((a, b) => a + b, 0);

  if (netChange > 50) return "improving";
  if (netChange < -50) return "declining";
  return "stagnant";
}

function parseTopLanguages(rawByLang) {
  let entries;
  if (Array.isArray(rawByLang)) {
    entries = rawByLang.map((item) => [item?.name, Number(item?.count) || 0]);
  } else {
    entries = Object.entries(toPlainObject(rawByLang)).map(([name, count]) => [
      name,
      Number(count) || 0,
    ]);
  }

  return entries
    .filter(([name, count]) => typeof name === "string" && name.trim() && count > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, count]) => ({ name: sanitizeTelemetryText(name, 40), count }));
}

function parseByRating(rawByRating) {
  const obj = toPlainObject(rawByRating);
  return Object.entries(obj)
    .filter(([, count]) => Number(count) > 0)
    .sort(([a], [b]) => {
      if (a === "unrated") return 1;
      if (b === "unrated") return -1;
      return parseInt(a, 10) - parseInt(b, 10);
    })
    .map(([bucket, count]) => ({
      rating: bucket === "2500plus" ? "2500+" : bucket,
      count: Number(count),
    }));
}

function extractRepoFromUrl(url) {
  if (!url || typeof url !== "string") return null;
  const parts = url.split("/").filter(Boolean);
  if (parts.length < 2) return null;
  return `${parts[parts.length - 2]}/${parts[parts.length - 1]}`;
}

function problemKey(problem) {
  if (!problem) return null;
  if (problem.contestId && problem.index) return `${problem.contestId}-${problem.index}`;
  if (problem.name) return `name:${problem.name}`;
  return null;
}

/**
 * Analyzes Codeforces tags for both overview (`topTags`) and decay ranking
 * (`strongest5Tags` / `rustiest5Tags`) with zero overlap between strong and rusty.
 */
export function analyzeCodeforcesTags(byTagRaw, lastSolvedByTag = {}) {
  const tagMap = toPlainObject(byTagRaw);
  const allEntries = Object.entries(tagMap)
    .map(([tag, count]) => [sanitizeTelemetryText(tag, 40), Number(count) || 0])
    .filter(([tag, count]) => tag && count > 0);

  // Never drop tags with 1-2 solves from overview so early-stage users still show topics
  const topTags = [...allEntries]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([tag, totalSolved]) => ({ tag, totalSolved }));

  const eligibleWithMin3 = allEntries.filter(([, count]) => count >= MIN_TAG_SOLVES_FOR_DECAY);
  const threshold = eligibleWithMin3.length >= 3 ? MIN_TAG_SOLVES_FOR_DECAY : 1;
  const decayEntries = threshold === MIN_TAG_SOLVES_FOR_DECAY ? eligibleWithMin3 : allEntries;

  const ranked = decayEntries
    .map(([tag, totalSolved]) => {
      const lastSolvedSeconds = lastSolvedByTag[tag] ?? null;
      const daysSinceLast = lastSolvedSeconds ? daysSince(lastSolvedSeconds) : 999;
      const decayScore = computeDecayScore(totalSolved, daysSinceLast) ?? 0;
      const status =
        decayScore > 1.0 ? "fresh" : decayScore > 0.2 ? "rusty" : "forgotten";
      return { tag, totalSolved, daysSinceLastSolve: daysSinceLast, decayScore, status };
    })
    .sort((a, b) => b.decayScore - a.decayScore);

  const n = ranked.length;
  let strongestCount = Math.min(5, n);
  if (n <= 5) {
    const freshOrMid = ranked.filter((t) => t.decayScore >= 0.2).length;
    const halfCount = Math.ceil(n / 2);
    strongestCount = n <= 1 ? n : Math.min(halfCount, Math.max(freshOrMid, 1));
  }

  const strongest5Tags = ranked.slice(0, strongestCount).map(({ tag, totalSolved, decayScore }) => ({
    tag,
    totalSolved,
    decayScore,
  }));
  const strongSet = new Set(strongest5Tags.map((t) => t.tag));

  const rustiest5Tags = ranked
    .filter((t) => !strongSet.has(t.tag))
    .sort((a, b) => a.decayScore - b.decayScore)
    .slice(0, 5);

  return { topTags, strongest5Tags, rustiest5Tags };
}

async function fetchGithubWithTimeout(userId, fetchFn) {
  let timer;
  try {
    const timeoutPromise = new Promise((_, reject) => {
      timer = setTimeout(() => {
        const err = new Error("GitHub on-demand sync timed out");
        err.code = "ETIMEDOUT";
        reject(err);
      }, GITHUB_ON_DEMAND_TIMEOUT_MS);
    });
    return await Promise.race([fetchFn(userId), timeoutPromise]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

// ─── Main exported function ───────────────────────────────────────────────────

/**
 * compileUserContext(userId, options?)
 *
 * Reads all available data from MongoDB (plus a safe on-demand GitHub sync
 * fallback when connected with no cached document) and returns:
 *   { raw, promptBlock }
 */
export async function compileUserContext(userId, options = {}) {
  const fetchGithubDashboard =
    typeof options.fetchGithubDashboard === "function"
      ? options.fetchGithubDashboard
      : (id) => GitHubService.getDashboard(id);

  // ── 1. Parallel fetch of all data sources ──────────────────────────────────
  const [user, cfProfile, recentContests, initialGithubDoc, upcomingContests, reminderContests] =
    await Promise.all([
      User.findById(userId)
        .select("name email profile handles goals activity createdAt oauth.github.id oauth.github.username")
        .lean(),
      CodeforcesProfile.findOne({ user: userId }).lean(),
      CodeforcesRatingHistory.find({ user: userId })
        .sort({ ratingUpdateTimeSeconds: -1 })
        .limit(5)
        .lean(),
      GithubData.findOne({ userId }).lean(),
      ContestRepository.getUpcomingContests("codeforces").catch(() => []),
      ContestRepository.getActiveReminderContests(userId, "codeforces").catch(() => []),
    ]);

  if (!user) throw new Error(`User not found: ${userId}`);

  // ── 1b. Safe on-demand GitHub sync fallback if connected but unsynced ──────
  let githubDoc = initialGithubDoc;
  let githubStatus = {
    connected: Boolean(user.oauth?.github?.id),
    username: sanitizeTelemetryText(user.oauth?.github?.username || user.handles?.github || "", 60) || null,
    state: user.oauth?.github?.id ? "synced" : "not_connected",
  };

  if (user.oauth?.github?.id && !githubDoc?.data) {
    try {
      const synced = await fetchGithubWithTimeout(userId, fetchGithubDashboard);
      if (synced) {
        githubDoc = {
          data: synced,
          lastSyncedAt: synced.lastSyncedAt || new Date(),
        };
        githubStatus.state = "synced";
      } else {
        githubStatus.state = "sync_pending";
      }
    } catch (err) {
      if (err?.statusCode === 401) {
        githubStatus.state = "token_expired";
      } else {
        console.warn(`[APEX Context] On-demand GitHub fallback skipped: ${err?.message}`);
        githubStatus.state = "sync_pending";
      }
    }
  }

  // ── 2. Codeforces analysis ─────────────────────────────────────────────────
  let cfContext = null;
  let cfStatus = { state: "not_connected", handle: null };

  if (cfProfile && !cfProfile.isVerified) {
    cfStatus = {
      state: "pending_verification",
      handle: sanitizeTelemetryText(cfProfile.handle, 40),
    };
  } else if (cfProfile?.isVerified) {
    cfStatus = {
      state: "verified",
      handle: sanitizeTelemetryText(cfProfile.handle, 40),
    };

    const cfUserObjId = cfProfile.user;

    // Replace unbounded full-collection scan with MongoDB aggregation + bounded recent queries
    const [tagLastSolvedRows, recentSolvedRows, recentFailedRows] = await Promise.all([
      CodeforcesSubmission.aggregate([
        {
          $match: {
            user: cfUserObjId,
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
      ]),
      CodeforcesSubmission.find(
        { user: cfUserObjId, verdict: "OK" },
        {
          "problem.name": 1,
          "problem.rating": 1,
          "problem.tags": 1,
          "problem.contestId": 1,
          "problem.index": 1,
          creationTimeSeconds: 1,
          _id: 0,
        }
      )
        .sort({ creationTimeSeconds: -1 })
        .limit(20)
        .lean(),
      CodeforcesSubmission.find(
        {
          user: cfUserObjId,
          verdict: {
            $in: ["WRONG_ANSWER", "TIME_LIMIT_EXCEEDED", "RUNTIME_ERROR", "MEMORY_LIMIT_EXCEEDED"],
          },
        },
        {
          "problem.name": 1,
          "problem.rating": 1,
          "problem.tags": 1,
          "problem.contestId": 1,
          "problem.index": 1,
          verdict: 1,
          creationTimeSeconds: 1,
          _id: 0,
        }
      )
        .sort({ creationTimeSeconds: -1 })
        .limit(20)
        .lean(),
    ]);

    const lastSolvedByTag = {};
    for (const row of tagLastSolvedRows || []) {
      if (row?._id) {
        lastSolvedByTag[sanitizeTelemetryText(row._id, 40)] = row.lastSolvedSeconds;
      }
    }

    const recentSolvedProblems = [];
    const seenSolvedKeys = new Set();
    for (const sub of recentSolvedRows || []) {
      const key = problemKey(sub.problem);
      if (!key || seenSolvedKeys.has(key)) continue;
      seenSolvedKeys.add(key);
      recentSolvedProblems.push({
        name: sanitizeTelemetryText(sub.problem?.name, 80),
        rating: sub.problem?.rating ?? null,
        tags: (sub.problem?.tags ?? []).slice(0, 3).map((t) => sanitizeTelemetryText(t, 30)),
        daysAgo: daysSince(sub.creationTimeSeconds),
      });
      if (recentSolvedProblems.length >= 8) break;
    }

    const candidateFailedKeys = new Set();
    const candidateFailedNames = [];
    for (const sub of recentFailedRows || []) {
      const key = problemKey(sub.problem);
      if (!key || seenSolvedKeys.has(key) || candidateFailedKeys.has(key)) continue;
      candidateFailedKeys.add(key);
      if (typeof sub.problem?.name === "string" && sub.problem.name.trim()) {
        candidateFailedNames.push(sub.problem.name);
      }
    }

    // Check whether any recently failed problem was actually solved earlier than the last 20 ACs
    if (candidateFailedNames.length > 0) {
      const previouslySolvedRows = await CodeforcesSubmission.find(
        {
          user: cfUserObjId,
          verdict: "OK",
          "problem.name": { $in: candidateFailedNames },
        },
        {
          "problem.contestId": 1,
          "problem.problemsetName": 1,
          "problem.index": 1,
          "problem.name": 1,
          _id: 0,
        }
      ).lean();

      for (const solvedSub of previouslySolvedRows || []) {
        const solvedKey = problemKey(solvedSub.problem);
        if (solvedKey) seenSolvedKeys.add(solvedKey);
      }
    }

    const recentFailedProblems = [];
    const seenFailedKeys = new Set();
    for (const sub of recentFailedRows || []) {
      const key = problemKey(sub.problem);
      if (!key || seenSolvedKeys.has(key) || seenFailedKeys.has(key)) continue;
      seenFailedKeys.add(key);
      recentFailedProblems.push({
        name: sanitizeTelemetryText(sub.problem?.name, 80),
        rating: sub.problem?.rating ?? null,
        verdict: sanitizeTelemetryText(sub.verdict, 25),
        tags: (sub.problem?.tags ?? []).slice(0, 3).map((t) => sanitizeTelemetryText(t, 30)),
        daysAgo: daysSince(sub.creationTimeSeconds),
      });
      if (recentFailedProblems.length >= 5) break;
    }

    const { topTags, strongest5Tags, rustiest5Tags } = analyzeCodeforcesTags(
      cfProfile.stats?.byTag,
      lastSolvedByTag
    );

    const dailyActivityRaw = toPlainObject(cfProfile.stats?.dailyActivity);
    const liveCurrentStreak = computeCurrentStreakFromDailyActivity(dailyActivityRaw);
    const consistencyType = classifyConsistency(dailyActivityRaw);
    const trajectory = computeRatingTrajectory(recentContests);

    cfContext = {
      handle: sanitizeTelemetryText(cfProfile.handle, 40),
      country: sanitizeTelemetryText(cfProfile.country, 50) || null,
      city: sanitizeTelemetryText(cfProfile.city, 50) || null,
      organization: sanitizeTelemetryText(cfProfile.organization, 80) || null,
      currentRating: cfProfile.rating ?? 0,
      rank: sanitizeTelemetryText(cfProfile.rank, 30) || "unrated",
      peakRating: cfProfile.maxRating ?? 0,
      peakRank: sanitizeTelemetryText(cfProfile.maxRank, 30) || "unrated",
      totalSolved: cfProfile.stats?.totalSolved ?? 0,
      totalSubmissions: cfProfile.stats?.totalSubmissions ?? 0,
      acceptedSubmissions: cfProfile.stats?.acceptedSubmissions ?? 0,
      wrongAnswers: cfProfile.stats?.wrongAnswers ?? 0,
      timeLimitExceeded: cfProfile.stats?.timeLimitExceeded ?? 0,
      runtimeErrors: cfProfile.stats?.runtimeErrors ?? 0,
      compilationErrors: cfProfile.stats?.compilationErrors ?? 0,
      acceptanceRate: cfProfile.stats?.successRate ?? 0,
      contestsParticipated: cfProfile.stats?.contestsParticipated ?? 0,
      bestContestRank: cfProfile.stats?.bestRank ?? null,
      currentStreak: liveCurrentStreak,
      longestStreak: cfProfile.stats?.longestStreak ?? 0,
      consistencyType,
      ratingTrajectory: trajectory,
      byRating: parseByRating(cfProfile.stats?.byRating),
      topLanguages: parseTopLanguages(cfProfile.stats?.byLanguage),
      lastContests: (recentContests || []).slice(0, 5).map((c) => ({
        name: sanitizeTelemetryText(c.contestName, 55),
        rank: c.rank,
        oldRating: c.oldRating,
        newRating: c.newRating,
        change: (c.newRating ?? 0) - (c.oldRating ?? 0),
      })),
      topTags,
      rustiest5Tags,
      strongest5Tags,
      recentSolvedProblems,
      recentFailedProblems,
      syncStatus: cfProfile.syncStatus || "idle",
      syncError: cfProfile.syncStatus === "failed" ? sanitizeTelemetryText(cfProfile.syncError, 120) : null,
      lastSyncedAt: cfProfile.lastSyncedAt,
    };
  }

  // ── 3. GitHub analysis ─────────────────────────────────────────────────────
  let githubContext = null;

  if (githubDoc?.data) {
    const gh = hydrateGithubDashboard(githubDoc.data);
    const metrics = gh.metrics ?? {};
    const profile = gh.profile ?? {};

    // Top languages by code bytes (with % share), fallback to metrics.langBreakdown (repo counts)
    let topLanguages = [];
    if (Array.isArray(gh.langByBytes) && gh.langByBytes.length > 0) {
      const totalBytes = gh.langByBytes.reduce((sum, l) => sum + (Number(l?.bytes) || 0), 0);
      topLanguages = gh.langByBytes.slice(0, 8).map((l) => {
        const bytes = Number(l?.bytes) || 0;
        const pct = totalBytes > 0 ? Math.round((bytes / totalBytes) * 100) : null;
        return {
          name: sanitizeTelemetryText(l?.name, 40),
          sharePct: pct,
          repoCount: null,
        };
      });
    } else if (Array.isArray(metrics.langBreakdown) && metrics.langBreakdown.length > 0) {
      topLanguages = metrics.langBreakdown.slice(0, 8).map((l) => ({
        name: sanitizeTelemetryText(l?.name, 40),
        sharePct: null,
        repoCount: Number(l?.count) || 0,
      }));
    }

    const lastPushedDate = gh.recentlyPushed?.[0]?.pushed_at ?? null;
    const daysSinceCommit = lastPushedDate ? daysSinceDate(lastPushedDate) : null;

    let githubHealth = "unknown";
    if (daysSinceCommit !== null) {
      if (daysSinceCommit <= 3) githubHealth = "very_active";
      else if (daysSinceCommit <= 10) githubHealth = "active";
      else if (daysSinceCommit <= 30) githubHealth = "moderate";
      else githubHealth = "inactive";
    }

    const topRepos = (gh.topByStars ?? []).slice(0, 5).map((r) => ({
      name: sanitizeTelemetryText(r.name, 60),
      language: sanitizeTelemetryText(r.language, 30) || null,
      stars: r.stargazers_count ?? 0,
      forks: r.forks_count ?? 0,
      description: sanitizeTelemetryText(r.description, 90) || null,
      topics: (r.topics ?? []).slice(0, 5).map((t) => sanitizeTelemetryText(t, 30)).filter(Boolean),
    }));

    const recentRepos = (gh.recentlyPushed ?? []).slice(0, 5).map((r) => ({
      name: sanitizeTelemetryText(r.name, 60),
      language: sanitizeTelemetryText(r.language, 30) || null,
      pushedAt: r.pushed_at ?? null,
      stars: r.stargazers_count ?? 0,
      description: sanitizeTelemetryText(r.description, 80) || null,
      topics: (r.topics ?? []).slice(0, 4).map((t) => sanitizeTelemetryText(t, 30)).filter(Boolean),
    }));

    const topCommitRepos = [...(gh.contributions?.commitContributionsByRepository ?? [])]
      .sort((a, b) => (b.contributions?.totalCount ?? 0) - (a.contributions?.totalCount ?? 0))
      .slice(0, 5)
      .map((entry) => ({
        repo: sanitizeTelemetryText(entry.repository?.nameWithOwner, 80),
        language: sanitizeTelemetryText(entry.repository?.primaryLanguage?.name, 30) || null,
        commits: entry.contributions?.totalCount ?? 0,
      }))
      .filter((entry) => entry.repo && entry.commits > 0);

    const recentMergedPRs = (gh.prs?.items ?? []).slice(0, 5).map((pr) => ({
      title: sanitizeTelemetryText(pr.title, 80),
      repo: sanitizeTelemetryText(extractRepoFromUrl(pr.repository_url), 80) || null,
    }));

    githubContext = {
      username: sanitizeTelemetryText(profile.login || githubStatus.username, 60) || null,
      name: sanitizeTelemetryText(profile.name, 80) || null,
      bio: sanitizeTelemetryText(profile.bio, 140) || null,
      company: sanitizeTelemetryText(profile.company, 80) || null,
      location: sanitizeTelemetryText(profile.location, 80) || null,
      followers: profile.followers ?? 0,
      following: profile.following ?? 0,
      publicRepos: profile.public_repos ?? null,
      accountCreatedAt: profile.created_at ?? null,
      orgs: (gh.orgs ?? [])
        .slice(0, 5)
        .map((o) => sanitizeTelemetryText(o?.login, 50))
        .filter(Boolean),
      totalCommits: metrics.totalCommits ?? 0,
      totalContributions: gh.contributions?.contributionCalendar?.totalContributions ?? null,
      totalRepos: gh.ownedRepos?.length ?? profile.public_repos ?? null,
      totalStars: gh.totalStars ?? 0,
      totalPRs: metrics.totalPRs ?? null,
      mergedPRCount: gh.prs?.total_count ?? null,
      totalAuthoredPRs: gh.prs?.total_authored ?? null,
      mergeRatio: metrics.mergeRatio ?? null,
      totalReviews: metrics.totalReviews ?? null,
      totalIssues: metrics.totalIssues ?? null,
      totalIssuesOpened: gh.issues?.total_count ?? null,
      activeDaysInYear: metrics.activeDays ?? null,
      longestStreak: metrics.longestStreak ?? null,
      consistencyScore: metrics.consistencyScore ?? null,
      collabScore: metrics.collabScore ?? null,
      osScore: metrics.osScore ?? null,
      diversityScore: metrics.diversityScore ?? null,
      topLanguages,
      daysSinceLastPush: daysSinceCommit,
      activityHealth: githubHealth,
      topRepos,
      recentRepos,
      topCommitRepos,
      recentMergedPRs,
      starredTopics: (gh.starredTopics ?? [])
        .slice(0, 8)
        .map((t) => sanitizeTelemetryText(t?.topic, 30))
        .filter(Boolean),
      starredLangs: (gh.starredLangs ?? [])
        .slice(0, 5)
        .map((l) => sanitizeTelemetryText(l?.name, 30))
        .filter(Boolean),
      lastSyncedAt: githubDoc.lastSyncedAt,
    };
  }

  // ── 4. User profile & goals ────────────────────────────────────────────────
  const activeGoals = (user.goals ?? []).map((g) => ({
    title: sanitizeTelemetryText(g.title, 100),
    type: sanitizeTelemetryText(g.type, 20),
    progress: g.progress ?? 0,
    target: g.target ?? null,
    deadline: g.deadline ? new Date(g.deadline).toDateString() : null,
  }));

  const userProfile = {
    name: sanitizeTelemetryText(user.name, 80),
    bio: sanitizeTelemetryText(user.profile?.bio, 160) || null,
    college: sanitizeTelemetryText(user.profile?.college, 100) || null,
    location: sanitizeTelemetryText(user.profile?.location, 80) || null,
    skills: (user.profile?.skills ?? [])
      .slice(0, 15)
      .map((s) => ({
        name: sanitizeTelemetryText(s?.name, 40),
        level: sanitizeTelemetryText(s?.level, 20) || null,
      }))
      .filter((s) => s.name),
    handles: {
      codeforces: sanitizeTelemetryText(user.handles?.codeforces, 40) || null,
      github: sanitizeTelemetryText(user.handles?.github, 60) || null,
      leetcode: sanitizeTelemetryText(user.handles?.leetcode, 40) || null,
    },
    joinedAt: user.createdAt ? new Date(user.createdAt).toISOString().slice(0, 10) : null,
    lastActive: user.activity?.lastActive
      ? new Date(user.activity.lastActive).toISOString().slice(0, 10)
      : null,
  };

  // ── 5. Contests & reminders ────────────────────────────────────────────────
  const contests = {
    reminders: (reminderContests ?? []).slice(0, 5).map((c) => ({
      name: sanitizeTelemetryText(c.name, 70),
      startDateUtc: c.startTimeSeconds
        ? new Date(c.startTimeSeconds * 1000).toISOString().slice(0, 16).replace("T", " ") + " UTC"
        : null,
      startsIn: formatTimeUntil(c.startTimeSeconds),
    })),
    upcoming: (upcomingContests ?? []).slice(0, 5).map((c) => ({
      name: sanitizeTelemetryText(c.name, 70),
      startDateUtc: c.startTimeSeconds
        ? new Date(c.startTimeSeconds * 1000).toISOString().slice(0, 16).replace("T", " ") + " UTC"
        : null,
      startsIn: formatTimeUntil(c.startTimeSeconds),
    })),
  };

  // ── 6. Assemble raw context object ─────────────────────────────────────────
  const raw = {
    compiledAt: new Date().toISOString(),
    user: userProfile,
    codeforces: cfContext,
    cfStatus,
    github: githubContext,
    githubStatus,
    contests,
    goals: activeGoals,
  };

  const promptBlock = buildPromptBlock(raw);

  return { raw, promptBlock };
}

// ─── Prompt block formatter ───────────────────────────────────────────────────

/**
 * Formats the raw context into a compact, sanitized intelligence report wrapped
 * in `<user_telemetry>` delimiters so the model treats it strictly as data.
 */
export function buildPromptBlock(ctx) {
  const lines = [];

  lines.push("<user_telemetry>");
  lines.push(`=== USER INTELLIGENCE REPORT (compiled: ${ctx.compiledAt}) ===`);

  // — Developer profile block —
  const u = ctx.user || {};
  lines.push(`Developer: ${sanitizeTelemetryText(u.name, 80) || "Engineer"}`);
  const profileParts = [];
  if (u.college) profileParts.push(`College: ${sanitizeTelemetryText(u.college, 100)}`);
  if (u.location) profileParts.push(`Location: ${sanitizeTelemetryText(u.location, 80)}`);
  if (u.joinedAt) profileParts.push(`Joined CodeLens: ${u.joinedAt}`);
  if (profileParts.length) lines.push(profileParts.join(" | "));
  if (u.bio) lines.push(`Bio: ${sanitizeTelemetryText(u.bio, 160)}`);
  if (u.skills?.length) {
    lines.push(
      `Self-reported skills: ${u.skills
        .map((s) => `${sanitizeTelemetryText(s.name, 40)}${s.level ? ` (${sanitizeTelemetryText(s.level, 20)})` : ""}`)
        .join(", ")}`
    );
  }
  const linkedHandles = [];
  if (u.handles?.codeforces) linkedHandles.push(`CF:${sanitizeTelemetryText(u.handles.codeforces, 40)}`);
  if (u.handles?.github) linkedHandles.push(`GH:${sanitizeTelemetryText(u.handles.github, 60)}`);
  if (u.handles?.leetcode) linkedHandles.push(`LC:${sanitizeTelemetryText(u.handles.leetcode, 40)}`);
  if (linkedHandles.length) lines.push(`Handles on profile: ${linkedHandles.join(" | ")}`);
  lines.push("");

  // — Codeforces block —
  if (ctx.codeforces) {
    const cf = ctx.codeforces;
    lines.push("--- CODEFORCES ---");
    lines.push(
      `Handle: ${sanitizeTelemetryText(cf.handle, 40)} | Rating: ${cf.currentRating} (${sanitizeTelemetryText(cf.rank, 30)}) | Peak: ${cf.peakRating} (${sanitizeTelemetryText(cf.peakRank, 30)})`
    );
    const cfGeo = [cf.organization, cf.city, cf.country].filter(Boolean).map((v) => sanitizeTelemetryText(v, 60));
    if (cfGeo.length) lines.push(`Affiliation/Location: ${cfGeo.join(", ")}`);
    lines.push(
      `Solved: ${cf.totalSolved} | Submissions: ${cf.totalSubmissions ?? 0} | Acceptance: ${cf.acceptanceRate}% | Contests: ${cf.contestsParticipated} | Best Rank: ${cf.bestContestRank ?? "N/A"}`
    );
    lines.push(
      `Verdicts: AC ${cf.acceptedSubmissions ?? 0} | WA ${cf.wrongAnswers ?? 0} | TLE ${cf.timeLimitExceeded ?? 0} | RE ${cf.runtimeErrors ?? 0} | CE ${cf.compilationErrors ?? 0}`
    );
    lines.push(`Streak: ${cf.currentStreak} days current / ${cf.longestStreak} days longest`);
    lines.push(
      `Consistency Pattern: ${String(cf.consistencyType || "unknown").toUpperCase()} | Rating Trajectory: ${String(cf.ratingTrajectory || "insufficient_data").toUpperCase()}`
    );
    if (cf.syncStatus === "syncing") {
      lines.push("Sync Status: Currently syncing fresh submissions");
    } else if (cf.syncStatus === "failed") {
      lines.push(`Sync Status: Last sync failed${cf.syncError ? ` (${sanitizeTelemetryText(cf.syncError, 120)})` : ""}`);
    }

    if (cf.byRating?.length) {
      lines.push(
        `Difficulty Breakdown: ${cf.byRating.map((b) => `${b.rating}(${b.count})`).join(", ")}`
      );
    }

    if (cf.topLanguages?.length) {
      lines.push(
        `Top CF Languages: ${cf.topLanguages.map((l) => `${sanitizeTelemetryText(l.name, 40)}(${l.count})`).join(", ")}`
      );
    }

    if (cf.lastContests?.length) {
      const contestStr = cf.lastContests
        .map(
          (c) =>
            `[${sanitizeTelemetryText(c.name, 55)}] rank#${c.rank} ${c.change >= 0 ? "+" : ""}${c.change}`
        )
        .join(" | ");
      lines.push(`Last ${cf.lastContests.length} Contests: ${contestStr}`);
    }

    if (cf.topTags?.length) {
      lines.push(
        `Top Tags Solved: ${cf.topTags.map((t) => `${sanitizeTelemetryText(t.tag, 40)}(${t.totalSolved})`).join(", ")}`
      );
    }

    if (cf.strongest5Tags?.length) {
      lines.push(
        `Strongest Topics (fresh & practiced): ${cf.strongest5Tags
          .map((t) => `${sanitizeTelemetryText(t.tag, 40)}(${t.totalSolved}, decay ${t.decayScore})`)
          .join(", ")}`
      );
    }

    if (cf.rustiest5Tags?.length) {
      lines.push("SKILL DECAY ANALYSIS (rustiest topics — where consistency has broken down):");
      for (const t of cf.rustiest5Tags) {
        lines.push(
          `  [${String(t.status || "rusty").toUpperCase()}] ${sanitizeTelemetryText(t.tag, 40)}: ${t.totalSolved} solved, last ${t.daysSinceLastSolve}d ago, decay score ${t.decayScore}`
        );
      }
    }

    if (cf.recentSolvedProblems?.length) {
      lines.push(
        `Recent Solved: ${cf.recentSolvedProblems
          .map(
            (p) =>
              `${sanitizeTelemetryText(p.name, 80)}${p.rating ? `[${p.rating}]` : ""}`
          )
          .join(" | ")}`
      );
    }

    if (cf.recentFailedProblems?.length) {
      lines.push(
        `Recent Unsolved/Struggled: ${cf.recentFailedProblems
          .map(
            (p) =>
              `${sanitizeTelemetryText(p.name, 80)}${p.rating ? `[${p.rating}]` : ""}(${sanitizeTelemetryText(p.verdict, 25)})`
          )
          .join(" | ")}`
      );
    }

    lines.push("");
  } else if (ctx.cfStatus?.state === "pending_verification") {
    lines.push(
      `--- CODEFORCES: Pending verification for handle ${sanitizeTelemetryText(ctx.cfStatus.handle, 40)} ---`
    );
    lines.push("");
  } else {
    lines.push("--- CODEFORCES: Not connected ---");
    lines.push("");
  }

  // — GitHub block —
  if (ctx.github) {
    const gh = ctx.github;
    lines.push("--- GITHUB ---");
    lines.push(
      `Username: @${sanitizeTelemetryText(gh.username, 60) || "N/A"} | Activity Health: ${String(gh.activityHealth || "unknown").toUpperCase()} | Consistency: ${gh.consistencyScore ?? "N/A"}/100`
    );
    const ghMeta = [];
    if (gh.company) ghMeta.push(`Company: ${sanitizeTelemetryText(gh.company, 80)}`);
    if (gh.location) ghMeta.push(`Location: ${sanitizeTelemetryText(gh.location, 80)}`);
    if (Number.isFinite(gh.followers)) ghMeta.push(`Followers: ${gh.followers}`);
    if (gh.orgs?.length) ghMeta.push(`Orgs: ${gh.orgs.map((o) => sanitizeTelemetryText(o, 50)).join(", ")}`);
    if (ghMeta.length) lines.push(ghMeta.join(" | "));
    if (gh.bio) lines.push(`GitHub Bio: ${sanitizeTelemetryText(gh.bio, 140)}`);

    const contribTotal = gh.totalContributions !== null && gh.totalContributions !== undefined
      ? ` | Total Contributions (52w): ${gh.totalContributions}`
      : "";
    lines.push(
      `Last repo push: ${gh.daysSinceLastPush !== null ? `${gh.daysSinceLastPush} days ago` : "unknown"} | Commits (52w): ${gh.totalCommits}${contribTotal} | Public owned repos: ${gh.totalRepos ?? "N/A"} | Stars: ${gh.totalStars}`
    );
    lines.push(
      `Longest streak: ${gh.longestStreak ?? "N/A"}d | Active days (52w): ${gh.activeDaysInYear ?? "N/A"} | Scores: Collab ${gh.collabScore ?? "N/A"}/100, OS ${gh.osScore ?? "N/A"}/100, Diversity ${gh.diversityScore ?? "N/A"}/100`
    );

    const prParts = [];
    if (gh.totalPRs !== null) {
      prParts.push(`PR contributions (52w, may include private repos): ${gh.totalPRs}`);
    }
    if (gh.mergedPRCount !== null) {
      const authored = gh.totalAuthoredPRs !== null ? `/${gh.totalAuthoredPRs}` : "";
      prParts.push(`Public PRs (all-time): ${gh.mergedPRCount}${authored} merged`);
    }
    if (gh.mergeRatio !== null) prParts.push(`Public PR merge rate: ${gh.mergeRatio}%`);
    if (gh.totalReviews !== null) prParts.push(`Reviews (52w): ${gh.totalReviews}`);
    if (gh.totalIssuesOpened !== null && gh.totalIssuesOpened !== undefined) {
      prParts.push(`Public issues (all-time): ${gh.totalIssuesOpened}`);
    } else if (gh.totalIssues !== null) {
      prParts.push(`Issues (52w): ${gh.totalIssues}`);
    }
    if (prParts.length) lines.push(prParts.join(" | "));

    lines.push(
      "Scope note: GitHub uses read-only public OAuth (read:user, user:email). Repo lists, PR merge counts, merge rate, and issues reflect PUBLIC repositories only; 52w contribution totals may include anonymized private repo activity."
    );
    if (
      typeof gh.totalPRs === "number" &&
      typeof gh.totalAuthoredPRs === "number" &&
      gh.totalPRs > gh.totalAuthoredPRs
    ) {
      lines.push(
        `Private-repo PR gap detected: ${gh.totalPRs} PRs appear in 52w contributions vs ${gh.totalAuthoredPRs} public authored PRs — the difference is in private repositories (inaccessible to CodeLens). Do NOT describe these private PRs as unmerged or a 0% merge rate.`
      );
    }

    if (gh.topLanguages?.length) {
      const langStr = gh.topLanguages
        .map((l) => {
          const name = sanitizeTelemetryText(l.name, 40);
          if (l.sharePct !== null && l.sharePct !== undefined) return `${name} (${l.sharePct}%)`;
          if (l.repoCount !== null && l.repoCount !== undefined) return `${name} (${l.repoCount} repos)`;
          return name;
        })
        .join(", ");
      lines.push(`Top Languages: ${langStr}`);
    }

    if (gh.topRepos?.length) {
      lines.push("Flagship Repos (by stars):");
      for (const r of gh.topRepos) {
        const extras = [];
        if (r.language) extras.push(sanitizeTelemetryText(r.language, 30));
        if (r.stars) extras.push(`${r.stars}★`);
        if (r.forks) extras.push(`${r.forks} forks`);
        if (r.topics?.length) extras.push(`topics: ${r.topics.map((t) => sanitizeTelemetryText(t, 30)).join("/")}`);
        const desc = r.description ? ` — ${sanitizeTelemetryText(r.description, 90)}` : "";
        lines.push(`  - ${sanitizeTelemetryText(r.name, 60)}${extras.length ? ` (${extras.join(", ")})` : ""}${desc}`);
      }
    }

    if (gh.recentRepos?.length) {
      lines.push("Recently Pushed Repos:");
      for (const r of gh.recentRepos) {
        const extras = [];
        if (r.language) extras.push(sanitizeTelemetryText(r.language, 30));
        if (r.stars) extras.push(`${r.stars}★`);
        const desc = r.description ? ` — ${sanitizeTelemetryText(r.description, 80)}` : "";
        lines.push(`  - ${sanitizeTelemetryText(r.name, 60)}${extras.length ? ` (${extras.join(", ")})` : ""}${desc}`);
      }
    }

    if (gh.topCommitRepos?.length) {
      lines.push(
        `Most Committed Repos (52w): ${gh.topCommitRepos
          .map((c) => `${sanitizeTelemetryText(c.repo, 80)}(${c.commits}${c.language ? `, ${sanitizeTelemetryText(c.language, 30)}` : ""})`)
          .join(", ")}`
      );
    }

    if (gh.recentMergedPRs?.length) {
      lines.push(
        `Recent Merged PRs: ${gh.recentMergedPRs
          .map((pr) => `${sanitizeTelemetryText(pr.title, 80)}${pr.repo ? ` [${sanitizeTelemetryText(pr.repo, 80)}]` : ""}`)
          .join(" | ")}`
      );
    }

    if (gh.starredTopics?.length) {
      lines.push(`Interests (starred topics): ${gh.starredTopics.map((t) => sanitizeTelemetryText(t, 30)).join(", ")}`);
    }
    if (gh.starredLangs?.length) {
      lines.push(`Starred Repo Languages: ${gh.starredLangs.map((l) => sanitizeTelemetryText(l, 30)).join(", ")}`);
    }
    lines.push("");
  } else if (ctx.githubStatus?.state === "token_expired") {
    lines.push(
      `--- GITHUB: Connected (@${sanitizeTelemetryText(ctx.githubStatus.username, 60) || "unknown"}), but token expired — ask user to reconnect ---`
    );
    lines.push("");
  } else if (ctx.githubStatus?.state === "sync_pending") {
    lines.push(
      `--- GITHUB: Connected (@${sanitizeTelemetryText(ctx.githubStatus.username, 60) || "unknown"}), data not synced yet ---`
    );
    lines.push("");
  } else {
    lines.push("--- GITHUB: Not connected ---");
    lines.push("");
  }

  // — Contests block —
  if (ctx.contests?.reminders?.length) {
    lines.push("--- CONTEST REMINDERS ---");
    for (const c of ctx.contests.reminders) {
      lines.push(`  - ${sanitizeTelemetryText(c.name, 70)} (${c.startsIn}, ${c.startDateUtc || "TBD"})`);
    }
    lines.push("");
  }

  if (ctx.contests?.upcoming?.length) {
    lines.push("--- UPCOMING CODEFORCES CONTESTS ---");
    for (const c of ctx.contests.upcoming) {
      lines.push(`  - ${sanitizeTelemetryText(c.name, 70)} (${c.startsIn}, ${c.startDateUtc || "TBD"})`);
    }
    lines.push("");
  }

  // — Goals block —
  if (ctx.goals?.length) {
    lines.push("--- ACTIVE GOALS ---");
    for (const g of ctx.goals) {
      lines.push(
        `  [${sanitizeTelemetryText(g.type, 20).toUpperCase()}] ${sanitizeTelemetryText(g.title, 100)}: ${g.progress}/${g.target ?? "?"}${g.deadline ? ` (deadline: ${g.deadline})` : ""}`
      );
    }
    lines.push("");
  }

  lines.push("=== END REPORT ===");
  lines.push("</user_telemetry>");

  return lines.join("\n");
}
