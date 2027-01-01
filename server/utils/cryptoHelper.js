import crypto from "crypto";

const ENCRYPTED_PREFIX = "enc:v1:";
const HEX_64_REGEX = /^[a-f0-9]{64}$/i;
const IV_BYTES = 12;
const TAG_BYTES = 16;

let warnedMissingEncryptionKey = false;

const deriveFallbackKey = () => {
  const baseSecret =
    process.env.JWT_REFRESH_SECRET ||
    process.env.JWT_SECRET ||
    "dev-only-codelens-fallback-secret";
  return crypto
    .createHmac("sha256", baseSecret)
    .update("codelens:github-token-enc:v1")
    .digest();
};

const getPrimaryKey = () => {
  const configured = process.env.GITHUB_TOKEN_ENCRYPTION_KEY;
  if (configured && configured.trim()) {
    const trimmed = configured.trim();
    if (HEX_64_REGEX.test(trimmed)) {
      return { key: Buffer.from(trimmed, "hex"), isFallback: false };
    }
    return {
      key: crypto.createHash("sha256").update(trimmed).digest(),
      isFallback: false,
    };
  }

  if (!warnedMissingEncryptionKey) {
    warnedMissingEncryptionKey = true;
    console.warn(
      "[cryptoHelper] GITHUB_TOKEN_ENCRYPTION_KEY is not set; using a domain-separated HMAC fallback key. Set a dedicated 64-char hex key in production."
    );
  }
  return { key: deriveFallbackKey(), isFallback: true };
};

const decryptWithKey = (ivBuf, tagBuf, ctBuf, key) => {
  const decipher = crypto.createDecipheriv("aes-256-gcm", key, ivBuf);
  decipher.setAuthTag(tagBuf);
  const decrypted = Buffer.concat([decipher.update(ctBuf), decipher.final()]);
  return decrypted.toString("utf8");
};

/**
 * Encrypts a secret string (e.g. GitHub OAuth accessToken) using AES-256-GCM.
 * Already-encrypted values (prefixed with "enc:v1:") are returned unchanged.
 */
export const encryptSecret = (plaintext) => {
  if (!plaintext || typeof plaintext !== "string") {
    throw new Error("[cryptoHelper] encryptSecret requires a non-empty string.");
  }
  if (plaintext.startsWith(ENCRYPTED_PREFIX)) {
    return plaintext;
  }

  const { key } = getPrimaryKey();
  const iv = crypto.randomBytes(IV_BYTES);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const ciphertext = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  const authTag = cipher.getAuthTag();

  return `${ENCRYPTED_PREFIX}${iv.toString("hex")}:${authTag.toString("hex")}:${ciphertext.toString("hex")}`;
};

/**
 * Decrypts an AES-256-GCM secret produced by encryptSecret.
 * Legacy plaintext values (without the "enc:v1:" prefix) are returned as-is
 * so existing DB records keep working until rotated on next login/connect.
 */
export const decryptSecret = (stored) => {
  if (!stored || typeof stored !== "string") {
    return null;
  }
  if (!stored.startsWith(ENCRYPTED_PREFIX)) {
    return stored;
  }

  const parts = stored.slice(ENCRYPTED_PREFIX.length).split(":");
  if (parts.length !== 3) {
    return null;
  }

  const [ivHex, tagHex, ctHex] = parts;
  if (!ivHex || !tagHex || !ctHex) {
    return null;
  }

  try {
    const ivBuf = Buffer.from(ivHex, "hex");
    const tagBuf = Buffer.from(tagHex, "hex");
    const ctBuf = Buffer.from(ctHex, "hex");
    if (ivBuf.length !== IV_BYTES || tagBuf.length !== TAG_BYTES) {
      return null;
    }

    const { key, isFallback } = getPrimaryKey();
    try {
      return decryptWithKey(ivBuf, tagBuf, ctBuf, key);
    } catch {
      // Transition fallback: if GITHUB_TOKEN_ENCRYPTION_KEY was just added,
      // allow reading tokens previously encrypted with the HMAC fallback key.
      if (!isFallback) {
        return decryptWithKey(ivBuf, tagBuf, ctBuf, deriveFallbackKey());
      }
      return null;
    }
  } catch {
    return null;
  }
};

// ── User BYOK AI Key Encryption (AES-256-GCM + per-user AAD) ──────────────────

const AI_ENCRYPTED_PREFIX = "enc:ai:v1:";
const API_KEY_REDACT_REGEX = /AIza[0-9A-Za-z_-]{16,}/g;

const getAiEncryptionKey = () => {
  const dedicated = process.env.AI_KEY_ENCRYPTION_KEY;
  if (dedicated && dedicated.trim()) {
    const trimmed = dedicated.trim();
    if (HEX_64_REGEX.test(trimmed)) {
      return Buffer.from(trimmed, "hex");
    }
    return crypto.createHash("sha256").update(trimmed).digest();
  }

  const baseSecret =
    process.env.GITHUB_TOKEN_ENCRYPTION_KEY ||
    process.env.JWT_REFRESH_SECRET ||
    process.env.JWT_SECRET ||
    "dev-only-codelens-fallback-secret";
  return crypto
    .createHmac("sha256", baseSecret)
    .update("codelens:user-ai-key:v1")
    .digest();
};

const buildUserAiAad = (userId) =>
  Buffer.from(`codelens:ai-key:${String(userId)}`, "utf8");

/**
 * Encrypts a user-supplied Gemini API key bound to `userId` via GCM AAD.
 * Copying the ciphertext onto another user's document will fail decryption.
 */
export const encryptUserAiKey = (plaintext, userId) => {
  if (!plaintext || typeof plaintext !== "string") {
    throw new Error("[cryptoHelper] encryptUserAiKey requires a non-empty string.");
  }
  if (!userId) {
    throw new Error("[cryptoHelper] encryptUserAiKey requires a userId for AAD binding.");
  }
  const key = getAiEncryptionKey();
  const iv = crypto.randomBytes(IV_BYTES);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  cipher.setAAD(buildUserAiAad(userId));
  const ciphertext = Buffer.concat([cipher.update(plaintext.trim(), "utf8"), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return `${AI_ENCRYPTED_PREFIX}${iv.toString("hex")}:${authTag.toString("hex")}:${ciphertext.toString("hex")}`;
};

/**
 * Decrypts a user-supplied Gemini API key verifying GCM tag and `userId` AAD.
 */
export const decryptUserAiKey = (stored, userId) => {
  if (!stored || typeof stored !== "string" || !userId) {
    return null;
  }
  if (!stored.startsWith(AI_ENCRYPTED_PREFIX)) {
    return null;
  }
  const parts = stored.slice(AI_ENCRYPTED_PREFIX.length).split(":");
  if (parts.length !== 3) {
    return null;
  }
  const [ivHex, tagHex, ctHex] = parts;
  if (!ivHex || !tagHex || !ctHex) {
    return null;
  }
  try {
    const ivBuf = Buffer.from(ivHex, "hex");
    const tagBuf = Buffer.from(tagHex, "hex");
    const ctBuf = Buffer.from(ctHex, "hex");
    if (ivBuf.length !== IV_BYTES || tagBuf.length !== TAG_BYTES) {
      return null;
    }
    const key = getAiEncryptionKey();
    const decipher = crypto.createDecipheriv("aes-256-gcm", key, ivBuf);
    decipher.setAAD(buildUserAiAad(userId));
    decipher.setAuthTag(tagBuf);
    const decrypted = Buffer.concat([decipher.update(ctBuf), decipher.final()]);
    return decrypted.toString("utf8");
  } catch {
    return null;
  }
};

/**
 * Produces a safe masked display hint such as "AIza••••9xQp".
 */
export const maskApiKey = (plaintext) => {
  const clean = typeof plaintext === "string" ? plaintext.trim() : "";
  if (clean.length < 10) return "••••";
  return `${clean.slice(0, 4)}••••${clean.slice(-4)}`;
};

/**
 * Redacts Google Gemini API keys from error messages or logs.
 */
export const redactApiKeys = (text) => {
  if (typeof text !== "string" || !text) return text;
  return text.replace(API_KEY_REDACT_REGEX, "[REDACTED_API_KEY]");
};
