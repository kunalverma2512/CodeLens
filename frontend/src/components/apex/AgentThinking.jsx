import { useEffect, useState } from "react";

// Stagger offsets (ms) for a 3×3 matrix wave or clockwise spin tail
const WAVE_DELAYS = [0, 90, 180, 90, 180, 270, 180, 270, 360];
const SPIN_DELAYS = [0, 90, 180, 630, 0, 270, 540, 450, 360];

/**
 * Compact inline status indicator inspired by BoardUI's free Agent Thinking block.
 * Pairs a 3×3 dot-matrix wave with a shimmering status label and live elapsed timer.
 */
export default function AgentThinking({
  label = "Thinking",
  variant = "wave",
  showTimer = true,
  className = "",
}) {
  const [elapsedMs, setElapsedMs] = useState(0);

  useEffect(() => {
    if (!showTimer) return undefined;
    const startedAt = Date.now();
    const id = setInterval(() => {
      setElapsedMs(Date.now() - startedAt);
    }, 100);
    return () => clearInterval(id);
  }, [showTimer]);

  const delays = variant === "spin" ? SPIN_DELAYS : WAVE_DELAYS;
  const seconds = (elapsedMs / 1000).toFixed(1);

  return (
    <div
      role="status"
      aria-live="polite"
      className={`inline-flex items-center gap-2.5 ${className}`}
    >
      <span
        aria-hidden="true"
        className="grid h-[15px] w-[15px] shrink-0 grid-cols-3 gap-[2px]"
      >
        {delays.map((delay, idx) => (
          <span
            key={idx}
            className={`rounded-full bg-[#111317] ${
              variant === "spin" && idx === 4 ? "opacity-15" : "apex-dot-cell"
            }`}
            style={
              variant === "spin" && idx === 4
                ? undefined
                : { animationDelay: `${delay}ms` }
            }
          />
        ))}
      </span>

      <span className="apex-shimmer-text text-xs font-medium tracking-[-0.01em]">
        {label}
      </span>

      {showTimer && (
        <span className="font-mono text-[11px] tabular-nums text-[#71717A]">
          {seconds}s
        </span>
      )}
    </div>
  );
}
