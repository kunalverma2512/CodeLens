import { z } from "zod";
import { validateBody, validateParams as sharedValidateParams } from "../../middlewares/validate.js";

/** Validate req.body against a Zod schema and call next() or return 400 */
export const validate = (schema) => validateBody(schema, { defaultMessage: "Validation error" });

/** Validate req.params against a Zod schema and call next() or return 400 */
export const validateParams = (schema) =>
  sharedValidateParams(schema, { defaultMessage: "Validation error" });

// z.coerce.number() alone uses JavaScript's Number() coercion, which
// accepts inputs that should never count as a valid id — e.g. Number(true)
// is 1, and Number([42]) is 42. Restricting the input to string | number
// FIRST (before coercion runs) rejects booleans, arrays, objects, etc.
// outright, while still allowing the numeric-string case route params
// always arrive as ("42" -> 42).
const contestIdValue = z
  .union([z.string(), z.number()])
  .pipe(z.coerce.number().int().positive());

export const addReminderSchema = z.object({
  contestId: contestIdValue,
});

// Same positive-integer contract as addReminderSchema, applied at the
// route boundary for :contestId params instead of a request body. Kept as
// a separate exported schema (built from the same underlying
// contestIdValue primitive) so the two remain independently evolvable if
// param- and body-level rules ever need to diverge (e.g. bounds specific
// to one context), without duplicating the coercion/type-guard logic.
export const contestIdParamSchema = z.object({
  contestId: contestIdValue,
});
