import { useState, useMemo } from "react";
import {
  Trophy,
  Timer,
  Calendar,
  ExternalLink,
  AlertTriangle,
  Award,
  Layers,
} from "lucide-react";
import ContestPlatformBar from "../components/contests/ContestPlatformBar";
import TopoContourPlate from "../components/plates/TopoContourPlate";
import { SpotlightCard, MagneticButton } from "../components/plates/TactilePrimitives";
import { Badge, SectionEyebrow } from "../components/ui/Primitives";

const FORMAT_FILTERS = ["all", "Weekly", "Biweekly"];

const LEETCODE_FORMATS = [
  {
    id: "weekly",
    name: "Weekly Contest",
    type: "Weekly",
    cadence: "Every Sunday · 02:30 UTC",
    duration: "90 minutes",
    problems: "4 questions (Q1–Q4)",
    scoring: "3 / 4 / 5 / 6 pts (typical)",
    penalty: "+5 min per wrong submission",
    summary:
      "Fast-paced interview-oriented round progressing from array/hash warmups through dynamic programming, graphs, and greedy optimizations.",
    highlights: [
      "Q1 focuses on concise implementation or math (~3 pts)",
      "Q2 & Q3 test sliding window, heaps, trees, or binary search",
      "Q4 rewards optimal DP states, segment trees, or graph invariants",
    ],
  },
  {
    id: "biweekly",
    name: "Biweekly Contest",
    type: "Biweekly",
    cadence: "Every alternate Saturday · 14:30 UTC",
    duration: "90 minutes",
    problems: "4 questions (Q1–Q4)",
    scoring: "3 / 4 / 5 / 6 pts (typical)",
    penalty: "+5 min per wrong submission",
    summary:
      "Alternate-week rated round with an afternoon UTC slot suited to Europe, Africa, India, and the Americas — identical scoring and rules to Weekly.",
    highlights: [
      "Global leaderboard shares the same Elo rating pool as Weekly",
      "Virtual contest replay unlocks immediately after finish",
      "Official discussion threads & community editorials publish post-round",
    ],
  },
];

const RULES = [
  {
    icon: Timer,
    title: "Strict 90-minute sprint",
    detail: "Speed matters: ties on total points are broken by total finish time plus wrong-submission penalties.",
  },
  {
    icon: AlertTriangle,
    title: "+5 minute penalty rule",
    detail: "Every WA, TLE, or runtime error on an eventually accepted task adds five minutes to your finish clock.",
  },
  {
    icon: Award,
    title: "Shared rating ladder",
    detail: "Weekly and Biweekly rounds feed the same rating curve, awarding Knight and Guardian badges to top performers.",
  },
];

export default function ContestLeetCodePage() {
  const [selectedType, setSelectedType] = useState("all");

  const visibleFormats = useMemo(() => {
    if (selectedType === "all") return LEETCODE_FORMATS;
    return LEETCODE_FORMATS.filter((f) => f.type === selectedType);
  }, [selectedType]);

  return (
    <div className="w-full min-h-screen bg-white text-[#111317]">
      {/* ── Topographic Paper-Amber Header ─────────────────────────────── */}
      <TopoContourPlate
        theme="paper-amber"
        className="rounded-none border-b border-[#E5E0D5]"
      >
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <div className="max-w-2xl">
              <div className="flex flex-wrap items-center gap-3 mb-4">
                <SectionEyebrow dotColor="#D97706">
                  Contest Hub / LeetCode
                </SectionEyebrow>
                <Badge tone="amber">
                  <Trophy size={12} strokeWidth={2.2} />
                  Format Guide
                </Badge>
              </div>
              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.06] text-[#111317]">
                LeetCode{" "}
                <span className="text-[#B45309]">contests</span>
              </h1>
              <p className="mt-4 text-sm sm:text-base text-[#4B4436] leading-relaxed max-w-xl">
                Reference guide to LeetCode&apos;s Weekly and Biweekly contest
                cadence, scoring weights, and penalty mechanics. Open the
                official schedule directly on LeetCode to register.
              </p>
            </div>

            <MagneticButton>
              <a
                href="https://leetcode.com/contest/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-none bg-[#111317] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1E222A] transition-colors"
              >
                Open LeetCode Contests
                <ExternalLink size={14} />
              </a>
            </MagneticButton>
          </div>
        </section>
      </TopoContourPlate>

      {/* ── Unified Platform Navigation Rail ───────────────────────────── */}
      <ContestPlatformBar />

      {/* ── Format Filter & Cards ──────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div
            className="flex flex-wrap gap-2"
            role="group"
            aria-label="Filter LeetCode contest formats"
          >
            {FORMAT_FILTERS.map((type) => {
              const isActive = selectedType === type;
              return (
                <button
                  key={type}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setSelectedType(type)}
                  className={`rounded-none px-4 py-2 text-xs font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706] ${
                    isActive
                      ? "bg-[#111317] text-white border border-[#111317]"
                      : "bg-white text-[#525866] border border-stone-200 hover:bg-[#FEF7E0] hover:border-[#FDE68A] hover:text-[#B45309]"
                  }`}
                >
                  {type === "all" ? "All Formats" : type}
                </button>
              );
            })}
          </div>
          <Badge tone="neutral">
            <Layers size={12} />
            {visibleFormats.length} Format{visibleFormats.length === 1 ? "" : "s"}
          </Badge>
        </div>

        <div
          className={`grid grid-cols-1 gap-6 ${
            visibleFormats.length > 1 ? "lg:grid-cols-2" : "max-w-3xl"
          }`}
        >
          {visibleFormats.map((fmt) => (
            <SpotlightCard
              key={fmt.id}
              as="article"
              variant="white"
              accent="amber"
              className="p-6 sm:p-7 flex flex-col h-full"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <Badge tone="amber">{fmt.type}</Badge>
                <span className="inline-flex items-center gap-1.5 text-xs font-mono text-[#6E7685]">
                  <Calendar size={13} />
                  {fmt.cadence}
                </span>
              </div>

              <h2 className="font-display text-2xl font-bold tracking-tight text-[#111317] mb-3">
                {fmt.name}
              </h2>
              <p className="text-sm text-[#525866] leading-relaxed mb-5">
                {fmt.summary}
              </p>

              <div className="grid grid-cols-2 gap-px bg-[#E5E0D5] border border-[#E5E0D5] mb-5">
                <div className="rounded-none bg-[#FAF8F4] px-4 py-3">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-[#6E7685]">
                    Duration
                  </div>
                  <div className="font-mono text-sm font-bold text-[#111317] mt-0.5">
                    {fmt.duration}
                  </div>
                </div>
                <div className="rounded-none bg-[#FAF8F4] px-4 py-3">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-[#6E7685]">
                    Structure
                  </div>
                  <div className="font-mono text-sm font-bold text-[#111317] mt-0.5">
                    {fmt.problems}
                  </div>
                </div>
                <div className="rounded-none bg-[#FAF8F4] px-4 py-3">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-[#6E7685]">
                    Point Weights
                  </div>
                  <div className="font-mono text-xs font-bold text-[#111317] mt-1">
                    {fmt.scoring}
                  </div>
                </div>
                <div className="rounded-none bg-[#FAF8F4] px-4 py-3">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-[#6E7685]">
                    Wrong Sub Penalty
                  </div>
                  <div className="font-mono text-xs font-bold text-[#111317] mt-1">
                    {fmt.penalty}
                  </div>
                </div>
              </div>

              <ul className="space-y-2 mb-6 text-sm text-[#334155]">
                {fmt.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-2">
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1.5 w-1.5 rounded-full bg-[#D97706] shrink-0"
                    />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-auto pt-4 border-t border-stone-100 flex items-center justify-between gap-2">
                <span className="text-xs text-[#6E7685]">
                  Live schedule hosted externally
                </span>
                <a
                  href="https://leetcode.com/contest/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B45309] hover:text-[#92400E] transition-colors"
                >
                  View on LeetCode
                  <ExternalLink size={13} />
                </a>
              </div>
            </SpotlightCard>
          ))}
        </div>
      </section>

      {/* ── Mechanics Strip ────────────────────────────────────────────── */}
      <section className="border-t border-stone-200/80 bg-[#FAF9F6]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <div className="rounded-none border border-stone-200/90 bg-white grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-stone-200/90">
            {RULES.map((rule) => {
              const Icon = rule.icon;
              return (
                <div key={rule.title} className="p-6 sm:p-7">
                  <div className="w-10 h-10 rounded-none bg-[#FEF7E0] border border-[#FDE68A] flex items-center justify-center text-[#B45309] mb-4">
                    <Icon size={19} strokeWidth={2} />
                  </div>
                  <h3 className="font-display text-base font-bold text-[#111317] mb-2">
                    {rule.title}
                  </h3>
                  <p className="text-sm text-[#525866] leading-relaxed">
                    {rule.detail}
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
