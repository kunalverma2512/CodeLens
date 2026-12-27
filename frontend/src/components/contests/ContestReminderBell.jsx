import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Bell } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useReminders } from "../../context/ReminderContext";

const DUE_SOON_WINDOW_MS = 24 * 60 * 60 * 1000; // badge counts contests starting in <24h
const NOW_REFRESH_INTERVAL_MS = 60_000;

export default function ContestReminderBell({ dark = false }) {
  const { isAuthenticated } = useAuth();
  const { reminders } = useReminders();

  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), NOW_REFRESH_INTERVAL_MS);
    return () => clearInterval(id);
  }, []);

  if (!isAuthenticated) return null;

  const dueSoonCount = reminders.filter((c) => {
    const msUntilStart = c.startTimeSeconds * 1000 - now;
    return msUntilStart > 0 && msUntilStart < DUE_SOON_WINDOW_MS;
  }).length;

  const accessibleLabel =
    dueSoonCount > 0
      ? `Upcoming contest reminders, ${dueSoonCount} due within 24 hours`
      : "Upcoming contest reminders";

  return (
    <Link
      to="/contests/codeforces"
      aria-label={accessibleLabel}
      title="Upcoming contest reminders"
      className={`relative flex items-center justify-center w-9 h-9 rounded-none border transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F15A29] ${
        dark
          ? "border-white/15 text-slate-300 hover:text-white hover:bg-white/10"
          : "border-stone-200/80 text-[#525866] hover:text-[#111317] hover:bg-[#F7F5F0]"
      }`}
    >
      <Bell size={16} strokeWidth={2} aria-hidden="true" />
      {dueSoonCount > 0 && (
        <span
          aria-hidden="true"
          className={`absolute -top-1 -right-1 flex items-center justify-center min-w-[17px] h-[17px] px-1 bg-[#F15A29] text-white text-[10px] font-bold rounded-none leading-none ring-2 ${
            dark ? "ring-[#0E1117]" : "ring-white"
          }`}
        >
          {dueSoonCount > 9 ? "9+" : dueSoonCount}
        </span>
      )}
    </Link>
  );
}
