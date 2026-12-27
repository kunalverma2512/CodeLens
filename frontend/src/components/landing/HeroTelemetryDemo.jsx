import { useState } from "react";
// eslint-disable-next-line no-unused-vars -- used via <motion.div> and <motion.path>
import { AnimatePresence, motion } from "framer-motion";
import {
  Flame,
  GitPullRequest,
  GitCommitHorizontal,
  Sparkles,
  Clock,
  CheckCircle2,
  TrendingUp,
} from "lucide-react";

const TABS = [
  { id: "codeforces", label: "Codeforces" },
  { id: "github", label: "GitHub" },
  { id: "apex", label: "APEX Coach" },
];

// Realistic 10-contest progression ending at Specialist 1,482
const RATING_POINTS = [
  { label: "R#940", value: 1218 },
  { label: "R#948", value: 1264 },
  { label: "R#955", value: 1249 },
  { label: "R#961", value: 1312 },
  { label: "R#968", value: 1356 },
  { label: "R#974", value: 1341 },
  { label: "R#981", value: 1398 },
  { label: "R#987", value: 1426 },
  { label: "R#994", value: 1448 },
  { label: "R#1001", value: 1482 },
];

const VERDICTS = [
  { code: "AC", count: 142, tone: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30" },
  { code: "WA", count: 38, tone: "bg-rose-500/15 text-rose-300 border-rose-500/30" },
  { code: "TLE", count: 19, tone: "bg-amber-500/15 text-amber-300 border-amber-500/30" },
];

// Deterministic 14x5 emerald contribution grid (levels 0..4)
const HEATMAP_GRID = [
  [0, 1, 2, 1, 3, 2, 1, 0, 2, 3, 4, 2, 1, 3],
  [1, 2, 3, 2, 1, 0, 2, 3, 4, 2, 3, 4, 2, 4],
  [2, 1, 0, 3, 4, 2, 1, 2, 3, 4, 2, 3, 4, 3],
  [1, 3, 2, 1, 2, 3, 4, 1, 2, 1, 3, 4, 2, 4],
  [0, 2, 1, 3, 2, 1, 2, 3, 2, 4, 3, 2, 3, 4],
];

const HEATMAP_COLORS = [
  "bg-white/[0.06]",
  "bg-emerald-950/90 border border-emerald-800/40",
  "bg-emerald-700/80",
  "bg-emerald-500",
  "bg-emerald-300",
];

const LANGUAGES = [
  { name: "JS", pct: 38, color: "bg-amber-400" },
  { name: "TS", pct: 27, color: "bg-blue-400" },
  { name: "C++", pct: 21, color: "bg-emerald-400" },
  { name: "Py", pct: 14, color: "bg-[#F15A29]" },
];

function SparklineChart() {
  const width = 340;
  const height = 112;
  const padX = 12;
  const padY = 14;
  const minVal = 1180;
  const maxVal = 1520;

  const coords = RATING_POINTS.map((pt, i) => {
    const x = padX + (i / (RATING_POINTS.length - 1)) * (width - padX * 2);
    const y =
      height -
      padY -
      ((pt.value - minVal) / (maxVal - minVal)) * (height - padY * 2);
    return { x, y, ...pt };
  });

  const linePath = coords
    .map((c, i) => `${i === 0 ? "M" : "L"}${c.x.toFixed(1)},${c.y.toFixed(1)}`)
    .join(" ");

  const areaPath = `${linePath} L${coords[coords.length - 1].x.toFixed(1)},${(
    height - padY
  ).toFixed(1)} L${coords[0].x.toFixed(1)},${(height - padY).toFixed(1)} Z`;

  const last = coords[coords.length - 1];
  const gridVals = [1200, 1350, 1500];

  return (
    <div className="rounded-none bg-[#181B22] border border-white/[0.07] p-3.5">
      <div className="flex items-center justify-between text-[11px] text-slate-400 mb-2">
        <span className="font-mono">Rating trajectory · 10 contests</span>
        <span className="font-mono text-blue-300">Peak 1,482</span>
      </div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-28 overflow-visible"
        role="img"
        aria-label="Sample Codeforces rating sparkline rising from 1,218 to 1,482"
      >
        <defs>
          <linearGradient id="cfSparkFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#3B82F6" stopOpacity="0" />
          </linearGradient>
        </defs>
        {gridVals.map((val) => {
          const y =
            height -
            padY -
            ((val - minVal) / (maxVal - minVal)) * (height - padY * 2);
          return (
            <g key={val}>
              <line
                x1={padX}
                y1={y}
                x2={width - padX}
                y2={y}
                stroke="rgba(255,255,255,0.06)"
                strokeDasharray="3 4"
              />
              <text
                x={width - padX}
                y={y - 4}
                textAnchor="end"
                fill="rgba(148,163,184,0.5)"
                fontSize="9"
                fontFamily="JetBrains Mono, monospace"
              >
                {val}
              </text>
            </g>
          );
        })}
        <motion.path
          d={areaPath}
          fill="url(#cfSparkFill)"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.55, delay: 0.15 }}
        />
        <motion.path
          d={linePath}
          fill="none"
          stroke="#60A5FA"
          strokeWidth="2.25"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
        />
        {coords.map((c, idx) => (
          <circle
            key={c.label}
            cx={c.x}
            cy={c.y}
            r={idx === coords.length - 1 ? 4 : 2}
            fill={idx === coords.length - 1 ? "#60A5FA" : "#181B22"}
            stroke="#93C5FD"
            strokeWidth={idx === coords.length - 1 ? 2 : 1.25}
          />
        ))}
        <circle
          cx={last.x}
          cy={last.y}
          r={8}
          fill="none"
          stroke="#60A5FA"
          strokeOpacity="0.35"
          strokeWidth="1.5"
        />
      </svg>
    </div>
  );
}

function CodeforcesPanel() {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-medium text-slate-400">
            Codeforces rating
          </p>
          <div className="flex items-baseline gap-2.5 mt-1">
            <span className="font-mono text-3xl sm:text-4xl font-semibold tracking-tight text-white">
              1,482
            </span>
            <span className="inline-flex items-center gap-1 rounded-none bg-blue-500/15 border border-blue-400/25 px-2 py-0.5 text-[11px] font-medium text-blue-300">
              <TrendingUp className="w-3 h-3" />
              +94 · 90d
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Rank: <span className="text-blue-300 font-medium">Specialist</span>{" "}
            · Top 24% active cohort
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-none bg-[#F15A29]/15 border border-[#F15A29]/30 px-2.5 py-1 text-[11px] font-semibold text-[#FF8F6B]">
          <Flame className="w-3.5 h-3.5" />
          14d streak
        </span>
      </div>

      <SparklineChart />

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <div className="flex items-center gap-2">
          {VERDICTS.map((v) => (
            <span
              key={v.code}
              className={`inline-flex items-center gap-1.5 rounded-none border px-2.5 py-1 font-mono text-[11px] font-medium ${v.tone}`}
            >
              {v.code}
              <span className="opacity-80">{v.count}</span>
            </span>
          ))}
        </div>
        <span className="text-[11px] font-mono text-slate-400">
          71.3% AC rate
        </span>
      </div>
    </div>
  );
}

function GitHubPanel() {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-medium text-slate-400">
            GitHub activity · Last 14 weeks
          </p>
          <div className="flex items-baseline gap-2.5 mt-1">
            <span className="font-mono text-3xl sm:text-4xl font-semibold tracking-tight text-white">
              348
            </span>
            <span className="text-xs text-slate-400">commits shipped</span>
          </div>
        </div>

        <div className="inline-flex items-center gap-1.5 rounded-none bg-emerald-500/15 border border-emerald-400/25 px-2.5 py-1 text-[11px] font-semibold text-emerald-300">
          <GitPullRequest className="w-3.5 h-3.5" />
          84% PR merge rate
        </div>
      </div>

      {/* 5-step emerald mini contribution heatmap */}
      <div className="rounded-none bg-[#181B22] border border-white/[0.07] p-3.5">
        <div className="flex items-center justify-between text-[11px] text-slate-400 mb-3">
          <span className="inline-flex items-center gap-1.5 font-mono">
            <GitCommitHorizontal className="w-3.5 h-3.5 text-emerald-400" />
            Contribution cadence
          </span>
          <div className="flex items-center gap-1 text-[10px] font-mono">
            <span>Less</span>
            {HEATMAP_COLORS.map((cls, i) => (
              <span
                key={i}
                className={`w-2.5 h-2.5 rounded-none ${cls}`}
              />
            ))}
            <span>More</span>
          </div>
        </div>

        <div className="grid gap-1.5">
          {HEATMAP_GRID.map((row, rIdx) => (
            <div key={rIdx} className="grid grid-cols-14 gap-1.5">
              {row.map((level, cIdx) => (
                <motion.div
                  key={`${rIdx}-${cIdx}`}
                  initial={{ scale: 0.65, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{
                    duration: 0.25,
                    delay: (cIdx * 5 + rIdx) * 0.008,
                  }}
                  className={`aspect-square rounded-none ${HEATMAP_COLORS[level]}`}
                />
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Language byte bar */}
      <div className="space-y-2.5 pt-0.5">
        <div className="flex h-2.5 w-full overflow-hidden rounded-none bg-white/[0.06] gap-0.5">
          {LANGUAGES.map((lang) => (
            <div
              key={lang.name}
              style={{ width: `${lang.pct}%` }}
              className={`h-full ${lang.color}`}
            />
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
          {LANGUAGES.map((lang) => (
            <span
              key={lang.name}
              className="inline-flex items-center gap-1.5 font-mono text-[11px] text-slate-300"
            >
              <span className={`w-2 h-2 rounded-full ${lang.color}`} />
              {lang.name}
              <span className="text-slate-500">{lang.pct}%</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function ApexPanel() {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="w-7 h-7 rounded-none bg-[#F15A29]/20 border border-[#F15A29]/35 flex items-center justify-center">
            <Sparkles className="w-3.5 h-3.5 text-[#FF8F6B]" />
          </span>
          <div>
            <p className="text-xs font-semibold text-white leading-tight">
              APEX diagnostic note
            </p>
            <p className="text-[11px] text-slate-400">
              Cross-referenced from CF &amp; GitHub
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 rounded-none bg-rose-500/15 border border-rose-400/25 px-2 py-0.5 font-mono text-[10px] font-medium text-rose-300">
          <Clock className="w-3 h-3" />
          Decay alert
        </span>
      </div>

      {/* Decay diagnostic plate */}
      <div className="rounded-none bg-[#181B22] border border-white/[0.07] p-3.5 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-xs font-medium text-white">
            DP — 48d ago, decay 0.24
          </span>
          <span className="font-mono text-[11px] text-rose-300">24% fresh</span>
        </div>
        <div className="h-1.5 w-full rounded-none bg-white/[0.08] overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: "24%" }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="h-full rounded-none bg-gradient-to-r from-rose-500 to-[#F15A29]"
          />
        </div>
        <p className="text-[12px] leading-relaxed text-slate-300">
          Your TypeScript PR velocity climbed 18% this month, while dynamic
          programming retention dropped below threshold ahead of Div. 2.
        </p>
      </div>

      {/* Structured milestone recommendation */}
      <div className="rounded-none bg-[#F7F5F0] text-[#111317] p-3.5 border border-[#E5E0D5]">
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[#C84317]">
            Milestone 1 (Day 1–3)
          </span>
          <span className="font-mono text-[10px] text-[#525866]">~3.5 hrs</span>
        </div>
        <p className="text-[13px] font-semibold text-[#111317] mb-2">
          Rebuild interval &amp; bitmask DP recall
        </p>
        <ul className="space-y-1.5">
          {[
            "Solve 3 targeted 1400–1500 CF DP drills without editorial",
            "Implement memoized solver module inside your TS practice repo",
          ].map((item) => (
            <li
              key={item}
              className="flex items-start gap-2 text-[11.5px] leading-snug text-[#525866]"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default function HeroTelemetryDemo() {
  const [activeTab, setActiveTab] = useState("codeforces");

  return (
    <div className="w-full max-w-[540px] lg:max-w-none mx-auto">
      <div className="relative rounded-none bg-[#111317] border border-[#111317] p-2.5 plate-shadow-lg">
        {/* Top bar: sample indicator + sliding tab switcher */}
        <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-2.5 px-2 pt-1 pb-3">
          <div className="inline-flex items-center gap-1 rounded-none bg-white/[0.06] p-1 border border-white/[0.08] w-fit">
            {TABS.map((tab) => {
              const isActive = tab.id === activeTab;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative px-3 py-1.5 rounded-none text-xs font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F15A29] ${
                    isActive
                      ? "text-[#111317]"
                      : "text-slate-300 hover:text-white"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="hero-telemetry-tab-pill"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                      className="absolute inset-0 rounded-none bg-[#F7F5F0]"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-none bg-white/[0.06] border border-white/10 px-2.5 py-1 text-[10px] font-medium tracking-wide text-slate-300 w-fit">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            Interactive preview · Sample data
          </span>
        </div>

        {/* Fixed-height inner stage to prevent vertical jump between tabs */}
        <div className="rounded-none bg-[#14171D] border border-white/[0.07] p-4 sm:p-5 min-h-[296px] flex flex-col justify-between">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            >
              {activeTab === "codeforces" && <CodeforcesPanel />}
              {activeTab === "github" && <GitHubPanel />}
              {activeTab === "apex" && <ApexPanel />}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Razor-flush warm paper footnote ribbon underneath the ink plate */}
      <div className="mx-0 mt-0 rounded-none bg-[#F7F5F0] border-x border-b border-t-0 border-[#E5E0D5] px-4 py-2.5 flex items-center justify-between text-[11px] text-[#525866]">
        <span className="font-medium text-[#111317]">
          One unified profile, synced on demand
        </span>
        <span className="font-mono text-[10px] text-[#6E7685]">
          CF · GH · APEX
        </span>
      </div>
    </div>
  );
}
