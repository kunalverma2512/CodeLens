import { z } from "zod";

const emailField = z
  .string()
  .trim()
  .toLowerCase()
  .max(254, "Email address is too long")
  .email("Invalid email address");

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(100, "Name is too long"),
  email: emailField,
  password: z.string().min(6, "Password must be at least 6 characters").max(128, "Password is too long")
});

export const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1, "Password is required").max(128, "Password is too long")
});

export const verifyOtpSchema = z.object({
  email: emailField,
  otp: z.string().trim().length(6, "OTP must be 6 digits")
});

export const forgotPasswordSchema = z.object({
  email: emailField
});

export const resetPasswordSchema = z.object({
  email: emailField,
  otp: z.string().trim().length(6, "OTP must be 6 digits"),
  newPassword: z.string().min(6, "Password must be at least 6 characters").max(128, "Password is too long")
});

export const resendOtpSchema = z.object({
  email: emailField,
  purpose: z.enum(["signup", "forgot-password"])
});

export const githubStartSchema = z.object({
  redirectPath: z.string().optional()
});

export const githubCallbackSchema = z.object({
  code: z.string().min(1, "GitHub authorization code is required"),
  state: z.string().min(1, "GitHub state is required")
});

export const validate = (schema) => {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);
    
    if (!result.success) {
      const errors = result.error.issues.map(err => ({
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
    req.validatedData = result.data;
    next();
  };
};

export const validateQuery = (schema) => {
  return (req, res, next) => {
    const result = schema.safeParse(req.query);

    if (!result.success) {
      const errors = result.error.issues.map(err => ({
        field: err.path.join("."),
        message: err.message
      }));

      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors
      });
    }

    req.validatedQuery = result.data;
    next();
  };
};
