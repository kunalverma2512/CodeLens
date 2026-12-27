/**
 * One-time idempotent migration script to re-encrypt any legacy plaintext or
 * HMAC-fallback-encrypted GitHub OAuth access tokens with the dedicated
 * GITHUB_TOKEN_ENCRYPTION_KEY.
 *
 * Usage:
 *   node --env-file=server/.env server/scripts/migrateGithubTokens.js
 */
import mongoose from "mongoose";
import "../config/env.js";
import User from "../models/User.js";
import { decryptSecret, encryptSecret } from "../utils/cryptoHelper.js";
import logger from "../utils/logger.js";

async function migrateGithubTokens() {
  const configuredKey = process.env.GITHUB_TOKEN_ENCRYPTION_KEY;
  if (!configuredKey || !configuredKey.trim()) {
    console.error(
      "GITHUB_TOKEN_ENCRYPTION_KEY is not set. Set a dedicated 64-char hex key before running this migration."
    );
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGO_URI, { dbName: "CodeLens" });

  const users = await User.find({
    "oauth.github.accessToken": { $exists: true, $nin: [null, ""] },
  })
    .select("_id oauth.github.accessToken")
    .lean();

  let scanned = 0;
  let migrated = 0;
  let skipped = 0;
  let failed = 0;

  for (const user of users) {
    scanned += 1;
    const stored = user.oauth?.github?.accessToken;
    const plaintext = decryptSecret(stored);

    if (!plaintext) {
      failed += 1;
      logger.warn({ userId: String(user._id) }, "Could not decrypt stored GitHub token");
      continue;
    }

    const wasPlaintext = typeof stored === "string" && !stored.startsWith("enc:v1:");
    const reEncrypted = encryptSecret(plaintext);

    // If it was plaintext, always persist encrypted form.
    // If it was already enc:v1:, re-encrypt cleanly so fallback-encrypted rows move to the primary key.
    if (wasPlaintext || reEncrypted !== stored) {
      await User.findByIdAndUpdate(user._id, {
        $set: { "oauth.github.accessToken": reEncrypted },
      });
      migrated += 1;
    } else {
      skipped += 1;
    }
  }

  console.log(
    `GitHub token migration complete: scanned=${scanned}, migrated=${migrated}, skipped=${skipped}, failed=${failed}`
  );
  await mongoose.connection.close(false);
}

migrateGithubTokens().catch(async (err) => {
  console.error("GitHub token migration failed:", err.message);
  await mongoose.connection.close(false).catch(() => {});
  process.exit(1);
});
