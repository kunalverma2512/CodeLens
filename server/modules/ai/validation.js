import { z } from "zod";

export const OBJECT_ID_REGEX = /^[0-9a-fA-F]{24}$/;

export const sendMessageSchema = z.object({
  message: z
    .string({
      error: "Message body is required and must be a non-empty string.",
    })
    .trim()
    .min(1, "Message body is required and must be a non-empty string.")
    .max(4000, "Message is too long. Please keep it under 4000 characters."),
});

export const validateConversationId = (req, res, next) => {
  const id = req.params?.id;
  if (typeof id !== "string" || !OBJECT_ID_REGEX.test(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid conversation ID format.",
    });
  }
  next();
};

export const pinConversationSchema = z.object({
  pinned: z.boolean({
    error: "pinned must be a boolean value.",
  }),
});

export const validateSendMessage = (req, res, next) => {
  const result = sendMessageSchema.safeParse(req.body ?? {});
  if (!result.success) {
    return res.status(400).json({
      success: false,
      message: result.error.issues[0]?.message || "Validation error",
      errors: result.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    });
  }
  req.body = result.data;
  next();
};

export const validatePinConversation = (req, res, next) => {
  const result = pinConversationSchema.safeParse(req.body ?? {});
  if (!result.success) {
    return res.status(400).json({
      success: false,
      code: "VALIDATION_ERROR",
      message: result.error.issues[0]?.message || "Validation error",
    });
  }
  req.body = result.data;
  next();
};
