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
} from "../../utils/tokenHelper.js";
import { clearCsrfCookie } from "../../middlewares/csrfProtection.js";
import logger from "../../utils/logger.js";

const extractClientMeta = (req) => ({
  userAgent: req?.headers?.["user-agent"] || "",
  ip: req?.ip || req?.socket?.remoteAddress || "",
});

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
      await AuthService.persistRefreshToken(result.user.id, result.refreshToken, extractClientMeta(req));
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
      await AuthService.persistRefreshToken(result.user.id, result.refreshToken, extractClientMeta(req));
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

  static async listSessions(req, res, next) {
    try {
      const sessions = await AuthService.listSessions(req.user._id, req.cookies?.refreshToken);
      res.status(200).json(ApiResponse.success("Active sessions retrieved", { sessions }));
    } catch (error) {
      next(error);
    }
  }

  static async revokeAllSessions(req, res, next) {
    try {
      await AuthService.revokeAllSessions(req.user._id);
      clearAuthCookies(res);
      clearCsrfCookie(res);
      res.status(200).json(ApiResponse.success("All sessions revoked"));
    } catch (error) {
      next(error);
    }
  }

  static async revokeSession(req, res, next) {
    try {
      const result = await AuthService.revokeSession(req.user._id, req.params?.sessionId);
      res.status(200).json(ApiResponse.success("Session revoked", result));
    } catch (error) {
      next(error);
    }
  }

  static async logout(req, res, next) {
    try {
      const bearerToken = req.headers?.authorization?.startsWith("Bearer ")
        ? req.headers.authorization.split(" ")[1]
        : null;

      await AuthService.logout({
        refreshCookie: req.cookies?.refreshToken,
        accessTokens: [req.cookies?.accessToken, bearerToken],
        authenticatedUserId: req.user?._id || null,
      });

      clearAuthCookies(res);
      clearCsrfCookie(res);
      res.status(200).json(ApiResponse.success("Logged out successfully"));
    } catch (error) {
      clearAuthCookies(res);
      clearCsrfCookie(res);
      next(error);
    }
  }

  static async refresh(req, res, next) {
    try {
      const { accessToken, refreshToken } = await AuthService.refreshSession(
        req.cookies?.refreshToken,
        extractClientMeta(req)
      );
      setAuthCookies(res, accessToken, refreshToken);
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
      const authenticatedUserId = await AuthService.resolveActiveUserIdFromTokens([
        { token: req.cookies?.accessToken, verifier: verifyToken },
        { token: req.cookies?.refreshToken, verifier: verifyRefreshToken },
      ]);
      const result = await AuthService.handleGithubCallback({
        code,
        state: rawState,
        nonceCookie,
        authenticatedUserId,
      });

      if (result.mode === "login") {
        await AuthService.persistRefreshToken(
          result.user.id,
          result.refreshToken,
          extractClientMeta(req)
        );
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
}

export default AuthController;
