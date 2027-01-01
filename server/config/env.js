import dotenv from "dotenv";
import logger from "../utils/logger.js";

dotenv.config();

const requiredEnvVars = [
  "PORT",
  "MONGO_URI",
  "JWT_SECRET",
  "JWT_ACCESS_EXPIRES_IN",
  // JWT_REFRESH_SECRET must be a separate key from JWT_SECRET.
  // Using the same key for both would allow forging refresh tokens from an access token.
  "JWT_REFRESH_SECRET",
  "GEMINI_API_KEY",
  "CLIENT_URL",
  "NODE_ENV",
  "BREVO_API_KEY",
  "BREVO_SENDER_EMAIL",
];

const missingEnvVars = requiredEnvVars.filter((envVar) => !process.env[envVar]);

if (missingEnvVars.length > 0) {
  throw new Error(`Missing required environment variables: ${missingEnvVars.join(", ")}`);
}

if (process.env.JWT_SECRET === process.env.JWT_REFRESH_SECRET) {
  throw new Error("JWT_SECRET and JWT_REFRESH_SECRET must be distinct values");
}

if (process.env.JWT_SECRET.length < 32) {
  logger.warn("JWT_SECRET is shorter than 32 characters. Use a stronger random secret in production.");
}

if (process.env.JWT_REFRESH_SECRET.length < 32) {
  logger.warn("JWT_REFRESH_SECRET is shorter than 32 characters. Use a stronger random secret in production.");
}

const recommendedProdSecrets = [
  "CSRF_SECRET",
  "GITHUB_TOKEN_ENCRYPTION_KEY",
  "GITHUB_STATE_SECRET",
];

if (process.env.NODE_ENV === "production") {
  const missingProdSecrets = recommendedProdSecrets.filter(
    (name) => !process.env[name] || !String(process.env[name]).trim()
  );

  if (missingProdSecrets.length > 0) {
    const message = `Missing dedicated production secrets: ${missingProdSecrets.join(", ")}. Set them in your host environment to avoid HMAC fallback keys.`;
    if (process.env.STRICT_PROD_SECRETS === "true") {
      throw new Error(message);
    }
    logger.warn(message);
  }
}

export const env = {
  PORT: process.env.PORT,
  MONGO_URI: process.env.MONGO_URI,
  JWT_SECRET: process.env.JWT_SECRET,
  JWT_ACCESS_EXPIRES_IN: process.env.JWT_ACCESS_EXPIRES_IN,
  JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET,
  JWT_REFRESH_EXPIRES_IN: process.env.JWT_REFRESH_EXPIRES_IN || "30d",
  GEMINI_API_KEY: process.env.GEMINI_API_KEY,
  GEMINI_MODEL: process.env.GEMINI_MODEL || "gemini-2.5-flash",
  CLIENT_URL: process.env.CLIENT_URL,
  NODE_ENV: process.env.NODE_ENV,
  BREVO_API_KEY: process.env.BREVO_API_KEY,
  BREVO_SENDER_EMAIL: process.env.BREVO_SENDER_EMAIL,
  BREVO_SENDER_NAME: process.env.BREVO_SENDER_NAME || "CodeLens",
  CSRF_SECRET: process.env.CSRF_SECRET || null,
  GITHUB_TOKEN_ENCRYPTION_KEY: process.env.GITHUB_TOKEN_ENCRYPTION_KEY || null,
  GITHUB_STATE_SECRET: process.env.GITHUB_STATE_SECRET || null,
  AI_KEY_ENCRYPTION_KEY: process.env.AI_KEY_ENCRYPTION_KEY || null,
  STRICT_PROD_SECRETS: process.env.STRICT_PROD_SECRETS === "true",
  REDIS_URL: process.env.REDIS_URL || null,
  LOG_LEVEL: process.env.LOG_LEVEL || null,
};

export default env;
