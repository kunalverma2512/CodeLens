import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { Bell, X, ArrowRight } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useReminders } from "../../context/ReminderContext";
import { markReminderNotified } from "../../services/contestService";
import { createReminderChannel } from "../../utils/reminderBroadcast";

const REMINDER_WINDOW_MS = 15 * 60 * 1000;

export default function ContestReminderNotifier() {
  const { isAuthenticated } = useAuth();
  const { reminders } = useReminders();
  const [queue, setQueue] = useState([]);
  const shownThisSession = useRef(new Set());
  const channelRef = useRef(null);

  useEffect(() => {
    channelRef.current = createReminderChannel();
    const unsubscribe = channelRef.current.onClaim((contestId) => {
      shownThisSession.current.add(contestId);
      setQueue((current) => current.filter((item) => item.contestId !== contestId));
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!isAuthenticated || !reminders.length) return;

    const now = Date.now();
    const dueList = reminders.filter((c) => {
      if (c.notifiedAt) return false;
      if (shownThisSession.current.has(c.contestId)) return false;
      const msUntilStart = c.startTimeSeconds * 1000 - now;
      return msUntilStart > 0 && msUntilStart <= REMINDER_WINDOW_MS;
    });

    if (!dueList.length) return;

    const additions = dueList.map((due) => {
      shownThisSession.current.add(due.contestId);
      channelRef.current?.postClaim(due.contestId);
      markReminderNotified(due.contestId).catch(() => {});
      const minutesLeft = Math.max(1, Math.round((due.startTimeSeconds * 1000 - now) / 60000));
      return { ...due, minutesLeft };
    });

    const timer = setTimeout(() => {
      setQueue((prev) => [...prev, ...additions]);
    }, 0);
    return () => clearTimeout(timer);
  }, [isAuthenticated, reminders]);

  const toast = queue[0] || null;
  if (!toast) return null;

  const { minutesLeft } = toast;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 left-4 right-4 sm:left-auto sm:right-6 z-[100] sm:w-[340px] rounded-none border border-white/15 bg-[#111317] text-slate-50 p-4 popover-shadow"
    >
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-none bg-[#F15A29]/20 text-[#FF845C]">
          <Bell size={16} strokeWidth={2.2} aria-hidden="true" />
        </span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2 mb-1">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#FF845C]">
              Contest starting soon
            </p>
            {queue.length > 1 && (
              <span className="text-[10px] font-mono text-slate-400">
                1 of {queue.length}
              </span>
            )}
          </div>
          <p className="font-semibold text-sm text-white leading-snug truncate mb-1">
            {toast.name}
          </p>
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs text-slate-300 font-mono">
              Starts in ~{minutesLeft} min{minutesLeft === 1 ? "" : "s"}
            </p>
            <Link
              to="/contests/codeforces"
              className="inline-flex items-center gap-1 text-xs font-semibold text-white hover:text-[#FF845C] transition-colors"
            >
              View
              <ArrowRight size={12} />
            </Link>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setQueue((prev) => prev.slice(1))}
          aria-label="Dismiss"
          className="text-slate-400 hover:text-white transition-colors p-1 -mr-1 -mt-1 rounded-none hover:bg-white/10"
        >
          <X size={16} strokeWidth={2} />
        </button>
      </div>
    </div>
  );
}
