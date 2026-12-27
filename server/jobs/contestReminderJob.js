import cron from "node-cron";
import crypto from "node:crypto";
import os from "node:os";
import Contest from "../models/Contest.js";
import ContestReminder from "../models/ContestReminder.js";
import User from "../models/User.js";
import SyncLock from "../models/SyncLock.js";
import { sendContestReminderEmail } from "../utils/emailService.js";
import { acquireLock, releaseLock } from "./contestSync.js";
import logger from "../utils/logger.js";

const JOB_NAME = "contestReminderEmails";
const LOCK_TTL_MS = 4 * 60 * 1000;
const REMINDER_WINDOW_SECONDS = 30 * 60;
const INSTANCE_ID = `${os.hostname()}:${process.pid}`;

/**
 * Finds upcoming Codeforces contests starting within the next 30 minutes,
 * atomically claims each unsent reminder (`emailSentAt: null`), and sends
 * an email notification via Brevo for opted-in verified users.
 */
export async function dispatchContestReminderEmails({
  nowMs = Date.now(),
  sendEmailFn = sendContestReminderEmail,
} = {}) {
  const nowSec = Math.floor(nowMs / 1000);
  const windowEndSec = nowSec + REMINDER_WINDOW_SECONDS;

  const upcomingContests = await Contest.find({
    platform: "codeforces",
    phase: "BEFORE",
    startTimeSeconds: { $gt: nowSec, $lte: windowEndSec },
  }).lean();

  if (!Array.isArray(upcomingContests) || upcomingContests.length === 0) {
    return { sent: 0, skipped: 0, failed: 0 };
  }

  const contestById = new Map(upcomingContests.map((c) => [c.contestId, c]));
  const contestIds = upcomingContests.map((c) => c.contestId);

  const pendingReminders = await ContestReminder.find({
    platform: "codeforces",
    contestId: { $in: contestIds },
    emailSentAt: null,
  }).lean();

  if (!Array.isArray(pendingReminders) || pendingReminders.length === 0) {
    return { sent: 0, skipped: 0, failed: 0 };
  }

  const uniqueUserIds = [...new Set(pendingReminders.map((r) => String(r.user)))];
  const eligibleUsers = await User.find({
    _id: { $in: uniqueUserIds },
    isVerified: true,
    "preferences.emailNotifications": true,
  })
    .select("_id email")
    .lean();

  const userById = new Map(eligibleUsers.map((u) => [String(u._id), u]));

  let sent = 0;
  let skipped = 0;
  let failed = 0;

  for (const reminder of pendingReminders) {
    const user = userById.get(String(reminder.user));
    const contest = contestById.get(reminder.contestId);
    if (!user?.email || !contest) {
      skipped += 1;
      continue;
    }

    // Atomic claim prevents duplicate emails across concurrent workers
    const claimed = await ContestReminder.findOneAndUpdate(
      { _id: reminder._id, emailSentAt: null },
      { $set: { emailSentAt: new Date(nowMs) } },
      { new: true }
    );
    if (!claimed) {
      skipped += 1;
      continue;
    }

    try {
      await sendEmailFn(user.email, {
        contestName: contest.name,
        contestId: contest.contestId,
        startTimeSeconds: contest.startTimeSeconds,
        durationSeconds: contest.durationSeconds,
      });
      sent += 1;
    } catch (err) {
      // Roll back claim so the next scheduled tick can retry delivery
      await ContestReminder.updateOne(
        { _id: reminder._id },
        { $set: { emailSentAt: null } }
      ).catch(() => {});
      logger.warn(
        { err, contestId: contest.contestId, reminderId: String(reminder._id) },
        "Failed to send contest reminder email"
      );
      failed += 1;
    }
  }

  return { sent, skipped, failed };
}

/**
 * Executes reminder dispatch guarded by the distributed MongoDB SyncLock lease.
 */
export async function runLockedReminderDispatch({
  dispatchFn = dispatchContestReminderEmails,
  acquire = acquireLock,
  release = releaseLock,
} = {}) {
  const ownerId = `${INSTANCE_ID}:${crypto.randomUUID()}`;
  const acquired = await acquire(JOB_NAME, LOCK_TTL_MS, ownerId);
  if (!acquired) {
    logger.info({ jobName: JOB_NAME }, "Contest reminder dispatch skipped; lock held");
    return { outcome: "skipped-locked", sent: 0, skipped: 0, failed: 0 };
  }

  try {
    const counts = await dispatchFn();
    logger.info({ jobName: JOB_NAME, ...counts }, "Contest reminder dispatch completed");
    return { outcome: "completed", ...counts };
  } finally {
    await release(JOB_NAME, ownerId);
  }
}

export const startContestReminderJob = async () => {
  try {
    await SyncLock.init();
  } catch (err) {
    logger.error({ err }, "Failed to init SyncLock for contest reminders; cron disabled");
    return { stop: async () => {} };
  }

  let activePromise = null;
  const runTick = async () => {
    if (activePromise) return;
    activePromise = runLockedReminderDispatch()
      .catch((err) => logger.error({ err }, "Contest reminder cron tick failed"))
      .finally(() => {
        activePromise = null;
      });
    await activePromise;
  };

  const task = cron.schedule("*/5 * * * *", runTick);

  return {
    stop: async (drainTimeoutMs = 5_000) => {
      if (task && typeof task.stop === "function") {
        task.stop();
      }
      if (activePromise) {
        await Promise.race([
          activePromise,
          new Promise((resolve) => {
            const timer = setTimeout(resolve, drainTimeoutMs);
            timer.unref();
          }),
        ]);
      }
    },
  };
};
