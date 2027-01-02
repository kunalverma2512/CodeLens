import { describe, it, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import axios from "axios";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Session from "../models/Session.js";
import AuthController from "../modules/auth/controller.js";
import AuthService from "../modules/auth/service.js";
import AuthRepository from "../modules/auth/repository.js";
import UserRepository, { PUBLIC_USER_PROJECTION } from "../modules/user/repository.js";
import CodeforcesService from "../modules/codeforces/service.js";
import CodeforcesRepository from "../modules/codeforces/repository.js";
import GitHubService from "../modules/github/service.js";
import ContestService from "../modules/contests/service.js";
import ContestRepository from "../modules/contests/repository.js";
import authMiddleware, { SESSION_ROTATION_GRACE_MS } from "../middlewares/authMiddleware.js";
import {
  generateAccessToken,
  generateRefreshToken,
  hashRefreshToken,
} from "../utils/tokenHelper.js";
import { sendVerificationOTP } from "../utils/emailService.js";
import { maskEmail } from "../utils/logger.js";
import ApiError from "../utils/ApiError.js";
import {
  _setMinIntervalMsForTests,
  _setRetryDelaysForTests,
  _resetQueueForTests,
} from "../utils/codeforcesApi.js";

const makeRes = () => {
  const cookies = {};
  const clearedCookies = [];
  const res = {
    statusCode: 200,
    body: null,
    cookies,
    clearedCookies,
    status(c) {
      this.statusCode = c;
      return this;
    },
    json(p) {
      this.body = p;
      return this;
    },
    cookie(name, val, opts) {
      cookies[name] = { val, opts };
      return this;
    },
    clearCookie(name, opts) {
      clearedCookies.push({ name, opts });
      return this;
    },
    redirect(url) {
      this.redirectUrl = url;
      return this;
    },
  };
  return res;
};

describe("Phase A — Multi-device Session rotation grace, theft detection & logout DoS protection", () => {
  const origSecret = process.env.JWT_SECRET;
  const origRefreshSecret = process.env.JWT_REFRESH_SECRET;
  const origUserFindById = User.findById;
  const origUserUpdate = User.findByIdAndUpdate;
  const origUserUpdateOne = User.updateOne;
  const origSessionFindOne = Session.findOne;
  const origSessionUpdateOne = Session.updateOne;
  const origSessionDeleteOne = Session.deleteOne;
  const origSessionDeleteMany = Session.deleteMany;

  beforeEach(() => {
    process.env.JWT_SECRET = "test-access-secret-value-at-least-32-chars-long";
    process.env.JWT_REFRESH_SECRET = "test-refresh-secret-value-at-least-32-chars-long";
  });

  afterEach(() => {
    process.env.JWT_SECRET = origSecret;
    process.env.JWT_REFRESH_SECRET = origRefreshSecret;
    User.findById = origUserFindById;
    User.findByIdAndUpdate = origUserUpdate;
    User.updateOne = origUserUpdateOne;
    Session.findOne = origSessionFindOne;
    Session.updateOne = origSessionUpdateOne;
    Session.deleteOne = origSessionDeleteOne;
    Session.deleteMany = origSessionDeleteMany;
  });

  it("allows multi-tab refresh race within 15s grace window without nuking sessions", async () => {
    const userId = "665f1234567890abcdef1234";
    const oldToken = generateRefreshToken({ userId, email: "a@b.com", role: "user", tv: 0 });
    let revokedAll = false;

    User.findById = () => ({
      select: () => ({
        lean: async () => ({ _id: userId, email: "a@b.com", role: "user", security: { tokenVersion: 0 } }),
      }),
    });
    Session.findOne = (filter) => ({
      lean: async () => {
        if (filter.previousTokenHash) {
          return { _id: "sess1", rotatedAt: new Date(Date.now() - 2_000) };
        }
        return null;
      },
    });
    Session.deleteMany = async () => {
      revokedAll = true;
    };
    User.findByIdAndUpdate = async () => {
      revokedAll = true;
    };

    const req = { cookies: { refreshToken: oldToken }, headers: {} };
    const res = makeRes();
    let nextErr = null;
    await AuthController.refresh(req, res, (err) => {
      nextErr = err;
    });

    assert.equal(nextErr?.statusCode, 401);
    assert.equal(nextErr?.code, "SESSION_ROTATED_RETRY");
    assert.equal(revokedAll, false, "Must not nuke sessions during multi-tab grace window");
    assert.equal(res.clearedCookies.length, 0, "Must not clear cookies on retryable tab race");
  });

  it("revokes all sessions when rotated token is replayed after the 15s grace window", async () => {
    const userId = "665f1234567890abcdef1234";
    const oldToken = generateRefreshToken({ userId, email: "a@b.com", role: "user", tv: 0 });
    let deletedAll = false;
    let bumpedVersion = false;

    User.findById = () => ({
      select: () => ({
        lean: async () => ({ _id: userId, email: "a@b.com", role: "user", security: { tokenVersion: 0 } }),
      }),
    });
    Session.findOne = (filter) => ({
      lean: async () => {
        if (filter.previousTokenHash) {
          return {
            _id: "sess1",
            rotatedAt: new Date(Date.now() - SESSION_ROTATION_GRACE_MS - 5_000),
          };
        }
        return null;
      },
    });
    Session.deleteMany = async () => {
      deletedAll = true;
    };
    User.findByIdAndUpdate = async (_id, update) => {
      if (update?.$inc?.["security.tokenVersion"] === 1) bumpedVersion = true;
    };

    const req = { cookies: { refreshToken: oldToken }, headers: {} };
    const res = makeRes();
    let nextErr = null;
    await AuthController.refresh(req, res, (err) => {
      nextErr = err;
    });

    assert.equal(nextErr?.statusCode, 401);
    assert.equal(nextErr?.code, "SESSION_REVOKED");
    assert.equal(deletedAll, true);
    assert.equal(bumpedVersion, true);
  });

  it("logout with refreshToken cookie deletes ONLY that device session", async () => {
    const userId = "665f1234567890abcdef1234";
    const refreshToken = generateRefreshToken({ userId, email: "a@b.com", role: "user", tv: 0 });
    let deletedOneFilter = null;
    let deletedAll = false;

    Session.deleteOne = async (filter) => {
      deletedOneFilter = filter;
    };
    Session.deleteMany = async () => {
      deletedAll = true;
    };
    User.updateOne = async () => ({});

    const req = { cookies: { refreshToken }, headers: {} };
    const res = makeRes();
    await AuthController.logout(req, res, (err) => {
      if (err) throw err;
    });

    assert.equal(deletedOneFilter.user, userId);
    assert.equal(deletedOneFilter.tokenHash, hashRefreshToken(refreshToken));
    assert.equal(deletedAll, false, "Single-device logout must not wipe other devices");
    assert.equal(res.statusCode, 200);
  });

  it("logout ignores expired Bearer JWTs so leaked tokens cannot DoS-logout active users", async () => {
    const userId = "665f1234567890abcdef1234";
    const expiredAccess = jwt.sign(
      { userId, email: "a@b.com", role: "user", tv: 0 },
      process.env.JWT_SECRET,
      { expiresIn: -10 }
    );
    let touchedDb = false;
    Session.deleteMany = async () => {
      touchedDb = true;
    };
    User.findByIdAndUpdate = async () => {
      touchedDb = true;
    };

    const req = {
      cookies: {},
      headers: { authorization: `Bearer ${expiredAccess}` },
    };
    const res = makeRes();
    await AuthController.logout(req, res, (err) => {
      if (err) throw err;
    });

    assert.equal(touchedDb, false);
    assert.equal(res.statusCode, 200);
  });

  it("authMiddleware forwards unexpected DB errors to next(err) instead of masking as 401", async () => {
    const userId = "665f1234567890abcdef1234";
    const accessToken = generateAccessToken({ userId, email: "a@b.com", role: "user", tv: 0 });
    const dbError = new Error("MongoNetworkError: topology closed");

    User.findById = () => ({
      select: () => ({
        lean: async () => {
          throw dbError;
        },
      }),
    });

    const req = { cookies: { accessToken }, headers: {} };
    const res = makeRes();
    let capturedErr = null;
    await authMiddleware(req, res, (err) => {
      capturedErr = err;
    });

    assert.equal(capturedErr, dbError);
  });
});

describe("Phase A — Brevo email privacy, textContent, OTP cooldown & rollback", () => {
  const origAxiosPost = axios.post;
  const origFindUser = AuthRepository.findUserByEmailWithoutPassword;
  const origFindOtp = AuthRepository.findOtp;
  const origCreateOtp = AuthRepository.createOtp;
  const origDeleteOtp = AuthRepository.deleteOtp;
  const origKey = process.env.BREVO_API_KEY;
  const origSender = process.env.BREVO_SENDER_EMAIL;

  afterEach(() => {
    axios.post = origAxiosPost;
    AuthRepository.findUserByEmailWithoutPassword = origFindUser;
    AuthRepository.findOtp = origFindOtp;
    AuthRepository.createOtp = origCreateOtp;
    AuthRepository.deleteOtp = origDeleteOtp;
    process.env.BREVO_API_KEY = origKey;
    process.env.BREVO_SENDER_EMAIL = origSender;
  });

  it("maskEmail hides local part and sendVerificationOTP includes textContent", async () => {
    assert.equal(maskEmail("kunalverma@gmail.com"), "k***@gmail.com");
    assert.equal(maskEmail("invalid"), "[redacted]");

    process.env.BREVO_API_KEY = "test-brevo-key";
    process.env.BREVO_SENDER_EMAIL = "noreply@codelens.test";
    let sentPayload = null;
    axios.post = async (_url, payload) => {
      sentPayload = payload;
      return { data: {} };
    };

    await sendVerificationOTP("user@example.com", "123456");
    assert.ok(typeof sentPayload.textContent === "string" && sentPayload.textContent.includes("123456"));
    assert.ok(typeof sentPayload.htmlContent === "string" && sentPayload.htmlContent.includes("123456"));
  });

  it("forgotPassword returns uniform 200 on cooldown and rolls back OTP when Brevo fails", async () => {
    AuthRepository.findUserByEmailWithoutPassword = async () => ({
      _id: "u1",
      email: "u@example.com",
      isVerified: true,
      authProvider: "local",
    });

    // Cooldown path returns uniform message (no 429 oracle)
    AuthRepository.findOtp = async () => ({ createdAt: new Date() });
    const coolResult = await AuthService.forgotPassword({ email: "u@example.com" });
    assert.match(coolResult.message, /if an eligible account exists/i);

    // Brevo failure path rolls back OTP
    AuthRepository.findOtp = async () => null;
    let rolledBack = false;
    AuthRepository.createOtp = async () => ({ _id: "otp1" });
    AuthRepository.deleteOtp = async () => {
      rolledBack = true;
    };
    process.env.BREVO_API_KEY = "test-brevo-key";
    process.env.BREVO_SENDER_EMAIL = "noreply@codelens.test";
    axios.post = async () => {
      throw new Error("Brevo 503");
    };

    await assert.rejects(() => AuthService.forgotPassword({ email: "u@example.com" }));
    assert.equal(rolledBack, true);
  });

  it("sanitizes Brevo 401 unrecognised IP AxiosError into safe 503 without leaking api-key", async () => {
    const secretKey = "xkeysib-super-secret-test-key-should-never-leak";
    process.env.BREVO_API_KEY = secretKey;
    process.env.BREVO_SENDER_EMAIL = "noreply@codelens.test";

    axios.post = async () => {
      const axiosErr = new Error("Request failed with status code 401");
      axiosErr.response = {
        status: 401,
        data: {
          code: "unauthorized",
          message:
            "We have detected you are using an unrecognised IP address 104.28.199.147. Add it at https://app.brevo.com/security/authorised_ips",
        },
      };
      axiosErr.config = { headers: { "api-key": secretKey } };
      throw axiosErr;
    };

    await assert.rejects(
      () => sendVerificationOTP("user@example.com", "654321"),
      (err) => {
        assert.ok(err instanceof ApiError);
        assert.equal(err.statusCode, 503);
        assert.equal(err.code, "EMAIL_DELIVERY_UNAVAILABLE");
        assert.ok(!String(err.message).includes(secretKey));
        assert.ok(!String(err.stack || "").includes(secretKey));
        assert.equal(err.config, undefined);
        return true;
      }
    );
  });

  it("register rolls back user and OTP and propagates 503 EMAIL_DELIVERY_UNAVAILABLE when Brevo fails", async () => {
    const origCreateUser = AuthRepository.createUser;
    const origDeleteUserById = AuthRepository.deleteUserById;
    const origFindByEmail = AuthRepository.findUserByEmailWithoutPassword;
    const origCreateOtp = AuthRepository.createOtp;
    const origDeleteOtp = AuthRepository.deleteOtp;

    let deletedUserId = null;
    let deletedOtpArgs = null;

    AuthRepository.findUserByEmailWithoutPassword = async () => null;
    AuthRepository.createUser = async (data) => ({
      _id: "new-user-123",
      name: data.name,
      email: data.email,
      isVerified: false,
    });
    AuthRepository.createOtp = async () => ({ _id: "otp-new-1" });
    AuthRepository.deleteOtp = async (email, purpose) => {
      deletedOtpArgs = { email, purpose };
    };
    AuthRepository.deleteUserById = async (id) => {
      deletedUserId = id;
    };

    process.env.BREVO_API_KEY = "test-brevo-key";
    process.env.BREVO_SENDER_EMAIL = "noreply@codelens.test";
    axios.post = async () => {
      const err = new Error("Request failed with status code 401");
      err.response = {
        status: 401,
        data: { code: "unauthorized", message: "unrecognised IP address" },
      };
      throw err;
    };

    try {
      await assert.rejects(
        () =>
          AuthService.register({
            name: "Test User",
            email: "newuser@example.com",
            password: "Password@123",
          }),
        (err) => {
          assert.ok(err instanceof ApiError);
          assert.equal(err.statusCode, 503);
          assert.equal(err.code, "EMAIL_DELIVERY_UNAVAILABLE");
          return true;
        }
      );
      assert.equal(deletedUserId, "new-user-123");
      assert.deepEqual(deletedOtpArgs, { email: "newuser@example.com", purpose: "signup" });
    } finally {
      AuthRepository.createUser = origCreateUser;
      AuthRepository.deleteUserById = origDeleteUserById;
      AuthRepository.findUserByEmailWithoutPassword = origFindByEmail;
      AuthRepository.createOtp = origCreateOtp;
      AuthRepository.deleteOtp = origDeleteOtp;
    }
  });
});

describe("Phase A — Codeforces handle-switch purge & GitHub partial-failure cache guard", () => {
  const origFindByUser = CodeforcesRepository.findProfileByUserId;
  const origFindVerified = CodeforcesRepository.findVerifiedProfileByHandle;
  const origUpsert = CodeforcesRepository.upsertProfile;
  const origDelSubs = CodeforcesRepository.deleteSubmissionsByUserId;
  const origDelRatings = CodeforcesRepository.deleteRatingHistoryByUserId;
  const origSetHandle = CodeforcesRepository.setUserCodeforcesHandle;
  const origAxiosGet = axios.get;
  const origSyncUserData = CodeforcesService.syncUserData;

  beforeEach(() => {
    _setMinIntervalMsForTests(0);
    _setRetryDelaysForTests([]);
    _resetQueueForTests();
  });

  afterEach(() => {
    CodeforcesRepository.findProfileByUserId = origFindByUser;
    CodeforcesRepository.findVerifiedProfileByHandle = origFindVerified;
    CodeforcesRepository.upsertProfile = origUpsert;
    CodeforcesRepository.deleteSubmissionsByUserId = origDelSubs;
    CodeforcesRepository.deleteRatingHistoryByUserId = origDelRatings;
    CodeforcesRepository.setUserCodeforcesHandle = origSetHandle;
    axios.get = origAxiosGet;
    CodeforcesService.syncUserData = origSyncUserData;
  });

  it("purges old submissions and rating history when switching to a different CF handle", async () => {
    let subsDeleted = false;
    let ratingsDeleted = false;

    CodeforcesRepository.findProfileByUserId = async () => ({
      handle: "new_handle",
      verificationCode: "ABCD1234",
      verificationExpiry: new Date(Date.now() + 60_000),
    });
    // Simulate a case where profile previously had an old handle before verification completes:
    let calls = 0;
    CodeforcesRepository.findProfileByUserId = async () => {
      calls += 1;
      return {
        handle: calls === 1 ? "new_handle" : "old_handle",
        verificationCode: "ABCD1234",
        verificationExpiry: new Date(Date.now() + 60_000),
      };
    };
    CodeforcesRepository.findVerifiedProfileByHandle = async () => null;
    CodeforcesRepository.upsertProfile = async () => ({});
    CodeforcesRepository.setUserCodeforcesHandle = async () => ({});
    CodeforcesRepository.deleteSubmissionsByUserId = async () => {
      subsDeleted = true;
    };
    CodeforcesRepository.deleteRatingHistoryByUserId = async () => {
      ratingsDeleted = true;
    };
    CodeforcesService.syncUserData = async () => ({});
    axios.get = async () => ({
      data: { status: "OK", result: [{ handle: "new_handle", lastName: "ABCD1234" }] },
    });

    const result = await CodeforcesService.verifyConnection("u1");
    assert.equal(result.isVerified, true);
    assert.equal(subsDeleted, true);
    assert.equal(ratingsDeleted, true);
  });

  it("GitHub _testMergeWithPreviousCache preserves cached sections on partial failure", () => {
    const previous = {
      contributions: { totalCommitContributions: 420 },
      langByBytes: [{ name: "JavaScript", bytes: 50000 }],
      repoLanguages: [{ repo: "app", langs: { JavaScript: 50000 } }],
      prs: { total_count: 18, total_authored: 20, items: [{ id: 1 }] },
      issues: { total_count: 7, items: [] },
      metrics: { totalCommits: 420, mergeRatio: 90, consistencyScore: 80 },
    };
    const fresh = {
      _partialFailures: ["contributions", "languages", "mergedPrs"],
      contributions: null,
      langByBytes: [],
      repoLanguages: [],
      prs: { total_count: 0, total_authored: 0, items: [] },
      issues: { total_count: 8, items: [] },
      metrics: { totalCommits: 0, mergeRatio: 0, consistencyScore: 0 },
    };

    const { mergedData, isStale } = GitHubService._testMergeWithPreviousCache(fresh, previous);
    assert.equal(isStale, true);
    assert.equal(mergedData._partialFailures, undefined);
    assert.equal(mergedData.contributions.totalCommitContributions, 420);
    assert.equal(mergedData.langByBytes[0].name, "JavaScript");
    assert.equal(mergedData.prs.total_count, 18);
    assert.equal(mergedData.metrics.mergeRatio, 90);
    // Healthy field still updates
    assert.equal(mergedData.issues.total_count, 8);
  });
});

describe("Phase A — Contest live end-time filtering & UserRepository DTO", () => {
  const origGetUpcoming = ContestRepository.getUpcomingContests;
  const origFindById = ContestRepository.findByContestId;

  afterEach(() => {
    ContestRepository.getUpcomingContests = origGetUpcoming;
    ContestRepository.findByContestId = origFindById;
  });

  it("filters out already-ended contests and recomputes relativeTimeSeconds live", async () => {
    const nowSec = Math.floor(Date.now() / 1000);
    ContestRepository.getUpcomingContests = async () => [
      { contestId: 1, name: "Ended", phase: "CODING", startTimeSeconds: nowSec - 10_000, durationSeconds: 7200 },
      { contestId: 2, name: "Upcoming", phase: "BEFORE", startTimeSeconds: nowSec + 3600, durationSeconds: 7200 },
    ];

    const list = await ContestService.getUpcomingContests();
    assert.equal(list.length, 1);
    assert.equal(list[0].contestId, 2);
    assert.ok(list[0].relativeTimeSeconds < 0);
  });

  it("addReminder rejects a contest whose end time has already passed", async () => {
    const nowSec = Math.floor(Date.now() / 1000);
    ContestRepository.findByContestId = async () => ({
      name: "Stale Cached Round",
      phase: "CODING",
      startTimeSeconds: nowSec - 9000,
      durationSeconds: 7200,
    });

    await assert.rejects(
      () => ContestService.addReminder("u1", 99),
      (err) => err instanceof ApiError && err.statusCode === 400
    );
  });

  it("UserRepository projection excludes security, dashboardSummary, and accessToken", () => {
    assert.ok(PUBLIC_USER_PROJECTION.includes("-password"));
    assert.ok(PUBLIC_USER_PROJECTION.includes("-security"));
    assert.ok(PUBLIC_USER_PROJECTION.includes("-dashboardSummary"));
    assert.ok(PUBLIC_USER_PROJECTION.includes("-oauth.github.accessToken"));
    assert.equal(typeof UserRepository.findByIdForDeletion, "function");
  });
});
