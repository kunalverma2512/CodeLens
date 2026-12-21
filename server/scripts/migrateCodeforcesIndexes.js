import { fileURLToPath } from "url";
import dotenv from "dotenv";
import mongoose from "mongoose";
import connectDB from "../config/db.js";
import CodeforcesProfile from "../models/CodeforcesProfile.js";
import CodeforcesSubmission from "../models/CodeforcesSubmission.js";

// Load server/.env regardless of the current working directory.
// On Render (no .env file), dotenv is a no-op and process.env.MONGO_URI is used directly.
dotenv.config({ path: fileURLToPath(new URL("../.env", import.meta.url)) });

/**
 * One-off, idempotent migration for Phase 3 Codeforces index updates:
 *   1. Replaces the legacy global unique `handle_1` index on `codeforcesprofiles`
 *      with a partial unique index `{ handle: 1 }` where `{ isVerified: true }`.
 *   2. Replaces the legacy global unique `submissionId_1` index on `codeforcessubmissions`
 *      with a compound unique index `{ user: 1, submissionId: 1 }`.
 *
 * Usage (from repository root):
 *   node server/scripts/migrateCodeforcesIndexes.js
 */
const sameKey = (a, b) => JSON.stringify(a) === JSON.stringify(b);

const migrateProfileIndexes = async () => {
  const collection = CodeforcesProfile.collection;
  const indexes = await collection.indexes();

  const legacyHandleIdx = indexes.find(
    (idx) =>
      sameKey(idx.key, { handle: 1 }) &&
      idx.unique === true &&
      !idx.partialFilterExpression
  );

  if (legacyHandleIdx) {
    await collection.dropIndex(legacyHandleIdx.name);
    console.log(`[CodeforcesProfile] Dropped legacy global unique index: ${legacyHandleIdx.name}`);
  } else {
    console.log("[CodeforcesProfile] No legacy global unique handle index found — skipping drop.");
  }

  await collection.createIndex(
    { handle: 1 },
    { unique: true, partialFilterExpression: { isVerified: true } }
  );
  console.log("[CodeforcesProfile] Ensured partial unique index { handle: 1 } (isVerified: true).");
};

const migrateSubmissionIndexes = async () => {
  const collection = CodeforcesSubmission.collection;
  const indexes = await collection.indexes();

  await collection.createIndex({ user: 1, submissionId: 1 }, { unique: true });
  console.log("[CodeforcesSubmission] Ensured compound unique index { user: 1, submissionId: 1 }.");

  const legacySubIdx = indexes.find(
    (idx) => sameKey(idx.key, { submissionId: 1 }) && idx.unique === true
  );

  if (legacySubIdx) {
    await collection.dropIndex(legacySubIdx.name);
    console.log(`[CodeforcesSubmission] Dropped legacy global unique index: ${legacySubIdx.name}`);
  } else {
    console.log("[CodeforcesSubmission] No legacy global unique submissionId index found — skipping drop.");
  }
};

const run = async () => {
  if (!process.env.MONGO_URI) {
    throw new Error("Missing MONGO_URI environment variable.");
  }
  await connectDB();
  await migrateProfileIndexes();
  await migrateSubmissionIndexes();
  await mongoose.disconnect();
  console.log("[Migration] Codeforces index migration complete.");
};

run().catch((err) => {
  console.error("[Migration] Failed:", err);
  process.exit(1);
});
