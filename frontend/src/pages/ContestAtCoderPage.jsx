import { useState, useMemo } from "react";
import {
  Trophy,
  Timer,
  ExternalLink,
  Layers,
  Sigma,
  Sparkles,
  Gauge,
} from "lucide-react";
import ContestPlatformBar from "../components/contests/ContestPlatformBar";
import GlyphFieldPlate from "../components/plates/GlyphFieldPlate";
import { SpotlightCard, MagneticButton } from "../components/plates/TactilePrimitives";
import { Badge, SectionEyebrow } from "../components/ui/Primitives";

const SERIES_FILTERS = ["all", "ABC", "ARC", "AGC", "Heuristic"];

const ATCODER_SERIES = [
  {
    id: "abc",
    code: "ABC",
    name: "AtCoder Beginner Contest",
    type: "ABC",
    tone: "emerald",
    cadence: "Almost every Saturday · 12:00 UTC",
    duration: "100 minutes",
    tasks: "7 tasks (A–G)",
    ratedRange: "Rated 0 – 1999",
    summary:
      "Gold-standard structured weekly contest featuring crisp problem statements, zero ambiguity, and a smooth climb from basic loops to advanced DP and trees.",
    tags: ["Implementation", "Classical DP", "Graphs", "Data Structures"],
  },
  {
    id: "arc",
    code: "ARC",
    name: "AtCoder Regular Contest",
    type: "ARC",
    tone: "indigo",
    cadence: "Biweekly / Scheduled · 12:00 UTC",
    duration: "120 minutes",
    tasks: "5–6 tasks",
    ratedRange: "Div. 1 / Div. 2 brackets",
    summary:
      "Math- and proof-oriented rounds emphasizing clever constructive observations, invariants, and combinatorics over heavy template pasting.",
    tags: ["Constructive", "Combinatorics", "Greedy Proofs", "Ad-hoc"],
  },
  {
    id: "agc",
    code: "AGC",
    name: "AtCoder Grand Contest",
    type: "AGC",
    tone: "rose",
    cadence: "Periodic flagship rounds",
    duration: "150 – 180 minutes",
    tasks: "5–6 tasks",
    ratedRange: "Rated 1200+",
    summary:
      "World-class algorithmic competitions featuring deeply original problems that test mathematical intuition and elegant reduction techniques.",
    tags: ["Advanced Math", "Invariants", "Game Theory", "Hard DP"],
  },
  {
    id: "ahc",
    code: "AHC",
    name: "AtCoder Heuristic Contest",
    type: "Heuristic",
    tone: "coral",
    cadence: "Short (4h) & Long (10–14d) rounds",
    duration: "4h or 10–14 days",
    tasks: "1 optimization problem",
    ratedRange: "Separate Heuristic Rating",
    summary:
      "Open-ended NP-hard optimization competitions scored relatively across test cases. Rewards simulated annealing, beam search, local search, and iterative profiling with official visualizers.",
    tags: ["Simulated Annealing", "Beam Search", "Local Search", "Visualizer"],
  },
];

const HIGHLIGHTS = [
  {
    icon: Sigma,
    title: "Proof-first problem craft",
    detail: "AtCoder statements are famously concise, removing parsing noise so time goes into pure algorithmic insight.",
  },
  {
    icon: Sparkles,
    title: "Dedicated Heuristic track",
    detail: "Separate AHC rating ladder lets engineers practice stochastic optimization, scoring, and benchmarking on real search spaces.",
  },
  {
    icon: Gauge,
    title: "Transparent relative scoring",
    detail: "Performance scores map cleanly across ABC, ARC, and AGC with official post-contest editorials in English and Japanese.",
  },
];

export default function ContestAtCoderPage() {
  const [selectedType, setSelectedType] = useState("all");

  const visibleSeries = useMemo(() => {
    if (selectedType === "all") return ATCODER_SERIES;
    return ATCODER_SERIES.filter((s) => s.type === selectedType);
  }, [selectedType]);

  return (
    <div className="w-full min-h-screen bg-white text-[#111317]">
      {/* ── Obsidian Glyph Field Header ────────────────────────────────── */}
      <GlyphFieldPlate
        theme="obsidian"
        className="rounded-none border-b border-white/10"
      >
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 text-white">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <div className="max-w-2xl">
              <div className="flex flex-wrap items-center gap-3 mb-4">
                <SectionEyebrow dark dotColor="#F15A29">
                  Contest Hub / AtCoder
                </SectionEyebrow>
                <Badge tone="ink" className="!bg-white/10 !border-white/20 !text-slate-100">
                  <Trophy size={12} strokeWidth={2.2} />
                  Format Guide
                </Badge>
              </div>
              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.06] text-white">
                AtCoder{" "}
                <span className="text-[#FB923C]">contests</span>
              </h1>
              <p className="mt-4 text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
                Complete series reference covering Beginner (ABC), Regular (ARC),
                Grand (AGC), and Heuristic (AHC) optimization contests with real
                duration and rating scopes.
              </p>
            </div>

            <MagneticButton>
              <a
                href="https://atcoder.jp/contests/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-none bg-white px-5 py-3 text-sm font-semibold text-[#111317] hover:bg-slate-100 transition-colors"
              >
                Open AtCoder Schedule
                <ExternalLink size={14} />
              </a>
            </MagneticButton>
          </div>
        </section>
      </GlyphFieldPlate>

      {/* ── Unified Platform Navigation Rail ───────────────────────────── */}
      <ContestPlatformBar />

      {/* ── Series Filter & Cards ──────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div
            className="flex flex-nowrap sm:flex-wrap overflow-x-auto no-scrollbar gap-2 pb-1"
            role="group"
            aria-label="Filter AtCoder contests by series"
          >
            {SERIES_FILTERS.map((type) => {
              const isActive = selectedType === type;
              return (
                <button
                  key={type}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setSelectedType(type)}
                  className={`shrink-0 whitespace-nowrap rounded-none px-4 py-2 text-xs font-semibold border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111317] ${
                    isActive
                      ? "bg-[#111317] text-white border-[#111317]"
                      : "bg-white text-[#525866] border-stone-200 hover:bg-[#F7F5F0] hover:border-stone-300 hover:text-[#111317]"
                  }`}
                >
                  {type === "all" ? "All Series" : type}
                </button>
              );
            })}
          </div>
          <Badge tone="neutral">
            <Layers size={12} />
            {visibleSeries.length} Series
          </Badge>
        </div>

        <div
          className={`grid grid-cols-1 gap-5 ${
            visibleSeries.length > 1 ? "md:grid-cols-2" : "max-w-3xl"
          }`}
        >
          {visibleSeries.map((series) => (
            <SpotlightCard
              key={series.id}
              as="article"
              variant="white"
              accent={series.type === "Heuristic" ? "coral" : "neutral"}
              className="p-6 flex flex-col h-full"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <Badge tone={series.tone}>{series.code}</Badge>
                <span className="font-mono text-xs font-medium text-[#6E7685]">
                  {series.ratedRange}
                </span>
              </div>

              <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#111317] mb-2.5">
                {series.name}
              </h2>
              <p className="text-sm text-[#525866] leading-relaxed mb-5">
                {series.summary}
              </p>

              <div className="grid grid-cols-2 gap-px bg-[#E5E0D5] border border-[#E5E0D5] mb-4">
                <div className="rounded-none bg-[#FAF9F6] px-3.5 py-2.5">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-[#6E7685]">
                    Duration
                  </div>
                  <div className="font-mono text-sm font-bold text-[#111317] mt-0.5 inline-flex items-center gap-1.5">
                    <Timer size={12} className="text-[#6E7685]" />
                    {series.duration}
                  </div>
                </div>
                <div className="rounded-none bg-[#FAF9F6] px-3.5 py-2.5">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-[#6E7685]">
                    Format
                  </div>
                  <div className="font-mono text-sm font-bold text-[#111317] mt-0.5">
                    {series.tasks}
                  </div>
                </div>
              </div>

              <p className="text-xs font-mono text-[#6E7685] mb-4">
                {series.cadence}
              </p>

              <div className="flex flex-wrap gap-1.5 mb-5">
                {series.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-none border border-stone-200 bg-white px-2.5 py-0.5 text-[11px] font-medium text-[#525866]"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <div className="mt-auto pt-4 border-t border-stone-100 flex items-center justify-between gap-2">
                <span className="text-xs text-[#6E7685]">
                  Live schedule hosted externally
                </span>
                <a
                  href="https://atcoder.jp/contests/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#111317] hover:text-[#F15A29] transition-colors"
                >
                  View on AtCoder
                  <ExternalLink size={13} />
                </a>
              </div>
            </SpotlightCard>
          ))}
        </div>
      </section>

      {/* ── Highlights Strip ───────────────────────────────────────────── */}
      <section className="border-t border-stone-200/80 bg-[#FAF9F6]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <div className="rounded-none border border-stone-200/90 bg-white grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-stone-200/90">
            {HIGHLIGHTS.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="p-6 sm:p-7">
                  <div className="w-10 h-10 rounded-none bg-[#F7F5F0] border border-[#E5E0D5] flex items-center justify-center text-[#111317] mb-4">
                    <Icon size={19} strokeWidth={2} />
                  </div>
                  <h3 className="font-display text-base font-bold text-[#111317] mb-2">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#525866] leading-relaxed">
                    {item.detail}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
