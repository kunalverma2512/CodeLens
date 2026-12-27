import { useState, useMemo } from "react";
import {
  Trophy,
  Timer,
  ExternalLink,
  Layers,
  Zap,
  Clock,
  Archive,
} from "lucide-react";
import ContestPlatformBar from "../components/contests/ContestPlatformBar";
import CausticSilkPlate from "../components/plates/CausticSilkPlate";
import { SpotlightCard, MagneticButton } from "../components/plates/TactilePrimitives";
import { Badge, SectionEyebrow } from "../components/ui/Primitives";

const FORMAT_FILTERS = ["all", "Starters", "Cook-Off", "Long/Legacy"];

const CODECHEF_FORMATS = [
  {
    id: "starters",
    name: "CodeChef Starters",
    type: "Starters",
    status: "Active Weekly",
    tone: "coral",
    cadence: "Every Wednesday · 14:30 UTC",
    duration: "2 hours",
    structure: "Div. 1 – Div. 4",
    summary:
      "CodeChef's flagship weekly rated contest. Four parallel rating divisions keep problem difficulty calibrated from beginner loops through advanced algorithms.",
    tags: ["Div. 1–4", "Weekly Rated", "ACM Penalty", "Fast Paced"],
  },
  {
    id: "cook-off",
    name: "Cook-Off",
    type: "Cook-Off",
    status: "Legacy / Merged",
    tone: "amber",
    cadence: "Historical monthly · 2.5h sprint",
    duration: "2.5 hours",
    structure: "5–6 tasks (ICPC style)",
    summary:
      "Classic monthly short contest modeled after ACM-ICPC rules with a strict 10-minute wrong-submission penalty. Consolidated into the weekly Starters calendar, with full problem sets remaining open for practice.",
    tags: ["ICPC Rules", "10m Penalty", "Short Sprint", "Practice Archive"],
  },
  {
    id: "long-legacy",
    name: "Long Challenge & Lunchtime",
    type: "Long/Legacy",
    status: "Legacy Archive",
    tone: "neutral",
    cadence: "Historical multi-day & 3h IOI rounds",
    duration: "3h – 10 days",
    structure: "Subtask / Partial scoring",
    summary:
      "Multi-day Long Challenges rewarded deep research, mathematical stamina, and optimization, while Lunchtime rounds mirrored IOI subtask scoring for younger coders. Both remain accessible in CodeChef's official problem archive.",
    tags: ["Subtasks", "Partial Points", "Deep Dive", "Archive Practice"],
  },
];

const NOTES = [
  {
    icon: Zap,
    title: "Weekly Starters cadence",
    detail: "Wednesday slots complement weekend Codeforces and AtCoder rounds for steady mid-week contest practice.",
  },
  {
    icon: Clock,
    title: "Division-calibrated pacing",
    detail: "CodeChef splits entrants across Divisions 1–4 so new competitors solve multiple problems in every round.",
  },
  {
    icon: Archive,
    title: "Rich legacy problemset",
    detail: "Historical Cook-Off, Lunchtime, and Long Challenge tasks remain ideal for untimed topic drills and optimization.",
  },
];

export default function ContestCodeChefPage() {
  const [selectedType, setSelectedType] = useState("all");

  const visibleFormats = useMemo(() => {
    if (selectedType === "all") return CODECHEF_FORMATS;
    return CODECHEF_FORMATS.filter((f) => f.type === selectedType);
  }, [selectedType]);

  return (
    <div className="w-full min-h-screen bg-white text-[#111317]">
      {/* ── Warm Coral Caustic Silk Header ─────────────────────────────── */}
      <CausticSilkPlate
        theme="warm-coral"
        className="rounded-none border-b border-[#F2DDD4]"
      >
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <div className="max-w-2xl">
              <div className="flex flex-wrap items-center gap-3 mb-4">
                <SectionEyebrow dotColor="#F15A29">
                  Contest Hub / CodeChef
                </SectionEyebrow>
                <Badge tone="coral">
                  <Trophy size={12} strokeWidth={2.2} />
                  Format Guide
                </Badge>
              </div>
              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.06] text-[#111317]">
                CodeChef{" "}
                <span className="text-[#C84317]">contests</span>
              </h1>
              <p className="mt-4 text-sm sm:text-base text-[#4B3F3B] leading-relaxed max-w-xl">
                Overview of CodeChef&apos;s active weekly Starters calendar alongside
                classic Cook-Off, Lunchtime, and Long Challenge formats that
                anchored its archive.
              </p>
            </div>

            <MagneticButton>
              <a
                href="https://www.codechef.com/contests"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-none bg-[#111317] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1E222A] transition-colors"
              >
                Open CodeChef Contests
                <ExternalLink size={14} />
              </a>
            </MagneticButton>
          </div>
        </section>
      </CausticSilkPlate>

      {/* ── Unified Platform Navigation Rail ───────────────────────────── */}
      <ContestPlatformBar />

      {/* ── Format Filter & Cards ──────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div
            className="flex flex-nowrap sm:flex-wrap overflow-x-auto no-scrollbar gap-2 pb-1"
            role="group"
            aria-label="Filter CodeChef contests by format"
          >
            {FORMAT_FILTERS.map((type) => {
              const isActive = selectedType === type;
              return (
                <button
                  key={type}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setSelectedType(type)}
                  className={`shrink-0 whitespace-nowrap rounded-none px-4 py-2 text-xs font-semibold border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F15A29] ${
                    isActive
                      ? "bg-[#111317] text-white border-[#111317]"
                      : "bg-white text-[#525866] border-stone-200 hover:bg-[#FFF3EE] hover:border-[#FCD6C8] hover:text-[#C84317]"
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
          className={`grid grid-cols-1 gap-5 ${
            visibleFormats.length === 3
              ? "lg:grid-cols-3"
              : visibleFormats.length === 2
                ? "lg:grid-cols-2"
                : "max-w-3xl"
          }`}
        >
          {visibleFormats.map((fmt) => (
            <SpotlightCard
              key={fmt.id}
              as="article"
              variant="white"
              accent="coral"
              className="p-6 flex flex-col h-full"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <Badge tone={fmt.tone}>{fmt.type}</Badge>
                <span className="font-mono text-[11px] font-medium text-[#6E7685]">
                  {fmt.status}
                </span>
              </div>

              <h2 className="font-display text-xl font-bold tracking-tight text-[#111317] mb-2.5">
                {fmt.name}
              </h2>
              <p className="text-sm text-[#525866] leading-relaxed mb-5">
                {fmt.summary}
              </p>

              <div className="grid grid-cols-2 gap-px bg-[#E5E0D5] border border-[#E5E0D5] mb-4">
                <div className="rounded-none bg-[#FAF9F6] px-3.5 py-2.5">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-[#6E7685]">
                    Duration
                  </div>
                  <div className="font-mono text-xs font-bold text-[#111317] mt-1 inline-flex items-center gap-1">
                    <Timer size={12} className="text-[#6E7685]" />
                    {fmt.duration}
                  </div>
                </div>
                <div className="rounded-none bg-[#FAF9F6] px-3.5 py-2.5">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-[#6E7685]">
                    Structure
                  </div>
                  <div className="font-mono text-xs font-bold text-[#111317] mt-1">
                    {fmt.structure}
                  </div>
                </div>
              </div>

              <p className="text-xs font-mono text-[#6E7685] mb-4">
                {fmt.cadence}
              </p>

              <div className="flex flex-wrap gap-1.5 mb-5">
                {fmt.tags.map((tag) => (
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
                  href="https://www.codechef.com/contests"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C84317] hover:text-[#9A3412] transition-colors"
                >
                  View on CodeChef
                  <ExternalLink size={13} />
                </a>
              </div>
            </SpotlightCard>
          ))}
        </div>
      </section>

      {/* ── Notes Strip ────────────────────────────────────────────────── */}
      <section className="border-t border-stone-200/80 bg-[#FAF9F6]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <div className="rounded-none border border-stone-200/90 bg-white grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-stone-200/90">
            {NOTES.map((note) => {
              const Icon = note.icon;
              return (
                <div key={note.title} className="p-6 sm:p-7">
                  <div className="w-10 h-10 rounded-none bg-[#FFF3EE] border border-[#FCD6C8] flex items-center justify-center text-[#C84317] mb-4">
                    <Icon size={19} strokeWidth={2} />
                  </div>
                  <h3 className="font-display text-base font-bold text-[#111317] mb-2">
                    {note.title}
                  </h3>
                  <p className="text-sm text-[#525866] leading-relaxed">
                    {note.detail}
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
