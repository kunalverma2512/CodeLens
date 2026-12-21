import { describe, it, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import crypto from "crypto";
import axios from "axios";
import jwt from "jsonwebtoken";
import { encryptSecret, decryptSecret } from "../../utils/cryptoHelper.js";
import AuthService, { sanitizeRedirectPath } from "../auth/service.js";
import AuthRepository from "../auth/repository.js";
import GitHubService from "./service.js";
import User from "../../models/User.js";
import GithubData from "../../models/GithubData.js";
import ApiError from "../../utils/ApiError.js";

describe("Phase 2 — AES-256-GCM GitHub token encryption", () => {
  const origEncKey = process.env.GITHUB_TOKEN_ENCRYPTION_KEY;
  const origRefresh = process.env.JWT_REFRESH_SECRET;
  const origJwt = process.env.JWT_SECRET;

  beforeEach(() => {
    process.env.JWT_SECRET = "test-jwt-secret-value-at-least-32-chars-long";
    process.env.JWT_REFRESH_SECRET = "test-refresh-secret-value-at-least-32-chars-long";
    process.env.GITHUB_TOKEN_ENCRYPTION_KEY = crypto.randomBytes(32).toString("hex");
  });

  afterEach(() => {
    if (origEncKey === undefined) delete process.env.GITHUB_TOKEN_ENCRYPTION_KEY;
    else process.env.GITHUB_TOKEN_ENCRYPTION_KEY = origEncKey;
    process.env.JWT_REFRESH_SECRET = origRefresh;
    process.env.JWT_SECRET = origJwt;
  });

  it("encrypts and decrypts tokens round-trip and leaves legacy plaintext readable", () => {
    const raw = "gho_superSecretTestToken12345";
    const encrypted = encryptSecret(raw);
    assert.ok(encrypted.startsWith("enc:v1:"));
    assert.notEqual(encrypted, raw);
    assert.equal(encrypted.includes(raw), false);
    assert.equal(decryptSecret(encrypted), raw);
    // Idempotent on already encrypted values
    assert.equal(encryptSecret(encrypted), encrypted);
    // Backward compatibility with legacy plaintext tokens
    assert.equal(decryptSecret("gho_legacyPlaintext"), "gho_legacyPlaintext");
  });

  it("rejects tampered ciphertext and supports transition from fallback HMAC key", () => {
    const raw = "gho_transitionToken";
    // Encrypt while GITHUB_TOKEN_ENCRYPTION_KEY is unset (uses fallback HMAC key)
    delete process.env.GITHUB_TOKEN_ENCRYPTION_KEY;
    const encWithFallback = encryptSecret(raw);

    // Add a dedicated key later — transition fallback must still decrypt it
    process.env.GITHUB_TOKEN_ENCRYPTION_KEY = crypto.randomBytes(32).toString("hex");
    assert.equal(decryptSecret(encWithFallback), raw);

    // Tampered payload must return null
    const tampered = encWithFallback.slice(0, -2) + (encWithFallback.endsWith("00") ? "ff" : "00");
    assert.equal(decryptSecret(tampered), null);
  });
});

describe("Phase 2 — OAuth redirect sanitization & state key confusion defense", () => {
  const origClientUrl = process.env.CLIENT_URL;
  const origJwt = process.env.JWT_SECRET;
  const origStateSecret = process.env.GITHUB_STATE_SECRET;

  beforeEach(() => {
    process.env.CLIENT_URL = "https://codelens.example.com";
    process.env.JWT_SECRET = "test-jwt-secret-value-at-least-32-chars-long";
    delete process.env.GITHUB_STATE_SECRET;
  });

  afterEach(() => {
    process.env.CLIENT_URL = origClientUrl;
    process.env.JWT_SECRET = origJwt;
    if (origStateSecret === undefined) delete process.env.GITHUB_STATE_SECRET;
    else process.env.GITHUB_STATE_SECRET = origStateSecret;
  });

  it("blocks open redirects and allows only safe relative app paths", () => {
    assert.equal(sanitizeRedirectPath("/dashboard", "/fallback"), "/dashboard");
    assert.equal(sanitizeRedirectPath("/account-center", "/fallback"), "/account-center");
    assert.equal(sanitizeRedirectPath("https://evil.com", "/dashboard"), "/dashboard");
    assert.equal(sanitizeRedirectPath("//evil.com/phish", "/dashboard"), "/dashboard");
    assert.equal(sanitizeRedirectPath("/\\evil.com", "/dashboard"), "/dashboard");
    assert.equal(sanitizeRedirectPath("/dashboard?x=1", "/fallback"), "/fallback");
    assert.equal(sanitizeRedirectPath("", "/account-center"), "/account-center");
  });

  it("rejects access tokens signed with raw JWT_SECRET as OAuth state tokens", () => {
    const forgedState = jwt.sign(
      { userId: "123", mode: "connect", purpose: "github-oauth-state" },
      process.env.JWT_SECRET,
      { expiresIn: "10m" }
    );
    assert.throws(
      () => AuthService._testVerifyStateToken(forgedState),
      (err) => err instanceof ApiError && err.statusCode === 400
    );

    const validState = AuthService._testBuildStateToken({ mode: "login", nonceHash: "a".repeat(64) });
    const decoded = AuthService._testVerifyStateToken(validState);
    assert.equal(decoded.mode, "login");
    assert.equal(decoded.purpose, "github-oauth-state");
  });

  it("rejects OAuth callback when nonce cookie is missing/mismatched or connect userId mismatches", async () => {
    process.env.GITHUB_CLIENT_ID = "id";
    process.env.GITHUB_CLIENT_SECRET = "secret";
    process.env.GITHUB_CALLBACK_URL = "https://api.example.com/api/auth/github/callback";

    const nonce = crypto.randomBytes(32).toString("hex");
    const nonceHash = crypto.createHash("sha256").update(nonce).digest("hex");
    const connectState = AuthService._testBuildStateToken({
      mode: "connect",
      userId: "user-A",
      nonceHash,
    });

    await assert.rejects(
      () => AuthService.handleGithubCallback({ code: "c", state: connectState, nonceCookie: "wrong-nonce", authenticatedUserId: "user-A" }),
      (err) => err instanceof ApiError && err.statusCode === 400
    );

    await assert.rejects(
      () => AuthService.handleGithubCallback({ code: "c", state: connectState, nonceCookie: nonce, authenticatedUserId: "user-B" }),
      (err) => err instanceof ApiError && err.statusCode === 403
    );

    await assert.rejects(
      () => AuthService.handleGithubCallback({ code: "c", state: connectState, nonceCookie: nonce, authenticatedUserId: null }),
      (err) => err instanceof ApiError && err.statusCode === 403
    );
  });
});

describe("Phase 2 — verified-only email & account takeover defenses", () => {
  const origAxiosGet = axios.get;
  const origFindByGhId = AuthRepository.findUserByGithubId;
  const origFindByEmail = AuthRepository.findUserByEmailWithoutPassword;
  const origUpdateGh = AuthRepository.updateUserGithubIdentity;
  const origClaim = AuthRepository.claimUnverifiedLocalAccountForGithub;

  afterEach(() => {
    axios.get = origAxiosGet;
    AuthRepository.findUserByGithubId = origFindByGhId;
    AuthRepository.findUserByEmailWithoutPassword = origFindByEmail;
    AuthRepository.updateUserGithubIdentity = origUpdateGh;
    AuthRepository.claimUnverifiedLocalAccountForGithub = origClaim;
  });

  it("never falls back to unverified GitHub emails", async () => {
    axios.get = async () => ({
      data: [
        { email: "victim@example.com", primary: true, verified: false },
        { email: "other@example.com", primary: false, verified: false },
      ],
    });
    assert.equal(await AuthService._testResolveGithubEmail("tok"), null);

    axios.get = async () => ({
      data: [
        { email: "unverified@example.com", primary: true, verified: false },
        { email: "Real@Example.com", primary: false, verified: true },
      ],
    });
    assert.equal(await AuthService._testResolveGithubEmail("tok"), "real@example.com");
  });

  it("refreshes accessToken and username on returning GitHub login", async () => {
    let captured = null;
    AuthRepository.findUserByGithubId = async () => ({ _id: "u1", oauth: { github: { id: "42", username: "old" } } });
    AuthRepository.updateUserGithubIdentity = async (id, data) => {
      captured = { id, data };
      return { _id: id, ...data };
    };

    await AuthService._testFindOrCreateGithubUser({
      githubProfile: { id: 42, login: "new-handle", html_url: "https://github.com/new-handle", avatar_url: "https://a" },
      githubEmail: "u@example.com",
      githubToken: "gho_freshToken",
    });

    assert.equal(captured.id, "u1");
    assert.equal(captured.data.username, "new-handle");
    assert.ok(captured.data.accessToken.startsWith("enc:v1:"));
    assert.equal(decryptSecret(captured.data.accessToken), "gho_freshToken");
  });

  it("blocks silent takeover of verified local accounts and resets password for unverified accounts", async () => {
    AuthRepository.findUserByGithubId = async () => null;
    AuthRepository.findUserByEmailWithoutPassword = async () => ({
      _id: "u2",
      email: "victim@example.com",
      isVerified: true,
      oauth: {},
    });

    await assert.rejects(
      () => AuthService._testFindOrCreateGithubUser({
        githubProfile: { id: 99, login: "gh99", html_url: "https://github.com/gh99" },
        githubEmail: "victim@example.com",
        githubToken: "gho_tok",
      }),
      (err) => err instanceof ApiError && err.statusCode === 409
    );

    let claimedPayload = null;
    AuthRepository.findUserByEmailWithoutPassword = async () => ({
      _id: "u3",
      email: "unverified@example.com",
      isVerified: false,
      oauth: {},
    });
    AuthRepository.claimUnverifiedLocalAccountForGithub = async (id, data) => {
      claimedPayload = { id, data };
      return { _id: id, authProvider: "github", isVerified: true };
    };

    await AuthService._testFindOrCreateGithubUser({
      githubProfile: { id: 100, login: "gh100", html_url: "https://github.com/gh100" },
      githubEmail: "unverified@example.com",
      githubToken: "gho_tok2",
    });

    assert.equal(claimedPayload.id, "u3");
    assert.ok(claimedPayload.data.hashedPassword.startsWith("$2"));
    assert.ok(claimedPayload.data.githubIdentity.accessToken.startsWith("enc:v1:"));
  });
});

describe("Phase 2 — GitHub metrics & disconnect guards", () => {
  const origFindById = User.findById;
  const origFindByIdAndUpdate = User.findByIdAndUpdate;
  const origDeleteOne = GithubData.deleteOne;

  afterEach(() => {
    User.findById = origFindById;
    User.findByIdAndUpdate = origFindByIdAndUpdate;
    GithubData.deleteOne = origDeleteOne;
  });

  it("computes accurate mergeRatio for >100 PRs, excludes forks from languages, and generates unique month labels", () => {
    const metrics = GitHubService._testComputeMetrics({
      repos: [
        { fork: false, language: "JavaScript", stargazers_count: 5 },
        { fork: true, language: "Haskell", stargazers_count: 999 },
      ],
      contributions: {
        totalCommitContributions: 50,
        totalPullRequestContributions: 10,
        totalPullRequestReviewContributions: 2,
        totalIssueContributions: 3,
        contributionCalendar: {
          weeks: [
            { contributionDays: [{ date: "2025-09-01", contributionCount: 2 }] },
            { contributionDays: [{ date: "2026-09-01", contributionCount: 4 }] },
          ],
        },
      },
      mergedPrs: { total_count: 150, items: new Array(20).fill({}) },
      allPrs: { total_count: 200, items: [] },
    });

    assert.equal(metrics.mergeRatio, 75);
    assert.deepEqual(metrics.langBreakdown, [{ name: "JavaScript", count: 1 }]);
    assert.deepEqual(metrics.activityByMonth, [
      { month: "Sep '25", count: 2 },
      { month: "Sep '26", count: 4 },
    ]);
  });

  it("blocks disconnecting GitHub-only accounts and cleanly unlinks local accounts", async () => {
    User.findById = () => ({ select: () => ({ lean: async () => ({ authProvider: "github", oauth: { github: { id: "1" } } }) }) });
    await assert.rejects(
      () => GitHubService.disconnect("u1"),
      (err) => err instanceof ApiError && err.statusCode === 400
    );

    let unsetCalled = false;
    let cacheDeleted = false;
    User.findById = () => ({ select: () => ({ lean: async () => ({ authProvider: "local", oauth: { github: { id: "1" } } }) }) });
    User.findByIdAndUpdate = async (_id, update) => {
      if (update.$unset?.["oauth.github"] === "" && update.$unset?.["handles.github"] === "") {
        unsetCalled = true;
      }
    };
    GithubData.deleteOne = async () => {
      cacheDeleted = true;
    };

    const res = await GitHubService.disconnect("u2");
    assert.equal(unsetCalled, true);
    assert.equal(cacheDeleted, true);
    assert.match(res.message, /disconnected/i);
  });
});
