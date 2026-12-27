import ApiResponse from "../../utils/ApiResponse.js";
import ApiError from "../../utils/ApiError.js";
import AuthService from "./service.js";
import {
  setAuthCookies,
  clearAuthCookies,
  setGithubOAuthNonceCookie,
  clearGithubOAuthNonceCookie,
  GITHUB_OAUTH_NONCE_COOKIE,
  verifyToken,
  verifyRefreshToken,
  generateAccessToken,
  generateRefreshToken,
  hashRefreshToken,
  verifyRefreshTokenHash,
} from "../../utils/tokenHelper.js";
import { clearCsrfCookie } from "../../middlewares/csrfProtection.js";
import { SESSION_ROTATION_GRACE_MS } from "../../middlewares/authMiddleware.js";
import User from "../../models/User.js";
import Session from "../../models/Session.js";
import logger from "../../utils/logger.js";

const MAX_ACTIVE_SESSIONS = 10;
const REFRESH_TTL_MS = 30 * 24 * 60 * 60 * 1000;
const OBJECT_ID_REGEX = /^[0-9a-fA-F]{24}$/;

class AuthController {
  // ── Email Auth ───────────────────────────────────────────────────────────────

  static async register(req, res, next) {
    try {
      const result = await AuthService.register(req.validatedData || req.body);
      res.status(201).json(ApiResponse.success(result.message, result.user));
    } catch (error) {
      next(error);
    }
  }

  static async verifyOtp(req, res, next) {
    try {
      const result = await AuthService.verifyOtp(req.validatedData || req.body);
      await AuthController.#persistRefreshToken(result.user.id, result.refreshToken, req);
      setAuthCookies(res, result.accessToken, result.refreshToken);
      clearCsrfCookie(res);
      res.status(200).json(ApiResponse.success(result.message, { user: result.user }));
    } catch (error) {
      next(error);
    }
  }

  static async login(req, res, next) {
    try {
      const result = await AuthService.login(req.validatedData || req.body);
      await AuthController.#persistRefreshToken(result.user.id, result.refreshToken, req);
      setAuthCookies(res, result.accessToken, result.refreshToken);
      clearCsrfCookie(res);
      res.status(200).json(ApiResponse.success(result.message, { user: result.user }));
    } catch (error) {
      next(error);
    }
  }

  static async forgotPassword(req, res, next) {
    try {
      const result = await AuthService.forgotPassword(req.validatedData || req.body);
      res.status(200).json(ApiResponse.success(result.message));
    } catch (error) {
      next(error);
    }
  }

  static async resetPassword(req, res, next) {
    try {
      const result = await AuthService.resetPassword(req.validatedData || req.body);
      clearAuthCookies(res);
      clearCsrfCookie(res);
      res.status(200).json(ApiResponse.success(result.message));
    } catch (error) {
      next(error);
    }
  }

  static async resendOtp(req, res, next) {
    try {
      const result = await AuthService.resendOtp(req.validatedData || req.body);
      res.status(200).json(ApiResponse.success(result.message));
    } catch (error) {
      next(error);
    }
  }

  // ── Session ──────────────────────────────────────────────────────────────────

  /**
   * GET /api/auth/me
   * Returns the currently authenticated user (from cookie).
   */
  static async getMe(req, res, next) {
    try {
      const user = req.user;
      if (!user) {
        throw new ApiError(401, "Not authenticated", "TOKEN_MISSING");
      }
      res.status(200).json(
        ApiResponse.success("Authenticated", {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          isVerified: user.isVerified,
          authProvider: user.authProvider,
          profile: user.profile,
          handles: user.handles,
          oauth: {
            github: user.oauth?.github
              ? {
                  id: user.oauth.github.id,
                  username: user.oauth.github.username,
                  profileUrl: user.oauth.github.profileUrl,
                }
              : undefined,
          },
        })
      );
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/auth/sessions
   * Lists active device sessions for the authenticated user.
   */
  static async listSessions(req, res, next) {
    try {
      const currentRefresh = req.cookies?.refreshToken;
      const currentHash = currentRefresh ? hashRefreshToken(currentRefresh) : null;

      const sessions = await Session.find({ user: req.user._id })
        .sort({ lastUsedAt: -1 })
        .select("_id userAgent ip lastUsedAt createdAt expiresAt tokenHash")
        .lean();

      const sanitized = sessions.map((s) => ({
        id: s._id,
        userAgent: s.userAgent || "Unknown device",
        ip: s.ip || "",
        lastUsedAt: s.lastUsedAt,
        createdAt: s.createdAt,
        expiresAt: s.expiresAt,
        isCurrent: Boolean(currentHash && s.tokenHash === currentHash),
      }));

      res.status(200).json(ApiResponse.success("Active sessions retrieved", { sessions: sanitized }));
    } catch (error) {
      next(error);
    }
  }

  /**
   * DELETE /api/auth/sessions
   * Signs out of all devices and increments tokenVersion to invalidate all live JWTs.
   */
  static async revokeAllSessions(req, res, next) {
    try {
      await Promise.all([
        Session.deleteMany({ user: req.user._id }),
        User.findByIdAndUpdate(req.user._id, {
          $unset: { "security.refreshTokenHash": "" },
          $inc: { "security.tokenVersion": 1 },
        }),
      ]);
      clearAuthCookies(res);
      clearCsrfCookie(res);
      res.status(200).json(ApiResponse.success("All sessions revoked"));
    } catch (error) {
      next(error);
    }
  }

  /**
   * DELETE /api/auth/sessions/:sessionId
   * Revokes a single device session owned by the authenticated user.
   */
  static async revokeSession(req, res, next) {
    try {
      const rawId = req.params?.sessionId;
      if (typeof rawId !== "string" || !OBJECT_ID_REGEX.test(rawId)) {
        throw new ApiError(400, "Invalid session ID format.", "INVALID_ID");
      }

      const deleted = await Session.findOneAndDelete({
        _id: { $eq: String(rawId) },
        user: req.user._id,
      });

      if (!deleted) {
        throw new ApiError(404, "Session not found.", "SESSION_NOT_FOUND");
      }

      res.status(200).json(ApiResponse.success("Session revoked", { revoked: true }));
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/auth/logout
   * - If a refreshToken cookie is present, revokes ONLY that device's Session.
   * - If no refresh cookie is present, verifies accessToken's tokenVersion in DB
   *   before revoking all sessions (prevents DoS logout from leaked expired JWTs).
   */
  static async logout(req, res, next) {
    try {
      const refreshCookie = req.cookies?.refreshToken;

      if (refreshCookie) {
        try {
          const decoded = verifyRefreshToken(refreshCookie, { ignoreExpiration: true });
          const userId = decoded?.userId || decoded?.id || decoded?._id;
          const tokenHash = hashRefreshToken(refreshCookie);
          if (userId && tokenHash) {
            await Session.deleteOne({ user: userId, tokenHash });
            // Clear legacy scalar hash only if it matches this device's token
            await User.updateOne(
              { _id: userId, "security.refreshTokenHash": tokenHash },
              { $unset: { "security.refreshTokenHash": "" } }
            );
          }
        } catch {
          // Invalid/tampered refresh cookie — clear cookies cleanly without touching DB
        }
      } else {
        const verifiedUserId = await AuthController.#extractCurrentVersionUserIdForLogout(req);
        if (verifiedUserId) {
          await Promise.all([
            Session.deleteMany({ user: verifiedUserId }),
            User.findByIdAndUpdate(verifiedUserId, {
              $unset: { "security.refreshTokenHash": "" },
              $inc: { "security.tokenVersion": 1 },
            }),
          ]);
        }
      }

      clearAuthCookies(res);
      clearCsrfCookie(res);
      res.status(200).json(ApiResponse.success("Logged out successfully"));
    } catch (error) {
      clearAuthCookies(res);
      clearCsrfCookie(res);
      next(error);
    }
  }

  /**
   * POST /api/auth/refresh
   * Validates the refresh token against the multi-device Session store (with legacy fallback
   * and a 15-second multi-tab rotation grace window), then rotates both tokens.
   */
  static async refresh(req, res, next) {
    try {
      const refreshToken = req.cookies?.refreshToken;
      if (!refreshToken) {
        throw new ApiError(401, "No refresh token. Please log in again.", "TOKEN_MISSING");
      }

      const decoded = verifyRefreshToken(refreshToken);
      const userId = decoded.userId || decoded.id || decoded._id;

      const user = await User.findById(userId).select("+security.refreshTokenHash").lean();
      if (!user) {
        throw new ApiError(401, "User not found.", "SESSION_INVALID");
      }

      const currentVersion = user.security?.tokenVersion ?? 0;
      if ((decoded.tv ?? 0) !== currentVersion) {
        clearAuthCookies(res);
        throw new ApiError(401, "Session has been revoked. Please log in again.", "SESSION_REVOKED");
      }

      const incomingHash = hashRefreshToken(refreshToken);
      const activeSession = incomingHash
        ? await Session.findOne({ user: userId, tokenHash: incomingHash }).lean()
        : null;

      let legacyFallbackMatched = false;

      if (!activeSession) {
        const previousSession = incomingHash
          ? await Session.findOne({ user: userId, previousTokenHash: incomingHash }).lean()
          : null;

        if (previousSession) {
          const rotatedAtMs = previousSession.rotatedAt
            ? new Date(previousSession.rotatedAt).getTime()
            : 0;
          if (Date.now() - rotatedAtMs <= SESSION_ROTATION_GRACE_MS) {
            throw new ApiError(
              401,
              "Session rotated in another tab. Please retry.",
              "SESSION_ROTATED_RETRY"
            );
          }
          // Token replayed after grace window — probable theft; revoke all sessions.
          await Promise.all([
            Session.deleteMany({ user: userId }),
            User.findByIdAndUpdate(userId, {
              $unset: { "security.refreshTokenHash": "" },
              $inc: { "security.tokenVersion": 1 },
            }),
          ]);
          clearAuthCookies(res);
          throw new ApiError(401, "Invalid session. Please log in again.", "SESSION_REVOKED");
        }

        // Legacy fallback for pre-Session logins
        const storedHash = user.security?.refreshTokenHash;
        if (!storedHash) {
          throw new ApiError(401, "Session has been revoked. Please log in again.", "SESSION_REVOKED");
        }

        if (!verifyRefreshTokenHash(refreshToken, storedHash)) {
          await Promise.all([
            Session.deleteMany({ user: userId }),
            User.findByIdAndUpdate(userId, {
              $unset: { "security.refreshTokenHash": "" },
              $inc: { "security.tokenVersion": 1 },
            }),
          ]);
          clearAuthCookies(res);
          throw new ApiError(401, "Invalid session. Please log in again.", "SESSION_REVOKED");
        }
        legacyFallbackMatched = true;
      }

      const tokenPayload = {
        userId: user._id,
        email: user.email,
        role: user.role,
        tv: currentVersion,
      };
      const newAccessToken = generateAccessToken(tokenPayload);
      const newRefreshToken = generateRefreshToken(tokenPayload);
      const newHash = hashRefreshToken(newRefreshToken);
      const now = new Date();
      const expiresAt = new Date(now.getTime() + REFRESH_TTL_MS);

      if (activeSession) {
        await Session.updateOne(
          { _id: activeSession._id },
          {
            $set: {
              tokenHash: newHash,
              previousTokenHash: incomingHash,
              rotatedAt: now,
              lastUsedAt: now,
              expiresAt,
            },
          }
        );
      } else if (legacyFallbackMatched) {
        await AuthController.#persistRefreshToken(user._id, newRefreshToken, req);
        await User.findByIdAndUpdate(user._id, {
          $unset: { "security.refreshTokenHash": "" },
        });
      }

      setAuthCookies(res, newAccessToken, newRefreshToken);
      res.status(200).json(ApiResponse.success("Token refreshed"));
    } catch (error) {
      if (
        error instanceof ApiError ||
        error.name === "JsonWebTokenError" ||
        error.name === "TokenExpiredError"
      ) {
        if (error?.code !== "SESSION_ROTATED_RETRY") {
          clearAuthCookies(res);
        }
        return next(
          error instanceof ApiError
            ? error
            : new ApiError(401, "Session expired. Please log in again.", "SESSION_EXPIRED")
        );
      }
      return next(error);
    }
  }

  // ── GitHub OAuth ─────────────────────────────────────────────────────────────

  static async startGithubAuth(req, res, next) {
    try {
      const { redirectPath } = req.validatedQuery || req.query;
      const { url, nonce } = AuthService.getGithubAuthorizationUrl({
        mode: "login",
        redirectPath,
      });
      setGithubOAuthNonceCookie(res, nonce);
      return res.redirect(url);
    } catch (error) {
      next(error);
    }
  }

  static async startGithubConnect(req, res, next) {
    try {
      const { redirectPath } = req.validatedQuery || req.query;
      const { url, nonce } = AuthService.getGithubConnectUrl({
        userId: req.user._id,
        redirectPath,
      });
      setGithubOAuthNonceCookie(res, nonce);
      return res.status(200).json(ApiResponse.success("GitHub connect URL generated", { url }));
    } catch (error) {
      next(error);
    }
  }

  static async githubCallback(req, res, _next) {
    const fallbackBase = (process.env.CLIENT_URL || "http://localhost:5173")
      .trim()
      .replace(/\/+$/, "");
    const nonceCookie = req.cookies?.[GITHUB_OAUTH_NONCE_COOKIE];
    clearGithubOAuthNonceCookie(res);

    const rawState = typeof req.query?.state === "string" ? req.query.state : "";
    const stateMode = AuthService.peekGithubStateMode(rawState);
    const errorPath = stateMode === "connect" ? "/account-center" : "/login";

    const buildSafeErrorRedirect = (message) => {
      const redirect = new URL(errorPath, fallbackBase);
      if (redirect.origin !== new URL(fallbackBase).origin) {
        return `${fallbackBase}/login?githubAuthError=${encodeURIComponent(message)}`;
      }
      redirect.searchParams.set("githubAuthError", message);
      return redirect.toString();
    };

    if (req.query?.error) {
      const errMsg =
        req.query.error === "access_denied"
          ? "GitHub authorization was cancelled."
          : "GitHub authorization failed. Please try again.";
      return res.redirect(buildSafeErrorRedirect(errMsg));
    }

    const code = typeof req.query?.code === "string" ? req.query.code.trim() : "";
    if (!code || !rawState) {
      return res.redirect(buildSafeErrorRedirect("Missing GitHub authorization code or state."));
    }

    try {
      const authenticatedUserId = await AuthController.#extractActiveUserIdForCallback(req);
      const result = await AuthService.handleGithubCallback({
        code,
        state: rawState,
        nonceCookie,
        authenticatedUserId,
      });

      if (result.mode === "login") {
        await AuthController.#persistRefreshToken(result.user.id, result.refreshToken, req);
        setAuthCookies(res, result.accessToken, result.refreshToken);
        clearCsrfCookie(res);
      }

      return res.redirect(result.redirectUrl);
    } catch (error) {
      const isSafeClientError = error instanceof ApiError && error.statusCode < 500;
      if (!isSafeClientError) {
        logger.error({ err: error, requestId: req?.id }, "GitHub OAuth callback error");
      }
      return res.redirect(
        buildSafeErrorRedirect(isSafeClientError ? error.message : "GitHub authentication failed")
      );
    }
  }

  // ── Private Helpers ──────────────────────────────────────────────────────────

  static async #extractActiveUserIdForCallback(req) {
    // Only accept strictly non-expired, cryptographically valid session cookies
    // whose tokenVersion still matches the database.
    const candidates = [
      { token: req.cookies?.accessToken, verifier: verifyToken },
      { token: req.cookies?.refreshToken, verifier: verifyRefreshToken },
    ];

    for (const { token, verifier } of candidates) {
      if (!token) continue;
      try {
        const decoded = verifier(token);
        const userId = decoded?.userId || decoded?.id || decoded?._id;
        if (!userId) continue;

        const user = await User.findById(userId).select("security.tokenVersion").lean();
        if (!user) continue;
        const currentVersion = user.security?.tokenVersion ?? 0;
        if ((decoded.tv ?? 0) !== currentVersion) continue;

        return String(userId);
      } catch {
        // Try next candidate
      }
    }

    return null;
  }

  static async #extractCurrentVersionUserIdForLogout(req) {
    if (req.user?._id) {
      return req.user._id;
    }

    const candidates = [
      req.cookies?.accessToken,
      req.headers.authorization?.startsWith("Bearer ")
        ? req.headers.authorization.split(" ")[1]
        : null,
    ].filter(Boolean);

    for (const token of candidates) {
      try {
        // Strictly reject expired tokens on logout fallback so leaked old JWTs cannot DoS-logout
        const decoded = verifyToken(token);
        const userId = decoded?.userId || decoded?.id || decoded?._id;
        if (!userId) continue;

        const user = await User.findById(userId).select("security.tokenVersion").lean();
        if (!user) continue;
        const currentVersion = user.security?.tokenVersion ?? 0;
        if ((decoded.tv ?? 0) !== currentVersion) continue;

        return userId;
      } catch {
        // Ignore invalid/expired tokens during logout fallback
      }
    }

    return null;
  }

  /**
   * Persists a new per-device Session record and caps active sessions per user.
   */
  static async #persistRefreshToken(userId, refreshToken, req = null) {
    const tokenHash = hashRefreshToken(refreshToken);
    const now = new Date();
    const userAgent = String(req?.headers?.["user-agent"] || "").slice(0, 200);
    const ip = String(req?.ip || req?.socket?.remoteAddress || "").slice(0, 64);

    await Session.create({
      user: userId,
      tokenHash,
      userAgent,
      ip,
      lastUsedAt: now,
      expiresAt: new Date(now.getTime() + REFRESH_TTL_MS),
    });

    // Keep at most MAX_ACTIVE_SESSIONS most recently used sessions per user
    const overflow = await Session.find({ user: userId })
      .sort({ lastUsedAt: -1 })
      .skip(MAX_ACTIVE_SESSIONS)
      .select("_id")
      .lean();

    if (overflow.length > 0) {
      await Session.deleteMany({ _id: { $in: overflow.map((s) => s._id) } });
    }
  }
}

export default AuthController;
