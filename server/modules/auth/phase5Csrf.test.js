import { describe, it } from "node:test";
import assert from "node:assert/strict";
import jwt from "jsonwebtoken";
import {
  CSRF_COOKIE_NAME,
  getSessionIdentifier,
  generateCsrfToken,
  csrfProtection,
  clearCsrfCookie,
} from "../../middlewares/csrfProtection.js";
import authMiddleware from "../../middlewares/authMiddleware.js";
import userRouter from "../user/routes.js";
import codeforcesRouter from "../codeforces/routes.js";
import githubRouter from "../github/routes.js";
import aiRouter from "../ai/routes.js";
import contestsRouter from "../contests/routes.js";

const makeReqRes = ({ method = "POST", cookies = {}, headers = {} } = {}) => {
  const req = { method, cookies: { ...cookies }, headers: { ...headers } };
  const setCookies = {};
  const clearedCookies = [];
  const res = {
    cookie(name, value, opts) {
      setCookies[name] = { value, opts };
      return this;
    },
    clearCookie(name, opts) {
      clearedCookies.push({ name, opts });
      return this;
    },
  };
  return { req, res, setCookies, clearedCookies };
};

const runMiddleware = (mw, req, res) =>
  new Promise((resolve) => {
    mw(req, res, (err) => resolve(err || null));
  });

describe("Phase 5 — csrf-csrf signed double-submit cookie protection", () => {
  const accessSecret = process.env.JWT_SECRET || "test-access-secret";
  const refreshSecret = process.env.JWT_REFRESH_SECRET || "test-refresh-secret";
  process.env.JWT_SECRET = accessSecret;
  process.env.JWT_REFRESH_SECRET = refreshSecret;

  const makeAccess = (userId, tv = 0) =>
    jwt.sign({ userId, tv }, accessSecret, { expiresIn: "15m" });
  const makeRefresh = (userId, tv = 0) =>
    jwt.sign({ userId, tv, jti: "j1" }, refreshSecret, { expiresIn: "30d" });

  it("derives stable session identifier across rotation and changes on user/tv change", () => {
    const idA1 = getSessionIdentifier({
      cookies: { accessToken: makeAccess("userA", 1) },
    });
    const idA2 = getSessionIdentifier({
      cookies: {
        accessToken: makeAccess("userA", 1),
        refreshToken: makeRefresh("userA", 1),
      },
    });
    const idARevoked = getSessionIdentifier({
      cookies: { refreshToken: makeRefresh("userA", 2) },
    });
    const idB = getSessionIdentifier({
      cookies: { refreshToken: makeRefresh("userB", 1) },
    });
    const idAnon = getSessionIdentifier({ cookies: {} });

    assert.equal(idA1, "user:userA:v1");
    assert.equal(idA2, "user:userA:v1");
    assert.equal(idARevoked, "user:userA:v2");
    assert.equal(idB, "user:userB:v1");
    assert.equal(idAnon, "anon");
  });

  it("allows valid token + cookie and rejects missing/tampered/cross-session tokens with 403", async () => {
    const cookiesA = { refreshToken: makeRefresh("userA", 0) };
    const init = makeReqRes({ method: "GET", cookies: cookiesA });
    const tokenA = generateCsrfToken(init.req, init.res);
    const csrfCookieA = init.setCookies[CSRF_COOKIE_NAME];
    assert.ok(tokenA);
    assert.ok(csrfCookieA);
    assert.equal(csrfCookieA.opts.httpOnly, true);

    // Valid POST
    const valid = makeReqRes({
      method: "POST",
      cookies: { ...cookiesA, [CSRF_COOKIE_NAME]: csrfCookieA.value },
      headers: { "x-csrf-token": tokenA },
    });
    assert.equal(await runMiddleware(csrfProtection, valid.req, valid.res), null);

    // Missing header
    const missing = makeReqRes({
      method: "POST",
      cookies: { ...cookiesA, [CSRF_COOKIE_NAME]: csrfCookieA.value },
    });
    const errMissing = await runMiddleware(csrfProtection, missing.req, missing.res);
    assert.equal(errMissing?.statusCode, 403);
    assert.equal(errMissing?.code, "EBADCSRFTOKEN");

    // Tampered token
    const tampered = makeReqRes({
      method: "POST",
      cookies: { ...cookiesA, [CSRF_COOKIE_NAME]: csrfCookieA.value },
      headers: { "x-csrf-token": `${tokenA}x` },
    });
    const errTampered = await runMiddleware(csrfProtection, tampered.req, tampered.res);
    assert.equal(errTampered?.statusCode, 403);
    assert.equal(errTampered?.code, "EBADCSRFTOKEN");

    // Cross-session replay (User A's CSRF token/cookie sent with User B's auth cookie)
    const cross = makeReqRes({
      method: "POST",
      cookies: {
        refreshToken: makeRefresh("userB", 0),
        [CSRF_COOKIE_NAME]: csrfCookieA.value,
      },
      headers: { "x-csrf-token": tokenA },
    });
    const errCross = await runMiddleware(csrfProtection, cross.req, cross.res);
    assert.equal(errCross?.statusCode, 403);
    assert.equal(errCross?.code, "EBADCSRFTOKEN");
  });

  it("bypasses CSRF only for pure Bearer requests with no auth cookies", async () => {
    const pureBearer = makeReqRes({
      method: "POST",
      headers: { authorization: "Bearer some.jwt.token" },
    });
    assert.equal(await runMiddleware(csrfProtection, pureBearer.req, pureBearer.res), null);

    const mixed = makeReqRes({
      method: "POST",
      cookies: { accessToken: makeAccess("userA", 0) },
      headers: { authorization: "Bearer some.jwt.token" },
    });
    const errMixed = await runMiddleware(csrfProtection, mixed.req, mixed.res);
    assert.equal(errMixed?.statusCode, 403);
  });

  it("rejects unsafe requests with missing req.cookies or CSRF cookie and allows GET", async () => {
    const noCookiesReq = { method: "POST", headers: {} };
    const noCookiesErr = await runMiddleware(csrfProtection, noCookiesReq, makeReqRes().res);
    assert.equal(noCookiesErr?.statusCode, 403);
    assert.equal(noCookiesErr?.code, "EBADCSRFTOKEN");

    const missingCookie = makeReqRes({
      method: "POST",
      cookies: { refreshToken: makeRefresh("userA", 0) },
      headers: { "x-csrf-token": "some-token" },
    });
    const missingCookieErr = await runMiddleware(
      csrfProtection,
      missingCookie.req,
      missingCookie.res
    );
    assert.equal(missingCookieErr?.statusCode, 403);
    assert.equal(missingCookieErr?.code, "EBADCSRFTOKEN");

    const safeGet = makeReqRes({
      method: "GET",
      cookies: { refreshToken: makeRefresh("userA", 0) },
    });
    assert.equal(await runMiddleware(csrfProtection, safeGet.req, safeGet.res), null);
  });

  it("clears both the new CSRF cookie and legacy _csrf cookie with httpOnly: true", () => {
    const { res, clearedCookies } = makeReqRes();
    clearCsrfCookie(res);
    const names = clearedCookies.map((c) => c.name);
    assert.equal(names.includes(CSRF_COOKIE_NAME), true);
    assert.equal(names.includes("_csrf"), true);
    for (const entry of clearedCookies) {
      assert.equal(entry.opts.httpOnly, true);
      assert.equal(entry.opts.path, "/");
    }
  });
});

describe("Phase 5 — router middleware ordering (csrfProtection before authMiddleware)", () => {
  const routers = [
    ["user", userRouter],
    ["codeforces", codeforcesRouter],
    ["github", githubRouter],
    ["ai", aiRouter],
    ["contests", contestsRouter],
  ];

  for (const [name, router] of routers) {
    it(`${name} router mounts csrfProtection before authMiddleware`, () => {
      const handles = router.stack.map((layer) => layer.handle);
      const csrfIdx = handles.indexOf(csrfProtection);
      const authIdx = handles.indexOf(authMiddleware);
      assert.ok(csrfIdx >= 0, `${name} router missing csrfProtection`);
      assert.ok(authIdx >= 0, `${name} router missing authMiddleware`);
      assert.ok(
        csrfIdx < authIdx,
        `${name} router must mount csrfProtection (${csrfIdx}) before authMiddleware (${authIdx})`
      );
    });
  }
});
