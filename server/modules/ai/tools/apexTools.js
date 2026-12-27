import axios from "axios";
import { Type } from "@google/genai";
import User from "../../../models/User.js";
import GithubData from "../../../models/GithubData.js";
import CodeforcesSubmission from "../../../models/CodeforcesSubmission.js";
import { decryptSecret } from "../../../utils/cryptoHelper.js";
import { sanitizeTelemetryText } from "../../../utils/apexContextCompiler.js";
import logger from "../../../utils/logger.js";

const GH_API = "https://api.github.com";
const TOOL_TIMEOUT_MS = 8_000;
const MAX_TREE_ENTRIES = 80;
const MAX_README_CHARS = 3_500;
const SAFE_REPO_INPUT_REGEX = /^[a-zA-Z0-9._/-]+$/;

const VALID_CF_VERDICTS = new Set([
  "FAILED",
  "OK",
  "PARTIAL",
  "COMPILATION_ERROR",
  "RUNTIME_ERROR",
  "WRONG_ANSWER",
  "TIME_LIMIT_EXCEEDED",
  "MEMORY_LIMIT_EXCEEDED",
  "IDLENESS_LIMIT_EXCEEDED",
  "SECURITY_VIOLATED",
  "CRASHED",
  "INPUT_PREPARATION_CRASHED",
  "CHALLENGED",
  "SKIPPED",
  "TESTING",
  "REJECTED",
  "SUBMITTED",
]);

export const TOOL_STATUS_LABELS = {
  get_github_repo_tree: "Inspecting repository tree...",
  get_github_repo_readme: "Reading repository README...",
  get_github_recent_commits: "Checking recent commits...",
  get_codeforces_submissions: "Querying Codeforces submissions...",
};

export const APEX_TOOL_DECLARATIONS = [
  {
    name: "get_github_repo_tree",
    description:
      "Lists up to 80 files and directories (up to depth 2) in one of the authenticated user's GitHub repositories. Use when asked about a repository's structure, stack, or layout.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        repo: {
          type: Type.STRING,
          description: "Repository name (e.g. 'CodeLens') or 'owner/repo' belonging to the user.",
        },
      },
      required: ["repo"],
    },
  },
  {
    name: "get_github_repo_readme",
    description:
      "Fetches and reads the README file (truncated to 3,500 characters) of one of the authenticated user's GitHub repositories.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        repo: {
          type: Type.STRING,
          description: "Repository name (e.g. 'CodeLens') or 'owner/repo' belonging to the user.",
        },
      },
      required: ["repo"],
    },
  },
  {
    name: "get_github_recent_commits",
    description:
      "Fetches recent commit messages, authors, and dates for one of the authenticated user's GitHub repositories.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        repo: {
          type: Type.STRING,
          description: "Repository name (e.g. 'CodeLens') or 'owner/repo' belonging to the user.",
        },
        limit: {
          type: Type.INTEGER,
          description: "Number of recent commits to retrieve (1 to 10, default 6).",
        },
      },
      required: ["repo"],
    },
  },
  {
    name: "get_codeforces_submissions",
    description:
      "Queries the authenticated user's synced Codeforces submissions with optional filters for tag, verdict, and rating range. Returns problem details, verdict, time/memory usage, passedTestCount, language, and participantType.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        tag: {
          type: Type.STRING,
          description: "Optional Codeforces problem tag (e.g. 'dp', 'graphs', 'greedy').",
        },
        verdict: {
          type: Type.STRING,
          description: "Optional verdict filter (e.g. 'OK', 'WRONG_ANSWER', 'TIME_LIMIT_EXCEEDED').",
        },
        minRating: {
          type: Type.INTEGER,
          description: "Optional minimum problem difficulty rating.",
        },
        maxRating: {
          type: Type.INTEGER,
          description: "Optional maximum problem difficulty rating.",
        },
        limit: {
          type: Type.INTEGER,
          description: "Maximum submissions to return (1 to 15, default 10).",
        },
      },
    },
  },
];

const ghHeaders = (token) => ({
  Authorization: `Bearer ${token}`,
  Accept: "application/vnd.github+json",
  "User-Agent": "CodeLens-App",
  "X-GitHub-Api-Version": "2022-11-28",
});

const clampInt = (value, min, max, fallback) => {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(min, Math.min(max, Math.floor(num)));
};

/**
 * Validates and resolves a repo name strictly against the authenticated user's
 * GitHub account or their synced repository list (prevents SSRF & foreign lookups).
 */
export async function resolveUserOwnedRepo(userId, rawRepo) {
  if (typeof rawRepo !== "string") {
    return { status: "error", message: "Repository name must be a string." };
  }

  const trimmed = rawRepo.trim().replace(/^\/+|\/+$/g, "");
  if (
    !trimmed ||
    trimmed.length > 140 ||
    trimmed.includes("..") ||
    trimmed.includes("://") ||
    !SAFE_REPO_INPUT_REGEX.test(trimmed)
  ) {
    return { status: "error", message: "Invalid repository identifier." };
  }

  const [user, ghData] = await Promise.all([
    User.findById(userId)
      .select("oauth.github.accessToken oauth.github.username handles.github")
      .lean(),
    GithubData.findOne({ userId }).select("data.repos").lean(),
  ]);

  const token = decryptSecret(user?.oauth?.github?.accessToken);
  const username = user?.oauth?.github?.username || user?.handles?.github || null;
  if (!token || !username) {
    return { status: "unavailable", message: "GitHub is not connected or its token has expired." };
  }

  const parts = trimmed.split("/").filter(Boolean);
  let owner;
  let repoName;

  if (parts.length === 1) {
    owner = username;
    repoName = parts[0];
  } else if (parts.length === 2) {
    [owner, repoName] = parts;
  } else {
    return { status: "error", message: "Repository must be 'name' or 'owner/name'." };
  }

  const fullNameLower = `${owner}/${repoName}`.toLowerCase();
  const isOwnOwner = owner.toLowerCase() === username.toLowerCase();
  const syncedRepos = Array.isArray(ghData?.data?.repos) ? ghData.data.repos : [];
  const inSyncedRepos = syncedRepos.some(
    (r) => String(r?.full_name || "").toLowerCase() === fullNameLower
  );

  if (!isOwnOwner && !inSyncedRepos) {
    return {
      status: "error",
      message: "Access denied. APEX can only inspect repositories connected to your GitHub account.",
    };
  }

  return {
    status: "ok",
    token,
    owner,
    repoName,
    fullName: `${owner}/${repoName}`,
  };
}

async function handleGithubRepoTree(userId, args, signal) {
  const resolved = await resolveUserOwnedRepo(userId, args?.repo);
  if (resolved.status !== "ok") return resolved;

  const { token, owner, repoName, fullName } = resolved;
  const baseUrl = `${GH_API}/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repoName)}/contents`;

  try {
    const rootRes = await axios.get(baseUrl, {
      timeout: TOOL_TIMEOUT_MS,
      headers: ghHeaders(token),
      signal: signal || undefined,
    });
    const rootItems = Array.isArray(rootRes.data) ? rootRes.data : [];
    const entries = [];
    const dirsToExpand = [];

    for (const item of rootItems) {
      if (entries.length >= MAX_TREE_ENTRIES) break;
      const itemPath = sanitizeTelemetryText(item?.path || item?.name, 120);
      const itemType = item?.type === "dir" ? "dir" : "file";
      entries.push({ path: itemPath, type: itemType });
      if (itemType === "dir" && dirsToExpand.length < 6 && item?.name !== "node_modules") {
        dirsToExpand.push(item.path);
      }
    }

    if (dirsToExpand.length > 0 && entries.length < MAX_TREE_ENTRIES) {
      const subResults = await Promise.all(
        dirsToExpand.map((dirPath) => {
          const encodedPath = dirPath
            .split("/")
            .map((seg) => encodeURIComponent(seg))
            .join("/");
          return axios
            .get(`${baseUrl}/${encodedPath}`, {
              timeout: TOOL_TIMEOUT_MS,
              headers: ghHeaders(token),
              signal: signal || undefined,
            })
            .then((r) => (Array.isArray(r.data) ? r.data : []))
            .catch(() => []);
        })
      );

      for (const items of subResults) {
        for (const item of items) {
          if (entries.length >= MAX_TREE_ENTRIES) break;
          entries.push({
            path: sanitizeTelemetryText(item?.path || item?.name, 120),
            type: item?.type === "dir" ? "dir" : "file",
          });
        }
      }
    }

    return {
      status: "ok",
      data: {
        repo: fullName,
        entryCount: entries.length,
        truncated: entries.length >= MAX_TREE_ENTRIES,
        entries,
      },
    };
  } catch (err) {
    if (err.response?.status === 404) {
      return { status: "unavailable", message: `Repository ${fullName} was not found or is empty.` };
    }
    return { status: "error", message: `Could not read repository tree for ${fullName}.` };
  }
}

async function handleGithubRepoReadme(userId, args, signal) {
  const resolved = await resolveUserOwnedRepo(userId, args?.repo);
  if (resolved.status !== "ok") return resolved;

  const { token, owner, repoName, fullName } = resolved;
  const url = `${GH_API}/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repoName)}/readme`;

  try {
    const res = await axios.get(url, {
      timeout: TOOL_TIMEOUT_MS,
      headers: ghHeaders(token),
      signal: signal || undefined,
    });
    const rawContent = res.data?.content;
    const encoding = res.data?.encoding;
    let decoded = "";

    if (typeof rawContent === "string" && encoding === "base64") {
      decoded = Buffer.from(rawContent, "base64").toString("utf8");
    } else if (typeof rawContent === "string") {
      decoded = rawContent;
    }

    const sanitized = sanitizeTelemetryText(decoded, MAX_README_CHARS);
    return {
      status: "ok",
      data: {
        repo: fullName,
        truncated: decoded.length > MAX_README_CHARS,
        readme: sanitized || "(Empty README)",
      },
    };
  } catch (err) {
    if (err.response?.status === 404) {
      return { status: "unavailable", message: `No README found for ${fullName}.` };
    }
    return { status: "error", message: `Could not read README for ${fullName}.` };
  }
}

async function handleGithubRecentCommits(userId, args, signal) {
  const resolved = await resolveUserOwnedRepo(userId, args?.repo);
  if (resolved.status !== "ok") return resolved;

  const { token, owner, repoName, fullName } = resolved;
  const limit = clampInt(args?.limit, 1, 10, 6);
  const url = `${GH_API}/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repoName)}/commits`;

  try {
    const res = await axios.get(url, {
      timeout: TOOL_TIMEOUT_MS,
      headers: ghHeaders(token),
      params: { per_page: limit },
      signal: signal || undefined,
    });
    const items = Array.isArray(res.data) ? res.data : [];
    const commits = items.slice(0, limit).map((c) => ({
      sha: sanitizeTelemetryText(String(c?.sha || "").slice(0, 7), 12),
      message: sanitizeTelemetryText(String(c?.commit?.message || "").split("\n")[0], 140),
      date: sanitizeTelemetryText(c?.commit?.author?.date || "", 30),
    }));

    return {
      status: "ok",
      data: { repo: fullName, count: commits.length, commits },
    };
  } catch (err) {
    if (err.response?.status === 404 || err.response?.status === 409) {
      return { status: "unavailable", message: `No commits found for ${fullName}.` };
    }
    return { status: "error", message: `Could not fetch commits for ${fullName}.` };
  }
}

async function handleCodeforcesSubmissions(userId, args) {
  const query = { user: userId };

  if (typeof args?.tag === "string" && args.tag.trim()) {
    const cleanTag = sanitizeTelemetryText(args.tag.trim().toLowerCase(), 40);
    if (cleanTag) {
      query["problem.tags"] = { $eq: cleanTag };
    }
  }

  if (typeof args?.verdict === "string" && args.verdict.trim()) {
    const normalizedVerdict = args.verdict.trim().toUpperCase();
    if (!VALID_CF_VERDICTS.has(normalizedVerdict)) {
      return { status: "error", message: `Unsupported verdict filter: ${normalizedVerdict}` };
    }
    query.verdict = { $eq: normalizedVerdict };
  }

  const minRating = Number(args?.minRating);
  const maxRating = Number(args?.maxRating);
  if (Number.isFinite(minRating) || Number.isFinite(maxRating)) {
    query["problem.rating"] = {};
    if (Number.isFinite(minRating)) query["problem.rating"].$gte = Math.max(0, Math.floor(minRating));
    if (Number.isFinite(maxRating)) query["problem.rating"].$lte = Math.min(4000, Math.floor(maxRating));
  }

  const limit = clampInt(args?.limit, 1, 15, 10);

  const rows = await CodeforcesSubmission.find(query, {
    submissionId: 1,
    creationTimeSeconds: 1,
    verdict: 1,
    programmingLanguage: 1,
    passedTestCount: 1,
    timeConsumedMillis: 1,
    memoryConsumedBytes: 1,
    "problem.name": 1,
    "problem.rating": 1,
    "problem.tags": 1,
    "author.participantType": 1,
    _id: 0,
  })
    .sort({ creationTimeSeconds: -1 })
    .limit(limit)
    .lean();

  if (!Array.isArray(rows) || rows.length === 0) {
    return {
      status: "unavailable",
      message: "No matching Codeforces submissions found in your synced data.",
    };
  }

  const submissions = rows.map((row) => ({
    name: sanitizeTelemetryText(row.problem?.name, 80),
    rating: row.problem?.rating ?? null,
    tags: (row.problem?.tags || []).slice(0, 4).map((t) => sanitizeTelemetryText(t, 30)),
    verdict: sanitizeTelemetryText(row.verdict, 30),
    language: sanitizeTelemetryText(row.programmingLanguage, 40),
    passedTestCount: row.passedTestCount ?? null,
    timeMs: row.timeConsumedMillis ?? null,
    memoryKb:
      typeof row.memoryConsumedBytes === "number"
        ? Math.round(row.memoryConsumedBytes / 1024)
        : null,
    participantType: sanitizeTelemetryText(row.author?.participantType || "", 25) || null,
    date: row.creationTimeSeconds
      ? new Date(row.creationTimeSeconds * 1000).toISOString().slice(0, 10)
      : null,
  }));

  return {
    status: "ok",
    data: { count: submissions.length, submissions },
  };
}

/**
 * Executes a single read-only APEX grounding tool safely for the given user.
 */
export async function executeApexTool(userId, toolName, args = {}, { signal = null } = {}) {
  try {
    switch (toolName) {
      case "get_github_repo_tree":
        return await handleGithubRepoTree(userId, args, signal);
      case "get_github_repo_readme":
        return await handleGithubRepoReadme(userId, args, signal);
      case "get_github_recent_commits":
        return await handleGithubRecentCommits(userId, args, signal);
      case "get_codeforces_submissions":
        return await handleCodeforcesSubmissions(userId, args);
      default:
        return { status: "error", message: `Unknown tool: ${String(toolName)}` };
    }
  } catch (err) {
    logger.warn({ err, toolName, userId: String(userId) }, "apex_tool_execution_error");
    return { status: "error", message: "Tool execution failed temporarily." };
  }
}
