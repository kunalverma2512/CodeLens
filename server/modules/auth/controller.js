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
  verifyRefreshTokenHash
} from "../../utils/tokenHelper.js";
import { clearCsrfCookie } from "../../middlewares/csrfProtection.js";
import User from "../../models/User.js";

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
      // Store hashed refresh token for revocation support
      await AuthController.#persistRefreshToken(result.user.id, result.refreshToken);
      // Set HttpOnly cookies — no token in response body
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
      // Store hashed refresh token for revocation support
      await AuthController.#persistRefreshToken(result.user.id, result.refreshToken);
      // Set HttpOnly cookies — no token in response body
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
   * The frontend calls this on startup to hydrate the AuthContext.
   */
  static async getMe(req, res, next) {
    try {
      // req.user is already populated by authMiddleware
      const user = req.user;
      if (!user) {
        throw new ApiError(401, "Not authenticated");
      }
      res.status(200).json(ApiResponse.success("Authenticated", {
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
                id:         user.oauth.github.id,
                username:   user.oauth.github.username,
                profileUrl: user.oauth.github.profileUrl,
              }
            : undefined
        }
      }));
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/auth/logout
   * Clears auth cookies and revokes active tokens server-side (best-effort even if expired).
   */
  static async logout(req, res, next) {
    try {
      const userId = AuthController.#extractVerifiedUserIdForLogout(req);
      if (userId) {
        await User.findByIdAndUpdate(userId, {
          $unset: { "security.refreshTokenHash": "" },
          $inc: { "security.tokenVersion": 1 }
        });
      }
      clearAuthCookies(res);
      clearCsrfCookie(res);
      res.status(200).json(ApiResponse.success("Logged out successfully"));
    } catch (error) {
      // Even if DB update fails, we must still clear the cookies — best-effort.
      clearAuthCookies(res);
      clearCsrfCookie(res);
      next(error);
    }
  }

  /**
   * POST /api/auth/refresh
   * Validates the refresh token against the DB record, then rotates both tokens.
   */
  static async refresh(req, res, next) {
    try {
      const refreshToken = req.cookies?.refreshToken;
      if (!refreshToken) {
        throw new ApiError(401, "No refresh token. Please log in again.");
      }

      const decoded = verifyRefreshToken(refreshToken);
      const userId = decoded.userId || decoded.id || decoded._id;

      // Fetch the user including the stored hash (select: false field)
      const user = await User.findById(userId).select("+security.refreshTokenHash");
      if (!user) {
        throw new ApiError(401, "User not found.");
      }

      // Validate the incoming token against our stored hash — this is the
      // revocation check. If the hashes don't match (e.g. after logout or
      // token theft detection), the session is invalid.
      const storedHash = user.security?.refreshTokenHash;
      if (!storedHash) {
        throw new ApiError(401, "Session has been revoked. Please log in again.");
      }

      const currentVersion = user.security?.tokenVersion ?? 0;
      if ((decoded.tv ?? 0) !== currentVersion) {
        clearAuthCookies(res);
        throw new ApiError(401, "Session has been revoked. Please log in again.");
      }

      const isValid = verifyRefreshTokenHash(refreshToken, storedHash);
      if (!isValid) {
        // The token presented doesn't match — possible theft; revoke all sessions.
        await User.findByIdAndUpdate(userId, {
          $unset: { "security.refreshTokenHash": "" },
          $inc: { "security.tokenVersion": 1 }
        });
        clearAuthCookies(res);
        throw new ApiError(401, "Invalid session. Please log in again.");
      }

      // Issue rotated token pair
      const tokenPayload = {
        userId: user._id,
        email: user.email,
        role: user.role,
        tv: currentVersion
      };
      const newAccessToken = generateAccessToken(tokenPayload);
      const newRefreshToken = generateRefreshToken(tokenPayload);

      // Persist new refresh token hash (rotation invalidates the old one)
      await AuthController.#persistRefreshToken(user._id, newRefreshToken);

      setAuthCookies(res, newAccessToken, newRefreshToken);
      res.status(200).json(ApiResponse.success("Token refreshed"));
    } catch (error) {
      if (
        error instanceof ApiError ||
        error.name === "JsonWebTokenError" ||
        error.name === "TokenExpiredError"
      ) {
        clearAuthCookies(res);
        return next(
          error instanceof ApiError
            ? error
            : new ApiError(401, "Session expired. Please log in again.")
        );
      }
      // Do not clear cookies on transient DB/server errors.
      return next(error);
    }
  }

  // ── GitHub OAuth ─────────────────────────────────────────────────────────────

  /**
   * GET /api/auth/github/start
   * Redirects the browser to GitHub's OAuth authorization page (login/signup flows).
   */
  static async startGithubAuth(req, res, next) {
    try {
      const { redirectPath } = req.validatedQuery || req.query;
      const { url, nonce } = AuthService.getGithubAuthorizationUrl({
        mode: "login",
        redirectPath
      });
      setGithubOAuthNonceCookie(res, nonce);
      return res.redirect(url);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/auth/github/connect-init
   * Protected endpoint (requires cookie auth). Returns the GitHub OAuth URL as JSON.
   */
  static async startGithubConnect(req, res, next) {
    try {
      const { redirectPath } = req.validatedQuery || req.query;
      const { url, nonce } = AuthService.getGithubConnectUrl({
        userId: req.user._id,
        redirectPath
      });
      setGithubOAuthNonceCookie(res, nonce);
      return res.status(200).json(ApiResponse.success("GitHub connect URL generated", { url }));
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/auth/github/callback
   * GitHub redirects here after user authorizes (or cancels) the OAuth app.
   */
  static async githubCallback(req, res, _next) {
    const fallbackBase = (process.env.CLIENT_URL || "http://localhost:5173").trim().replace(/\/+$/, "");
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

    // Handle user clicking "Cancel" on GitHub's consent screen cleanly
    if (req.query?.error) {
      const errMsg = req.query.error === "access_denied"
        ? "GitHub authorization was cancelled."
        : "GitHub authorization failed. Please try again.";
      return res.redirect(buildSafeErrorRedirect(errMsg));
    }

    const code = typeof req.query?.code === "string" ? req.query.code.trim() : "";
    if (!code || !rawState) {
      return res.redirect(buildSafeErrorRedirect("Missing GitHub authorization code or state."));
    }

    try {
      const authenticatedUserId = AuthController.#extractActiveUserIdForCallback(req);
      const result = await AuthService.handleGithubCallback({
        code,
        state: rawState,
        nonceCookie,
        authenticatedUserId
      });

      if (result.mode === "login") {
        // Store hashed refresh token for revocation support
        await AuthController.#persistRefreshToken(result.user.id, result.refreshToken);
        // Set HttpOnly auth cookies before redirecting the browser
        setAuthCookies(res, result.accessToken, result.refreshToken);
        clearCsrfCookie(res);
      }

      // Both modes redirect — connect redirects to account-center, login to callback page
      return res.redirect(result.redirectUrl);
    } catch (error) {
      const isSafeClientError = error instanceof ApiError && error.statusCode < 500;
      if (!isSafeClientError) {
        console.error("[GitHub Callback Error]", error);
      }
      return res.redirect(
        buildSafeErrorRedirect(isSafeClientError ? error.message : "GitHub authentication failed")
      );
    }
  }

  // ── Private Helpers ──────────────────────────────────────────────────────────

  static #extractActiveUserIdForCallback(req) {
    // Only accept strictly non-expired, cryptographically valid session cookies
    const candidates = [
      { token: req.cookies?.accessToken, verifier: verifyToken },
      { token: req.cookies?.refreshToken, verifier: verifyRefreshToken }
    ];

    for (const { token, verifier } of candidates) {
      if (!token) continue;
      try {
        const decoded = verifier(token);
        const userId = decoded?.userId || decoded?.id || decoded?._id;
        if (userId) return String(userId);
      } catch {
        // Try next candidate
      }
    }

    return null;
  }

  static #extractVerifiedUserIdForLogout(req) {
    if (req.user?._id) {
      return req.user._id;
    }

    const candidates = [
      { token: req.cookies?.accessToken, verifier: verifyToken },
      {
        token: req.headers.authorization?.startsWith("Bearer ")
          ? req.headers.authorization.split(" ")[1]
          : null,
        verifier: verifyToken
      },
      { token: req.cookies?.refreshToken, verifier: verifyRefreshToken }
    ];

    for (const { token, verifier } of candidates) {
      if (!token) continue;
      try {
        const decoded = verifier(token, { ignoreExpiration: true });
        const userId = decoded?.userId || decoded?.id || decoded?._id;
        if (userId) return userId;
      } catch {
        // Ignore invalid/tampered tokens during best-effort logout
      }
    }

    return null;
  }

  /**
   * Stores the SHA-256 hash of the refresh token on the user document.
   */
  static async #persistRefreshToken(userId, refreshToken) {
    const hash = hashRefreshToken(refreshToken);
    await User.findByIdAndUpdate(userId, {
      $set: { "security.refreshTokenHash": hash }
    });
  }
}

export default AuthController;
