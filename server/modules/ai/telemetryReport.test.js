import { describe, it, afterEach } from "node:test";
import assert from "node:assert/strict";
import { HUMANIZED_VOICE_RULES } from "./prompts/voiceRules.js";
import {
  buildTelemetryReportPrompt,
  parseTelemetryReport,
  reportToPlainText,
} from "./prompts/telemetryReport.js";
import AiService, {
  buildApexSystemPrompt,
  buildDashboardDataSignature,
} from "./service.js";
import aiRouter from "./routes.js";
import {
  dashboardSummaryLimiter,
  dashboardSummaryRefreshLimiter,
} from "../../middlewares/rateLimiter.js";
import User from "../../models/User.js";
import CodeforcesProfile from "../../models/CodeforcesProfile.js";
import CodeforcesSubmission from "../../models/CodeforcesSubmission.js";
import CodeforcesRatingHistory from "../../models/CodeforcesRatingHistory.js";
import GithubData from "../../models/GithubData.js";
import ContestRepository from "../contests/repository.js";
import CodeforcesRepository from "../codeforces/repository.js";
import { buildPromptBlock } from "../../utils/apexContextCompiler.js";

const SAMPLE_REPORT = {
  headline: "Your rating held flat at 1410 while 74% of recent solves stayed below 1300.",
  coverageNote: "Codeforces and GitHub metadata synced.",
  realityChecks: [
    {
      label: "Comfort-zone drift",
      severity: "warning",
      evidence: "14 / 19 solves",
      finding: "Most accepted problems last month were below your current rating band.",
    },
    {
      label: "Review imbalance",
      severity: "critical",
      evidence: "0 PR reviews",
      finding: "You opened 9 PRs this year and reviewed zero pull requests.",
    },
  ],
  blindSpots: [
    {
      title: "Dynamic programming gap",
      metric: "DP · 52d idle",
      detail: "No accepted dp problem since November 5.",
      apexPrompt: "Give me 5 dp problems at 1400-1500 to rebuild momentum.",
    },
  ],
  next7Days: [
    {
      step: "Solve five 1400-1500 dp problems before reading hints.",
      target: "5 problems · dp",
      why: "Closes your longest decaying core tag gap.",
    },
    {
      step: "Review two open pull requests on an active repo.",
      target: "2 PR reviews",
      why: "Balances solo commit output with collaborative code reading.",
    },
  ],
};

describe("Humanizer voice rules & prompt wiring", () => {
  it("embeds HUMANIZED_VOICE_RULES inside both telemetry report and APEX prompts", () => {
    const telemetryPrompt = buildTelemetryReportPrompt({
      contextPromptBlock: "<user_telemetry>\nTEST\n</user_telemetry>",
      connectedPlatforms: { codeforces: true, github: false },
    });
    assert.ok(telemetryPrompt.includes(HUMANIZED_VOICE_RULES));
    assert.ok(telemetryPrompt.includes("ONLY Codeforces is connected"));

    const ghOnlyPrompt = buildTelemetryReportPrompt({
      contextPromptBlock: "<user_telemetry>\nTEST\n</user_telemetry>",
      connectedPlatforms: { codeforces: false, github: true },
    });
    assert.ok(ghOnlyPrompt.includes("ONLY GitHub is connected"));

    const apexPrompt = buildApexSystemPrompt("<user_telemetry>\nTEST\n</user_telemetry>");
    assert.ok(apexPrompt.includes(HUMANIZED_VOICE_RULES));
  });
});

describe("parseTelemetryReport & reportToPlainText", () => {
  it("parses raw and markdown-fenced valid JSON reports", () => {
    const direct = parseTelemetryReport(JSON.stringify(SAMPLE_REPORT));
    assert.deepEqual(direct, SAMPLE_REPORT);

    const fenced = parseTelemetryReport("```json\n" + JSON.stringify(SAMPLE_REPORT) + "\n```");
    assert.deepEqual(fenced, SAMPLE_REPORT);

    const plain = reportToPlainText(SAMPLE_REPORT);
    assert.ok(plain.includes(SAMPLE_REPORT.headline));
    assert.ok(plain.includes("REALITY CHECKS"));
    assert.ok(plain.includes("BLIND SPOTS"));
    assert.ok(plain.includes("NEXT 7 DAYS"));
  });

  it("rejects invalid JSON, missing fields, and bad enums", () => {
    assert.equal(parseTelemetryReport(""), null);
    assert.equal(parseTelemetryReport("not json"), null);
    assert.equal(parseTelemetryReport(JSON.stringify({ headline: "Too short" })), null);
    assert.equal(
      parseTelemetryReport(
        JSON.stringify({
          ...SAMPLE_REPORT,
          realityChecks: [{ ...SAMPLE_REPORT.realityChecks[0], severity: "info" }],
        })
      ),
      null
    );
  });
});

describe("buildDashboardDataSignature", () => {
  it("changes deterministically when connection state or sync timestamps change", () => {
    const t1 = new Date("2026-12-27T08:00:00Z");
    const t2 = new Date("2026-12-27T09:00:00Z");

    const off = buildDashboardDataSignature({ hasCodeforces: false, hasGithub: false });
    const cf1 = buildDashboardDataSignature({ hasCodeforces: true, cfSyncedAt: t1, hasGithub: false });
    const cf2 = buildDashboardDataSignature({ hasCodeforces: true, cfSyncedAt: t2, hasGithub: false });
    const both = buildDashboardDataSignature({ hasCodeforces: true, cfSyncedAt: t2, hasGithub: true, ghSyncedAt: t1 });

    assert.equal(off, "cf:off|gh:off");
    assert.notEqual(off, cf1);
    assert.notEqual(cf1, cf2);
    assert.notEqual(cf2, both);
  });
});

describe("AiService.getDashboardSummary guards, cache invalidation & single-flight", () => {
  const origUserFindById = User.findById;
  const origUserUpdate = User.findByIdAndUpdate;
  const origCfFindOne = CodeforcesProfile.findOne;
  const origCfSubAgg = CodeforcesSubmission.aggregate;
  const origCfSubFind = CodeforcesSubmission.find;
  const origRhFind = CodeforcesRatingHistory.find;
  const origGhFindOne = GithubData.findOne;
  const origGetReminders = ContestRepository.getRemindersByUserId;
  const origGetUpcoming = ContestRepository.getUpcomingContests;
  const origGenerate = AiService._generateTelemetryRaw;

  afterEach(() => {
    User.findById = origUserFindById;
    User.findByIdAndUpdate = origUserUpdate;
    CodeforcesProfile.findOne = origCfFindOne;
    CodeforcesSubmission.aggregate = origCfSubAgg;
    CodeforcesSubmission.find = origCfSubFind;
    CodeforcesRatingHistory.find = origRhFind;
    GithubData.findOne = origGhFindOne;
    ContestRepository.getRemindersByUserId = origGetReminders;
    ContestRepository.getUpcomingContests = origGetUpcoming;
    AiService._generateTelemetryRaw = origGenerate;
  });

  function mockEmptyCompilerDeps(cfProfileDoc) {
    CodeforcesProfile.findOne = () => ({
      select: () => ({ lean: async () => cfProfileDoc }),
      lean: async () => cfProfileDoc,
    });
    CodeforcesSubmission.aggregate = async () => [];
    CodeforcesSubmission.find = () => ({
      sort: () => ({
        limit: () => ({
          lean: async () => [],
          select: () => ({ lean: async () => [] }),
        }),
      }),
    });
    CodeforcesRatingHistory.find = () => ({
      sort: () => ({
        limit: () => ({ lean: async () => [] }),
      }),
    });
    GithubData.findOne = () => ({
      select: () => ({ lean: async () => null }),
      lean: async () => null,
    });
    ContestRepository.getRemindersByUserId = async () => [];
    ContestRepository.getUpcomingContests = async () => [];
  }

  it("returns unlinked without calling Gemini when 0 platforms are connected", async () => {
    let geminiCalls = 0;
    AiService._generateTelemetryRaw = async () => {
      geminiCalls += 1;
      return JSON.stringify(SAMPLE_REPORT);
    };

    User.findById = () => ({
      select: () => ({
        lean: async () => ({ name: "New User", oauth: {}, dashboardSummary: {} }),
      }),
    });
    mockEmptyCompilerDeps(null);

    const result = await AiService.getDashboardSummary("unlinked-user-1");
    assert.equal(result.status, "unlinked");
    assert.equal(result.summary, null);
    assert.equal(result.report, null);
    assert.deepEqual(result.connectedPlatforms, { codeforces: false, github: false });
    assert.equal(geminiCalls, 0);
  });

  it("invalidates stale cache when dataSignature changes and deduplicates concurrent calls", async () => {
    const oldSync = new Date("2026-12-26T00:00:00Z");
    const newSync = new Date("2026-12-27T12:00:00Z");
    const oldSig = buildDashboardDataSignature({
      hasCodeforces: true,
      cfSyncedAt: oldSync,
      hasGithub: false,
    });

    let geminiCalls = 0;
    let savedPayload = null;
    AiService._generateTelemetryRaw = async (prompt) => {
      geminiCalls += 1;
      assert.ok(prompt.includes(HUMANIZED_VOICE_RULES));
      await new Promise((r) => setTimeout(r, 30));
      return JSON.stringify(SAMPLE_REPORT);
    };

    User.findById = () => ({
      select: () => ({
        lean: async () => ({
          name: "Kunal",
          email: "k@example.com",
          oauth: {},
          dashboardSummary: {
            content: "Old text",
            structured: SAMPLE_REPORT,
            dataSignature: oldSig,
            lastGeneratedAt: new Date(),
          },
        }),
      }),
    });
    User.findByIdAndUpdate = async (_id, update) => {
      savedPayload = update.$set;
      return null;
    };

    mockEmptyCompilerDeps({
      isVerified: true,
      handle: "kunal_cf",
      rating: 1410,
      maxRating: 1450,
      rank: "specialist",
      maxRank: "specialist",
      stats: { totalSolved: 100, totalSubmissions: 200, successRate: 50, byTag: {}, byRating: {} },
      lastSyncedAt: newSync,
    });

    const [resA, resB] = await Promise.all([
      AiService.getDashboardSummary("single-flight-user"),
      AiService.getDashboardSummary("single-flight-user"),
    ]);

    assert.equal(geminiCalls, 1, "Concurrent cache misses must share one Gemini call");
    assert.equal(resA.status, "ready");
    assert.equal(resA.cached, false);
    assert.deepEqual(resA.report, SAMPLE_REPORT);
    assert.deepEqual(resB.report, SAMPLE_REPORT);
    assert.equal(
      savedPayload["dashboardSummary.dataSignature"],
      buildDashboardDataSignature({
        hasCodeforces: true,
        cfSyncedAt: newSync,
        hasGithub: false,
      })
    );
  });

  it("mounts dedicated rate limiters on /dashboard-summary and /dashboard-summary/refresh", () => {
    const getLayer = aiRouter.stack.find(
      (layer) => layer.route?.path === "/dashboard-summary" && layer.route.methods.get
    );
    assert.ok(getLayer);
    assert.ok(getLayer.route.stack.some((s) => s.handle === dashboardSummaryLimiter));

    const refreshLayer = aiRouter.stack.find(
      (layer) => layer.route?.path === "/dashboard-summary/refresh" && layer.route.methods.post
    );
    assert.ok(refreshLayer);
    assert.ok(
      refreshLayer.route.stack.some((s) => s.handle === dashboardSummaryRefreshLimiter)
    );
  });

  it("CodeforcesRepository.clearDashboardSummary clears all cache fields", async () => {
    const orig = User.findByIdAndUpdate;
    let captured = null;
    User.findByIdAndUpdate = async (id, update) => {
      captured = { id, update };
      return null;
    };
    try {
      await CodeforcesRepository.clearDashboardSummary("u-99");
      assert.equal(captured.id, "u-99");
      assert.deepEqual(captured.update.$set, {
        "dashboardSummary.content": null,
        "dashboardSummary.structured": null,
        "dashboardSummary.dataSignature": null,
        "dashboardSummary.lastGeneratedAt": null,
      });
    } finally {
      User.findByIdAndUpdate = orig;
    }
  });

  it("distinguishes public PR search from 52w contribution counts and flags private-repo PR gaps", () => {
    const block = buildPromptBlock({
      compiledAt: new Date().toISOString(),
      profile: { name: "Demo", handles: {} },
      codeforces: null,
      github: {
        username: "demo",
        activityHealth: "active",
        consistencyScore: 50,
        totalCommits: 40,
        totalContributions: 42,
        totalRepos: 3,
        totalStars: 5,
        totalPRs: 2,
        mergedPRCount: 0,
        totalAuthoredPRs: 0,
        mergeRatio: null,
        totalReviews: 0,
        totalIssues: 0,
        totalIssuesOpened: 0,
        activeDaysInYear: 20,
        longestStreak: 5,
        collabScore: 15,
        osScore: 20,
        diversityScore: 16,
        daysSinceLastPush: 2,
        topLanguages: [],
        topRepos: [],
        recentRepos: [],
        topCommitRepos: [],
        recentMergedPRs: [],
      },
      contests: null,
      goals: [],
    });

    assert.ok(block.includes("PR contributions (52w, may include private repos): 2"));
    assert.ok(block.includes("Public PRs (all-time): 0/0 merged"));
    assert.ok(block.includes("Scope note: GitHub uses read-only public OAuth"));
    assert.ok(block.includes("Private-repo PR gap detected: 2 PRs appear in 52w contributions vs 0 public authored PRs"));

    const reportPrompt = buildTelemetryReportPrompt({
      contextPromptBlock: block,
      connectedPlatforms: { codeforces: false, github: true },
    });
    assert.ok(reportPrompt.includes("Never label missing private-repo PRs as unmerged"));

    const apexPrompt = buildApexSystemPrompt(block);
    assert.ok(apexPrompt.includes("GitHub OAuth is read-only public scope"));
  });
});
