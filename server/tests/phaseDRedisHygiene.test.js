import { describe, it, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import axios from "axios";
import { z } from "zod";
import aiRouter from "../modules/ai/routes.js";
import User from "../models/User.js";
import GithubData from "../models/GithubData.js";
import CodeforcesProfile from "../models/CodeforcesProfile.js";
import CodeforcesSubmission from "../models/CodeforcesSubmission.js";
import ApexConversation from "../models/ApexConversation.js";
import Session from "../models/Session.js";
import {
  getRedisClient,
  isRedisReady,
  cacheGetJson,
  cacheSetJson,
  cacheDelete,
  acquireRedisLock,
  releaseRedisLock,
  closeRedis,
  FailOpenRateLimitStore,
  _setRedisClientForTests,
  _resetRedisForTests,
} from "../config/redis.js";
import ContestService from "../modules/contests/service.js";
import ContestRepository from "../modules/contests/repository.js";
import CodeforcesController from "../modules/codeforces/controller.js";
import CodeforcesRepository from "../modules/codeforces/repository.js";
import GitHubController from "../modules/github/controller.js";
import GitHubService from "../modules/github/service.js";
import GithubRepository from "../modules/github/repository.js";
import AiController from "../modules/ai/controller.js";
import AiService, { getMaxToolRounds } from "../modules/ai/service.js";
import AiRepository from "../modules/ai/repository.js";
import AuthService from "../modules/auth/service.js";
import {
  validateBody,
  validateQuery,
  validateParams,
  validateObjectIdParam,
} from "../middlewares/validate.js";
import {
  cfGetUserInfo,
  cfGetUserStatus,
  _setMinIntervalMsForTests,
  _setRetryDelaysForTests,
  _resetQueueForTests,
} from "../utils/codeforcesApi.js";
import {
  isRateLimitLlmError,
  generateContentWithRetry,
  generateContentStreamWithRetry,
  setAiClientForTests,
  resetAiClientForTests,
} from "../modules/ai/llmClient.js";
import { generateRefreshToken } from "../utils/tokenHelper.js";

const makeRes = () => {
  const res = {
    statusCode: 200,
    body: null,
    headers: {},
    status(c) {
      this.statusCode = c;
      return this;
    },
    json(p) {
      this.body = p;
      return this;
    },
    setHeader(k, v) {
      this.headers[k] = v;
    },
  };
  return res;
};

describe("Phase D — Fail-open Redis helpers & FailOpenRateLimitStore", () => {
  afterEach(() => {
    _resetRedisForTests();
  });

  it("fails open cleanly when REDIS_URL is unset or in test mode", async () => {
    assert.equal(getRedisClient(), null);
    assert.equal(isRedisReady(), false);
    assert.equal(await cacheGetJson("k"), null);
    assert.equal(await cacheSetJson("k", { a: 1 }, 60), false);
    assert.equal(await cacheDelete("k"), false);
    assert.equal(await acquireRedisLock("lock:x", "owner", 5000), null);
    assert.equal(await releaseRedisLock("lock:x", "owner"), false);
    await closeRedis();
  });

  it("reads/writes JSON cache and acquires/releases locks against a ready Redis client", async () => {
    const kv = new Map();
    const mockClient = {
      status: "ready",
      async get(k) {
        return kv.get(k) ?? null;
      },
      async set(k, v, mode, _ttl, nx) {
        if (nx === "NX" && kv.has(k)) return null;
        if (mode === "EX" || mode === "PX") {
          kv.set(k, v);
          return "OK";
        }
        return "OK";
      },
      async del(k) {
        return kv.delete(k) ? 1 : 0;
      },
      async eval(_script, _n, k, expected) {
        if (kv.get(k) === expected) {
          kv.delete(k);
          return 1;
        }
        return 0;
      },
      async quit() {
        this.status = "end";
      },
    };

    _setRedisClientForTests(mockClient);
    assert.equal(isRedisReady(), true);
    assert.equal(await cacheSetJson("foo", { ok: true }, 120), true);
    assert.deepEqual(await cacheGetJson("foo"), { ok: true });
    assert.equal(await cacheDelete("foo"), true);
    assert.equal(await cacheGetJson("foo"), null);

    assert.equal(await acquireRedisLock("lock:1", "tokA", 10_000), true);
    assert.equal(await acquireRedisLock("lock:1", "tokB", 10_000), false);
    assert.equal(await releaseRedisLock("lock:1", "tokB"), false);
    assert.equal(await releaseRedisLock("lock:1", "tokA"), true);
    await closeRedis();
    assert.equal(mockClient.status, "end");
  });

  it("swallows Redis runtime errors and returns fail-open defaults", async () => {
    const brokenClient = {
      status: "ready",
      async get() {
        throw new Error("ECONNRESET");
      },
      async set() {
        throw new Error("ECONNRESET");
      },
      async del() {
        throw new Error("ECONNRESET");
      },
      async eval() {
        throw new Error("ECONNRESET");
      },
      disconnect() {},
    };
    _setRedisClientForTests(brokenClient);
    assert.equal(await cacheGetJson("foo"), null);
    assert.equal(await cacheSetJson("foo", { a: 1 }, 10), false);
    assert.equal(await cacheDelete("foo"), false);
    assert.equal(await acquireRedisLock("lock:1", "tok", 1000), null);
    assert.equal(await releaseRedisLock("lock:1", "tok"), false);
    await closeRedis();
  });

  it("FailOpenRateLimitStore uses Redis when ready and falls back to MemoryStore on error", async () => {
    let shouldFail = false;
    const calls = [];
    const fakeRedisClient = { status: "ready" };
    _setRedisClientForTests(fakeRedisClient);

    const store = new FailOpenRateLimitStore("rl:test:", {
      redisStoreFactory: () => ({
        init() {},
        async get(key) {
          calls.push(["get", key]);
          if (shouldFail) throw new Error("Redis down");
          return { totalHits: 3, resetTime: new Date(Date.now() + 60_000) };
        },
        async increment(key) {
          calls.push(["inc", key]);
          if (shouldFail) throw new Error("Redis down");
          return { totalHits: 4, resetTime: new Date(Date.now() + 60_000) };
        },
        async decrement(key) {
          calls.push(["dec", key]);
          if (shouldFail) throw new Error("Redis down");
        },
        async resetKey(key) {
          calls.push(["resetKey", key]);
          if (shouldFail) throw new Error("Redis down");
        },
        async resetAll() {
          calls.push(["resetAll"]);
        },
      }),
    });

    store.init({ windowMs: 60_000 });
    assert.equal((await store.get("ip1")).totalHits, 3);
    assert.equal((await store.increment("ip1")).totalHits, 4);
    await store.decrement("ip1");
    await store.resetKey("ip1");
    assert.equal(calls.length, 4);

    shouldFail = true;
    const memHit = await store.increment("ip2");
    assert.equal(memHit.totalHits, 1);
    const memGet = await store.get("ip2");
    assert.equal(memGet.totalHits, 1);
    await store.decrement("ip2");
    await store.resetKey("ip2");
    await store.resetAll();
    await store.shutdown();
  });
});

describe("Phase D — Contest hot cache & invalidation", () => {
  const origGetUpcoming = ContestRepository.getUpcomingContests;
  const origGetNonFinished = ContestRepository.getNonFinishedContestIds;
  const origBulkUpsert = ContestRepository.bulkUpsertContests;
  const origPrune = ContestRepository.pruneStaleReminders;

  afterEach(() => {
    ContestRepository.getUpcomingContests = origGetUpcoming;
    ContestRepository.getNonFinishedContestIds = origGetNonFinished;
    ContestRepository.bulkUpsertContests = origBulkUpsert;
    ContestRepository.pruneStaleReminders = origPrune;
    _resetRedisForTests();
  });

  it("serves upcoming contests from Redis cache and invalidates on syncCodeforcesContests", async () => {
    const kv = new Map();
    _setRedisClientForTests({
      status: "ready",
      async get(k) {
        return kv.get(k) ?? null;
      },
      async set(k, v) {
        kv.set(k, v);
        return "OK";
      },
      async del(k) {
        kv.delete(k);
        return 1;
      },
    });

    const futureStart = Math.floor(Date.now() / 1000) + 3600;
    let dbReads = 0;
    ContestRepository.getUpcomingContests = async () => {
      dbReads += 1;
      return [{ contestId: 777, name: "Cached Round", phase: "BEFORE", startTimeSeconds: futureStart, durationSeconds: 7200 }];
    };
    ContestRepository.getNonFinishedContestIds = async () => new Set();
    ContestRepository.bulkUpsertContests = async () => {};
    ContestRepository.pruneStaleReminders = async () => {};

    const first = await ContestService.getUpcomingContests();
    const second = await ContestService.getUpcomingContests();
    assert.equal(first.length, 1);
    assert.equal(second.length, 1);
    assert.equal(dbReads, 1, "Second call should hit Redis cache");

    await ContestService.syncCodeforcesContests({
      fetchContests: async () => [
        { id: 778, name: "New Round", type: "CF", phase: "BEFORE", durationSeconds: 7200, startTimeSeconds: futureStart },
      ],
    });
    assert.equal(kv.has("contests:upcoming:codeforces"), false, "Sync must invalidate contest cache");
  });
});

describe("Phase D — Codeforces 2-lane priority queue", () => {
  const origAxiosGet = axios.get;

  beforeEach(() => {
    _resetQueueForTests();
    _setMinIntervalMsForTests(0);
    _setRetryDelaysForTests([]);
  });

  afterEach(() => {
    axios.get = origAxiosGet;
    _setMinIntervalMsForTests(2100);
    _setRetryDelaysForTests([2500, 5000]);
    _resetQueueForTests();
  });

  it("executes high-priority cfGetUserInfo ahead of queued normal cfGetUserStatus calls", async () => {
    const order = [];
    let releaseFirst;
    const firstBlocked = new Promise((resolve) => {
      releaseFirst = resolve;
    });

    axios.get = async (url, opts) => {
      const label = url.endsWith("/user.info")
        ? `info:${opts.params.handles}`
        : `status:${opts.params.handle}`;
      order.push(label);
      if (label === "status:first") {
        await firstBlocked;
      }
      return { data: { status: "OK", result: [] } };
    };

    const p1 = cfGetUserStatus("first", 1, 100);
    const p2 = cfGetUserStatus("second", 1, 100);
    const pHigh = cfGetUserInfo("interactive");

    releaseFirst();
    await Promise.all([p1, p2, pHigh]);

    assert.deepEqual(order, ["status:first", "info:interactive", "status:second"]);
  });
});

describe("Phase D — Shared validation middleware", () => {
  it("returns standardized VALIDATION_ERROR and INVALID_ID shapes", () => {
    const bodyMw = validateBody(z.object({ count: z.number().int().positive() }));
    const badRes = makeRes();
    let nextCalled = false;
    bodyMw({ body: { count: -1 } }, badRes, () => {
      nextCalled = true;
    });
    assert.equal(nextCalled, false);
    assert.equal(badRes.statusCode, 400);
    assert.equal(badRes.body.success, false);
    assert.equal(badRes.body.code, "VALIDATION_ERROR");
    assert.ok(Array.isArray(badRes.body.errors) && badRes.body.errors.length === 1);

    const goodReq = { body: { count: 5 } };
    bodyMw(goodReq, makeRes(), () => {
      nextCalled = true;
    });
    assert.equal(nextCalled, true);
    assert.deepEqual(goodReq.validatedData, { count: 5 });

    const qReq = { query: { page: "2" } };
    let qNext = false;
    validateQuery(z.object({ page: z.coerce.number().int() }))(qReq, makeRes(), () => {
      qNext = true;
    });
    assert.equal(qNext, true);
    assert.equal(qReq.validatedQuery.page, 2);

    const pReq = { params: { contestId: "42" } };
    let pNext = false;
    validateParams(z.object({ contestId: z.coerce.number().int() }))(pReq, makeRes(), () => {
      pNext = true;
    });
    assert.equal(pNext, true);
    assert.equal(pReq.params.contestId, 42);

    const idRes = makeRes();
    validateObjectIdParam("id", "conversation ID")({ params: { id: "bad" } }, idRes, () => {
      throw new Error("should not call next");
    });
    assert.equal(idRes.statusCode, 400);
    assert.equal(idRes.body.code, "INVALID_ID");
  });
});

describe("Phase D — Pagination on submissions, conversations & repos", () => {
  const origCfFindProfile = CodeforcesRepository.findProfileByUserId;
  const origCfGetSubs = CodeforcesRepository.getSubmissions;
  const origCfCountSubs = CodeforcesRepository.countSubmissions;
  const origAiList = AiRepository.listConversationsPaginated;
  const origAiCount = AiRepository.countConversations;
  const origGhGetDashboard = GitHubService.getDashboard;

  afterEach(() => {
    CodeforcesRepository.findProfileByUserId = origCfFindProfile;
    CodeforcesRepository.getSubmissions = origCfGetSubs;
    CodeforcesRepository.countSubmissions = origCfCountSubs;
    AiRepository.listConversationsPaginated = origAiList;
    AiRepository.countConversations = origAiCount;
    GitHubService.getDashboard = origGhGetDashboard;
  });

  it("returns backward-compatible data array + pagination on CF submissions", async () => {
    CodeforcesRepository.findProfileByUserId = async () => ({ isVerified: true });
    CodeforcesRepository.getSubmissions = async (_u, opts) => {
      assert.equal(opts.limit, 2);
      assert.equal(opts.skip, 2);
      assert.equal(opts.verdict, "OK");
      return [{ submissionId: 10 }, { submissionId: 9 }];
    };
    CodeforcesRepository.countSubmissions = async () => 5;

    const req = { user: { _id: "u1" }, query: { page: "2", limit: "2", verdict: "OK" } };
    const res = makeRes();
    await CodeforcesController.getRecentSubmissions(req, res, (e) => {
      throw e;
    });

    assert.equal(res.statusCode, 200);
    assert.equal(res.body.data.length, 2);
    assert.deepEqual(res.body.pagination, {
      page: 2,
      limit: 2,
      total: 5,
      totalPages: 3,
      hasMore: true,
    });
  });

  it("returns paginated conversations from AiController.listConversations", async () => {
    AiRepository.listConversationsPaginated = async (_u, opts) => {
      assert.equal(opts.limit, 1);
      assert.equal(opts.skip, 1);
      return [{ _id: "c2", title: "Second", pinned: false, messages: [{ role: "user", content: "hi" }] }];
    };
    AiRepository.countConversations = async () => 3;

    const req = { user: { _id: "u1" }, query: { page: "2", limit: "1" } };
    const res = makeRes();
    await AiController.listConversations(req, res, (e) => {
      throw e;
    });

    assert.equal(res.statusCode, 200);
    assert.equal(res.body.data.conversations.length, 1);
    assert.deepEqual(res.body.data.pagination, {
      page: 2,
      limit: 1,
      total: 3,
      totalPages: 3,
      hasMore: true,
    });
  });

  it("paginates, filters by language, and sorts GitHub repositories", async () => {
    GitHubService.getDashboard = async () => ({
      repos: [
        { id: 1, name: "a", language: "JavaScript", stargazers_count: 5, pushed_at: "2026-01-01T00:00:00Z" },
        { id: 2, name: "b", language: "JavaScript", stargazers_count: 42, pushed_at: "2026-01-02T00:00:00Z" },
        { id: 3, name: "c", language: "Python", stargazers_count: 100, pushed_at: "2026-01-03T00:00:00Z" },
      ],
      metrics: { langBreakdown: [] },
      topByStars: [],
      totalStars: 147,
      totalForks: 10,
    });

    const req = { user: { _id: "u1" }, query: { language: "javascript", sort: "stars", page: "1", limit: "1" } };
    const res = makeRes();
    await GitHubController.getRepositories(req, res, (e) => {
      throw e;
    });

    assert.equal(res.statusCode, 200);
    assert.equal(res.body.data.repos.length, 1);
    assert.equal(res.body.data.repos[0].name, "b");
    assert.deepEqual(res.body.data.pagination, {
      page: 1,
      limit: 1,
      total: 2,
      totalPages: 2,
      hasMore: true,
    });
  });
});

describe("Phase D — Repositories, AuthService session helpers, AiService.streamMessage & removed streamInsight", () => {
  const origSecret = process.env.JWT_SECRET;
  const origRefreshSecret = process.env.JWT_REFRESH_SECRET;
  const origSessionFind = Session.find;
  const origSessionFindOneAndDelete = Session.findOneAndDelete;
  const origUserFindById = User.findById;
  const origGhFindOne = GithubData.findOne;
  const origConvFindOne = ApexConversation.findOne;
  const origCfFindOne = CodeforcesProfile.findOne;

  beforeEach(() => {
    process.env.JWT_SECRET = "test-access-secret-value-at-least-32-chars-long";
    process.env.JWT_REFRESH_SECRET = "test-refresh-secret-value-at-least-32-chars-long";
  });

  afterEach(() => {
    process.env.JWT_SECRET = origSecret;
    process.env.JWT_REFRESH_SECRET = origRefreshSecret;
    Session.find = origSessionFind;
    Session.findOneAndDelete = origSessionFindOneAndDelete;
    User.findById = origUserFindById;
    GithubData.findOne = origGhFindOne;
    ApexConversation.findOne = origConvFindOne;
    CodeforcesProfile.findOne = origCfFindOne;
    resetAiClientForTests();
  });

  it("GithubRepository queries User and GithubData cleanly", async () => {
    User.findById = () => ({ select: () => ({ lean: async () => ({ oauth: { github: { id: "gh1" } } }) }) });
    GithubData.findOne = () => ({ lean: async () => ({ userId: "u1", data: { repos: [] } }) });

    assert.equal(await GithubRepository.isGithubStillLinked("u1"), true);
    assert.deepEqual(await GithubRepository.findGithubData("u1"), { userId: "u1", data: { repos: [] } });
  });

  it("AuthService.revokeSession validates ObjectId and AuthService.listSessions marks current", async () => {
    await assert.rejects(
      () => AuthService.revokeSession("u1", "not-an-id"),
      (err) => err.statusCode === 400 && err.code === "INVALID_ID"
    );

    const refreshToken = generateRefreshToken({ userId: "u1", email: "a@b.com", role: "user", tv: 0 });
    Session.find = () => ({
      sort: () => ({
        select: () => ({
          lean: async () => [
            { _id: "s1", userAgent: "Mac", ip: "127.0.0.1", tokenHash: "other" },
          ],
        }),
      }),
    });
    const list = await AuthService.listSessions("u1", refreshToken);
    assert.equal(list.length, 1);
    assert.equal(list[0].isCurrent, false);

    Session.findOneAndDelete = async () => ({ _id: "665f1234567890abcdef1234" });
    const revoked = await AuthService.revokeSession("u1", "665f1234567890abcdef1234");
    assert.deepEqual(revoked, { revoked: true });
  });

  it("AiService.streamMessage works without Express req/res via callbacks", async () => {
    const convId = "665f1234567890abcdef9999";
    const convDoc = {
      _id: convId,
      title: "New Conversation",
      messages: [],
      contextSnapshot: { compiledAt: new Date().toISOString(), codeforces: { handle: "demo" } },
      contextPromptBlock: "<user_telemetry>demo</user_telemetry>",
      rollingSummary: "",
      summarizedUpTo: 0,
      generateTitle(msg) {
        this.title = msg.slice(0, 20);
      },
      async save() {
        return this;
      },
    };
    ApexConversation.findOne = async () => convDoc;
    User.findById = () => ({ select: () => ({ lean: async () => ({ updatedAt: new Date(0) }) }) });
    CodeforcesProfile.findOne = () => ({
      select: () => ({ lean: async () => ({ isVerified: true, lastSyncedAt: new Date(0), updatedAt: new Date(0) }) }),
    });
    GithubData.findOne = () => ({ select: () => ({ lean: async () => null }) });

    setAiClientForTests({
      models: {
        async generateContentStream() {
          return (async function* () {
            yield { text: "Hello from " };
            yield { text: "transport-agnostic APEX." };
          })();
        },
      },
    });

    const events = [];
    let started = false;
    const result = await AiService.streamMessage({
      conversationId: convId,
      userId: "u1",
      userMessage: "Summarize my profile",
      onStart: () => {
        started = true;
      },
      onEvent: (evt) => events.push(evt),
    });

    assert.equal(started, true);
    assert.equal(result.aborted, false);
    assert.equal(events.some((e) => e.content === "Hello from "), true);
    assert.equal(events.some((e) => e.done === true), true);
    assert.equal(convDoc.messages.length, 2);
  });

  it("GET /api/ai/insight/stream is removed from aiRouter", () => {
    const legacyRoute = aiRouter.stack.find(
      (layer) => layer.route?.path === "/insight/stream"
    );
    assert.equal(legacyRoute, undefined, "Legacy /insight/stream route must be removed");
  });

  it("jumps straight to fallback model on 429 rate-limit errors without retrying primary", async () => {
    assert.equal(isRateLimitLlmError({ status: 429 }), true);
    assert.equal(isRateLimitLlmError({ code: "RESOURCE_EXHAUSTED" }), true);
    assert.equal(isRateLimitLlmError({ message: "Quota rate limit hit" }), true);
    assert.equal(isRateLimitLlmError({ status: 503 }), false);

    const genModels = [];
    const streamModels = [];
    setAiClientForTests({
      models: {
        async generateContent(req) {
          genModels.push(req.model);
          if (req.model === "gemini-2.5-flash") {
            const err = new Error("429 RESOURCE_EXHAUSTED");
            err.status = 429;
            throw err;
          }
          return { text: "fallback-ok" };
        },
        async generateContentStream(req) {
          streamModels.push(req.model);
          if (req.model === "gemini-2.5-flash") {
            const err = new Error("429 quota exceeded");
            err.status = 429;
            throw err;
          }
          return (async function* () {
            yield { text: "stream-fallback-ok" };
          })();
        },
      },
    });

    const genResult = await generateContentWithRetry({
      contents: "hi",
      retryDelaysMs: [1, 1],
    });
    assert.equal(genResult.model, "gemini-2.5-flash-lite");
    assert.deepEqual(genModels, ["gemini-2.5-flash", "gemini-2.5-flash-lite"]);

    const { stream, model, cleanup } = await generateContentStreamWithRetry({
      contents: [{ role: "user", parts: [{ text: "hi" }] }],
      retryDelaysMs: [1],
    });
    assert.equal(model, "gemini-2.5-flash-lite");
    assert.deepEqual(streamModels, ["gemini-2.5-flash", "gemini-2.5-flash-lite"]);
    let seen = "";
    for await (const chunk of stream) seen += chunk.text;
    assert.equal(seen, "stream-fallback-ok");
    cleanup();
  });

  it("getMaxToolRounds defaults to 1, omits tools on final round, and survives tool errors", async () => {
    const origMax = process.env.GEMINI_MAX_TOOL_ROUNDS;
    delete process.env.GEMINI_MAX_TOOL_ROUNDS;
    assert.equal(getMaxToolRounds(), 1);
    process.env.GEMINI_MAX_TOOL_ROUNDS = "0";
    assert.equal(getMaxToolRounds(), 0);
    process.env.GEMINI_MAX_TOOL_ROUNDS = "99";
    assert.equal(getMaxToolRounds(), 2);
    delete process.env.GEMINI_MAX_TOOL_ROUNDS;

    try {
      const convId = "665f1234567890abcdef8888";
      const convDoc = {
        _id: convId,
        title: "New Conversation",
        messages: [],
        contextSnapshot: { compiledAt: new Date().toISOString(), codeforces: { handle: "demo" } },
        contextPromptBlock: "<user_telemetry>demo</user_telemetry>",
        rollingSummary: "",
        summarizedUpTo: 0,
        generateTitle(msg) {
          this.title = msg.slice(0, 20);
        },
        async save() {
          return this;
        },
      };
      ApexConversation.findOne = async () => convDoc;
      User.findById = () => ({ select: () => ({ lean: async () => ({ updatedAt: new Date(0) }) }) });
      CodeforcesProfile.findOne = () => ({
        select: () => ({ lean: async () => ({ isVerified: true, lastSyncedAt: new Date(0), updatedAt: new Date(0) }) }),
      });
      GithubData.findOne = () => ({ select: () => ({ lean: async () => null }) });

      const seenTools = [];
      let round = 0;
      const origFind = CodeforcesSubmission.find;
      CodeforcesSubmission.find = () => {
        throw new Error("Simulated DB crash inside tool");
      };

      try {
        setAiClientForTests({
          models: {
            async generateContentStream(req) {
              round += 1;
              seenTools.push(Boolean(req.config.tools));
              if (round === 1) {
                return (async function* () {
                  yield {
                    functionCalls: [{ name: "get_codeforces_submissions", args: { tag: "dp" } }],
                  };
                })();
              }
              return (async function* () {
                yield { text: "Tool failed but APEX answered safely." };
              })();
            },
          },
        });

        const events = [];
        const result = await AiService.streamMessage({
          conversationId: convId,
          userId: "u1",
          userMessage: "Check my dp submissions",
          onEvent: (evt) => events.push(evt),
        });

        assert.equal(result.aborted, false);
        assert.equal(round, 2);
        assert.deepEqual(seenTools, [true, false]);
        assert.equal(
          events.some((e) => e.content === "Tool failed but APEX answered safely."),
          true
        );
      } finally {
        CodeforcesSubmission.find = origFind;
      }
    } finally {
      if (origMax === undefined) delete process.env.GEMINI_MAX_TOOL_ROUNDS;
      else process.env.GEMINI_MAX_TOOL_ROUNDS = origMax;
    }
  });
});

// Keep unused import check satisfied cleanly
void CodeforcesSubmission;
