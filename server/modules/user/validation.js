import { z } from "zod";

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
        level: z.enum(["beginner", "intermediate", "advanced"])
      })
    ).max(50).optional()
  }).optional(),
  // Verified handles (codeforces, github) can only be mutated by their verification/OAuth flows.
  handles: z.object({
    leetcode: z.string().trim().max(50).optional()
  }).optional(),
  preferences: z.object({
    theme: z.enum(["light", "dark"]).optional(),
    emailNotifications: z.boolean().optional()
  }).optional()
});

const validate = (schema) => {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const errors = result.error.issues.map((err) => ({
        field: err.path.join("."),
        message: err.message
      }));
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors
      });
    }
    req.body = result.data;
    next();
  };
};

export { updateProfileSchema, validate };
