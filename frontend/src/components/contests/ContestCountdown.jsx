import { Radio, Clock } from "lucide-react";

/**
 * Renders a live "dd hh:mm:ss" countdown, or a running/testing/finished
 * label. `msUntilStart`, `isRunning`, and `isTesting` come from `useContests`
 * and are derived from the backend's authoritative `phase` field — this
 * component just formats them, it doesn't decide run state itself.
 */
export default function ContestCountdown({
  msUntilStart,
  isRunning,
  isTesting,
  compact = false,
}) {
  if (isRunning) {
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-full border border-[#FECDD3] bg-[#FFF1F2] text-[#BE123C] font-semibold tracking-wide animate-pulse motion-reduce:animate-none whitespace-nowrap ${
          compact ? "px-2 py-0.5 text-[10px]" : "px-2.5 py-1 text-xs"
        }`}
      >
        <Radio size={compact ? 11 : 13} strokeWidth={2.5} aria-hidden="true" />
        Live Now
      </span>
    );
  }

  if (isTesting) {
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-full border border-[#FDE68A] bg-[#FEF7E0] text-[#B45309] font-semibold tracking-wide whitespace-nowrap ${
          compact ? "px-2 py-0.5 text-[10px]" : "px-2.5 py-1 text-xs"
        }`}
      >
        <Clock size={compact ? 11 : 13} strokeWidth={2.25} aria-hidden="true" />
        System Testing
      </span>
    );
  }

  // msUntilStart <= 0 with isRunning/isTesting both false means the contest
  // has actually finished, not that it's about to start.
  if (msUntilStart <= 0) {
    return (
      <span
        className={`inline-flex items-center rounded-full border border-stone-200 bg-stone-100 text-stone-500 font-semibold tracking-wide whitespace-nowrap ${
          compact ? "px-2 py-0.5 text-[10px]" : "px-2.5 py-1 text-xs"
        }`}
      >
        Ended
      </span>
    );
  }

  const totalSeconds = Math.floor(msUntilStart / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const pad = (n) => String(n).padStart(2, "0");

  return (
    <span
      className={`inline-flex items-center rounded-full border border-stone-200/90 bg-[#F7F5F0] text-[#111317] font-mono font-semibold tabular-nums tracking-tight whitespace-nowrap ${
        compact ? "px-2 py-0.5 text-[11px]" : "px-3 py-1 text-xs sm:text-[13px]"
      }`}
    >
      {days > 0 && `${days}d `}
      {pad(hours)}:{pad(minutes)}:{pad(seconds)}
    </span>
  );
}
