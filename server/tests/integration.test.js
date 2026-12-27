import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import app from "../app.js";
import UserService from "../modules/user/service.js";
import { generateAccessToken } from "../utils/tokenHelper.js";
import User from "../models/User.js";

describe("HTTP Integration — real Express middleware, health/ready, CSRF & error contract", () => {
  let server;
  let baseUrl;
  const origJwtSecret = process.env.JWT_SECRET;
  const origRefreshSecret = process.env.JWT_REFRESH_SECRET;
  const origClientUrl = process.env.CLIENT_URL;

  before(async () => {
    process.env.JWT_SECRET = "test-access-secret-value-at-least-32-chars-long";
    process.env.JWT_REFRESH_SECRET = "test-refresh-secret-value-at-least-32-chars-long";
    process.env.CLIENT_URL = "http://localhost:5173";

    await new Promise((resolve) => {
      server = app.listen(0, "127.0.0.1", () => {
        const addr = server.address();
        baseUrl = `http://127.0.0.1:${addr.port}`;
        resolve();
      });
    });
  });

  after(async () => {
    process.env.JWT_SECRET = origJwtSecret;
    process.env.JWT_REFRESH_SECRET = origRefreshSecret;
    process.env.CLIENT_URL = origClientUrl;
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
  });

  it("GET /api/health returns 200 with uptime and X-Request-Id", async () => {
    const res = await fetch(`${baseUrl}/api/health`, {
      headers: { "x-request-id": "req-health-123" },
    });
    assert.equal(res.status, 200);
    assert.equal(res.headers.get("x-request-id"), "req-health-123");
    const body = await res.json();
    assert.equal(body.status, "ok");
    assert.equal(typeof body.uptimeSeconds, "number");
  });

  it("GET /api/ready reflects mongoose.connection.readyState accurately", async () => {
    const readyStateDesc = Object.getOwnPropertyDescriptor(mongoose.connection, "readyState");

    const disconnectedRes = await fetch(`${baseUrl}/api/ready`);
    assert.equal(disconnectedRes.status, 503);
    const disconnectedBody = await disconnectedRes.json();
    assert.equal(disconnectedBody.status, "not_ready");

    if (!readyStateDesc || readyStateDesc.configurable) {
      const origState = mongoose.connection.readyState;
      Object.defineProperty(mongoose.connection, "readyState", {
        value: 1,
        configurable: true,
      });
      try {
        const connectedRes = await fetch(`${baseUrl}/api/ready`);
        assert.equal(connectedRes.status, 200);
        const connectedBody = await connectedRes.json();
        assert.equal(connectedBody.status, "ready");
      } finally {
        Object.defineProperty(mongoose.connection, "readyState", {
          value: origState,
          configurable: true,
        });
      }
    }
  });

  it("returns 404 for unknown routes and generates a UUID X-Request-Id", async () => {
    const res = await fetch(`${baseUrl}/api/does-not-exist`);
    assert.equal(res.status, 404);
    assert.ok(res.headers.get("x-request-id"));
  });

  it("blocks NoSQL operator keys and dotted keys with 400", async () => {
    const res = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: { $ne: "" }, password: "password123" }),
    });
    assert.equal(res.status, 400);

    const dottedRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ "a.b": "value" }),
    });
    assert.equal(dottedRes.status, 400);
  });

  it("enforces 32kb payload cap (PAYLOAD_TOO_LARGE) and malformed JSON (INVALID_JSON)", async () => {
    const oversized = JSON.stringify({ data: "x".repeat(40 * 1024) });
    const tooLargeRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: oversized,
    });
    assert.equal(tooLargeRes.status, 413);
    const tooLargeBody = await tooLargeRes.json();
    assert.equal(tooLargeBody.code, "PAYLOAD_TOO_LARGE");

    const badJsonRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{bad json",
    });
    assert.equal(badJsonRes.status, 400);
    const badJsonBody = await badJsonRes.json();
    assert.equal(badJsonBody.code, "INVALID_JSON");
  });

  it("blocks disallowed CORS origins with 403", async () => {
    const res = await fetch(`${baseUrl}/api/health`, {
      headers: { Origin: "https://evil.example.com" },
    });
    assert.equal(res.status, 403);
  });

  it("enforces end-to-end CSRF token cycle on POST /api/auth/logout", async () => {
    // 1. Missing CSRF token -> 403 EBADCSRFTOKEN
    const unprotRes = await fetch(`${baseUrl}/api/auth/logout`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
    });
    assert.equal(unprotRes.status, 403);
    const unprotBody = await unprotRes.json();
    assert.equal(unprotBody.code, "EBADCSRFTOKEN");

    // 2. Fetch CSRF cookie + token
    const tokenRes = await fetch(`${baseUrl}/api/auth/csrf-token`);
    assert.equal(tokenRes.status, 200);
    const setCookies = tokenRes.headers.getSetCookie();
    const csrfCookieHeader = setCookies.map((c) => c.split(";")[0]).join("; ");
    const { data } = await tokenRes.json();

    // 3. Valid POST with cookie + X-CSRF-Token -> 200
    const okRes = await fetch(`${baseUrl}/api/auth/logout`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: csrfCookieHeader,
        "X-CSRF-Token": data.csrfToken,
      },
    });
    assert.equal(okRes.status, 200);
  });

  it("DELETE /api/user/profile clears both auth cookies and CSRF cookie", async () => {
    const userId = "665f1234567890abcdef1234";
    const origFindById = User.findById;
    const origDeleteAccount = UserService.deleteAccount;

    User.findById = () => ({
      select: () => ({
        lean: async () => ({
          _id: userId,
          email: "u@example.com",
          role: "user",
          security: { tokenVersion: 0 },
        }),
      }),
    });
    UserService.deleteAccount = async () => ({ _id: userId });

    try {
      const tokenRes = await fetch(`${baseUrl}/api/auth/csrf-token`);
      const csrfCookie = tokenRes.headers.getSetCookie()[0].split(";")[0];
      const { data } = await tokenRes.json();

      // Use a CSRF token minted specifically for this user's session cookie
      const accessToken = generateAccessToken({ userId, email: "u@example.com", role: "user", tv: 0 });
      const userTokenRes = await fetch(`${baseUrl}/api/auth/csrf-token`, {
        headers: { Cookie: `accessToken=${accessToken}` },
      });
      const userCsrfCookie = userTokenRes.headers.getSetCookie()[0].split(";")[0];
      const userTokenData = await userTokenRes.json();

      const delRes = await fetch(`${baseUrl}/api/user/profile`, {
        method: "DELETE",
        headers: {
          Cookie: `accessToken=${accessToken}; ${userCsrfCookie}`,
          "X-CSRF-Token": userTokenData.data.csrfToken,
        },
      });
      assert.equal(delRes.status, 200);
      const cleared = delRes.headers.getSetCookie().join("\n");
      assert.ok(cleared.includes("accessToken="));
      assert.ok(cleared.includes("refreshToken="));
      assert.ok(cleared.includes("codelens.csrf="));
      // suppress unused vars warning
      assert.ok(csrfCookie && data.csrfToken);
    } finally {
      User.findById = origFindById;
      UserService.deleteAccount = origDeleteAccount;
    }
  });
});
