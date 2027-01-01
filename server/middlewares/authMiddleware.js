import {
  verifyToken,
  verifyRefreshToken,
  hashRefreshToken,
  verifyRefreshTokenHash,
  generateAccessToken,
  setAccessTokenCookie,
  clearAuthCookies,
} from "../utils/tokenHelper.js";
import User from "../models/User.js";
import Session from "../models/Session.js";
import ApiError from "../utils/ApiError.js";

export const AUTH_USER_PROJECTION =
  "_id name email role isVerified authProvider profile handles oauth.github.id oauth.github.username oauth.github.profileUrl aiConfig.gemini.status security.tokenVersion";

export const SESSION_ROTATION_GRACE_MS = 15_000;
const REFRESH_TTL_MS = 30 * 24 * 60 * 60 * 1000;

/**
 * Supports both real Mongoose queries (with `.lean()`) and unit-test mocks
 * that return a plain Promise from `.select(...)`.
 */
async function execLean(query) {
  if (query && typeof query.lean === "function") {
    return query.lean();
  }
  return query;
}

async function revokeAllUserSessions(userId) {
  await Promise.all([
    Session.deleteMany({ user: userId }),
    User.findByIdAndUpdate(userId, {
      $unset: { "security.refreshTokenHash": "" },
      $inc: { "security.tokenVersion": 1 },
    }),
  ]);
}

/**
 * Silently issues a new accessToken cookie using the validated refreshToken cookie.
 * Does NOT rotate the refresh token here to avoid multi-tab / parallel-request races.
 */
const trySilentRefresh = async (req, res) => {
  const refreshToken = req.cookies?.refreshToken;
  let refreshDecoded;
  try {
    refreshDecoded = verifyRefreshToken(refreshToken);
  } catch {
    clearAuthCookies(res);
    throw new ApiError(401, "Session expired. Please log in again.", "SESSION_EXPIRED");
  }

  const userId = refreshDecoded.userId || refreshDecoded.id || refreshDecoded._id;
  if (!userId) {
    clearAuthCookies(res);
    throw new ApiError(401, "Invalid session. Please log in again.", "SESSION_INVALID");
  }

  const refreshUser = await execLean(
    User.findById(userId).select(`${AUTH_USER_PROJECTION} +security.refreshTokenHash`)
  );
  if (!refreshUser) {
    clearAuthCookies(res);
    throw new ApiError(401, "User not found.", "SESSION_INVALID");
  }

  const currentVersion = refreshUser.security?.tokenVersion ?? 0;
  if ((refreshDecoded.tv ?? 0) !== currentVersion) {
    clearAuthCookies(res);
    throw new ApiError(401, "Session has been revoked. Please log in again.", "SESSION_REVOKED");
  }

  const incomingHash = hashRefreshToken(refreshToken);

  // 1. Primary path: multi-device Session collection lookup
  const activeSession = incomingHash
    ? await execLean(Session.findOne({ user: userId, tokenHash: incomingHash }))
    : null;

  if (activeSession) {
    if (Session.updateOne) {
      Promise.resolve(
        Session.updateOne({ _id: activeSession._id }, { $set: { lastUsedAt: new Date() } })
      ).catch(() => {});
    }
  } else {
    // 2. Multi-tab rotation grace check vs true token replay/theft
    const previousSession = incomingHash
      ? await execLean(Session.findOne({ user: userId, previousTokenHash: incomingHash }))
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
      await revokeAllUserSessions(userId);
      clearAuthCookies(res);
      throw new ApiError(401, "Invalid session. Please log in again.", "SESSION_REVOKED");
    }

    // 3. Zero-downtime legacy fallback for pre-Session logins
    const storedHash = refreshUser.security?.refreshTokenHash;
    if (!storedHash) {
      clearAuthCookies(res);
      throw new ApiError(401, "Session has been revoked. Please log in again.", "SESSION_REVOKED");
    }

    const isValid = verifyRefreshTokenHash(refreshToken, storedHash);
    if (!isValid) {
      await revokeAllUserSessions(userId);
      clearAuthCookies(res);
      throw new ApiError(401, "Invalid session. Please log in again.", "SESSION_REVOKED");
    }

    // Best-effort lazy migration into the Session collection
    if (typeof Session.updateOne === "function") {
      const ua = String(req.headers?.["user-agent"] || "").slice(0, 200);
      const ip = String(req.ip || req.socket?.remoteAddress || "").slice(0, 64);
      Promise.resolve(
        Session.updateOne(
          { tokenHash: storedHash },
          {
            $setOnInsert: {
              user: refreshUser._id,
              tokenHash: storedHash,
              userAgent: ua,
              ip,
              lastUsedAt: new Date(),
              expiresAt: new Date(Date.now() + REFRESH_TTL_MS),
            },
          },
          { upsert: true }
        )
      ).catch(() => {});
    }
  }

  const newAccessToken = generateAccessToken({
    userId: refreshUser._id,
    email: refreshUser.email,
    role: refreshUser.role,
    tv: currentVersion,
  });

  setAccessTokenCookie(res, newAccessToken);

  if (refreshUser.security) {
    refreshUser.security.refreshTokenHash = undefined;
  }

  return {
    decoded: {
      userId: refreshUser._id,
      email: refreshUser.email,
      role: refreshUser.role,
      tv: currentVersion,
    },
    user: refreshUser,
  };
};

/**
 * Auth Middleware
 *
 * Token resolution order:
 *   1. req.cookies.accessToken   (HttpOnly cookie — primary, works with browser navigations)
 *   2. Authorization: Bearer ... (fallback for API clients / testing)
 *   3. req.cookies.refreshToken  (silent refresh when 15m accessToken cookie was evicted)
 */
const authMiddleware = async (req, res, next) => {
  try {
    let token = null;
    let tokenSource = null;

    if (req.cookies?.accessToken) {
      token = req.cookies.accessToken;
      tokenSource = "cookie";
    } else {
      const authHeader = req.headers.authorization;
      if (authHeader && authHeader.startsWith("Bearer ")) {
        token = authHeader.split(" ")[1] || null;
        tokenSource = "header";
      }
    }

    let prefetchedUser = null;
    let decoded;

    if (!token) {
      if (req.cookies?.refreshToken) {
        tokenSource = "cookie";
        const refreshed = await trySilentRefresh(req, res);
        decoded = refreshed.decoded;
        prefetchedUser = refreshed.user;
      } else {
        throw new ApiError(401, "Access denied. No token provided.", "TOKEN_MISSING");
      }
    } else {
      try {
        decoded = verifyToken(token);
      } catch (err) {
        if (
          err.name === "TokenExpiredError" &&
          tokenSource === "cookie" &&
          req.cookies?.refreshToken
        ) {
          const refreshed = await trySilentRefresh(req, res);
          decoded = refreshed.decoded;
          prefetchedUser = refreshed.user;
        } else {
          throw new ApiError(401, "Invalid or expired token.", "TOKEN_INVALID");
        }
      }
    }

    const userId = decoded.userId || decoded.id || decoded._id;
    if (!userId) {
      throw new ApiError(401, "Invalid token payload.", "TOKEN_INVALID");
    }

    const user =
      prefetchedUser ??
      (await execLean(User.findById(userId).select(AUTH_USER_PROJECTION)));
    if (!user) {
      throw new ApiError(401, "User not found or account deleted.", "SESSION_INVALID");
    }

    const currentVersion = user.security?.tokenVersion ?? 0;
    if ((decoded.tv ?? 0) !== currentVersion) {
      if (tokenSource === "cookie") {
        clearAuthCookies(res);
      }
      throw new ApiError(401, "Session has been revoked. Please log in again.", "SESSION_REVOKED");
    }

    req.user = user;
    next();
  } catch (error) {
    if (error instanceof ApiError) {
      return res.status(error.statusCode).json({
        success: false,
        code: error.code || "AUTH_ERROR",
        message: error.message,
      });
    }

    // Forward unexpected DB/runtime failures to errorHandler (500) instead of masking as 401
    return next(error);
  }
};

export default authMiddleware;
