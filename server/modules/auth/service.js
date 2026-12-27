import bcrypt from "bcryptjs";
import crypto from "crypto";
import axios from "axios";
import jwt from "jsonwebtoken";
import ApiError from "../../utils/ApiError.js";
import AuthRepository from "./repository.js";
import { generateAccessToken, generateRefreshToken } from "../../utils/tokenHelper.js";
import { generateOTP } from "../../utils/otpHelper.js";
import { sendVerificationOTP, sendPasswordResetOTP } from "../../utils/emailService.js";
import { encryptSecret } from "../../utils/cryptoHelper.js";
import GithubData from "../../models/GithubData.js";
import User from "../../models/User.js";
import GitHubService from "../github/service.js";

const GITHUB_OAUTH_URL = "https://github.com/login/oauth/authorize";
const GITHUB_ACCESS_TOKEN_URL = "https://github.com/login/oauth/access_token";
const GITHUB_USER_URL = "https://api.github.com/user";
const GITHUB_USER_EMAILS_URL = "https://api.github.com/user/emails";
const GITHUB_SCOPE = "read:user user:email";
const GITHUB_STATE_PURPOSE = "github-oauth-state";
const SAFE_RELATIVE_PATH_REGEX = /^\/[a-zA-Z0-9/_-]*$/;

let warnedMissingStateSecret = false;

export const sanitizeRedirectPath = (path, fallback = "/dashboard") => {
  if (typeof path !== "string") return fallback;
  const trimmed = path.trim();
  if (!trimmed || !SAFE_RELATIVE_PATH_REGEX.test(trimmed)) return fallback;
  if (trimmed.startsWith("//") || trimmed.includes("\\")) return fallback;

  const baseUrl = (process.env.CLIENT_URL || "http://localhost:5173").trim().replace(/\/+$/, "");
  try {
    const resolved = new URL(trimmed, baseUrl);
    const base = new URL(baseUrl);
    if (resolved.origin !== base.origin) return fallback;
    return `${resolved.pathname}${resolved.search}${resolved.hash}`;
  } catch {
    return fallback;
  }
};

const sha256Hex = (value) => crypto.createHash("sha256").update(String(value)).digest("hex");

const timingSafeHexEqual = (a, b) => {
  if (typeof a !== "string" || typeof b !== "string") return false;
  if (!/^[a-f0-9]{64}$/i.test(a) || !/^[a-f0-9]{64}$/i.test(b)) return false;
  const bufA = Buffer.from(a, "hex");
  const bufB = Buffer.from(b, "hex");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
};
const MAX_OTP_ATTEMPTS = 5;
const OTP_RESEND_COOLDOWN_MS = 60 * 1000;
const UNIFORM_OTP_MESSAGE = "If an eligible account exists, a verification code has been sent.";
const UNIFORM_RESET_MESSAGE = "If an eligible account exists, a password reset code has been sent.";
// Precomputed dummy hash (cost 10) for timing-consistent login checks
const DUMMY_PASSWORD_HASH = "$2b$10$CwTycUXWue0Thq9StjUM0uJ8u1q7oA4p4T5i0rZ9C0lW7mG2pF9qC";

class AuthService {
  // ── Registration ────────────────────────────────────────────────────────────

  static async register({ name, email, password }) {
    const existingUser = await AuthRepository.findUserByEmailWithoutPassword(email);
    if (existingUser) {
      throw new ApiError(409, "User already exists with this email");
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await AuthRepository.createUser({
      name,
      email,
      password: hashedPassword,
      isVerified: false
    });

    const plainOtp = generateOTP();
    const hashedOtp = await bcrypt.hash(plainOtp, 4);

    try {
      await AuthRepository.createOtp({ email, otp: hashedOtp, purpose: "signup" });
      await sendVerificationOTP(email, plainOtp);
    } catch (error) {
      await AuthRepository.deleteOtp(email, "signup").catch(() => {});
      await AuthRepository.deleteUserById(user._id).catch(() => {});
      throw error;
    }

    return {
      message: "Registration successful. Please check your email for OTP verification.",
      user: { id: user._id, name: user.name, email: user.email, isVerified: user.isVerified }
    };
  }

  // ── OTP Verification ────────────────────────────────────────────────────────

  static async verifyOtp({ email, otp }) {
    const otpRecord = await AuthRepository.findOtp(email, "signup");
    if (!otpRecord) {
      throw new ApiError(400, "OTP expired or not found");
    }

    if (otpRecord.expiresAt && new Date() > otpRecord.expiresAt) {
      await AuthRepository.deleteOtp(email, "signup");
      throw new ApiError(400, "OTP expired or not found");
    }

    if ((otpRecord.attempts || 0) >= MAX_OTP_ATTEMPTS) {
      await AuthRepository.deleteOtp(email, "signup");
      throw new ApiError(429, "Too many invalid OTP attempts. Please request a new code.");
    }

    const isValidOtp = await bcrypt.compare(otp, otpRecord.otp);
    if (!isValidOtp) {
      const updated = await AuthRepository.incrementOtpAttempts(otpRecord._id);
      if (updated && updated.attempts >= MAX_OTP_ATTEMPTS) {
        await AuthRepository.deleteOtp(email, "signup");
        throw new ApiError(429, "Too many invalid OTP attempts. Please request a new code.");
      }
      throw new ApiError(400, "Invalid OTP");
    }

    const claimed = await AuthRepository.claimOtp(otpRecord._id);
    if (!claimed) {
      throw new ApiError(400, "OTP expired or not found");
    }

    await AuthRepository.updateUserVerification(email);

    const user = await AuthRepository.findUserByEmailWithoutPassword(email);
    const { accessToken, refreshToken } = this.#generateTokenPair(user);

    return {
      message: "Email verified successfully",
      accessToken,
      refreshToken,
      user: this.#sanitizeUser(user)
    };
  }

  // ── Login ────────────────────────────────────────────────────────────────────

  static async login({ email, password }) {
    const user = await AuthRepository.findUserByEmail(email);
    if (!user || user.authProvider === "github") {
      await bcrypt.compare(password, DUMMY_PASSWORD_HASH);
      throw new ApiError(401, "Invalid credentials");
    }

    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      throw new ApiError(401, "Invalid credentials");
    }

    if (!user.isVerified) {
      throw new ApiError(403, "Please verify your email first");
    }

    const { accessToken, refreshToken } = this.#generateTokenPair(user);

    user.activity.lastActive = new Date();
    await user.save();

    return {
      message: "Login successful",
      accessToken,
      refreshToken,
      user: this.#sanitizeUser(user)
    };
  }

  // ── Forgot / Reset Password ──────────────────────────────────────────────────

  static async forgotPassword({ email }) {
    const user = await AuthRepository.findUserByEmailWithoutPassword(email);
    if (!user || !user.isVerified || user.authProvider === "github") {
      return { message: UNIFORM_RESET_MESSAGE };
    }

    const existingOtp = await AuthRepository.findOtp(email, "forgot-password");
    if (existingOtp && Date.now() - existingOtp.createdAt.getTime() < OTP_RESEND_COOLDOWN_MS) {
      // Return uniform 200 during cooldown to avoid leaking whether an email exists
      return { message: UNIFORM_RESET_MESSAGE };
    }

    const plainOtp = generateOTP();
    const hashedOtp = await bcrypt.hash(plainOtp, 4);

    await AuthRepository.createOtp({ email, otp: hashedOtp, purpose: "forgot-password" });
    try {
      await sendPasswordResetOTP(email, plainOtp);
    } catch (error) {
      await AuthRepository.deleteOtp(email, "forgot-password").catch(() => {});
      throw error;
    }

    return { message: UNIFORM_RESET_MESSAGE };
  }


  static async resetPassword({ email, otp, newPassword }) {
    const otpRecord = await AuthRepository.findOtp(email, "forgot-password");
    if (!otpRecord) {
      throw new ApiError(400, "Invalid or expired OTP");
    }

    if (otpRecord.expiresAt && new Date() > otpRecord.expiresAt) {
      await AuthRepository.deleteOtp(email, "forgot-password");
      throw new ApiError(400, "Invalid or expired OTP");
    }

    if ((otpRecord.attempts || 0) >= MAX_OTP_ATTEMPTS) {
      await AuthRepository.deleteOtp(email, "forgot-password");
      throw new ApiError(429, "Too many invalid OTP attempts. Please request a new code.");
    }

    const isValidOtp = await bcrypt.compare(otp, otpRecord.otp);
    if (!isValidOtp) {
      const updated = await AuthRepository.incrementOtpAttempts(otpRecord._id);
      if (updated && updated.attempts >= MAX_OTP_ATTEMPTS) {
        await AuthRepository.deleteOtp(email, "forgot-password");
        throw new ApiError(429, "Too many invalid OTP attempts. Please request a new code.");
      }
      throw new ApiError(400, "Invalid or expired OTP");
    }

    const claimed = await AuthRepository.claimOtp(otpRecord._id);
    if (!claimed) {
      throw new ApiError(400, "Invalid or expired OTP");
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await AuthRepository.updateUserPassword(email, hashedPassword);

    return { message: "Password reset successful" };
  }

  // ── Resend OTP ───────────────────────────────────────────────────────────────

  static async resendOtp({ email, purpose }) {
    const uniformMessage = purpose === "signup" ? UNIFORM_OTP_MESSAGE : UNIFORM_RESET_MESSAGE;
    const user = await AuthRepository.findUserByEmailWithoutPassword(email);
    if (!user) {
      return { message: uniformMessage };
    }

    if (purpose === "signup" && user.isVerified) {
      return { message: uniformMessage };
    }

    if (purpose === "forgot-password" && (!user.isVerified || user.authProvider === "github")) {
      return { message: uniformMessage };
    }

    const existingOtp = await AuthRepository.findOtp(email, purpose);
    if (existingOtp && Date.now() - existingOtp.createdAt.getTime() < OTP_RESEND_COOLDOWN_MS) {
      // Return uniform 200 during cooldown to avoid leaking whether an email exists
      return { message: uniformMessage };
    }

    const plainOtp = generateOTP();
    const hashedOtp = await bcrypt.hash(plainOtp, 4);

    await AuthRepository.createOtp({ email, otp: hashedOtp, purpose });

    try {
      if (purpose === "signup") {
        await sendVerificationOTP(email, plainOtp);
      } else {
        await sendPasswordResetOTP(email, plainOtp);
      }
    } catch (error) {
      await AuthRepository.deleteOtp(email, purpose).catch(() => {});
      throw error;
    }

    return { message: uniformMessage };
  }

  // ── GitHub OAuth — Start ─────────────────────────────────────────────────────

  /**
   * Builds the GitHub authorization URL for login/signup or connect flows.
   * Returns { url, nonce } — caller MUST store nonce in an HttpOnly cookie.
   */
  static getGithubAuthorizationUrl({ mode = "login", userId = null, redirectPath }) {
    this.#assertGithubOAuthConfig();

    const safeMode = mode === "connect" ? "connect" : "login";
    const defaultRedirectPath = safeMode === "connect" ? "/account-center" : "/dashboard";
    const safeRedirectPath = sanitizeRedirectPath(redirectPath, defaultRedirectPath);
    const nonce = crypto.randomBytes(32).toString("hex");
    const state = this.#buildGithubStateToken({
      purpose: GITHUB_STATE_PURPOSE,
      mode: safeMode,
      userId: safeMode === "connect" ? String(userId) : null,
      redirectPath: safeRedirectPath,
      nonceHash: sha256Hex(nonce)
    });

    const query = new URLSearchParams({
      client_id: process.env.GITHUB_CLIENT_ID,
      redirect_uri: process.env.GITHUB_CALLBACK_URL,
      scope: GITHUB_SCOPE,
      state,
      allow_signup: "true"
    });

    return {
      url: `${GITHUB_OAUTH_URL}?${query.toString()}`,
      nonce
    };
  }

  /**
   * Used by the /github/connect-init API endpoint.
   * Requires an authenticated user (via cookie middleware) to build the connect URL.
   * Returns { url, nonce } — controller sets the HttpOnly nonce cookie and returns { url }.
   */
  static getGithubConnectUrl({ userId, redirectPath }) {
    if (!userId) {
      throw new ApiError(401, "You must be logged in to connect a GitHub account.");
    }
    return this.getGithubAuthorizationUrl({
      mode: "connect",
      userId: String(userId),
      redirectPath: sanitizeRedirectPath(redirectPath, "/account-center")
    });
  }

  /**
   * Best-effort inspects a signed state token's mode ("connect" | "login") for
   * routing OAuth errors to the right frontend page without trusting unsigned input.
   */
  static peekGithubStateMode(token) {
    if (typeof token !== "string" || !token) return "login";
    try {
      const decoded = this.#verifyGithubStateToken(token);
      return decoded.mode === "connect" ? "connect" : "login";
    } catch {
      return "login";
    }
  }

  // ── GitHub OAuth — Callback ──────────────────────────────────────────────────

  static async handleGithubCallback({ code, state, nonceCookie, authenticatedUserId = null }) {
    this.#assertGithubOAuthConfig();

    const decodedState = this.#verifyGithubStateToken(state);

    // Bind callback to the browser that initiated the OAuth flow (blocks Login-CSRF & linking hijack)
    if (
      typeof nonceCookie !== "string" ||
      !nonceCookie ||
      !timingSafeHexEqual(sha256Hex(nonceCookie), decodedState.nonceHash)
    ) {
      throw new ApiError(400, "Invalid or expired GitHub OAuth session. Please try again.");
    }

    // In connect mode, require the currently authenticated session to match decodedState.userId
    if (decodedState.mode === "connect") {
      if (!authenticatedUserId || String(authenticatedUserId) !== String(decodedState.userId)) {
        throw new ApiError(
          403,
          "Session mismatch. Please log in to the same account and try connecting GitHub again."
        );
      }
    }

    const githubToken = await this.#exchangeGithubCodeForToken(code);
    const githubProfile = await this.#fetchGithubUserProfile(githubToken);

    // ── Connect mode: link GitHub to an existing authenticated user ───────
    if (decodedState.mode === "connect") {
      const connectedUser = await this.#connectGithubForAuthenticatedUser({
        userId: decodedState.userId,
        githubProfile,
        githubToken
      });

      // Trigger non-blocking background sync so Dashboard & APEX have fresh GitHub data immediately
      GitHubService.syncDashboard(decodedState.userId).catch((err) => {
        console.error("[GitHub] Background sync after connect failed:", err.message);
      });

      return {
        mode: "connect",
        redirectUrl: this.#buildFrontendRedirectUrl(
          sanitizeRedirectPath(decodedState.redirectPath, "/account-center"),
          {
            githubStatus: "connected",
            githubUsername: connectedUser?.oauth?.github?.username || githubProfile?.login || ""
          }
        )
      };
    }

    // ── Login/Signup mode: require verified email & find/create user ───────
    const githubEmail = await this.#resolveGithubEmail(githubToken);
    const user = await this.#findOrCreateGithubUser({
      githubProfile,
      githubEmail,
      githubToken
    });

    // Trigger background sync if no GitHub cache exists yet for this user
    GithubData.exists({ userId: user._id })
      .then((exists) => {
        if (!exists) {
          return GitHubService.syncDashboard(user._id);
        }
        return null;
      })
      .catch((err) => {
        console.error("[GitHub] Background sync after login failed:", err.message);
      });

    const { accessToken, refreshToken } = this.#generateTokenPair(user);

    return {
      mode: "login",
      accessToken,
      refreshToken,
      user: this.#sanitizeUser(user),
      redirectUrl: this.#buildFrontendRedirectUrl(
        "/auth/github/callback",
        {
          authStatus: "success",
          redirectTo: sanitizeRedirectPath(decodedState.redirectPath, "/dashboard")
        }
      )
    };
  }

  // ── Private helpers ──────────────────────────────────────────────────────────

  static #generateTokenPair(user) {
    const payload = {
      userId: user._id,
      email: user.email,
      role: user.role,
      tv: user.security?.tokenVersion ?? 0
    };
    return {
      accessToken: generateAccessToken(payload),
      refreshToken: generateRefreshToken(payload)
    };
  }

  static #assertGithubOAuthConfig() {
    const required = ["GITHUB_CLIENT_ID", "GITHUB_CLIENT_SECRET", "GITHUB_CALLBACK_URL", "CLIENT_URL"];
    const missing = required.filter((key) => !process.env[key]);
    if (missing.length > 0) {
      throw new ApiError(500, `Missing GitHub OAuth environment variables: ${missing.join(", ")}`);
    }
  }

  static #getGithubStateSecret() {
    if (process.env.GITHUB_STATE_SECRET && process.env.GITHUB_STATE_SECRET.trim()) {
      return process.env.GITHUB_STATE_SECRET.trim();
    }
    if (!warnedMissingStateSecret) {
      warnedMissingStateSecret = true;
      console.warn(
        "[AuthService] GITHUB_STATE_SECRET is not set; using a domain-separated HMAC fallback secret. Set a dedicated GITHUB_STATE_SECRET in production."
      );
    }
    return crypto
      .createHmac("sha256", process.env.JWT_SECRET)
      .update("codelens:github-oauth-state:v1")
      .digest("hex");
  }

  static #buildGithubStateToken(payload) {
    return jwt.sign(
      { ...payload, purpose: GITHUB_STATE_PURPOSE },
      this.#getGithubStateSecret(),
      { expiresIn: "10m" }
    );
  }

  static #verifyGithubStateToken(token) {
    try {
      const decoded = jwt.verify(token, this.#getGithubStateSecret());
      if (
        !decoded ||
        decoded.purpose !== GITHUB_STATE_PURPOSE ||
        (decoded.mode !== "login" && decoded.mode !== "connect")
      ) {
        throw new Error("Invalid state payload");
      }
      if (decoded.mode === "connect" && !decoded.userId) {
        throw new Error("Missing connect userId");
      }
      return decoded;
    } catch {
      throw new ApiError(400, "Invalid or expired GitHub OAuth state");
    }
  }

  // Test helpers (allow unit tests to verify state/email/merge logic without network calls)
  static _testBuildStateToken(payload) {
    return this.#buildGithubStateToken(payload);
  }

  static _testVerifyStateToken(token) {
    return this.#verifyGithubStateToken(token);
  }

  static async _testResolveGithubEmail(accessToken) {
    return this.#resolveGithubEmail(accessToken);
  }

  static async _testFindOrCreateGithubUser(args) {
    return this.#findOrCreateGithubUser(args);
  }

  static async #exchangeGithubCodeForToken(code) {
    try {
      const response = await axios.post(
        GITHUB_ACCESS_TOKEN_URL,
        {
          client_id: process.env.GITHUB_CLIENT_ID,
          client_secret: process.env.GITHUB_CLIENT_SECRET,
          code,
          redirect_uri: process.env.GITHUB_CALLBACK_URL
        },
        {
          timeout: 10_000,
          headers: { Accept: "application/json" }
        }
      );

      const accessToken = response?.data?.access_token;
      if (!accessToken) {
        throw new ApiError(400, "GitHub did not return an access token");
      }
      return accessToken;
    } catch (error) {
      if (error instanceof ApiError) throw error;
      throw new ApiError(400, "Failed to exchange GitHub code for access token");
    }
  }

  static async #fetchGithubUserProfile(accessToken) {
    try {
      const response = await axios.get(GITHUB_USER_URL, {
        timeout: 10_000,
        headers: {
          Authorization: `Bearer ${accessToken}`,
          Accept: "application/vnd.github+json",
          "User-Agent": "CodeLens-App"
        }
      });
      return response.data;
    } catch {
      throw new ApiError(400, "Failed to fetch GitHub profile");
    }
  }

  static async #resolveGithubEmail(accessToken) {
    try {
      const response = await axios.get(GITHUB_USER_EMAILS_URL, {
        timeout: 10_000,
        headers: {
          Authorization: `Bearer ${accessToken}`,
          Accept: "application/vnd.github+json",
          "User-Agent": "CodeLens-App"
        }
      });

      const emails = Array.isArray(response.data) ? response.data : [];
      // Strictly require verified: true — never trust unverified profile.email or emails[0]
      const preferredEntry =
        emails.find((entry) => entry?.primary === true && entry?.verified === true && typeof entry.email === "string") ||
        emails.find((entry) => entry?.verified === true && typeof entry.email === "string");

      return preferredEntry ? preferredEntry.email.trim().toLowerCase() : null;
    } catch {
      return null;
    }
  }

  static async #connectGithubForAuthenticatedUser({ userId, githubProfile, githubToken }) {
    if (!userId) {
      throw new ApiError(400, "Missing user information in GitHub connect flow");
    }

    const existingByGithub = await AuthRepository.findUserByGithubId(String(githubProfile.id));
    if (existingByGithub && String(existingByGithub._id) !== String(userId)) {
      throw new ApiError(409, "This GitHub account is already linked to another user");
    }

    const user = await AuthRepository.findUserById(userId);
    if (!user) {
      throw new ApiError(404, "User not found");
    }

    const encryptedToken = encryptSecret(githubToken);
    const linkedUser = await AuthRepository.updateUserGithubIdentity(userId, {
      id:          String(githubProfile.id),
      username:    githubProfile.login,
      profileUrl:  githubProfile.html_url,
      avatarUrl:   githubProfile.avatar_url,
      accessToken: encryptedToken,
    });

    // Clear stale cache/summary whenever GitHub is connected/reconnected/switched
    await Promise.all([
      GithubData.deleteOne({ userId }),
      User.findByIdAndUpdate(userId, {
        $set: { "dashboardSummary.content": null, "dashboardSummary.lastGeneratedAt": null }
      })
    ]);

    return linkedUser;
  }

  static async #findOrCreateGithubUser({ githubProfile, githubEmail, githubToken }) {
    const githubId = String(githubProfile.id);
    const githubUsername = githubProfile.login;
    const githubProfileUrl = githubProfile.html_url;
    const githubAvatar = githubProfile.avatar_url;
    const encryptedToken = encryptSecret(githubToken);

    // ── Case 1: GitHub ID already in DB (returning user) — always refresh token & handle
    let user = await AuthRepository.findUserByGithubId(githubId);
    if (user) {
      const updated = await AuthRepository.updateUserGithubIdentity(user._id, {
        id:          githubId,
        username:    githubUsername,
        profileUrl:  githubProfileUrl,
        avatarUrl:   githubAvatar,
        accessToken: encryptedToken,
        lastActive:  new Date(),
      });
      return updated || user;
    }

    // ── Case 2: Email exists — prevent silent takeover of verified or other-linked accounts
    if (githubEmail) {
      const existingByEmail = await AuthRepository.findUserByEmailWithoutPassword(githubEmail);
      if (existingByEmail) {
        if (existingByEmail.oauth?.github?.id && String(existingByEmail.oauth.github.id) !== githubId) {
          throw new ApiError(409, "An account with this email is already linked to a different GitHub account.");
        }

        if (existingByEmail.isVerified) {
          throw new ApiError(
            409,
            "An account with this email already exists. Please sign in with email and connect GitHub from Account Center."
          );
        }

        // Defend against pre-signup hijacking: replace attacker's password and revoke sessions
        const generatedPassword = crypto.randomBytes(32).toString("hex");
        const hashedPassword = await bcrypt.hash(generatedPassword, 10);
        return await AuthRepository.claimUnverifiedLocalAccountForGithub(existingByEmail._id, {
          hashedPassword,
          githubIdentity: {
            id:          githubId,
            username:    githubUsername,
            profileUrl:  githubProfileUrl,
            avatarUrl:   githubAvatar,
            accessToken: encryptedToken,
          }
        });
      }
    }

    // ── Case 3: No verified email from GitHub ─────────────────────────────
    if (!githubEmail) {
      throw new ApiError(
        422,
        "GitHub account does not have a verified email address. Please verify an email on GitHub and try again."
      );
    }

    // ── Case 4: Brand new user via GitHub ──────────────────────────────────
    const generatedPassword = crypto.randomBytes(32).toString("hex");
    const hashedPassword = await bcrypt.hash(generatedPassword, 10);

    user = await AuthRepository.createUser({
      name: githubProfile.name || githubUsername,
      email: githubEmail,
      password: hashedPassword,
      isVerified: true,
      authProvider: "github",
      profile: { avatar: githubAvatar || "" },
      handles: { github: githubUsername },
      oauth: {
        github: {
          id:          githubId,
          username:    githubUsername,
          profileUrl:  githubProfileUrl,
          accessToken: encryptedToken,
        }
      },
      activity: { lastActive: new Date() }
    });

    return user;
  }

  static #sanitizeUser(user) {
    return {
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
              // Never expose accessToken to the client
            }
          : undefined
      }
    };
  }

  static #buildFrontendRedirectUrl(path, query = {}) {
    const baseUrl = (process.env.CLIENT_URL || "http://localhost:5173").trim().replace(/\/+$/, "");
    const safePath = sanitizeRedirectPath(path, "/");
    const redirect = new URL(safePath, baseUrl);
    if (redirect.origin !== new URL(baseUrl).origin) {
      throw new ApiError(400, "Invalid redirect destination");
    }

    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        redirect.searchParams.set(key, String(value));
      }
    });

    return redirect.toString();
  }
}

export default AuthService;
