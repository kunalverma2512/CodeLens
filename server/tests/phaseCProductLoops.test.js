import { describe, it, before, after, afterEach } from "node:test";
import assert from "node:assert/strict";
import axios from "axios";
import app from "../app.js";
import Contest from "../models/Contest.js";
import ContestReminder from "../models/ContestReminder.js";
import User from "../models/User.js";
import ApexConversation from "../models/ApexConversation.js";
import SyncLock from "../models/SyncLock.js";
import { sendContestReminderEmail } from "../utils/emailService.js";
import {
  dispatchContestReminderEmails,
  runLockedReminderDispatch,
} from "../jobs/contestReminderJob.js";
import CodeforcesService, {
  fetchIncrementalSubmissions,
} from "../modules/codeforces/service.js";
import CodeforcesRepository from "../modules/codeforces/repository.js";
import GitHubService, {
  compactGithubForStorage,
  hydrateGithubDashboard,
} from "../modules/github/service.js";
import UserService from "../modules/user/service.js";
import UserRepository from "../modules/user/repository.js";
import { validateGoalIdParam } from "../modules/user/validation.js";
import AiService from "../modules/ai/service.js";
import ApiError from "../utils/ApiError.js";

describe("Phase C — Brevo contest reminder emails & internal cron trigger", () => {
  const origAxiosPost = axios.post;
  const origContestFind = Contest.find;
  const origRemFind = ContestReminder.find;
  const origRemFindOneAndUpdate = ContestReminder.findOneAndUpdate;
  const origRemUpdateOne = ContestReminder.updateOne;
  const origUserFind = User.find;
  const origKey = process.env.BREVO_API_KEY;
  const origSender = process.env.BREVO_SENDER_EMAIL;
  const origCronSecret = process.env.CRON_SECRET;
  const origSyncFindOneAndUpdate = SyncLock.findOneAndUpdate;
  const origSyncDeleteOne = SyncLock.deleteOne;

  let server;
  let baseUrl;

  before(async () => {
    await new Promise((resolve) => {
      server = app.listen(0, "127.0.0.1", () => {
        baseUrl = `http://127.0.0.1:${server.address().port}`;
        resolve();
      });
    });
  });

  after(async () => {
    if (server) await new Promise((resolve) => server.close(resolve));
  });

  afterEach(() => {
    axios.post = origAxiosPost;
    Contest.find = origContestFind;
    ContestReminder.find = origRemFind;
    ContestReminder.findOneAndUpdate = origRemFindOneAndUpdate;
    ContestReminder.updateOne = origRemUpdateOne;
    User.find = origUserFind;
    SyncLock.findOneAndUpdate = origSyncFindOneAndUpdate;
    SyncLock.deleteOne = origSyncDeleteOne;
    if (origKey === undefined) delete process.env.BREVO_API_KEY;
    else process.env.BREVO_API_KEY = origKey;
    if (origSender === undefined) delete process.env.BREVO_SENDER_EMAIL;
    else process.env.BREVO_SENDER_EMAIL = origSender;
    if (origCronSecret === undefined) delete process.env.CRON_SECRET;
    else process.env.CRON_SECRET = origCronSecret;
  });

  it("sendContestReminderEmail sends HTML and plain-text payload with CF link", async () => {
    process.env.BREVO_API_KEY = "test-key";
    process.env.BREVO_SENDER_EMAIL = "noreply@codelens.test";
    let payload = null;
    axios.post = async (_url, body) => {
      payload = body;
      return { data: {} };
    };

    await sendContestReminderEmail("coder@example.com", {
      contestName: "Codeforces Round <999>",
      contestId: 999,
      startTimeSeconds: Math.floor(Date.now() / 1000) + 1200,
      durationSeconds: 7200,
    });

    assert.ok(payload.htmlContent.includes("&lt;999&gt;"));
    const hrefMatch = payload.htmlContent.match(/href="([^"]+)"/);
    assert.ok(hrefMatch, "Expected contest link href in HTML");
    const parsedUrl = new URL(hrefMatch[1]);
    assert.equal(parsedUrl.origin, "https://codeforces.com");
    assert.equal(parsedUrl.pathname, "/contest/999");
    assert.ok(payload.textContent.includes("2h"));
  });

  it("dispatchContestReminderEmails sends opted-in, skips opted-out/claimed, and rolls back on failure", async () => {
    const nowMs = Date.now();
    const nowSec = Math.floor(nowMs / 1000);
    const rolledBackIds = [];

    Contest.find = () => ({
      lean: async () => [
        {
          contestId: 1001,
          name: "Round 1001",
          startTimeSeconds: nowSec + 900,
          durationSeconds: 7200,
        },
      ],
    });
    ContestReminder.find = () => ({
      lean: async () => [
        { _id: "r1", user: "u1", contestId: 1001 },
        { _id: "r2", user: "u2", contestId: 1001 }, // opted out
        { _id: "r3", user: "u3", contestId: 1001 }, // send fails -> rollback
        { _id: "r4", user: "u1", contestId: 1001 }, // already claimed by another worker
      ],
    });
    User.find = () => ({
      select: () => ({
        lean: async () => [
          { _id: "u1", email: "u1@example.com" },
          { _id: "u3", email: "u3@example.com" },
        ],
      }),
    });
    ContestReminder.findOneAndUpdate = async ({ _id }) => (_id === "r4" ? null : { _id });
    ContestReminder.updateOne = async ({ _id }) => {
      rolledBackIds.push(_id);
    };

    const result = await dispatchContestReminderEmails({
      nowMs,
      sendEmailFn: async (email) => {
        if (email === "u3@example.com") throw new Error("Brevo down");
      },
    });

    assert.deepEqual(result, { sent: 1, skipped: 2, failed: 1 });
    assert.deepEqual(rolledBackIds, ["r3"]);
  });

  it("runLockedReminderDispatch handles acquired and skipped-locked paths", async () => {
    let released = false;
    const ok = await runLockedReminderDispatch({
      acquire: async () => true,
      release: async () => {
        released = true;
      },
      dispatchFn: async () => ({ sent: 2, skipped: 0, failed: 0 }),
    });
    assert.equal(ok.outcome, "completed");
    assert.equal(ok.sent, 2);
    assert.equal(released, true);

    const skipped = await runLockedReminderDispatch({
      acquire: async () => false,
      release: async () => {},
      dispatchFn: async () => assert.fail("Must not dispatch when locked"),
    });
    assert.equal(skipped.outcome, "skipped-locked");
  });

  it("POST /api/internal/jobs/contest-reminders enforces CRON_SECRET cleanly", async () => {
    delete process.env.CRON_SECRET;
    const unconf = await fetch(`${baseUrl}/api/internal/jobs/contest-reminders`, {
      method: "POST",
    });
    assert.equal(unconf.status, 503);

    process.env.CRON_SECRET = "super-secret-cron-token";
    const bad = await fetch(`${baseUrl}/api/internal/jobs/contest-reminders`, {
      method: "POST",
      headers: { "x-cron-secret": "wrong" },
    });
    assert.equal(bad.status, 401);

    SyncLock.findOneAndUpdate = async () => null;
    const good = await fetch(`${baseUrl}/api/internal/jobs/contest-reminders`, {
      method: "POST",
      headers: { "x-cron-secret": "super-secret-cron-token" },
    });
    assert.equal(good.status, 200);
    const body = await good.json();
    assert.equal(body.success, true);
    assert.equal(body.data.outcome, "skipped-locked");
  });
});

describe("Phase C — Incremental CF sync, under800 bucket, contestVsPractice & analytics", () => {
  const origFindVerified = CodeforcesRepository.findVerifiedProfileByUserId;
  const origGetTagMap = CodeforcesRepository.getTagLastSolvedMap;

  afterEach(() => {
    CodeforcesRepository.findVerifiedProfileByUserId = origFindVerified;
    CodeforcesRepository.getTagLastSolvedMap = origGetTagMap;
  });

  it("fetchIncrementalSubmissions stops once reaching lastSubmissionId", async () => {
    const pagesCalled = [];
    const res = await fetchIncrementalSubmissions("alice", 100, async (_handle, from, count) => {
      pagesCalled.push({ from, count });
      return [
        { id: 105, verdict: "OK" },
        { id: 102, verdict: "WRONG_ANSWER" },
        { id: 100, verdict: "OK" },
        { id: 98, verdict: "OK" },
      ];
    });

    assert.equal(res.isIncremental, true);
    assert.deepEqual(res.submissions.map((s) => s.id), [105, 102]);
    assert.equal(pagesCalled[0].count, 500);
  });

  it("computeStats buckets <800 ratings as under800 and computes contestVsPractice", () => {
    const stats = CodeforcesService._testComputeStats([
      {
        id: 1,
        verdict: "OK",
        problem: { contestId: 10, index: "A", rating: 700, tags: ["math"] },
        author: { participantType: "CONTESTANT" },
      },
      {
        id: 2,
        verdict: "OK",
        problem: { contestId: 11, index: "B", rating: 1200, tags: ["greedy"] },
        author: { participantType: "PRACTICE" },
      },
      {
        id: 3,
        verdict: "OK",
        problem: { contestId: 12, index: "C", rating: 1500, tags: ["dp"] },
        author: { participantType: "VIRTUAL" },
      },
    ]);

    assert.equal(stats.byRating.under800, 1);
    assert.equal(stats.byRating["1200"], 1);
    assert.deepEqual(stats.contestVsPractice, {
      contestSolved: 1,
      practiceSolved: 1,
      virtualSolved: 1,
    });
  });

  it("CodeforcesService.getAnalytics exposes tag decay, consistency, and contestVsPractice", async () => {
    CodeforcesRepository.findVerifiedProfileByUserId = async () => null;
    const unlinked = await CodeforcesService.getAnalytics("u1");
    assert.deepEqual(unlinked, { connected: false });

    CodeforcesRepository.findVerifiedProfileByUserId = async () => ({
      user: "u1",
      handle: "alice",
      stats: {
        byTag: { dp: 10, greedy: 15 },
        dailyActivity: {},
        contestVsPractice: { contestSolved: 4, practiceSolved: 20, virtualSolved: 1 },
        longestStreak: 12,
      },
    });
    CodeforcesRepository.getTagLastSolvedMap = async () => ({
      dp: Math.floor(Date.now() / 1000) - 50 * 86400,
      greedy: Math.floor(Date.now() / 1000) - 2 * 86400,
    });

    const analytics = await CodeforcesService.getAnalytics("u1");
    assert.equal(analytics.connected, true);
    assert.equal(analytics.handle, "alice");
    assert.equal(analytics.contestVsPractice.contestSolved, 4);
    assert.ok(analytics.tagDecay);
    assert.equal(typeof analytics.consistencyType, "string");
  });
});

describe("Phase C — Recalibrated GitHub scores & GithubData compaction/hydration", () => {
  it("collabScore no longer drops for high commits and computes live currentStreak", () => {
    const highCommitDev = GitHubService._testComputeMetrics({
      repos: [
        { fork: false, stargazers_count: 100, language: "TypeScript" },
        { fork: false, stargazers_count: 5, language: "Python" },
      ],
      contributions: {
        totalCommitContributions: 2000,
        totalPullRequestContributions: 30,
        totalPullRequestReviewContributions: 15,
        totalIssueContributions: 10,
        contributionCalendar: {
          weeks: [
            {
              contributionDays: [
                { date: "2026-12-25", contributionCount: 3 },
                { date: "2026-12-26", contributionCount: 2 },
                { date: "2026-12-27", contributionCount: 0 }, // today with 0 commits yet
              ],
            },
          ],
        },
      },
      mergedPrs: { total_count: 25, items: [] },
      allPrs: { total_count: 30, items: [] },
    });

    assert.ok(highCommitDev.collabScore >= 70, `Expected high collabScore, got ${highCommitDev.collabScore}`);
    assert.ok(highCommitDev.osScore >= 60, `Expected high osScore, got ${highCommitDev.osScore}`);
    assert.equal(highCommitDev.currentStreak, 2);
  });

  it("compacts duplicated repo arrays and hydrates them back identically", () => {
    const raw = {
      repos: [
        { name: "alpha", fork: false, stargazers_count: 12, forks_count: 3, pushed_at: "2026-12-27T00:00:00Z" },
        { name: "beta", fork: true, stargazers_count: 50, forks_count: 2, pushed_at: "2026-12-20T00:00:00Z" },
      ],
      ownedRepos: [{ name: "alpha" }],
      forkedRepos: [{ name: "beta" }],
      topByStars: [{ name: "alpha" }],
      recentlyPushed: [{ name: "alpha" }],
    };

    const compacted = compactGithubForStorage(raw);
    assert.equal(compacted.ownedRepos, undefined);
    assert.equal(compacted.forkedRepos, undefined);
    assert.equal(compacted.topByStars, undefined);
    assert.equal(compacted.recentlyPushed, undefined);
    assert.equal(compacted.repos.length, 2);

    const hydrated = hydrateGithubDashboard(compacted);
    assert.equal(hydrated.ownedRepos.length, 1);
    assert.equal(hydrated.forkedRepos.length, 1);
    assert.equal(hydrated.totalStars, 12);
    assert.equal(hydrated.totalForks, 3);
    assert.equal(hydrated.recentlyPushed[0].name, "alpha");
  });
});

describe("Phase C — User goals CRUD & APEX conversation pin/soft-delete TTL", () => {
  const origGetGoals = UserRepository.getGoals;
  const origAddGoal = UserRepository.addGoal;
  const origUpdateGoal = UserRepository.updateGoal;
  const origDeleteGoal = UserRepository.deleteGoal;
  const origConvUpdate = ApexConversation.findOneAndUpdate;

  afterEach(() => {
    UserRepository.getGoals = origGetGoals;
    UserRepository.addGoal = origAddGoal;
    UserRepository.updateGoal = origUpdateGoal;
    UserRepository.deleteGoal = origDeleteGoal;
    ApexConversation.findOneAndUpdate = origConvUpdate;
  });

  it("supports goals CRUD and enforces max 20 goals cap + 404 + ObjectId check", async () => {
    const reqBad = { params: { goalId: "bad-id" } };
    let status = 200;
    validateGoalIdParam(
      reqBad,
      { status(c) { status = c; return this; }, json() { return this; } },
      () => assert.fail("Must reject invalid goalId")
    );
    assert.equal(status, 400);

    UserRepository.getGoals = async () => new Array(20).fill({ title: "g" });
    await assert.rejects(
      () => UserService.createGoal("u1", { title: "Goal 21" }),
      (err) => err instanceof ApiError && err.code === "MAX_GOALS_REACHED"
    );

    UserRepository.getGoals = async () => [];
    UserRepository.addGoal = async (_u, g) => [{ _id: "g1", ...g }];
    const created = await UserService.createGoal("u1", {
      title: "Reach Specialist",
      type: "cp",
      target: 1400,
    });
    assert.equal(created.length, 1);

    UserRepository.updateGoal = async () => null;
    await assert.rejects(
      () => UserService.updateGoal("u1", "507f1f77bcf86cd799439011", { progress: 1200 }),
      (err) => err.statusCode === 404
    );

    UserRepository.deleteGoal = async () => [];
    const afterDel = await UserService.deleteGoal("u1", "507f1f77bcf86cd799439011");
    assert.deepEqual(afterDel, []);
  });

  it("setConversationPinned pins/unpins and deleteConversation sets deletedAt", async () => {
    let seenUpdate = null;
    ApexConversation.findOneAndUpdate = async (_filter, update) => {
      seenUpdate = update;
      return { _id: "507f1f77bcf86cd799439011", pinned: true };
    };

    const pinned = await AiService.setConversationPinned("507f1f77bcf86cd799439011", "u1", true);
    assert.equal(pinned.pinned, true);
    assert.deepEqual(seenUpdate.$set, { pinned: true });

    await AiService.deleteConversation("507f1f77bcf86cd799439011", "u1");
    assert.equal(seenUpdate.$set.isDeleted, true);
    assert.ok(seenUpdate.$set.deletedAt instanceof Date);

    ApexConversation.findOneAndUpdate = async () => null;
    await assert.rejects(
      () => AiService.setConversationPinned("507f1f77bcf86cd799439011", "u1", false),
      (err) => err.statusCode === 404
    );
  });
});
