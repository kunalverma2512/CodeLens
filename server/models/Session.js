import mongoose from "mongoose";

/**
 * Per-device refresh token session record.
 * Replaces the single scalar User.security.refreshTokenHash so multiple
 * devices and concurrent browser tabs do not invalidate each other.
 */
const sessionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    tokenHash: {
      type: String,
      required: true,
      unique: true,
    },
    // Tracks the immediately preceding rotated hash for a brief multi-tab grace window
    previousTokenHash: {
      type: String,
      default: null,
    },
    rotatedAt: {
      type: Date,
      default: null,
    },
    userAgent: {
      type: String,
      default: "",
      maxlength: 200,
    },
    ip: {
      type: String,
      default: "",
      maxlength: 64,
    },
    lastUsedAt: {
      type: Date,
      default: Date.now,
    },
    expiresAt: {
      type: Date,
      required: true,
    },
  },
  { timestamps: true }
);

sessionSchema.index({ user: 1, lastUsedAt: -1 });
sessionSchema.index({ previousTokenHash: 1 }, { sparse: true });
sessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export default mongoose.model("Session", sessionSchema);
