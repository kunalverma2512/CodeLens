/**
 * Maps GitHub OAuth query-param error strings to fixed, safe UI messages.
 * Never calls decodeURIComponent() (URLSearchParams.get() already decodes once)
 * and rejects arbitrary/spoofed query text with a generic fallback.
 */
export function sanitizeAuthQueryError(rawError) {
  if (!rawError || typeof rawError !== "string") return "";

  const normalized = rawError.trim().toLowerCase();
  if (!normalized) return "";

  if (normalized.includes("cancelled") || normalized.includes("access_denied")) {
    return "GitHub authorization was cancelled.";
  }
  if (normalized.includes("already linked") || normalized.includes("already connected")) {
    return "This GitHub account is already linked to another CodeLens user.";
  }
  if (normalized.includes("verified email") || normalized.includes("no verified")) {
    return "No verified email address was found on your GitHub account.";
  }
  if (normalized.includes("already exists") || normalized.includes("log in with your email")) {
    return "An account with this email already exists. Please sign in with your email and connect GitHub from Account Center.";
  }
  if (
    normalized.includes("expired") ||
    normalized.includes("state") ||
    normalized.includes("session")
  ) {
    return "Your GitHub sign-in session expired. Please try again.";
  }
  if (normalized.includes("missing")) {
    return "GitHub authorization was incomplete. Please try again.";
  }

  return "GitHub authentication could not be completed. Please try again.";
}
