import { describe, it, expect } from "vitest";
import { sanitizeAuthQueryError } from "./authErrorMessages";

describe("sanitizeAuthQueryError", () => {
  it("returns empty string for empty or non-string values", () => {
    expect(sanitizeAuthQueryError("")).toBe("");
    expect(sanitizeAuthQueryError("   ")).toBe("");
    expect(sanitizeAuthQueryError(null)).toBe("");
    expect(sanitizeAuthQueryError(undefined)).toBe("");
  });

  it("does not crash on malformed percent sequences", () => {
    expect(() => sanitizeAuthQueryError("100% failed")).not.toThrow();
    expect(() => sanitizeAuthQueryError("%E0%A4%A")).not.toThrow();
    expect(sanitizeAuthQueryError("%E0%A4%A")).toBe(
      "GitHub authentication could not be completed. Please try again."
    );
  });

  it("maps known GitHub OAuth errors to safe fixed messages", () => {
    expect(sanitizeAuthQueryError("GitHub authorization was cancelled.")).toBe(
      "GitHub authorization was cancelled."
    );
    expect(
      sanitizeAuthQueryError("This GitHub account is already linked to another user.")
    ).toBe("This GitHub account is already linked to another CodeLens user.");
    expect(
      sanitizeAuthQueryError("No verified email found on your GitHub account.")
    ).toBe("No verified email address was found on your GitHub account.");
    expect(
      sanitizeAuthQueryError("An account already exists with this email.")
    ).toContain("already exists");
    expect(
      sanitizeAuthQueryError("Invalid or expired OAuth state.")
    ).toBe("Your GitHub sign-in session expired. Please try again.");
    expect(
      sanitizeAuthQueryError("Missing GitHub authorization code or state.")
    ).toBe("GitHub authorization was incomplete. Please try again.");
  });

  it("replaces spoofed/phishing query strings with a generic fallback", () => {
    expect(
      sanitizeAuthQueryError("Account suspended! Call 1-800-FAKE or visit evil.com")
    ).toBe("GitHub authentication could not be completed. Please try again.");
  });
});
