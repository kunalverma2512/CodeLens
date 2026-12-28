import axios from "axios";
import crypto from "node:crypto";
import GithubRepository from "./repository.js";
import ApiError from "../../utils/ApiError.js";
import logger from "../../utils/logger.js";
import { decryptSecret } from "../../utils/cryptoHelper.js";
import { acquireRedisLock, releaseRedisLock } from "../../config/redis.js";

const GH_API = "https://api.github.com";
const GH_TIMEOUT_MS = 10_000;
const GITHUB_CACHE_TTL_MS = 6 * 60 * 60 * 1000; // 6 hours
const GITHUB_SYNC_LOCK_TTL_MS = 90_000;
const MAX_REPO_PAGES = 3; // Up to 300 repos
const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// In-process deduplication of concurrent syncs per user
const inFlightSyncs = new Map();

const ghHeaders = (token) => ({
  Authorization: `Bearer ${token}`,
  Accept: "application/vnd.github+json",
  "User-Agent": "CodeLens-App",
  "X-GitHub-Api-Version": "2022-11-28",
});

const isRateLimitError = (err) => {
  const status = err.response?.status;
  if (status === 429) return true;
  if (status !== 403) return false;
  const headers = err.response?.headers || {};
  if (headers["x-ratelimit-remaining"] === "0") return true;
  if (headers["retry-after"]) return true;
  const msg = String(err.response?.data?.message || "").toLowerCase();
  return msg.includes("rate limit");
};

const formatMonthLabel = (yyyyMm) => {
  if (typeof yyyyMm !== "string" || !/^\d{4}-\d{2}$/.test(yyyyMm)) return yyyyMm;
  const [year, month] = yyyyMm.split("-");
  const idx = Number(month) - 1;
  return `${MONTH_NAMES[idx] || month} '${year.slice(2)}`;
};

const projectProfile = (profile) => ({
  id: profile.id,
  login: profile.login,
  name: profile.name || null,
  avatar_url: profile.avatar_url || "",
  html_url: profile.html_url || `https://github.com/${profile.login}`,
  bio: profile.bio || null,
  company: profile.company || null,
  location: profile.location || null,
  blog: profile.blog || null,
  twitter_username: profile.twitter_username || null,
  email: profile.email || null,
  hireable: profile.hireable ?? null,
  type: profile.type || "User",
  site_admin: !!profile.site_admin,
  followers: profile.followers || 0,
  following: profile.following || 0,
  public_repos: profile.public_repos || 0,
  public_gists: profile.public_gists || 0,
  created_at: profile.created_at || null,
  updated_at: profile.updated_at || null,
});

const projectRepo = (r) => ({
  id: r.id,
  name: r.name,
  full_name: r.full_name,
  html_url: r.html_url,
  description: r.description || null,
  language: r.language || null,
  topics: Array.isArray(r.topics) ? r.topics.slice(0, 10) : [],
  stargazers_count: r.stargazers_count || 0,
  forks_count: r.forks_count || 0,
  open_issues_count: r.open_issues_count || 0,
  fork: !!r.fork,
  private: !!r.private,
  created_at: r.created_at || null,
  updated_at: r.updated_at || null,
  pushed_at: r.pushed_at || null,
});

const projectOrg = (o) => ({
  id: o.id,
  login: o.login,
  avatar_url: o.avatar_url || "",
  description: o.description || null,
});

const projectIssueOrPr = (item) => ({
  id: item.id,
  title: item.title || "",
  html_url: item.html_url || "",
  repository_url: item.repository_url || "",
  state: item.state || "",
  created_at: item.created_at || null,
  closed_at: item.closed_at || null,
  pull_request: item.pull_request ? { merged_at: item.pull_request.merged_at || null } : undefined,
});

const projectGist = (g) => {
  const projectedFiles = {};
  for (const [fname, file] of Object.entries(g.files || {})) {
    projectedFiles[fname] = { language: file?.language || null };
  }
  return {
    id: g.id,
    html_url: g.html_url || "",
    description: g.description || null,
    comments: g.comments ?? 0,
    files: projectedFiles,
    created_at: g.created_at || null,
  };
};

const projectEvent = (e) => ({
  id: e.id,
  type: e.type,
  repo: e.repo ? { name: e.repo.name } : null,
  created_at: e.created_at || null,
});

async function ghFetch(url, token, params = {}, { critical = false, onFailure = null } = {}) {
  try {
    const res = await axios.get(url, {
      timeout: GH_TIMEOUT_MS,
      headers: ghHeaders(token),
      params,
    });
    return res.data;
  } catch (err) {
    if (err.response?.status === 401) {
      throw new ApiError(401, "GitHub token invalid or expired. Please reconnect.", "GITHUB_TOKEN_INVALID");
    }
    if (isRateLimitError(err)) {
      throw new ApiError(429, "GitHub rate limit exceeded. Please try again later.", "GITHUB_RATE_LIMITED");
    }
    if (critical) {
      throw new ApiError(502, "Failed to fetch required data from GitHub. Please try again later.", "GITHUB_UPSTREAM_ERROR");
    }
    if (typeof onFailure === "function") onFailure();
    return null;
  }
}

async function ghSearch(query, token, perPage = 100, { onFailure = null } = {}) {
  try {
    const res = await axios.get(`${GH_API}/search/issues`, {
      timeout: GH_TIMEOUT_MS,
      headers: ghHeaders(token),
      params: { q: query, per_page: perPage, sort: "created", order: "desc" },
    });
    return res.data || { total_count: 0, items: [] };
  } catch (err) {
    if (err.response?.status === 401) {
      throw new ApiError(401, "GitHub token invalid or expired. Please reconnect.", "GITHUB_TOKEN_INVALID");
    }
    if (isRateLimitError(err)) {
      throw new ApiError(429, "GitHub rate limit exceeded. Please try again later.", "GITHUB_RATE_LIMITED");
    }
    if (typeof onFailure === "function") onFailure();
    return null;
  }
}

class GitHubService {
  static async #getToken(userId) {
    const user = await GithubRepository.findUserGithubAuth(userId);
    if (!user?.oauth?.github?.id && !user?.oauth?.github?.accessToken) {
      throw new ApiError(
        400,
        "GitHub account not connected. Please connect from Account Center.",
        "GITHUB_NOT_CONNECTED"
      );
    }

    const token = decryptSecret(user?.oauth?.github?.accessToken);
    if (!token) {
      throw new ApiError(
        401,
        "GitHub token invalid or expired. Please reconnect.",
        "GITHUB_TOKEN_INVALID"
      );
    }

    return {
      token,
      username: user?.oauth?.github?.username || user?.handles?.github || null,
    };
  }

  /** ── Paginated repository fetch (owner repos, up to 300) ───────────── */
  static async #fetchAllRepos(token, { onTruncated = null } = {}) {
    const allRepos = [];
    for (let page = 1; page <= MAX_REPO_PAGES; page++) {
      const batch = await ghFetch(
        `${GH_API}/user/repos`,
        token,
        { per_page: 100, page, sort: "updated", type: "owner" },
        { critical: page === 1 }
      );
      if (!Array.isArray(batch)) {
        if (page === 1) {
          throw new ApiError(502, "Failed to fetch repositories from GitHub.", "GITHUB_UPSTREAM_ERROR");
        }
        if (typeof onTruncated === "function") onTruncated();
        break;
      }
      allRepos.push(...batch);
      if (batch.length < 100) break;
    }
    return allRepos;
  }

  /** ── GraphQL contribution calendar (uses `viewer` — never stale) ────── */
  static async #fetchContributions(token, { onFailure = null } = {}) {
    const query = `query {
      viewer {
        contributionsCollection {
          totalCommitContributions
          totalPullRequestContributions
          totalIssueContributions
          totalRepositoryContributions
          totalPullRequestReviewContributions
          contributionCalendar {
            totalContributions
            weeks { contributionDays { date contributionCount color } }
          }
          commitContributionsByRepository(maxRepositories: 25) {
            repository { nameWithOwner primaryLanguage { name } }
            contributions { totalCount }
          }
        }
      }
    }`;
    try {
      const res = await axios.post(
        "https://api.github.com/graphql",
        { query },
        { timeout: GH_TIMEOUT_MS, headers: ghHeaders(token) }
      );
      if (Array.isArray(res.data?.errors) && res.data.errors.length > 0) {
        const msg = String(res.data.errors[0]?.message || "").toLowerCase();
        if (msg.includes("rate limit")) {
          throw new ApiError(429, "GitHub rate limit exceeded. Please try again later.", "GITHUB_RATE_LIMITED");
        }
        logger.warn({ errors: res.data.errors.map((e) => e.message) }, "GitHub GraphQL partial query errors");
      }
      const data = res.data?.data?.viewer?.contributionsCollection || null;
      if (!data && typeof onFailure === "function") onFailure();
      return data;
    } catch (err) {
      if (err instanceof ApiError) throw err;
      if (err.response?.status === 401) {
        throw new ApiError(401, "GitHub token invalid or expired. Please reconnect.", "GITHUB_TOKEN_INVALID");
      }
      if (isRateLimitError(err)) {
        throw new ApiError(429, "GitHub rate limit exceeded. Please try again later.", "GITHUB_RATE_LIMITED");
      }
      if (typeof onFailure === "function") onFailure();
      return null;
    }
  }

  /** ── Compute derived analytics scores ───────────────────────────────── */
  static #computeMetrics({ repos, contributions, mergedPrs, allPrs }) {
    // --- Consistency score (0-100): based on active days in last 52 weeks
    const days = contributions?.contributionCalendar?.weeks?.flatMap((w) => w.contributionDays) || [];
    const activeDays = days.filter((d) => d.contributionCount > 0).length;
    const consistencyScore = Math.min(100, Math.round((activeDays / 365) * 100));

    // --- Streak (longest consecutive active days + live trailing currentStreak)
    let best = 0;
    let cur = 0;
    for (const d of days) {
      cur = d.contributionCount > 0 ? cur + 1 : 0;
      if (cur > best) best = cur;
    }

    let currentStreak = 0;
    if (days.length > 0) {
      let idx = days.length - 1;
      // Allow today to still be 0 before the developer commits later today
      if ((days[idx]?.contributionCount || 0) === 0 && idx > 0) {
        idx -= 1;
      }
      while (idx >= 0 && (days[idx]?.contributionCount || 0) > 0) {
        currentStreak += 1;
        idx -= 1;
      }
    }

    // --- Collaboration score (0-100): log-scaled absolute activity so high solo commits never penalize
    const totalCommits = contributions?.totalCommitContributions || 0;
    const totalPRs     = contributions?.totalPullRequestContributions || 0;
    const totalReviews = contributions?.totalPullRequestReviewContributions || 0;
    const totalIssues  = contributions?.totalIssueContributions || 0;
    const collabScore  = Math.min(
      100,
      Math.round(
        Math.min(50, Math.log1p(totalPRs) * 14) +
        Math.min(35, Math.log1p(totalReviews) * 12) +
        Math.min(15, Math.log1p(totalIssues) * 6)
      )
    );

    // --- Open source score (0-100): log-scaled total stars + starred owned repos
    const ownedRepos = (repos || []).filter((r) => !r.fork);
    const starredRepos = ownedRepos.filter((r) => r.stargazers_count > 0).length;
    const totalOwnedStars = ownedRepos.reduce((s, r) => s + (r.stargazers_count || 0), 0);
    const osScore = Math.min(
      100,
      Math.round(
        Math.min(65, Math.log1p(totalOwnedStars) * 12) +
        Math.min(35, Math.log1p(starredRepos) * 14)
      )
    );

    // --- Language diversity (owned repos only)
    const langs = {};
    ownedRepos.forEach((r) => {
      if (r.language) langs[r.language] = (langs[r.language] || 0) + 1;
    });
    const langCount = Object.keys(langs).length;
    const diversityScore = Math.min(100, langCount * 8);

    // --- Merged PR ratio (total merged / total authored PRs)
    const mergedCount = mergedPrs?.total_count || 0;
    const totalAuthoredCount = allPrs?.total_count || 0;
    const mergeRatio = totalAuthoredCount > 0
      ? Math.min(100, Math.round((mergedCount / totalAuthoredCount) * 100))
      : null;

    // --- Active days heatmap for chart (unique month-year labels across 52 weeks)
    const monthlyActivity = {};
    days.forEach((d) => {
      const month = d.date.slice(0, 7);
      monthlyActivity[month] = (monthlyActivity[month] || 0) + d.contributionCount;
    });
    const activityByMonth = Object.entries(monthlyActivity)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, count]) => ({ month: formatMonthLabel(month), count }));

    return {
      consistencyScore,
      collabScore,
      osScore,
      diversityScore,
      mergeRatio,
      activeDays,
      currentStreak,
      longestStreak: best,
      totalCommits,
      totalPRs,
      totalReviews,
      totalIssues,
      activityByMonth,
      langBreakdown: Object.entries(langs)
        .sort((a, b) => b[1] - a[1])
        .map(([name, count]) => ({ name, count })),
    };
  }

  /** ── Fetch and aggregate dashboard from GitHub API ──────────────────── */
  static async #fetchDashboardData(userId, token, storedUsername) {
    // 1. Fetch authoritative live profile first so renamed handles never break sync
    const rawProfile = await ghFetch(`${GH_API}/user`, token, {}, { critical: true });
    if (!rawProfile || !rawProfile.login) {
      throw new ApiError(502, "GitHub returned an incomplete user profile. Please try again.");
    }

    const liveUsername = rawProfile.login;
    const encodedUser = encodeURIComponent(liveUsername);

    if (storedUsername && storedUsername !== liveUsername) {
      GithubRepository.updateGithubHandle(
        userId,
        liveUsername,
        rawProfile.html_url || `https://github.com/${liveUsername}`
      ).catch((err) => logger.warn({ err, userId: String(userId) }, "Failed to update renamed GitHub handle"));
    }

    logger.info({ userId: String(userId) }, "Fetching fresh GitHub dashboard data");

    const partialFailures = new Set();
    const markFailure = (key) => () => partialFailures.add(key);

    // 2. Parallel fetch remaining GitHub endpoints
    const [
      orgs, repos, gists, starred,
      events, contributions,
      mergedPrs, allPrs, issues,
    ] = await Promise.all([
      ghFetch(`${GH_API}/user/orgs`, token, { per_page: 100 }, { onFailure: markFailure("orgs") }),
      this.#fetchAllRepos(token, { onTruncated: markFailure("repos") }),
      ghFetch(`${GH_API}/users/${encodedUser}/gists`, token, { per_page: 30 }, { onFailure: markFailure("gists") }),
      ghFetch(`${GH_API}/user/starred`, token, { per_page: 30, sort: "created" }, { onFailure: markFailure("starred") }),
      ghFetch(`${GH_API}/users/${encodedUser}/events`, token, { per_page: 100 }, { onFailure: markFailure("events") }),
      this.#fetchContributions(token, { onFailure: markFailure("contributions") }),
      ghSearch(`author:${liveUsername} type:pr is:merged`, token, 20, { onFailure: markFailure("mergedPrs") }),
      ghSearch(`author:${liveUsername} type:pr`, token, 1, { onFailure: markFailure("allPrs") }),
      ghSearch(`author:${liveUsername} type:issue`, token, 20, { onFailure: markFailure("issues") }),
    ]);

    const projectedRepos = (repos || []).map(projectRepo);
    const ownedRepos = projectedRepos.filter((r) => !r.fork);
    const forkedRepos = projectedRepos.filter((r) => r.fork);

    // Per-repo language bytes (top 10 OWNED repos only, without mutating source array)
    const topOwnedForLangs = [...ownedRepos]
      .sort((a, b) => b.stargazers_count - a.stargazers_count)
      .slice(0, 10);
    const repoLanguages = await Promise.all(
      topOwnedForLangs.map((r) => {
        const [owner, repoName] = String(r.full_name || "").split("/");
        if (!owner || !repoName) return Promise.resolve({ repo: r.name, langs: {} });
        const langUrl = `${GH_API}/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repoName)}/languages`;
        return ghFetch(langUrl, token, {}, { onFailure: markFailure("languages") }).then((langs) => ({
          repo: r.name,
          langs: langs || {},
        }));
      })
    );

    const langBytes = {};
    repoLanguages.forEach(({ langs }) => {
      Object.entries(langs).forEach(([lang, bytes]) => {
        langBytes[lang] = (langBytes[lang] || 0) + bytes;
      });
    });
    const langByBytes = Object.entries(langBytes)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([name, bytes]) => ({ name, bytes }));

    const totalStars = ownedRepos.reduce((s, r) => s + r.stargazers_count, 0);
    const totalForks = ownedRepos.reduce((s, r) => s + r.forks_count, 0);
    const topByStars = [...ownedRepos].sort((a, b) => b.stargazers_count - a.stargazers_count).slice(0, 10);
    const recentlyPushed = [...projectedRepos]
      .sort((a, b) => new Date(b.pushed_at || 0) - new Date(a.pushed_at || 0))
      .slice(0, 5);

    const starredTopics = {};
    const starredLangs = {};
    const projectedStarred = (starred || []).slice(0, 30).map(projectRepo);
    projectedStarred.forEach((r) => {
      if (r.language) starredLangs[r.language] = (starredLangs[r.language] || 0) + 1;
      (r.topics || []).forEach((t) => { starredTopics[t] = (starredTopics[t] || 0) + 1; });
    });

    const metrics = this.#computeMetrics({
      repos: projectedRepos,
      contributions,
      mergedPrs: mergedPrs || { total_count: 0, items: [] },
      allPrs: allPrs || { total_count: 0, items: [] },
    });

    logger.info(
      { userId: String(userId), partialFailures: [...partialFailures] },
      "GitHub dashboard fetch complete"
    );

    return {
      _partialFailures: [...partialFailures],
      profile: projectProfile(rawProfile),
      orgs: (orgs || []).map(projectOrg),
      repos: projectedRepos,
      ownedRepos,
      forkedRepos,
      topByStars,
      recentlyPushed,
      totalStars,
      totalForks,
      langByBytes,
      repoLanguages,
      gists: (gists || []).slice(0, 20).map(projectGist),
      starred: projectedStarred,
      starredTopics: Object.entries(starredTopics)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 12)
        .map(([topic, count]) => ({ topic, count })),
      starredLangs: Object.entries(starredLangs)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 8)
        .map(([name, count]) => ({ name, count })),
      events: (events || []).slice(0, 30).map(projectEvent),
      contributions,
      prs: {
        total_count: mergedPrs?.total_count || 0,
        total_authored: allPrs?.total_count || 0,
        items: (mergedPrs?.items || []).slice(0, 20).map(projectIssueOrPr),
      },
      issues: {
        total_count: issues?.total_count || 0,
        items: (issues?.items || []).slice(0, 20).map(projectIssueOrPr),
      },
      metrics,
    };
  }

  /**
   * Preserves valid cached sub-sections when a non-critical GitHub endpoint
   * fails during sync so we never poison the 6-hour cache with zeros/nulls.
   */
  static #mergeWithPreviousCache(freshData, previousData) {
    const failed = Array.isArray(freshData?._partialFailures)
      ? new Set(freshData._partialFailures)
      : new Set();
    const cleaned = { ...freshData };
    delete cleaned._partialFailures;

    if (failed.size === 0 || !previousData) {
      return { mergedData: cleaned, isStale: failed.size > 0 };
    }

    if (failed.has("orgs") && Array.isArray(previousData.orgs)) {
      cleaned.orgs = previousData.orgs;
    }
    if (failed.has("repos") && Array.isArray(previousData.repos) && previousData.repos.length > cleaned.repos.length) {
      cleaned.repos = previousData.repos;
      cleaned.ownedRepos = previousData.ownedRepos;
      cleaned.forkedRepos = previousData.forkedRepos;
      cleaned.topByStars = previousData.topByStars;
      cleaned.recentlyPushed = previousData.recentlyPushed;
      cleaned.totalStars = previousData.totalStars;
      cleaned.totalForks = previousData.totalForks;
    }
    if (failed.has("contributions") && previousData.contributions) {
      cleaned.contributions = previousData.contributions;
      if (previousData.metrics) {
        cleaned.metrics = {
          ...cleaned.metrics,
          totalCommits: previousData.metrics.totalCommits,
          totalPRs: previousData.metrics.totalPRs,
          totalReviews: previousData.metrics.totalReviews,
          totalIssues: previousData.metrics.totalIssues,
          activeDays: previousData.metrics.activeDays,
          longestStreak: previousData.metrics.longestStreak,
          consistencyScore: previousData.metrics.consistencyScore,
          collabScore: previousData.metrics.collabScore,
        };
      }
    }
    if (failed.has("languages") && Array.isArray(previousData.langByBytes) && previousData.langByBytes.length > 0) {
      cleaned.langByBytes = previousData.langByBytes;
      cleaned.repoLanguages = previousData.repoLanguages;
    }
    if (failed.has("gists") && Array.isArray(previousData.gists)) {
      cleaned.gists = previousData.gists;
    }
    if (failed.has("starred") && Array.isArray(previousData.starred)) {
      cleaned.starred = previousData.starred;
      cleaned.starredTopics = previousData.starredTopics;
      cleaned.starredLangs = previousData.starredLangs;
    }
    if (failed.has("events") && Array.isArray(previousData.events)) {
      cleaned.events = previousData.events;
    }
    if ((failed.has("mergedPrs") || failed.has("allPrs")) && previousData.prs) {
      cleaned.prs = previousData.prs;
      if (previousData.metrics?.mergeRatio !== undefined) {
        cleaned.metrics = { ...cleaned.metrics, mergeRatio: previousData.metrics.mergeRatio };
      }
    }
    if (failed.has("issues") && previousData.issues) {
      cleaned.issues = previousData.issues;
    }

    return { mergedData: cleaned, isStale: true };
  }

  static async #performDeduplicatedSync(userId, token, username, existingCache = null) {
    const key = String(userId);
    if (inFlightSyncs.has(key)) {
      return await inFlightSyncs.get(key);
    }

    const lockKey = `lock:gh:sync:${key}`;
    const lockOwner = crypto.randomUUID();

    const syncPromise = (async () => {
      const lockAcquired = await acquireRedisLock(lockKey, lockOwner, GITHUB_SYNC_LOCK_TTL_MS);
      if (lockAcquired === false) {
        const hasValidExisting = Boolean(existingCache?.data?.profile?.login);
        if (hasValidExisting) {
          return {
            ...hydrateGithubDashboard(existingCache.data),
            lastSyncedAt: existingCache.lastSyncedAt,
            isStale: false,
          };
        }
        throw new ApiError(
          409,
          "GitHub sync is already in progress. Please wait a moment.",
          "GITHUB_SYNC_IN_PROGRESS"
        );
      }

      try {
        const freshData = await this.#fetchDashboardData(userId, token, username);

        // Re-verify GitHub is still connected before persisting (prevents resurrecting orphan docs after disconnect)
        const stillLinked = await GithubRepository.isGithubStillLinked(userId);
        if (!stillLinked) {
          throw new ApiError(
            400,
            "GitHub account not connected. Please connect from Account Center.",
            "GITHUB_NOT_CONNECTED"
          );
        }

        const previousData = existingCache?.data
          ? hydrateGithubDashboard(existingCache.data)
          : hydrateGithubDashboard((await GithubRepository.findGithubData(userId))?.data || null);
        const { mergedData, isStale } = this.#mergeWithPreviousCache(freshData, previousData);
        const compactData = compactGithubForStorage(mergedData);

        const now = new Date();
        const githubData = await GithubRepository.upsertGithubData(userId, compactData, now);
        await GithubRepository.clearDashboardSummary(userId);
        return {
          ...hydrateGithubDashboard(compactData),
          lastSyncedAt: githubData?.lastSyncedAt || now,
          isStale,
        };
      } finally {
        if (lockAcquired === true) {
          await releaseRedisLock(lockKey, lockOwner);
        }
      }
    })();

    inFlightSyncs.set(key, syncPromise);
    try {
      return await syncPromise;
    } finally {
      inFlightSyncs.delete(key);
    }
  }

  /** ── Full dashboard (cached with TTL) ───────────────────────────────── */
  static async getDashboard(userId) {
    // Always verify GitHub is connected before returning cached data
    const { token, username } = await this.#getToken(userId);

    const cached = await GithubRepository.findGithubData(userId);
    const hasValidCache = Boolean(cached?.data?.profile?.login);
    const cacheAge = cached?.lastSyncedAt ? Date.now() - new Date(cached.lastSyncedAt).getTime() : Infinity;

    if (hasValidCache && cacheAge < GITHUB_CACHE_TTL_MS) {
      return {
        ...hydrateGithubDashboard(cached.data),
        lastSyncedAt: cached.lastSyncedAt,
        isStale: false,
      };
    }

    try {
      return await this.#performDeduplicatedSync(userId, token, username, cached);
    } catch (err) {
      // Never hide invalid/revoked token errors — surface them so user can reconnect
      if (err instanceof ApiError && err.statusCode === 401) {
        throw err;
      }
      if (hasValidCache) {
        logger.warn({ err, userId: String(userId) }, "Serving stale GitHub cache after upstream error");
        return {
          ...hydrateGithubDashboard(cached.data),
          lastSyncedAt: cached.lastSyncedAt,
          isStale: true,
        };
      }
      throw err;
    }
  }

  /** ── Manual Sync Dashboard ─────────────────────────────────────────── */
  static async syncDashboard(userId) {
    const { token, username } = await this.#getToken(userId);
    return await this.#performDeduplicatedSync(userId, token, username);
  }

  /** ── Disconnect GitHub (local accounts only) ───────────────────────── */
  static async disconnect(userId) {
    const user = await GithubRepository.findUserAuthProvider(userId);
    if (!user) {
      throw new ApiError(404, "User not found.");
    }
    if (user.authProvider === "github") {
      throw new ApiError(400, "Cannot disconnect GitHub from an account created with GitHub sign-in.");
    }

    await GithubRepository.disconnectGithubAccount(userId);

    return { message: "GitHub account disconnected successfully." };
  }

  static async getProfile(userId) {
    const dashboard = await this.getDashboard(userId);
    return { profile: dashboard.profile, orgs: dashboard.orgs || [] };
  }

  static async getRepositories(userId, { page = 1, limit = 100, language, sort } = {}) {
    const dashboard = await this.getDashboard(userId);
    let repos = Array.isArray(dashboard.repos) ? [...dashboard.repos] : [];

    if (language) {
      const targetLang = language.toLowerCase();
      repos = repos.filter((r) => String(r?.language || "").toLowerCase() === targetLang);
    }
    if (sort === "stars") {
      repos.sort((a, b) => (b?.stargazers_count || 0) - (a?.stargazers_count || 0));
    } else if (sort === "updated") {
      repos.sort((a, b) => new Date(b?.pushed_at || b?.updated_at || 0) - new Date(a?.pushed_at || a?.updated_at || 0));
    }

    const safePage = Number.isFinite(page) && page > 0 ? Math.floor(page) : 1;
    const safeLimit = Number.isFinite(limit) && limit > 0 ? Math.min(Math.floor(limit), 300) : 100;
    const total = repos.length;
    const start = (safePage - 1) * safeLimit;
    const pagedRepos = repos.slice(start, start + safeLimit);
    const totalPages = total > 0 ? Math.ceil(total / safeLimit) : 0;

    return {
      repos: pagedRepos,
      languages: dashboard.metrics?.langBreakdown || [],
      topByStars: dashboard.topByStars || [],
      totalStars: dashboard.totalStars || 0,
      totalForks: dashboard.totalForks || 0,
      pagination: {
        page: safePage,
        limit: safeLimit,
        total,
        totalPages,
        hasMore: start + pagedRepos.length < total,
      },
    };
  }

  static async getContributions(userId) {
    const dashboard = await this.getDashboard(userId);
    return dashboard.contributions || null;
  }

  static async getActivity(userId) {
    const dashboard = await this.getDashboard(userId);
    return dashboard.events || [];
  }

  // Test helpers (pure computation)
  static _testComputeMetrics(args) {
    return this.#computeMetrics(args);
  }

  static _testMergeWithPreviousCache(freshData, previousData) {
    return this.#mergeWithPreviousCache(freshData, previousData);
  }
}

/**
 * Strips duplicated derived repo arrays before writing GithubData to MongoDB
 * so each repository is stored once under `data.repos`.
 */
export function compactGithubForStorage(data) {
  if (!data || typeof data !== "object") return data;
  const compacted = { ...data };
  delete compacted.ownedRepos;
  delete compacted.forkedRepos;
  delete compacted.topByStars;
  delete compacted.recentlyPushed;
  return compacted;
}

/**
 * Reconstructs derived repo arrays (`ownedRepos`, `forkedRepos`, `topByStars`,
 * `recentlyPushed`, `totalStars`, `totalForks`) from the canonical `data.repos` list.
 */
export function hydrateGithubDashboard(data) {
  if (!data || typeof data !== "object") return data;
  const repos = Array.isArray(data.repos) ? data.repos : [];
  const ownedRepos = Array.isArray(data.ownedRepos)
    ? data.ownedRepos
    : repos.filter((r) => !r?.fork);
  const forkedRepos = Array.isArray(data.forkedRepos)
    ? data.forkedRepos
    : repos.filter((r) => Boolean(r?.fork));
  const topByStars = Array.isArray(data.topByStars)
    ? data.topByStars
    : [...ownedRepos]
        .sort((a, b) => (b?.stargazers_count || 0) - (a?.stargazers_count || 0))
        .slice(0, 10);
  const recentlyPushed = Array.isArray(data.recentlyPushed)
    ? data.recentlyPushed
    : [...repos]
        .sort((a, b) => new Date(b?.pushed_at || 0) - new Date(a?.pushed_at || 0))
        .slice(0, 5);
  const totalStars =
    typeof data.totalStars === "number"
      ? data.totalStars
      : ownedRepos.reduce((s, r) => s + (r?.stargazers_count || 0), 0);
  const totalForks =
    typeof data.totalForks === "number"
      ? data.totalForks
      : ownedRepos.reduce((s, r) => s + (r?.forks_count || 0), 0);

  return {
    ...data,
    repos,
    ownedRepos,
    forkedRepos,
    topByStars,
    recentlyPushed,
    totalStars,
    totalForks,
  };
}

export default GitHubService;
