import { describe, it, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import axios from "axios";
import CodeforcesProfile from "../../models/CodeforcesProfile.js";
import CodeforcesService, { computeCurrentStreakFromDailyActivity } from "./service.js";
import CodeforcesRepository from "./repository.js";
import { verifyConnectionSchema, validate } from "./validation.js";
import {
  cfGetUserInfo,
  _setMinIntervalMsForTests,
  _setRetryDelaysForTests,
  _resetQueueForTests,
} from "../../utils/codeforcesApi.js";
import ContestService from "../contests/service.js";
import ContestRepository from "../contests/repository.js";
import ApiError from "../../utils/ApiError.js";

const makeRes = () => {
  const res = {
    statusCode: 200,
    body: null,
    status(c) { this.statusCode = c; return this; },
    json(p) { this.body = p; return this; },
  };
  return res;
};

describe("Phase 3 — Codeforces verification ownership & injection defenses", () => {
  const origFindByUser = CodeforcesRepository.findProfileByUserId;
  const origFindVerifiedByHandle = CodeforcesRepository.findVerifiedProfileByHandle;
  const origAxiosGet = axios.get;

  beforeEach(() => {
    _setMinIntervalMsForTests(0);
    _setRetryDelaysForTests([]);
    _resetQueueForTests();
  });

  afterEach(() => {
    CodeforcesRepository.findProfileByUserId = origFindByUser;
    CodeforcesRepository.findVerifiedProfileByHandle = origFindVerifiedByHandle;
    axios.get = origAxiosGet;
  });

  it("rejects semicolon handle injection in verifyConnectionSchema", () => {
    const req = { body: { handle: "attacker;victim" } };
    const res = makeRes();
    validate(verifyConnectionSchema)(req, res, () => assert.fail("next must not be called"));
    assert.equal(res.statusCode, 400);
    assert.ok(Array.isArray(res.body.errors) && res.body.errors.length >= 1);
  });

  it("allows omitting handle in verifyConnectionSchema", () => {
    const req = { body: {} };
    const res = makeRes();
    let passed = false;
    validate(verifyConnectionSchema)(req, res, () => { passed = true; });
    assert.equal(passed, true);
  });

  it("rejects handle swapping during verifyConnection and rejects multi-handle CF responses", async () => {
    CodeforcesRepository.findProfileByUserId = async () => ({
      handle: "victim",
      verificationCode: "ABCD1234",
      verificationExpiry: new Date(Date.now() + 60_000),
    });

    await assert.rejects(
      () => CodeforcesService.verifyConnection("u1", "attacker"),
      (err) => err instanceof ApiError && err.statusCode === 400
    );

    CodeforcesRepository.findVerifiedProfileByHandle = async () => null;
    axios.get = async () => ({
      data: {
        status: "OK",
        result: [
          { handle: "victim", lastName: "ABCD1234" },
          { handle: "other", lastName: "X" },
        ],
      },
    });

    await assert.rejects(
      () => CodeforcesService.verifyConnection("u1", "victim"),
      (err) => err instanceof ApiError && err.statusCode === 404
    );
  });

  it("rejects verification if another user already verified the handle in the meantime", async () => {
    CodeforcesRepository.findProfileByUserId = async () => ({
      handle: "popular_user",
      verificationCode: "ABCD1234",
      verificationExpiry: new Date(Date.now() + 60_000),
    });
    CodeforcesRepository.findVerifiedProfileByHandle = async () => ({ user: "other-user" });

    await assert.rejects(
      () => CodeforcesService.verifyConnection("u1"),
      (err) => err instanceof ApiError && err.statusCode === 409
    );
  });
});

describe("Phase 3 — Codeforces stats, dotted language names, & Mongoose validation", () => {
  it("stores dotted language names as [{ name, count }], skips undefined verdicts, and avoids acmsguru collisions", async () => {
    const submissions = [
      {
        id: 1,
        verdict: "OK",
        programmingLanguage: "Node.js",
        problem: { contestId: 1000, index: "A", rating: 800, tags: ["greedy"] },
      },
      {
        id: 2,
        verdict: "OK",
        programmingLanguage: "Python 3.8.10",
        problem: { problemsetName: "acmsguru", index: "100", name: "A+B", tags: ["math"] },
      },
      {
        id: 3,
        verdict: "OK",
        programmingLanguage: "C# 8, .NET Core 3.1",
        problem: { problemsetName: "acmsguru", index: "100", name: "Different Problem", tags: ["implementation"] },
      },
      {
        id: 4,
        verdict: undefined, // queued submission
        programmingLanguage: "Python 3.8.10",
        problem: { contestId: 1000, index: "B", rating: 900, tags: [] },
      },
    ];

    const stats = CodeforcesService._testComputeStats(submissions);
    assert.equal(stats.totalSolved, 3);
    assert.equal("undefined" in stats.byVerdict, false);
    assert.deepEqual(stats.byLanguage, [
      { name: "Python 3.8.10", count: 2 },
      { name: "Node.js", count: 1 },
      { name: "C# 8, .NET Core 3.1", count: 1 },
    ]);

    // Validate directly against the Mongoose schema (would previously crash on ".")
    const doc = new CodeforcesProfile({
      user: "665f1234567890abcdef1234",
      handle: "tester",
      stats,
    });
    await doc.validate();
  });
});

describe("Phase 3 — Codeforces UTC streaks", () => {
  it("keeps streak alive when active yesterday (UTC), resets after 2 missed days, and ignores future timestamps", () => {
    const nowMs = Date.parse("2026-06-10T12:00:00Z");
    const day = 86_400_000;

    // Active yesterday and 2 days before that, not yet today
    assert.equal(
      computeCurrentStreakFromDailyActivity(
        { "2026-06-09": 2, "2026-06-08": 1, "2026-06-07": 4 },
        nowMs
      ),
      3
    );

    // Missed both today and yesterday -> 0
    assert.equal(
      computeCurrentStreakFromDailyActivity({ "2026-06-08": 5 }, nowMs),
      0
    );

    // Future-dated submission must be ignored in computeActivityData
    const res = CodeforcesService._testComputeActivityData(
      [
        { creationTimeSeconds: Math.floor((nowMs - day) / 1000) },
        { creationTimeSeconds: Math.floor((nowMs + 5 * day) / 1000) },
      ],
      nowMs
    );
    assert.equal(res.currentStreak, 1);
    assert.equal(Object.keys(res.dailyActivity).length, 1);
  });
});

describe("Phase 3 — Codeforces API queue, retry, error normalization & disconnect abort", () => {
  const origAxiosGet = axios.get;
  const origAcquire = CodeforcesRepository.acquireSyncLock;
  const origFindVerified = CodeforcesRepository.findVerifiedProfileByUserId;
  const origBulkSub = CodeforcesRepository.bulkUpsertSubmissions;

  beforeEach(() => {
    _setMinIntervalMsForTests(0);
    _setRetryDelaysForTests([0, 0]);
    _resetQueueForTests();
  });

  afterEach(() => {
    axios.get = origAxiosGet;
    CodeforcesRepository.acquireSyncLock = origAcquire;
    CodeforcesRepository.findVerifiedProfileByUserId = origFindVerified;
    CodeforcesRepository.bulkUpsertSubmissions = origBulkSub;
  });

  it("retries transient 503 'Call limit exceeded' and marks 400 not-found accurately", async () => {
    let attempts = 0;
    axios.get = async () => {
      attempts++;
      if (attempts < 2) {
        const err = new Error("Request failed");
        err.response = { status: 503, data: { comment: "Call limit exceeded" } };
        throw err;
      }
      return { data: { status: "OK", result: [{ handle: "tourist" }] } };
    };

    const result = await cfGetUserInfo("tourist");
    assert.equal(attempts, 2);
    assert.equal(result[0].handle, "tourist");

    _setRetryDelaysForTests([]);
    axios.get = async () => {
      const err = new Error("Bad Request");
      err.response = { status: 400, data: { comment: "handles: User with handle nope not found" } };
      throw err;
    };

    await assert.rejects(
      () => cfGetUserInfo("nope"),
      (err) => err.cfError === true && err.isNotFound === true
    );
  });

  it("aborts syncUserData without writing if account was disconnected mid-sync", async () => {
    let writeCalled = false;
    CodeforcesRepository.acquireSyncLock = async () => ({ handle: "alice" });
    CodeforcesRepository.findVerifiedProfileByUserId = async () => null;
    CodeforcesRepository.bulkUpsertSubmissions = async () => { writeCalled = true; };
    axios.get = async () => ({ data: { status: "OK", result: [] } });

    const out = await CodeforcesService.syncUserData("u1", "alice", { prefetchedUser: { handle: "alice" } });
    assert.equal(writeCalled, false);
    assert.match(out.message, /disconnected/i);
  });
});

describe("Phase 3 — ContestService invalid startTime filtering & cancelled contest cleanup", () => {
  const origGetNonFinished = ContestRepository.getNonFinishedContestIds;
  const origBulkUpsert = ContestRepository.bulkUpsertContests;
  const origRemoveCancelled = ContestRepository.removeCancelledContests;
  const origPrune = ContestRepository.pruneStaleReminders;

  afterEach(() => {
    ContestRepository.getNonFinishedContestIds = origGetNonFinished;
    ContestRepository.bulkUpsertContests = origBulkUpsert;
    ContestRepository.removeCancelledContests = origRemoveCancelled;
    ContestRepository.pruneStaleReminders = origPrune;
  });

  it("skips contests without finite startTimeSeconds and deletes cancelled contests", async () => {
    let upserted = null;
    let removed = null;
    ContestRepository.getNonFinishedContestIds = async () => new Set([101, 202]);
    ContestRepository.bulkUpsertContests = async (docs) => { upserted = docs; };
    ContestRepository.removeCancelledContests = async (_platform, ids) => { removed = ids; };
    ContestRepository.pruneStaleReminders = async () => {};

    await ContestService.syncCodeforcesContests({
      fetchContests: async () => [
        { id: 101, name: "Valid Round", phase: "BEFORE", startTimeSeconds: 9999999, durationSeconds: 7200 },
        { id: 303, name: "Unscheduled Round", phase: "BEFORE", startTimeSeconds: undefined, durationSeconds: 7200 },
      ],
    });

    assert.deepEqual(upserted.map((c) => c.contestId), [101]);
    assert.deepEqual(removed, [202]);
  });
});

describe("Phase 3 — CodeforcesRepository NoSQL query guards", () => {
  const origFindOne = CodeforcesProfile.findOne;

  afterEach(() => {
    CodeforcesProfile.findOne = origFindOne;
  });

  it("rejects non-string handle filters and wraps valid handles with $eq", async () => {
    await assert.rejects(
      () => CodeforcesRepository.findVerifiedProfileByHandle({ $ne: null }),
      (err) => err instanceof ApiError && err.statusCode === 400
    );

    let capturedFilter = null;
    CodeforcesProfile.findOne = async (filter) => {
      capturedFilter = filter;
      return null;
    };
    await CodeforcesRepository.findVerifiedProfileByHandle("Tourist");
    assert.deepEqual(capturedFilter, {
      handle: { $eq: "tourist" },
      isVerified: true,
    });
  });
});
