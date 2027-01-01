import { z } from "zod";
import { validateBody, validateObjectIdParam } from "../../middlewares/validate.js";

const httpsUrlOrEmpty = z
  .string()
  .trim()
  .max(500, "Avatar URL is too long")
  .refine(
    (val) => {
      if (val === "") return true;
      try {
        const parsed = new URL(val);
        return parsed.protocol === "https:";
      } catch {
        return false;
      }
    },
    { message: "Avatar URL must be a valid https:// URL or empty" }
  );

const optionalDeadline = z
  .string()
  .trim()
  .refine(
    (val) => !Number.isNaN(Date.parse(val)),
    { message: "Deadline must be a valid ISO date string" }
  )
  .nullable()
  .optional();

const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  profile: z.object({
    avatar: httpsUrlOrEmpty.optional(),
    bio: z.string().trim().max(500).optional(),
    college: z.string().trim().max(150).optional(),
    location: z.string().trim().max(150).optional(),
    skills: z.array(
      z.object({
        name: z.string().trim().min(1).max(50),
        level: z.enum(["beginner", "intermediate", "advanced"]),
      })
    ).max(50).optional(),
  }).optional(),
  // Verified handles (codeforces, github) can only be mutated by their verification/OAuth flows.
  handles: z.object({
    leetcode: z.string().trim().max(50).optional(),
  }).optional(),
  preferences: z.object({
    theme: z.enum(["light", "dark"]).optional(),
    emailNotifications: z.boolean().optional(),
  }).optional(),
});

const createGoalSchema = z.object({
  title: z.string().trim().min(2, "Goal title must be at least 2 characters").max(120),
  type: z.enum(["cp", "dev", "general"]).default("general"),
  target: z.number().min(0).max(1_000_000).optional(),
  progress: z.number().min(0).max(1_000_000).default(0),
  deadline: optionalDeadline,
});

const updateGoalSchema = z
  .object({
    title: z.string().trim().min(2).max(120).optional(),
    type: z.enum(["cp", "dev", "general"]).optional(),
    target: z.number().min(0).max(1_000_000).optional(),
    progress: z.number().min(0).max(1_000_000).optional(),
    deadline: optionalDeadline,
  })
  .refine((val) => Object.keys(val).length > 0, {
    message: "Provide at least one goal field to update",
  });

const saveAiKeySchema = z.object({
  apiKey: z
    .string({ error: "Gemini API key is required." })
    .trim()
    .min(20, "Gemini API key looks too short.")
    .max(200, "Gemini API key looks too long.")
    .regex(/^AIza[0-9A-Za-z_-]{16,}$/, "Enter a valid Google Gemini API key (starts with AIza)."),
});

const validateGoalIdParam = validateObjectIdParam("goalId", "goal ID");

const validate = (schema) => validateBody(schema);

export {
  updateProfileSchema,
  createGoalSchema,
  updateGoalSchema,
  saveAiKeySchema,
  validateGoalIdParam,
  validate,
};
