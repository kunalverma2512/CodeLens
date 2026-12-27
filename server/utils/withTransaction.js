import mongoose from "mongoose";
import logger from "./logger.js";

function isTransactionUnsupportedError(err) {
  if (!err) return false;
  const msg = String(err.message || "");
  return (
    err.code === 20 ||
    err.codeName === "IllegalOperation" ||
    /transaction numbers are only allowed on a replica set/i.test(msg) ||
    /does not support transactions/i.test(msg)
  );
}

/**
 * Runs `work(session)` inside a MongoDB transaction when connected to a replica set
 * (e.g., MongoDB Atlas). Falls back gracefully to executing `work(null)` once on
 * standalone Mongo instances or unit tests without an active connection.
 */
export async function withTransaction(work) {
  if (
    mongoose.connection?.readyState !== 1 ||
    typeof mongoose.startSession !== "function"
  ) {
    return work(null);
  }

  let session;
  try {
    session = await mongoose.startSession();
  } catch (err) {
    if (isTransactionUnsupportedError(err)) {
      logger.warn("MongoDB transactions unavailable; executing without session");
      return work(null);
    }
    throw err;
  }

  try {
    let result;
    await session.withTransaction(async () => {
      result = await work(session);
    });
    return result;
  } catch (err) {
    if (isTransactionUnsupportedError(err)) {
      logger.warn("MongoDB transactions unsupported on this deployment; retrying without session");
      return work(null);
    }
    throw err;
  } finally {
    await session.endSession().catch(() => {});
  }
}

export default withTransaction;
