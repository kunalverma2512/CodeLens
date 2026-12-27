import { z } from "zod";

const OBJECT_ID_REGEX = /^[0-9a-fA-F]{24}$/;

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

const validateGoalIdParam = (req, res, next) => {
  const goalId = req.params?.goalId;
  if (typeof goalId !== "string" || !OBJECT_ID_REGEX.test(goalId)) {
    return res.status(400).json({
      success: false,
      code: "INVALID_ID",
      message: "Invalid goal ID format.",
    });
  }
  return next();
};

const validate = (schema) => {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const errors = result.error.issues.map((err) => ({
        field: err.path.join("."),
        message: err.message,
      }));
      return res.status(400).json({
        success: false,
        code: "VALIDATION_ERROR",
        message: "Validation failed",
        errors,
      });
    }
    req.body = result.data;
    return next();
  };
};

export {
  updateProfileSchema,
  createGoalSchema,
  updateGoalSchema,
  validateGoalIdParam,
  validate,
};
