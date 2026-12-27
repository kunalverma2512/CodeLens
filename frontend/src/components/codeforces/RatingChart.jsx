import { useMemo, useState } from "react";
import { useReducedMotion } from "framer-motion";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Award, TrendingDown, TrendingUp } from "lucide-react";
import { EmptyStateSpot } from "../illustrations/CodeLensArt";

const CF_RANK_TIERS = [
  { rating: 1200, label: "Pupil", color: "#16A34A" },
  { rating: 1400, label: "Specialist", color: "#0891B2" },
  { rating: 1600, label: "Expert", color: "#2563EB" },
  { rating: 1900, label: "CM", color: "#9333EA" },
  { rating: 2100, label: "Master", color: "#EA580C" },
  { rating: 2300, label: "IM", color: "#EA580C" },
  { rating: 2400, label: "GM", color: "#DC2626" },
  { rating: 2600, label: "IGM", color: "#DC2626" },
  { rating: 3000, label: "LGM", color: "#B91C1C" },
];

function formatShortDate(unixSeconds) {
  if (!unixSeconds || !Number.isFinite(Number(unixSeconds))) return "";
  return new Date(Number(unixSeconds) * 1000).toLocaleDateString("en-US", {
    month: "short",
    year: "2-digit",
  });
}

function formatFullDate(unixSeconds) {
  if (!unixSeconds || !Number.isFinite(Number(unixSeconds))) return null;
  return new Date(Number(unixSeconds) * 1000).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function CustomRatingTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null;
  const point = payload[0]?.payload;
  if (!point) return null;

  const delta = point.delta;
  const isPos = delta > 0;
  const isNeg = delta < 0;

  return (
    <div className="max-w-xs rounded-none bg-white border border-stone-200/90 popover-shadow px-4 py-3 text-left">
      <p className="font-display text-xs font-bold text-[#111317] leading-snug line-clamp-2">
        {point.contestName || "Rated Contest"}
      </p>
      {point.fullDate && (
        <p className="text-[11px] font-mono text-[#6E7685] mt-1">
          {point.fullDate}
        </p>
      )}
      <div className="mt-2.5 pt-2.5 border-t border-stone-100 flex items-center justify-between gap-4">
        <div className="font-mono text-xs tabular-nums text-[#525866]">
          <span>{point.oldRating}</span>
          <span className="mx-1.5 text-stone-400">→</span>
          <span className="font-bold text-[#111317]">{point.newRating}</span>
        </div>
        <span
          className={`inline-flex items-center gap-1 rounded-none px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums border ${
            isPos
              ? "bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]"
              : isNeg
                ? "bg-[#FFF1F2] text-[#BE123C] border-[#FECDD3]"
                : "bg-stone-100 text-stone-600 border-stone-200"
          }`}
        >
          {isPos ? `+${delta}` : delta}
        </span>
      </div>
      {point.rank != null && (
        <p className="text-[11px] font-mono text-[#525866] mt-1.5">
          Rank <span className="font-semibold text-[#111317]">#{point.rank}</span>
        </p>
      )}
    </div>
  );
}

/**
 * Interactive Recharts AreaChart for Codeforces rating history.
 * Handles empty, single-point, and flat-rating histories safely with zero NaN axes.
 */
export default function RatingChart({ history = [] }) {
  const reducedMotion = useReducedMotion();
  const [range, setRange] = useState("all");

  const safeData = useMemo(
    () =>
      history
        .filter((h) => Number.isFinite(Number(h?.newRating)))
        .map((h, idx) => {
          const newRating = Number(h.newRating);
          const oldRating = Number.isFinite(Number(h?.oldRating))
            ? Number(h.oldRating)
            : newRating;
          return {
            idx,
            contestName: h.contestName || `Contest ${idx + 1}`,
            oldRating,
            newRating,
            delta: newRating - oldRating,
            rank: h.rank ?? null,
            dateLabel: formatShortDate(h.ratingUpdateTimeSeconds) || `#${idx + 1}`,
            fullDate: formatFullDate(h.ratingUpdateTimeSeconds),
          };
        }),
    [history]
  );

  const visibleData = useMemo(() => {
    if (range === "last10" && safeData.length > 10) {
      return safeData.slice(-10);
    }
    return safeData;
  }, [safeData, range]);

  if (safeData.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-10 px-4 text-center">
        <EmptyStateSpot className="w-28 h-22 mb-3 opacity-90" />
        <p className="font-display text-sm font-semibold text-[#111317]">
          No contest history yet
        </p>
        <p className="text-xs text-[#6E7685] mt-1 max-w-sm">
          Participate in a rated Codeforces round and refresh your profile to
          plot your rating trajectory.
        </p>
      </div>
    );
  }

  // Single-point safety: crisp centered dot/card with zero NaN axes
  if (safeData.length === 1) {
    const only = safeData[0];
    const isPos = only.delta > 0;
    const isNeg = only.delta < 0;

    return (
      <div className="relative rounded-none bg-[#F7F5F0]/70 border border-[#E5E0D5] px-6 py-10 flex flex-col items-center text-center">
        <div
          aria-hidden="true"
          className="absolute inset-x-8 top-1/2 -translate-y-1/2 h-px border-t border-dashed border-[#BFDBFE]"
        />
        <div className="relative z-10 w-5 h-5 rounded-full bg-[#2563EB] ring-4 ring-white shadow-md mb-4" />
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#2563EB] mb-1">
          First Rated Contest
        </p>
        <h3 className="font-display text-base sm:text-lg font-bold text-[#111317] max-w-md">
          {only.contestName}
        </h3>
        {only.fullDate && (
          <p className="text-xs font-mono text-[#6E7685] mt-1">{only.fullDate}</p>
        )}

        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          <span className="inline-flex items-center gap-2 rounded-none bg-white border border-stone-200 px-3.5 py-2 font-mono text-sm tabular-nums text-[#111317] shadow-2xs">
            <span className="text-[#6E7685]">{only.oldRating}</span>
            <span className="text-stone-400">→</span>
            <span className="font-bold">{only.newRating}</span>
          </span>
          <span
            className={`inline-flex items-center gap-1 rounded-none border px-3 py-2 font-mono text-xs font-semibold tabular-nums ${
              isPos
                ? "bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]"
                : isNeg
                  ? "bg-[#FFF1F2] text-[#BE123C] border-[#FECDD3]"
                  : "bg-white text-stone-700 border-stone-200"
            }`}
          >
            {isPos ? (
              <TrendingUp className="w-3.5 h-3.5" />
            ) : isNeg ? (
              <TrendingDown className="w-3.5 h-3.5" />
            ) : null}
            {isPos ? `+${only.delta}` : only.delta}
          </span>
          {only.rank != null && (
            <span className="inline-flex items-center gap-1.5 rounded-none bg-white border border-stone-200 px-3 py-2 font-mono text-xs font-semibold text-[#525866]">
              <Award className="w-3.5 h-3.5 text-[#D97706]" />
              Rank #{only.rank}
            </span>
          )}
        </div>
      </div>
    );
  }

  // Net delta across the active range
  const firstPoint = visibleData[0];
  const lastPoint = visibleData[visibleData.length - 1];
  const netDelta = lastPoint.newRating - firstPoint.oldRating;
  const netPos = netDelta > 0;
  const netNeg = netDelta < 0;

  // Flat-rating & safe axis domain calculation
  const ratings = visibleData.map((d) => d.newRating);
  const rawMin = Math.min(...ratings);
  const rawMax = Math.max(...ratings);
  const spread = rawMax - rawMin;
  const pad = spread === 0 ? 150 : Math.max(80, Math.round(spread * 0.14));
  const yMin = Math.max(0, Math.floor((rawMin - pad) / 100) * 100);
  const yMax = Math.ceil((rawMax + pad) / 100) * 100;

  const visibleTiers = CF_RANK_TIERS.filter(
    (tier) => tier.rating > yMin && tier.rating < yMax
  );

  return (
    <div className="w-full min-w-0 space-y-4">
      {/* Compact control & net delta bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <span
            className={`inline-flex items-center gap-1.5 rounded-none border px-2.5 py-1 font-mono text-xs font-semibold tabular-nums ${
              netPos
                ? "bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]"
                : netNeg
                  ? "bg-[#FFF1F2] text-[#BE123C] border-[#FECDD3]"
                  : "bg-stone-100 text-stone-600 border-stone-200"
            }`}
          >
            {netPos ? (
              <TrendingUp className="w-3.5 h-3.5" />
            ) : netNeg ? (
              <TrendingDown className="w-3.5 h-3.5" />
            ) : null}
            <span>{netPos ? `+${netDelta}` : netDelta} net</span>
          </span>
          <span className="text-xs font-mono text-[#6E7685] tabular-nums">
            {visibleData.length} rated round{visibleData.length !== 1 ? "s" : ""}
          </span>
        </div>

        {safeData.length > 10 && (
          <div
            role="group"
            aria-label="Rating history range"
            className="inline-flex items-center gap-1 p-1 rounded-none bg-[#F7F5F0] border border-[#E5E0D5]"
          >
            {[
              { key: "all", label: "All" },
              { key: "last10", label: "Last 10" },
            ].map((opt) => {
              const active = range === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setRange(opt.key)}
                  aria-pressed={active}
                  className={`px-3 py-1 rounded-none text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? "bg-white text-[#111317] shadow-2xs border border-stone-200/80"
                      : "text-[#525866] hover:text-[#111317] border border-transparent"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="h-[280px] sm:h-[340px] w-full min-w-0">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={visibleData}
            margin={{ top: 14, right: 16, left: -8, bottom: 8 }}
          >
            <defs>
              <linearGradient id="cfRatingGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#2563EB" stopOpacity={0.22} />
                <stop offset="100%" stopColor="#2563EB" stopOpacity={0.01} />
              </linearGradient>
            </defs>

            <CartesianGrid
              stroke="#E7E5E4"
              strokeDasharray="3 4"
              vertical={false}
            />

            <XAxis
              dataKey="dateLabel"
              tick={{ fill: "#6E7685", fontSize: 11, fontFamily: "JetBrains Mono, monospace" }}
              axisLine={{ stroke: "#E7E5E4" }}
              tickLine={false}
              minTickGap={36}
            />

            <YAxis
              domain={[yMin, yMax]}
              tick={{ fill: "#6E7685", fontSize: 11, fontFamily: "JetBrains Mono, monospace" }}
              axisLine={false}
              tickLine={false}
              width={48}
            />

            <Tooltip
              content={<CustomRatingTooltip />}
              cursor={{ stroke: "#2563EB", strokeWidth: 1, strokeDasharray: "4 4" }}
            />

            {visibleTiers.map((tier) => (
              <ReferenceLine
                key={tier.rating}
                y={tier.rating}
                stroke={tier.color}
                strokeOpacity={0.35}
                strokeDasharray="4 4"
                label={{
                  value: `${tier.label} ${tier.rating}`,
                  position: "insideTopRight",
                  fill: tier.color,
                  fontSize: 10,
                  fontFamily: "JetBrains Mono, monospace",
                  opacity: 0.85,
                }}
              />
            ))}

            <Area
              type="monotone"
              dataKey="newRating"
              stroke="#2563EB"
              strokeWidth={2.5}
              fill="url(#cfRatingGradient)"
              dot={
                visibleData.length <= 30
                  ? { r: 3, fill: "#FFFFFF", stroke: "#2563EB", strokeWidth: 2 }
                  : false
              }
              activeDot={{
                r: 5,
                fill: "#2563EB",
                stroke: "#FFFFFF",
                strokeWidth: 2.5,
              }}
              isAnimationActive={!reducedMotion}
              animationDuration={650}
              animationEasing="ease-out"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {visibleTiers.length > 0 && (
        <div className="pt-3 border-t border-stone-100 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-[#6E7685]">
          <span className="font-semibold uppercase tracking-[0.1em] text-[#525866]">
            Rank Tiers
          </span>
          {visibleTiers.map((tier) => (
            <span
              key={tier.rating}
              className="inline-flex items-center gap-1.5 font-mono tabular-nums"
            >
              <span
                aria-hidden="true"
                className="w-2 h-0.5 rounded-full"
                style={{ backgroundColor: tier.color }}
              />
              {tier.label} ({tier.rating})
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
