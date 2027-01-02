import { describe, it, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import User from "../../models/User.js";
import Session from "../../models/Session.js";
import Otp from "../../models/Otp.js";
import ApiError from "../../utils/ApiError.js";
import AuthRepository from "./repository.js";
import {
  generateAccessToken,
  generateRefreshToken,
  hashRefreshToken,
  verifyRefreshTokenHash,
} from "../../utils/tokenHelper.js";
import { generateOTP } from "../../utils/otpHelper.js";
import authMiddleware from "../../middlewares/authMiddleware.js";
import errorHandler from "../../middlewares/errorHandler.js";
import {
  loginSchema,
  githubCallbackSchema,
  validate as validateAuth,
  validateQuery as validateAuthQuery,
} from "./validation.js";
import {
  initiateConnectionSchema,
  validate as validateCf,
} from "../codeforces/validation.js";
import {
  updateProfileSchema,
  validate as validateUser,
} from "../user/validation.js";
import UserService from "../user/service.js";

const makeRes = () => {
  const cookies = {};
  const clearedCookies = [];
  const res = {
    statusCode: 200,
    body: null,
    cookies,
    clearedCookies,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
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
  };
  return res;
};

describe("Phase 1 — refresh token SHA-256 hashing & rotation", () => {
  const origSecret = process.env.JWT_SECRET;
  const origRefreshSecret = process.env.JWT_REFRESH_SECRET;

  beforeEach(() => {
    process.env.JWT_SECRET = "test-access-secret-value-at-least-32-chars-long";
    process.env.JWT_REFRESH_SECRET = "test-refresh-secret-value-at-least-32-chars-long";
  });

  afterEach(() => {
    process.env.JWT_SECRET = origSecret;
    process.env.JWT_REFRESH_SECRET = origRefreshSecret;
  });

  it("generates distinct refresh tokens even within the same second via random jti", () => {
    const payload = { userId: "665f1234567890abcdef1234", email: "a@b.com", role: "user", tv: 0 };
    const t1 = generateRefreshToken(payload);
    const t2 = generateRefreshToken(payload);
    assert.notEqual(t1, t2);

    const h1 = hashRefreshToken(t1);
    const h2 = hashRefreshToken(t2);
    assert.notEqual(h1, h2);
    assert.equal(verifyRefreshTokenHash(t1, h1), true);
    assert.equal(verifyRefreshTokenHash(t2, h2), true);
    // Rotated old token must fail against the new hash (fixes bcrypt 72-byte truncation)
    assert.equal(verifyRefreshTokenHash(t1, h2), false);
    assert.equal(verifyRefreshTokenHash(t2, h1), false);
  });

  it("rejects malformed or legacy bcrypt hashes safely", () => {
    const token = generateRefreshToken({ userId: "665f1234567890abcdef1234", email: "a@b.com", role: "user", tv: 0 });
    assert.equal(verifyRefreshTokenHash(token, "$2b$04$invalidbcrypthashvalue000000000000000000000000000000000"), false);
    assert.equal(verifyRefreshTokenHash(token, ""), false);
    assert.equal(verifyRefreshTokenHash(token, null), false);
    assert.equal(verifyRefreshTokenHash("", hashRefreshToken(token)), false);
  });
});

describe("Phase 1 — authMiddleware silent refresh & tokenVersion revocation", () => {
  const origSecret = process.env.JWT_SECRET;
  const origRefreshSecret = process.env.JWT_REFRESH_SECRET;
  const origFindById = User.findById;
  const origFindByIdAndUpdate = User.findByIdAndUpdate;
  const origSessionFindOne = Session.findOne;
  const origSessionUpdateOne = Session.updateOne;
  const origSessionDeleteMany = Session.deleteMany;

  beforeEach(() => {
    process.env.JWT_SECRET = "test-access-secret-value-at-least-32-chars-long";
    process.env.JWT_REFRESH_SECRET = "test-refresh-secret-value-at-least-32-chars-long";
    Session.findOne = async () => null;
    Session.updateOne = async () => ({});
    Session.deleteMany = async () => ({});
  });

  afterEach(() => {
    process.env.JWT_SECRET = origSecret;
    process.env.JWT_REFRESH_SECRET = origRefreshSecret;
    User.findById = origFindById;
    User.findByIdAndUpdate = origFindByIdAndUpdate;
    Session.findOne = origSessionFindOne;
    Session.updateOne = origSessionUpdateOne;
    Session.deleteMany = origSessionDeleteMany;
  });

  it("silently refreshes accessToken when accessToken cookie is missing (15m eviction) and refreshToken is valid", async () => {
    const userId = "665f1234567890abcdef1234";
    const refreshToken = generateRefreshToken({ userId, email: "a@b.com", role: "user", tv: 2 });
    const storedHash = hashRefreshToken(refreshToken);

    User.findById = () => ({
      select: async () => ({
        _id: userId,
        email: "a@b.com",
        role: "user",
        security: { refreshTokenHash: storedHash, tokenVersion: 2 },
      }),
    });

    const req = { cookies: { refreshToken }, headers: {} };
    const res = makeRes();
    let nextCalled = false;

    await authMiddleware(req, res, () => {
      nextCalled = true;
    });

    assert.equal(nextCalled, true);
    assert.equal(req.user._id, userId);
    assert.equal(req.user.security.refreshTokenHash, undefined);
    assert.ok(res.cookies.accessToken?.val, "Expected a new accessToken cookie to be set");
  });

  it("rejects an access token whose tv claim does not match user.security.tokenVersion", async () => {
    const userId = "665f1234567890abcdef1234";
    const accessToken = generateAccessToken({ userId, email: "a@b.com", role: "user", tv: 0 });

    User.findById = () => ({
      select: async () => ({
        _id: userId,
        email: "a@b.com",
        role: "user",
        security: { tokenVersion: 1 },
      }),
    });

    const req = { cookies: { accessToken }, headers: {} };
    const res = makeRes();
    let nextCalled = false;

    await authMiddleware(req, res, () => {
      nextCalled = true;
    });

    assert.equal(nextCalled, false);
    assert.equal(res.statusCode, 401);
    assert.match(res.body.message, /revoked/i);
    assert.ok(res.clearedCookies.length > 0);
  });

  it("rejects stale refresh token hash and bumps tokenVersion", async () => {
    const userId = "665f1234567890abcdef1234";
    const oldToken = generateRefreshToken({ userId, email: "a@b.com", role: "user", tv: 0 });
    const newToken = generateRefreshToken({ userId, email: "a@b.com", role: "user", tv: 0 });
    const newHash = hashRefreshToken(newToken);
    let capturedUpdate = null;

    User.findById = () => ({
      select: async () => ({
        _id: userId,
        email: "a@b.com",
        role: "user",
        security: { refreshTokenHash: newHash, tokenVersion: 0 },
      }),
    });
    User.findByIdAndUpdate = async (id, update) => {
      capturedUpdate = { id, update };
    };

    const req = { cookies: { refreshToken: oldToken }, headers: {} };
    const res = makeRes();
    let nextCalled = false;

    await authMiddleware(req, res, () => {
      nextCalled = true;
    });

    assert.equal(nextCalled, false);
    assert.equal(res.statusCode, 401);
    assert.equal(capturedUpdate.id, userId);
    assert.deepEqual(capturedUpdate.update.$unset, { "security.refreshTokenHash": "" });
    assert.deepEqual(capturedUpdate.update.$inc, { "security.tokenVersion": 1 });
  });
});

describe("Phase 1 — Zod v4 validation fixes & user profile hardening", () => {
  it("returns 400 with field errors instead of throwing on invalid auth body & query", () => {
    const req1 = { body: { email: "bad", password: "" } };
    const res1 = makeRes();
    validateAuth(loginSchema)(req1, res1, () => assert.fail("next should not be called"));
    assert.equal(res1.statusCode, 400);
    assert.ok(Array.isArray(res1.body.errors) && res1.body.errors.length >= 1);

    const req2 = { query: { state: "abc" } };
    const res2 = makeRes();
    validateAuthQuery(githubCallbackSchema)(req2, res2, () => assert.fail("next should not be called"));
    assert.equal(res2.statusCode, 400);
    assert.ok(Array.isArray(res2.body.errors) && res2.body.errors.length >= 1);
  });

  it("returns 400 with field errors on invalid codeforces handle", () => {
    const req = { body: { handle: "bad;handle" } };
    const res = makeRes();
    validateCf(initiateConnectionSchema)(req, res, () => assert.fail("next should not be called"));
    assert.equal(res.statusCode, 400);
    assert.ok(Array.isArray(res.body.errors) && res.body.errors.length >= 1);
  });

  it("strips codeforces/github handles and rejects javascript: avatar URLs in user profile validation", () => {
    const req1 = {
      body: {
        name: "  Alice  ",
        handles: { codeforces: "spoofed", github: "spoofed", leetcode: "alice_lc" },
        profile: { avatar: "https://example.com/a.png" },
      },
    };
    const res1 = makeRes();
    let passed = false;
    validateUser(updateProfileSchema)(req1, res1, () => {
      passed = true;
    });
    assert.equal(passed, true);
    assert.equal(req1.body.name, "Alice");
    assert.equal(req1.body.handles.leetcode, "alice_lc");
    assert.equal("codeforces" in req1.body.handles, false);
    assert.equal("github" in req1.body.handles, false);

    const req2 = { body: { profile: { avatar: "javascript:alert(1)" } } };
    const res2 = makeRes();
    validateUser(updateProfileSchema)(req2, res2, () => assert.fail("next should not be called"));
    assert.equal(res2.statusCode, 400);
    assert.ok(Array.isArray(res2.body.errors) && res2.body.errors.length === 1);
  });

  it("builds dot-notation $set fields so partial profile updates do not clobber siblings", () => {
    const setFields = UserService.buildProfileSetFields({
      profile: { bio: "Hi" },
      handles: { leetcode: "alice", codeforces: "ignored" },
      preferences: { theme: "dark" },
    });
    assert.deepEqual(setFields, {
      "profile.bio": "Hi",
      "handles.leetcode": "alice",
      "preferences.theme": "dark",
    });
  });
});

describe("Phase 1 — errorHandler & OTP helper", () => {
  const origEnv = process.env.NODE_ENV;
  const origConsoleError = console.error;

  beforeEach(() => {
    console.error = () => {};
  });

  afterEach(() => {
    process.env.NODE_ENV = origEnv;
    console.error = origConsoleError;
  });

  it("hides raw 500 error messages in production", () => {
    process.env.NODE_ENV = "production";
    const res1 = makeRes();
    errorHandler(new Error("BREVO_API_KEY secret failure"), {}, res1, () => {});
    assert.equal(res1.statusCode, 500);
    assert.equal(res1.body.message, "Internal Server Error");

    const res2 = makeRes();
    errorHandler(new ApiError(500, "Mongo internal URI leak"), {}, res2, () => {});
    assert.equal(res2.statusCode, 500);
    assert.equal(res2.body.message, "Internal Server Error");

    const res3 = makeRes();
    errorHandler(new ApiError(400, "Invalid OTP"), {}, res3, () => {});
    assert.equal(res3.statusCode, 400);
    assert.equal(res3.body.message, "Invalid OTP");

    const res4 = makeRes();
    errorHandler(
      new ApiError(503, "Email delivery unavailable", "EMAIL_DELIVERY_UNAVAILABLE"),
      {},
      res4,
      () => {}
    );
    assert.equal(res4.statusCode, 503);
    assert.equal(res4.body.code, "EMAIL_DELIVERY_UNAVAILABLE");
    assert.equal(res4.body.message, "Email delivery unavailable");
  });

  it("handles duplicate key error with missing keyValue and sanitizes CastError", () => {
    process.env.NODE_ENV = "production";
    const res1 = makeRes();
    errorHandler({ code: 11000 }, {}, res1, () => {});
    assert.equal(res1.statusCode, 409);
    assert.equal(res1.body.message, "Field already exists.");

    const res2 = makeRes();
    errorHandler({ name: "CastError", path: "_id", value: "bad-id" }, {}, res2, () => {});
    assert.equal(res2.statusCode, 400);
    assert.equal(res2.body.message, "Invalid resource identifier.");
  });

  it("generates 6-digit numeric OTP strings", () => {
    for (let i = 0; i < 50; i++) {
      const otp = generateOTP();
      assert.match(otp, /^\d{6}$/);
    }
  });
});

describe("Phase 1 — AuthRepository NoSQL query guards", () => {
  const origFindOne = User.findOne;
  const origOtpFindOne = Otp.findOne;

  afterEach(() => {
    User.findOne = origFindOne;
    Otp.findOne = origOtpFindOne;
  });

  it("rejects non-string operator objects and wraps valid string filters with $eq", async () => {
    await assert.rejects(
      () => AuthRepository.findUserByEmail({ $ne: null }),
      (err) => err instanceof ApiError && err.statusCode === 400
    );
    await assert.rejects(
      () => AuthRepository.findOtp({ $gt: "" }, "signup"),
      (err) => err instanceof ApiError && err.statusCode === 400
    );

    let capturedUserFilter = null;
    User.findOne = (filter) => {
      capturedUserFilter = filter;
      return { select: async () => null };
    };
    await AuthRepository.findUserByEmail("alice@example.com");
    assert.deepEqual(capturedUserFilter, { email: { $eq: "alice@example.com" } });

    let capturedOtpFilter = null;
    Otp.findOne = (filter) => {
      capturedOtpFilter = filter;
      return { sort: async () => null };
    };
    await AuthRepository.findOtp("alice@example.com", "signup");
    assert.deepEqual(capturedOtpFilter, {
      email: { $eq: "alice@example.com" },
      purpose: { $eq: "signup" },
    });
  });
});
