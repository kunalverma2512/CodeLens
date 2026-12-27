import pino from "pino";

const defaultLevel =
  process.env.LOG_LEVEL || (process.env.NODE_ENV === "test" ? "silent" : "info");

export const logger = pino({
  level: defaultLevel,
  base: { service: "codelens-api" },
  timestamp: pino.stdTimeFunctions.isoTime,
  redact: {
    paths: [
      "req.headers.authorization",
      "req.headers.cookie",
      "res.headers['set-cookie']",
      "*.password",
      "*.token",
      "*.accessToken",
      "*.refreshToken",
      "*.otp",
      "*.email",
      "*.secret",
      "BREVO_API_KEY",
      "CSRF_SECRET",
      "GITHUB_TOKEN_ENCRYPTION_KEY",
      "GITHUB_STATE_SECRET",
    ],
    censor: "[REDACTED]",
  },
});

/**
 * Masks an email address so logs never emit raw PII.
 * Example: "kunalverma@gmail.com" -> "k***@gmail.com"
 */
export function maskEmail(email) {
  if (typeof email !== "string") return "[invalid]";
  const trimmed = email.trim();
  const atIdx = trimmed.indexOf("@");
  if (atIdx <= 0 || atIdx === trimmed.length - 1) return "[redacted]";
  const local = trimmed.slice(0, atIdx);
  const domain = trimmed.slice(atIdx + 1);
  return `${local[0]}***@${domain}`;
}

export default logger;
