import { z } from "zod";
import { validateBody } from "../../middlewares/validate.js";

/** Validate req.body against a Zod schema and call next() or return 400 */
export const validate = (schema) => validateBody(schema, { defaultMessage: "Validation error" });

// ── Schemas ──────────────────────────────────────────────────────────────────

const HANDLE_REGEX = /^[a-zA-Z0-9_\-.]+$/;

export const initiateConnectionSchema = z.object({
  handle: z
    .string()
    .trim()
    .min(3, "Handle must be at least 3 characters")
    .max(24, "Handle too long")
    .regex(HANDLE_REGEX, "Invalid Codeforces handle format"),
});

export const verifyConnectionSchema = z.object({
  handle: z
    .string()
    .trim()
    .min(3, "Handle must be at least 3 characters")
    .max(24, "Handle too long")
    .regex(HANDLE_REGEX, "Invalid Codeforces handle format")
    .optional(),
});

export const disconnectSchema = z.object({}).optional();
