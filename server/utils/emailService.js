import axios from "axios";
import "dotenv/config";
import ApiError from "./ApiError.js";
import logger, { maskEmail } from "./logger.js";

// ── Brevo Transactional Email API ─────────────────────────────────────────────
//
// Why API instead of SMTP?
//   - No SMTP credentials to manage or rotate
//   - Immune to IPv6 ENETUNREACH errors that plagued the nodemailer setup
//   - No connection pooling, greylisting, or port-blocking issues
//   - Single HTTP POST — simpler, faster, and more reliable on any host
//
// Required env vars:
//   BREVO_API_KEY      — from Brevo dashboard → SMTP & API → Generate API key
//   BREVO_SENDER_EMAIL — verified sender address in your Brevo account
//   BREVO_SENDER_NAME  — display name shown in recipient's inbox (optional, defaults to "CodeLens")
//
// Brevo API reference: https://developers.brevo.com/reference/send-transac-email

const BREVO_API_URL = "https://api.brevo.com/v3/smtp/email";

// ── Internal helper — all sends go through here ───────────────────────────────
const sendEmail = async ({ to, subject, htmlContent, textContent }) => {
  const apiKey = String(process.env.BREVO_API_KEY || "").trim();
  const senderEmail = String(process.env.BREVO_SENDER_EMAIL || "").trim();
  const senderName = process.env.BREVO_SENDER_NAME || "CodeLens";

  // Guard: fail fast with a safe coded error if email config is missing
  if (!apiKey || !senderEmail) {
    logger.error(
      { hasApiKey: Boolean(apiKey), hasSenderEmail: Boolean(senderEmail) },
      "Brevo email service is missing required configuration"
    );
    throw new ApiError(
      503,
      "Email delivery is temporarily unavailable. Please try again shortly or continue with GitHub.",
      "EMAIL_SERVICE_UNCONFIGURED"
    );
  }

  // Brevo API payload — matches POST /v3/smtp/email schema exactly
  const payload = {
    sender: {
      name: senderName,
      email: senderEmail,
    },
    to: [{ email: to }], // 'to' must be an array of objects per Brevo docs
    subject,
    htmlContent,
    ...(textContent ? { textContent } : {}),
  };

  logger.info({ recipient: maskEmail(to), subject }, "Sending transactional email via Brevo API");

  try {
    await axios.post(BREVO_API_URL, payload, {
      timeout: 10_000,
      headers: {
        "api-key": apiKey, // Brevo auth header — NOT "Authorization: Bearer"
        "Content-Type": "application/json",
      },
    });
  } catch (err) {
    // Extract only safe diagnostic fields — never log or rethrow AxiosError/err.config (holds api-key)
    const brevoStatus = err?.response?.status ?? null;
    const brevoCode = err?.response?.data?.code ?? null;
    const brevoMessage =
      err?.response?.data?.message || err?.message || "Unknown Brevo error";
    const errCode = err?.code ?? null;

    if (
      brevoStatus === 401 &&
      /unrecognised ip|unrecognized ip|authorised_ips|authorized_ips/i.test(String(brevoMessage))
    ) {
      logger.error(
        { recipient: maskEmail(to), subject, brevoStatus, brevoCode, brevoMessage },
        "Brevo rejected server IP — disable Authorized IPs at https://app.brevo.com/security/authorised_ips for dynamic hosts like Render"
      );
    } else {
      logger.error(
        { recipient: maskEmail(to), subject, brevoStatus, brevoCode, brevoMessage, errCode },
        "Brevo transactional email delivery failed"
      );
    }

    throw new ApiError(
      503,
      "We couldn't send the email right now. Please try again shortly or continue with GitHub.",
      "EMAIL_DELIVERY_UNAVAILABLE"
    );
  }

  logger.info({ recipient: maskEmail(to), subject }, "Transactional email delivered via Brevo API");
};

// ── Public exports ────────────────────────────────────────────────────────────

export const sendVerificationOTP = async (email, otp) => {
  const textContent = [
    "Welcome to CodeLens.",
    "",
    `Your verification code is: ${otp}`,
    "",
    "This code expires in 10 minutes. Do not share it with anyone.",
    "If you did not create a CodeLens account, you can ignore this email.",
  ].join("\n");

  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Verify Your CodeLens Account</title>
      <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f4f4; margin: 0; padding: 0; }
        .container { max-width: 600px; margin: 40px auto; background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 40px 20px; text-align: center; }
        .header h1 { color: #ffffff; margin: 0; font-size: 28px; font-weight: 600; }
        .content { padding: 40px 30px; }
        .greeting { font-size: 18px; color: #333333; margin-bottom: 20px; }
        .message { font-size: 16px; color: #666666; line-height: 1.6; margin-bottom: 30px; }
        .otp-container { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); border-radius: 8px; padding: 25px; text-align: center; margin: 30px 0; }
        .otp-code { font-size: 42px; font-weight: bold; color: #ffffff; letter-spacing: 8px; margin: 0; font-family: 'Courier New', monospace; }
        .otp-label { font-size: 14px; color: rgba(255,255,255,0.9); margin-top: 10px; }
        .warning { background-color: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; margin: 25px 0; border-radius: 4px; }
        .warning-text { font-size: 14px; color: #856404; margin: 0; }
        .footer { background-color: #f8f9fa; padding: 30px; text-align: center; border-top: 1px solid #e9ecef; }
        .footer-text { font-size: 14px; color: #6c757d; margin: 0; }
        .brand { font-weight: bold; color: #667eea; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Welcome to CodeLens</h1>
        </div>
        <div class="content">
          <p class="greeting">Hello,</p>
          <p class="message">Thank you for signing up with CodeLens! To complete your registration and start tracking your coding journey, please verify your email address using the OTP below:</p>
          
          <div class="otp-container">
            <p class="otp-code">${otp}</p>
            <p class="otp-label">Your Verification Code</p>
          </div>
          
          <div class="warning">
            <p class="warning-text">This code will expire in 10 minutes. Do not share this code with anyone.</p>
          </div>
          
          <p class="message">If you didn't create an account with CodeLens, you can safely ignore this email.</p>
        </div>
        <div class="footer">
          <p class="footer-text">Made with passion by the <span class="brand">CodeLens</span> Team</p>
        </div>
      </div>
    </body>
    </html>
  `;

  await sendEmail({
    to: email,
    subject: "Verify Your CodeLens Account",
    htmlContent,
    textContent,
  });
};

export const sendPasswordResetOTP = async (email, otp) => {
  const textContent = [
    "CodeLens Password Reset Request",
    "",
    `Your password reset code is: ${otp}`,
    "",
    "This code expires in 10 minutes. Do not share it with anyone.",
    "If you did not request a password reset, you can ignore this email.",
  ].join("\n");

  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Reset Your CodeLens Password</title>
      <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f4f4; margin: 0; padding: 0; }
        .container { max-width: 600px; margin: 40px auto; background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
        .header { background: linear-gradient(135deg, #ff6b6b 0%, #ee5a24 100%); padding: 40px 20px; text-align: center; }
        .header h1 { color: #ffffff; margin: 0; font-size: 28px; font-weight: 600; }
        .content { padding: 40px 30px; }
        .greeting { font-size: 18px; color: #333333; margin-bottom: 20px; }
        .message { font-size: 16px; color: #666666; line-height: 1.6; margin-bottom: 30px; }
        .otp-container { background: linear-gradient(135deg, #ff6b6b 0%, #ee5a24 100%); border-radius: 8px; padding: 25px; text-align: center; margin: 30px 0; }
        .otp-code { font-size: 42px; font-weight: bold; color: #ffffff; letter-spacing: 8px; margin: 0; font-family: 'Courier New', monospace; }
        .otp-label { font-size: 14px; color: rgba(255,255,255,0.9); margin-top: 10px; }
        .warning { background-color: #f8d7da; border-left: 4px solid #dc3545; padding: 15px; margin: 25px 0; border-radius: 4px; }
        .warning-text { font-size: 14px; color: #721c24; margin: 0; }
        .footer { background-color: #f8f9fa; padding: 30px; text-align: center; border-top: 1px solid #e9ecef; }
        .footer-text { font-size: 14px; color: #6c757d; margin: 0; }
        .brand { font-weight: bold; color: #ff6b6b; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Password Reset Request</h1>
        </div>
        <div class="content">
          <p class="greeting">Hello,</p>
          <p class="message">We received a request to reset your CodeLens password. Use the OTP below to proceed with resetting your password:</p>
          
          <div class="otp-container">
            <p class="otp-code">${otp}</p>
            <p class="otp-label">Your Password Reset Code</p>
          </div>
          
          <div class="warning">
            <p class="warning-text">This code will expire in 10 minutes. If you didn't request this password reset, please ignore this email or contact support if you're concerned.</p>
          </div>
          
          <p class="message">For security reasons, never share this code with anyone. CodeLens support will never ask for your OTP.</p>
        </div>
        <div class="footer">
          <p class="footer-text">Made with passion by the <span class="brand">CodeLens</span> Team</p>
        </div>
      </div>
    </body>
    </html>
  `;

  await sendEmail({
    to: email,
    subject: "Reset Your CodeLens Password",
    htmlContent,
    textContent,
  });
};

export const sendContestReminderEmail = async (
  email,
  { contestName, contestId, startTimeSeconds, durationSeconds }
) => {
  const safeName = String(contestName || `Codeforces Contest #${contestId}`)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
  const safeId = Number.isFinite(Number(contestId)) ? Math.floor(Number(contestId)) : "";
  const contestUrl = safeId
    ? `https://codeforces.com/contest/${safeId}`
    : "https://codeforces.com/contests";
  const startUtc = Number.isFinite(startTimeSeconds)
    ? new Date(startTimeSeconds * 1000).toUTCString()
    : "Soon";
  const durationMinutes = Number.isFinite(durationSeconds)
    ? Math.round(durationSeconds / 60)
    : null;
  const durationLabel =
    durationMinutes !== null
      ? durationMinutes >= 60
        ? `${Math.floor(durationMinutes / 60)}h${durationMinutes % 60 ? ` ${durationMinutes % 60}m` : ""}`
        : `${durationMinutes}m`
      : "TBD";

  const textContent = [
    `Codeforces Contest Reminder: ${contestName || `Contest #${safeId}`}`,
    "",
    `Starts at: ${startUtc}`,
    `Duration: ${durationLabel}`,
    `Contest link: ${contestUrl}`,
    "",
    "You received this because you enabled contest reminders in CodeLens.",
  ].join("\n");

  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Contest Starting Soon</title>
    </head>
    <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background-color: #f4f4f4; margin: 0; padding: 24px;">
      <div style="max-width: 560px; margin: 0 auto; background: #ffffff; border: 1px solid #e5e7eb;">
        <div style="background: #111317; padding: 24px; color: #ffffff;">
          <p style="margin: 0 0 6px; font-size: 11px; letter-spacing: 0.12em; text-transform: uppercase; color: #9ca3af;">CodeLens Contest Reminder</p>
          <h1 style="margin: 0; font-size: 20px; font-weight: 600;">${safeName}</h1>
        </div>
        <div style="padding: 24px; color: #1f2937; font-size: 14px; line-height: 1.6;">
          <p style="margin: 0 0 12px;">Your saved Codeforces contest starts in under 30 minutes.</p>
          <p style="margin: 0 0 6px;"><strong>Start (UTC):</strong> ${startUtc}</p>
          <p style="margin: 0 0 20px;"><strong>Duration:</strong> ${durationLabel}</p>
          <a href="${contestUrl}" style="display: inline-block; background: #111317; color: #ffffff; text-decoration: none; padding: 10px 18px; font-size: 13px; font-weight: 600;">Open Contest</a>
        </div>
      </div>
    </body>
    </html>
  `;

  await sendEmail({
    to: email,
    subject: `Starting soon: ${String(contestName || `Codeforces #${safeId}`).slice(0, 80)}`,
    htmlContent,
    textContent,
  });
};
