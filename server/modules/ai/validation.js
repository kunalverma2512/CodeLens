import { z } from "zod";
import {
  OBJECT_ID_REGEX,
  validateBody,
  validateObjectIdParam,
} from "../../middlewares/validate.js";

export { OBJECT_ID_REGEX };

export const sendMessageSchema = z.object({
  message: z
    .string({
      error: "Message body is required and must be a non-empty string.",
    })
    .trim()
    .min(1, "Message body is required and must be a non-empty string.")
    .max(4000, "Message is too long. Please keep it under 4000 characters."),
});

export const pinConversationSchema = z.object({
  pinned: z.boolean({
    error: "pinned must be a boolean value.",
  }),
});

export const validateConversationId = validateObjectIdParam("id", "conversation ID");
export const validateSendMessage = validateBody(sendMessageSchema);
export const validatePinConversation = validateBody(pinConversationSchema);
