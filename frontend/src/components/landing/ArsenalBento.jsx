import { useState } from "react";
import { Link } from "react-router-dom";
// eslint-disable-next-line no-unused-vars -- used via <motion.div>
import { motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, Sparkles } from "lucide-react";
import { SectionEyebrow } from "../ui/Primitives";
import MagneticMatrixPlate from "../plates/MagneticMatrixPlate";
import GlyphFieldPlate from "../plates/GlyphFieldPlate";
import TopoContourPlate from "../plates/TopoContourPlate";
import MoireInterferencePlate from "../plates/MoireInterferencePlate";
import { OdometerValue } from "../plates/TactilePrimitives";

const ALGO_STEPS = [
  { id: "BFS", note: "Level-order frontier · unweighted shortest paths" },
  { id: "Dijkstra", note: "Min-heap relaxation · non-negative edge weights" },
  { id: "Topo", note: "In-degree queue · dependency ordering on DAGs" },
  { id: "DP", note: "Optimal substructure · memoized state transitions" },
];

function CodeforcesPlateVisual() {
  const points = [
    { x: 0, y: 74 },
    { x: 36, y: 66 },
    { x: 72, y: 70 },
    { x: 108, y: 52 },
    { x: 144, y: 44 },
    { x: 180, y: 48 },
    { x: 216, y: 31 },
    { x: 252, y: 22 },
    { x: 288, y: 27 },
    { x: 320, y: 12 },
  ];
  const linePath = points
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`)
    .join(" ");
  const areaPath = `${linePath} L 320 96 L 0 96 Z`;

  return (
    <MagneticMatrixPlate
      theme="cobalt-light"
      className="rounded-none p-7 sm:p-9 border border-stone-200/90"
    >
      <div className="rounded-none bg-white/80 backdrop-blur-sm border border-stone-200/90 p-5 plate-shadow space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#6E7685]">
              Codeforces Rating
            </p>
            <p className="font-display text-3xl font-bold text-[#111317] tracking-[-0.03em] mt-0.5">
              <OdometerValue value={1482} />
            </p>
          </div>
          <span className="inline-flex items-center rounded-none bg-[#EFF6FF]/90 border border-[#BFDBFE] px-2.5 py-1 font-mono text-[11px] font-semibold text-[#1D4ED8]">
            +94 / 90d
          </span>
        </div>

        <svg
          viewBox="0 0 320 96"
          className="w-full h-24 overflow-visible"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="cfArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2563EB" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#2563EB" stopOpacity="0" />
            </linearGradient>
          </defs>
          <line x1="0" y1="32" x2="320" y2="32" stroke="#E2E8F0" strokeDasharray="3 3" />
          <line x1="0" y1="64" x2="320" y2="64" stroke="#E2E8F0" strokeDasharray="3 3" />
          <path d={areaPath} fill="url(#cfArea)" />
          <path d={linePath} fill="none" stroke="#2563EB" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="320" cy="12" r="4.5" fill="#2563EB" stroke="#FFFFFF" strokeWidth="2" />
        </svg>

        <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-stone-200/80">
          <span className="rounded-none bg-[#ECFDF5] border border-[#A7F3D0] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#047857]">
            AC · 68%
          </span>
          <span className="rounded-none bg-[#FFF3EE] border border-[#FCD6C8] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#C84317]">
            WA · 19%
          </span>
          <span className="rounded-none bg-[#FEF7E0] border border-[#FDE68A] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#B45309]">
            TLE · 9%
          </span>
          <span className="ml-auto font-mono text-[10px] text-[#6E7685]">
            Specialist
          </span>
        </div>
      </div>
    </MagneticMatrixPlate>
  );
}

function GitHubPlateVisual() {
  const rows = [
    [1, 3, 2, 4, 2, 3, 4, 3, 2, 4],
    [2, 1, 3, 2, 4, 3, 2, 4, 3, 2],
    [0, 2, 4, 3, 1, 4, 3, 2, 4, 3],
    [2, 3, 2, 4, 3, 2, 4, 3, 1, 4],
  ];
  const shades = [
    "bg-white/[0.06] border border-white/[0.06]",
    "bg-emerald-900/80 border border-emerald-700/40",
    "bg-emerald-600/85 border border-emerald-400/30",
    "bg-emerald-400 border border-emerald-200/40",
    "bg-[#C9A46B] border border-[#E6CA98]/60",
  ];

  return (
    <GlyphFieldPlate
      theme="botanical"
      className="rounded-none p-7 sm:p-9 border border-white/10"
    >
      <div className="rounded-none bg-[#062C22]/70 backdrop-blur-md border border-white/15 text-emerald-50 p-5 shadow-[0_18px_40px_-16px_rgba(0,0,0,0.45)] space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-emerald-200/70">
              Commit &amp; PR Pulse
            </p>
            <p className="font-display text-3xl font-bold text-white tracking-[-0.03em] mt-0.5">
              <OdometerValue value={348} />
            </p>
          </div>
          <span className="inline-flex items-center rounded-none bg-emerald-400/15 border border-emerald-300/25 px-2.5 py-1 font-mono text-[11px] font-semibold text-emerald-200">
            84% merged
          </span>
        </div>

        <div className="grid gap-1.5">
          {rows.map((row, r) => (
            <div key={r} className="grid grid-cols-10 gap-1.5">
              {row.map((lvl, c) => (
                <span
                  key={`${r}-${c}`}
                  className={`aspect-square rounded-none ${shades[lvl]}`}
                />
              ))}
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-white/10 text-[11px] font-mono text-emerald-100/65">
          <span>TypeScript · 54%</span>
          <span>Python · 29%</span>
          <span className="text-[#C9A46B] font-semibold">14-day streak</span>
        </div>
      </div>
    </GlyphFieldPlate>
  );
}

function PracticeAlgoPlateVisual() {
  const [activeStep, setActiveStep] = useState(1);
  const topics = [
    { name: "DP", label: "Dynamic Programming", score: 24, tone: "bg-[#F15A29]" },
    { name: "Graphs", label: "Graph Traversal", score: 62, tone: "bg-[#2563EB]" },
    { name: "Greedy", label: "Greedy & Sorting", score: 88, tone: "bg-[#10B981]" },
  ];

  return (
    <TopoContourPlate
      theme="paper-amber"
      className="rounded-none p-7 sm:p-9 border border-[#E5E0D5]"
    >
      <div className="space-y-0">
        {/* Top: Skill-Decay card */}
        <div className="rounded-none bg-[#FAF8F4]/78 backdrop-blur-sm border border-[#E5E0D5] p-5 plate-shadow space-y-3.5">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#6E7685]">
              Skill-Decay Watch
            </span>
            <span className="font-mono text-[10px] text-[#C84317] font-semibold">
              1 alert
            </span>
          </div>

          <div className="space-y-3">
            {topics.map((t) => (
              <div key={t.name} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#111317]">
                    {t.label}{" "}
                    <span className="text-[#6E7685] font-normal">({t.name})</span>
                  </span>
                  <span className="font-mono font-semibold text-[#111317]">
                    {t.score}%
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-none bg-stone-900/[0.07] overflow-hidden">
                  <div
                    style={{ width: `${t.score}%` }}
                    className={`h-full rounded-none ${t.tone}`}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Hairline connector rule linking decay detection to visualizer */}
        <div aria-hidden="true" className="flex items-center justify-center py-0">
          <div className="flex flex-col items-center">
            <span className="w-px h-3 bg-[#C8C1B3]" />
            <span className="w-2 h-2 rounded-full bg-[#F15A29] ring-4 ring-[#FAF8F4]/70" />
            <span className="w-px h-3 bg-[#C8C1B3]" />
          </div>
        </div>

        {/* Bottom: Interactive Algorithm Stepper */}
        <div className="rounded-none bg-[#FAF8F4]/78 backdrop-blur-sm border border-[#E5E0D5] p-5 plate-shadow space-y-3.5">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#6E7685]">
              AlgoVerse Stepper
            </span>
            <span className="font-mono text-[10px] text-[#525866]">
              0{activeStep + 1} / 0{ALGO_STEPS.length}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {ALGO_STEPS.map((step, idx) => (
              <button
                key={step.id}
                type="button"
                onClick={() => setActiveStep(idx)}
                className={`flex-1 py-2 px-1 rounded-none font-mono text-[11px] font-semibold border transition-colors cursor-pointer ${
                  idx === activeStep
                    ? "bg-[#111317] text-white border-[#111317]"
                    : "bg-white/65 text-[#525866] border-[#E5E0D5] hover:border-stone-400"
                }`}
              >
                {step.id}
              </button>
            ))}
          </div>

          <p className="font-mono text-[11px] text-[#525866] pt-1 border-t border-stone-200/70">
            → {ALGO_STEPS[activeStep].note}
          </p>
        </div>
      </div>
    </TopoContourPlate>
  );
}

function ApexPlateVisual() {
  const steps = [
    {
      num: "01",
      title: "Telemetry",
      detail: "Reads rating trajectory, verdicts & PR pace",
      accent: "#FF8F6B",
    },
    {
      num: "02",
      title: "Diagnosis",
      detail: "Flags decaying tags like DP (0.24) before contest",
      accent: "#FBBF24",
    },
    {
      num: "03",
      title: "Milestones",
      detail: "Generates concrete Day 1–3 practice & build steps",
      accent: "#34D399",
    },
  ];

  return (
    <MoireInterferencePlate
      theme="obsidian-prism"
      className="rounded-none p-7 sm:p-9 border border-white/10"
    >
      <div className="rounded-none bg-[#0D0E12]/78 backdrop-blur-md border border-white/15 p-5 space-y-3">
        <div className="flex items-center justify-between pb-3 border-b border-white/10">
          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#FF8F6B]">
            <Sparkles className="w-3 h-3" />
            Live Coaching Run
          </span>
          <span className="font-mono text-[10px] text-emerald-300">
            grounded
          </span>
        </div>

        <div className="space-y-2.5">
          {steps.map((step) => (
            <div
              key={step.num}
              className="rounded-none bg-white/[0.04] border border-white/10 px-3.5 py-3 flex items-start gap-3"
            >
              <span
                className="font-mono text-[11px] font-semibold mt-0.5 shrink-0"
                style={{ color: step.accent }}
              >
                {step.num}
              </span>
              <div>
                <p className="text-xs font-semibold text-white">{step.title}</p>
                <p className="text-[11.5px] text-slate-300 mt-0.5 leading-snug">
                  {step.detail}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </MoireInterferencePlate>
  );
}

export default function ArsenalBento() {
  return (
    <section className="bg-[#F5F3EE] border-y border-[#E5E0D5]">
      <div className="max-w-7xl mx-auto lg:border-x lg:border-[#E5E0D5]/90 px-4 sm:px-6 lg:px-10 py-20 sm:py-28">
        {/* Section Heading */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-12 sm:mb-16"
        >
          <div className="max-w-2xl">
            <SectionEyebrow dotColor="#2563EB" className="mb-4">
              The Arsenal
            </SectionEyebrow>
            <h2 className="font-display font-bold tracking-[-0.03em] text-[#111317] text-3xl sm:text-4xl lg:text-[46px] leading-[1.08]">
              Four stacked instruments,{" "}
              <span className="text-[#6E7685]">one shared graph.</span>
            </h2>
          </div>
          <p className="text-sm sm:text-[15px] text-[#6E7685] max-w-sm leading-relaxed">
            <span className="font-medium text-[#111317]">
              Scroll through the stack.
            </span>{" "}
            Each plate handles one part of your craft without dragging you into
            another dashboard maze.
          </p>
        </motion.div>

        {/* Pinned Stacking Instrument Plates — NO overflow-hidden on ancestors! */}
        <div className="relative">
          {/* ── PLATE 01: Codeforces Telemetry (#FFFFFF) ── */}
          <article className="lg:sticky lg:top-[84px] z-[10] mb-6 rounded-none bg-white border border-stone-200/90 plate-shadow-lg">
            <div className="px-6 sm:px-8 lg:px-10 py-3.5 border-b border-stone-200/80 flex items-center justify-between text-[11px] font-mono">
              <span className="text-[#1D4ED8] font-semibold tracking-[0.08em] uppercase">
                01 / 04 · Codeforces Telemetry
              </span>
              <span className="text-[#6E7685] hidden sm:inline">
                Official API · live verdicts
              </span>
            </div>
            <div className="p-6 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
              <div className="lg:col-span-5">
                <h3 className="font-display font-bold tracking-[-0.03em] text-[#111317] text-2xl sm:text-3xl lg:text-[34px] leading-[1.12]">
                  Read your contest arc with{" "}
                  <span className="text-[#2563EB]">honest depth.</span>
                </h3>
                <p className="mt-4 text-[15px] leading-relaxed text-[#6E7685]">
                  Track{" "}
                  <span className="text-[#111317] font-medium">
                    rating momentum, verdict splits, and tag fatigue
                  </span>{" "}
                  parsed directly from your handle—so you see why points move,
                  not just the final number.
                </p>
                <Link
                  to="/dashboard"
                  className="mt-7 inline-flex items-center gap-2 pb-1 border-b border-[#111317] text-sm font-semibold text-[#111317] hover:text-[#2563EB] hover:border-[#2563EB] transition-colors group"
                >
                  Inspect Codeforces view
                  <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
              </div>
              <div className="lg:col-span-7">
                <CodeforcesPlateVisual />
              </div>
            </div>
          </article>

          {/* ── PLATE 02: GitHub Intelligence (Deep Botanical Pine #062C22) ── */}
          <article className="lg:sticky lg:top-[116px] z-[20] mb-6 rounded-none bg-[#062C22] text-white border border-emerald-900/60 plate-shadow-lg">
            <div className="px-6 sm:px-8 lg:px-10 py-3.5 border-b border-white/10 flex items-center justify-between text-[11px] font-mono">
              <span className="text-[#C9A46B] font-semibold tracking-[0.08em] uppercase">
                02 / 04 · GitHub Intelligence
              </span>
              <span className="text-emerald-200/70 hidden sm:inline">
                Commits · PRs · language shares
              </span>
            </div>
            <div className="p-6 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
              <div className="lg:col-span-5">
                <h3 className="font-display font-bold tracking-[-0.03em] text-white text-2xl sm:text-3xl lg:text-[34px] leading-[1.12]">
                  Turn quiet commits into{" "}
                  <span className="text-[#C9A46B]">visible craft.</span>
                </h3>
                <p className="mt-4 text-[15px] leading-relaxed text-emerald-100/70">
                  Measure{" "}
                  <span className="text-white font-medium">
                    contribution cadence, PR merge ratios, and real language bytes
                  </span>{" "}
                  across every public repo—paired cleanly beside your algorithm
                  work.
                </p>
                <Link
                  to="/dashboard"
                  className="mt-7 inline-flex items-center gap-2 pb-1 border-b border-white/70 text-sm font-semibold text-white hover:text-[#C9A46B] hover:border-[#C9A46B] transition-colors group"
                >
                  Open GitHub telemetry
                  <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
              </div>
              <div className="lg:col-span-7">
                <GitHubPlateVisual />
              </div>
            </div>
          </article>

          {/* ── PLATE 03: Practice Forge & AlgoVerse (Warm Paper #FAF8F4) ── */}
          <article className="lg:sticky lg:top-[148px] z-[30] mb-6 rounded-none bg-[#FAF8F4] border border-[#E5E0D5] plate-shadow-lg">
            <div className="px-6 sm:px-8 lg:px-10 py-3.5 border-b border-[#E5E0D5] flex items-center justify-between text-[11px] font-mono">
              <span className="text-[#B45309] font-semibold tracking-[0.08em] uppercase">
                03 / 04 · Practice Forge &amp; AlgoVerse
              </span>
              <span className="text-[#6E7685] hidden sm:inline">
                Skill decay → visual intuition
              </span>
            </div>
            <div className="p-6 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
              <div className="lg:col-span-5">
                <h3 className="font-display font-bold tracking-[-0.03em] text-[#111317] text-2xl sm:text-3xl lg:text-[34px] leading-[1.12]">
                  Drill what fades,{" "}
                  <span className="text-[#F15A29]">see how it moves.</span>
                </h3>
                <p className="mt-4 text-[15px] leading-relaxed text-[#6E7685]">
                  When a tag drops,{" "}
                  <span className="text-[#111317] font-medium">
                    Practice Forge queues targeted reps
                  </span>{" "}
                  while{" "}
                  <span className="text-[#111317] font-medium">
                    AlgoVerse lets you step through transitions
                  </span>{" "}
                  until the pattern clicks for good.
                </p>
                <div className="mt-7 flex flex-wrap items-center gap-6">
                  <Link
                    to="/practice"
                    className="inline-flex items-center gap-1.5 pb-1 border-b border-[#111317] text-sm font-semibold text-[#111317] hover:text-[#F15A29] hover:border-[#F15A29] transition-colors group"
                  >
                    Open Practice Forge
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                  </Link>
                  <Link
                    to="/algoverse"
                    className="inline-flex items-center gap-1.5 pb-1 border-b border-stone-400 text-sm font-semibold text-[#525866] hover:text-[#111317] hover:border-[#111317] transition-colors group"
                  >
                    Explore AlgoVerse
                    <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </Link>
                </div>
              </div>
              <div className="lg:col-span-7">
                <PracticeAlgoPlateVisual />
              </div>
            </div>
          </article>

          {/* ── PLATE 04: APEX AI Studio (Obsidian #0D0E12) ── */}
          <article className="lg:sticky lg:top-[180px] z-[40] mb-0 rounded-none bg-[#0D0E12] text-white border border-white/10 plate-shadow-lg">
            <div className="px-6 sm:px-8 lg:px-10 py-3.5 border-b border-white/10 flex items-center justify-between text-[11px] font-mono">
              <span className="text-[#FF8F6B] font-semibold tracking-[0.08em] uppercase">
                04 / 04 · APEX AI Studio
              </span>
              <span className="text-slate-400 hidden sm:inline">
                Grounded milestone coaching
              </span>
            </div>
            <div className="p-6 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
              <div className="lg:col-span-5">
                <h3 className="font-display font-bold tracking-[-0.03em] text-white text-2xl sm:text-3xl lg:text-[34px] leading-[1.12]">
                  Coaching built from{" "}
                  <span className="text-[#FF8F6B]">live telemetry.</span>
                </h3>
                <p className="mt-4 text-[15px] leading-relaxed text-slate-300/80">
                  No generic playlists or toy project lists.{" "}
                  <span className="text-white font-medium">
                    APEX inspects your decaying tags, contest history, and open repos
                  </span>{" "}
                  to assemble focused Day 1–3 milestones you can actually finish.
                </p>
                <Link
                  to="/apex-ai"
                  className="mt-7 inline-flex items-center gap-2 pb-1 border-b border-[#FF8F6B] text-sm font-semibold text-white hover:text-[#FF8F6B] transition-colors group"
                >
                  Launch APEX Studio
                  <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
              </div>
              <div className="lg:col-span-7">
                <ApexPlateVisual />
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
