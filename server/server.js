import "./config/env.js";
import mongoose from "mongoose";
import app from "./app.js";
import connectDB from "./config/db.js";
import { closeRedis } from "./config/redis.js";
import { startContestSyncJob } from "./jobs/contestSync.js";
import { startContestReminderJob } from "./jobs/contestReminderJob.js";
import logger from "./utils/logger.js";

const PORT = process.env.PORT || 5000;
const SHUTDOWN_TIMEOUT_MS = 10_000;

const startServer = async () => {
  await connectDB();

  const contestSyncHandle = await startContestSyncJob();
  const reminderJobHandle = await startContestReminderJob();

  const server = app.listen(PORT, () => {
    logger.info({ port: PORT, env: process.env.NODE_ENV }, "Server started");
  });

  // Align keep-alive timeouts with upstream reverse proxies (Render / ALB) to prevent 502 races
  server.keepAliveTimeout = 65_000;
  server.headersTimeout = 66_000;

  let isShuttingDown = false;

  const shutdown = async (signal, exitCode = 0) => {
    if (isShuttingDown) {
      logger.warn({ signal }, "Shutdown already in progress, ignoring duplicate signal");
      return;
    }
    isShuttingDown = true;
    logger.info({ signal }, "Graceful shutdown started");

    const forceExitTimer = setTimeout(() => {
      logger.error("Graceful shutdown timed out; forcing exit");
      process.exit(1);
    }, SHUTDOWN_TIMEOUT_MS);
    forceExitTimer.unref();

    try {
      if (contestSyncHandle?.stop) {
        await contestSyncHandle.stop();
      }
      if (reminderJobHandle?.stop) {
        await reminderJobHandle.stop();
      }

      await new Promise((resolve, reject) => {
        server.close((err) => {
          if (err) reject(err);
          else resolve();
        });
      });

      await mongoose.connection.close(false);
      await closeRedis();
      clearTimeout(forceExitTimer);
      logger.info("Graceful shutdown completed");
      process.exit(exitCode);
    } catch (err) {
      clearTimeout(forceExitTimer);
      logger.error({ err }, "Error during graceful shutdown");
      process.exit(1);
    }
  };

  process.on("SIGTERM", () => {
    void shutdown("SIGTERM", 0);
  });
  process.on("SIGINT", () => {
    void shutdown("SIGINT", 0);
  });

  process.on("unhandledRejection", (reason) => {
    logger.fatal({ err: reason }, "Unhandled promise rejection");
    void shutdown("unhandledRejection", 1);
  });

  process.on("uncaughtException", (err) => {
    logger.fatal({ err }, "Uncaught exception");
    void shutdown("uncaughtException", 1);
  });
};

startServer().catch((err) => {
  logger.fatal({ err }, "Failed to start server");
  process.exit(1);
});
