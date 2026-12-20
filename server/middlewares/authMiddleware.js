import {
  verifyToken,
  verifyRefreshToken,
  verifyRefreshTokenHash,
  generateAccessToken,
  setAccessTokenCookie,
  clearAuthCookies
} from "../utils/tokenHelper.js";
import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";

/**
 * Silently issues a new accessToken cookie using the validated refreshToken cookie.
 * Does NOT rotate the refresh token here to avoid multi-tab / parallel-request races.
 */
const trySilentRefresh = async (req, res) => {
  try {
    const refreshToken = req.cookies?.refreshToken;
    const refreshDecoded = verifyRefreshToken(refreshToken);
    const userId = refreshDecoded.userId || refreshDecoded.id || refreshDecoded._id;

    if (!userId) {
      clearAuthCookies(res);
      throw new ApiError(401, "Invalid session. Please log in again.");
    }

    const refreshUser = await User.findById(userId).select("+security.refreshTokenHash");
    if (!refreshUser) {
      clearAuthCookies(res);
      throw new ApiError(401, "User not found.");
    }

    const storedHash = refreshUser.security?.refreshTokenHash;
    if (!storedHash) {
      clearAuthCookies(res);
      throw new ApiError(401, "Session has been revoked. Please log in again.");
    }

    const currentVersion = refreshUser.security?.tokenVersion ?? 0;
    if ((refreshDecoded.tv ?? 0) !== currentVersion) {
      clearAuthCookies(res);
      throw new ApiError(401, "Session has been revoked. Please log in again.");
    }

    const isValid = verifyRefreshTokenHash(refreshToken, storedHash);
    if (!isValid) {
      await User.findByIdAndUpdate(userId, {
        $unset: { "security.refreshTokenHash": "" },
        $inc: { "security.tokenVersion": 1 }
      });
      clearAuthCookies(res);
      throw new ApiError(401, "Invalid session. Please log in again.");
    }

    const newAccessToken = generateAccessToken({
      userId: refreshUser._id,
      email: refreshUser.email,
      role: refreshUser.role,
      tv: currentVersion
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
        tv: currentVersion
      },
      user: refreshUser
    };
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    throw new ApiError(401, "Session expired. Please log in again.");
  }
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

    // ── 1. Try HttpOnly cookie first ──────────────────────────────────────
    if (req.cookies?.accessToken) {
      token = req.cookies.accessToken;
      tokenSource = "cookie";
    }
    // ── 2. Fallback: Authorization header (for API clients / Postman) ─────
    else {
      const authHeader = req.headers.authorization;
      if (authHeader && authHeader.startsWith("Bearer ")) {
        token = authHeader.split(" ")[1] || null;
        tokenSource = "header";
      }
    }

    let prefetchedUser = null;
    let decoded;

    if (!token) {
      // Browser evicts accessToken cookie after 15m maxAge while keeping 30d refreshToken.
      if (req.cookies?.refreshToken) {
        tokenSource = "cookie";
        const refreshed = await trySilentRefresh(req, res);
        decoded = refreshed.decoded;
        prefetchedUser = refreshed.user;
      } else {
        throw new ApiError(401, "Access denied. No token provided.");
      }
    } else {
      try {
        decoded = verifyToken(token);
      } catch (err) {
        if (err.name === "TokenExpiredError" && tokenSource === "cookie" && req.cookies?.refreshToken) {
          const refreshed = await trySilentRefresh(req, res);
          decoded = refreshed.decoded;
          prefetchedUser = refreshed.user;
        } else {
          throw new ApiError(401, "Invalid or expired token.");
        }
      }
    }

    const userId = decoded.userId || decoded.id || decoded._id;

    if (!userId) {
      throw new ApiError(401, "Invalid token payload.");
    }

    const user = prefetchedUser ?? await User.findById(userId).select("-password");
    if (!user) {
      throw new ApiError(401, "User not found or account deleted.");
    }

    const currentVersion = user.security?.tokenVersion ?? 0;
    if ((decoded.tv ?? 0) !== currentVersion) {
      if (tokenSource === "cookie") {
        clearAuthCookies(res);
      }
      throw new ApiError(401, "Session has been revoked. Please log in again.");
    }

    req.user = user;
    next();
  } catch (error) {
    if (error instanceof ApiError) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message
      });
    }

    return res.status(401).json({
      success: false,
      message: "Invalid or expired token."
    });
  }
};

export default authMiddleware;
