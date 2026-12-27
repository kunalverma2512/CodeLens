import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
// eslint-disable-next-line no-unused-vars -- used via <motion.*> JSX tags
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  TrendingDown,
  RefreshCw,
  Layers,
  GitBranch,
  Activity,
  CheckCircle2,
  MessageSquare,
} from "lucide-react";
import { Plate, Button, Badge, SectionEyebrow } from "../components/ui/Primitives";
import DitherMistPlate from "../components/plates/DitherMistPlate";
import MoireInterferencePlate from "../components/plates/MoireInterferencePlate";
import CausticSilkPlate from "../components/plates/CausticSilkPlate";
import { MagneticButton } from "../components/plates/TactilePrimitives";
import { ParallaxStage, ParallaxLayer } from "../components/plates/ParallaxStage";
import {
  LensCompanion,
  SkillDecayCompassSpot,
} from "../components/illustrations/CodeLensArt";

const CYCLING_SUBTITLES = [
  "Reads your Codeforces verdicts to flag drifting problem topics.",
  "Inspects your public GitHub commits before suggesting projects.",
  "Builds day-by-day milestones around where you actually are.",
];

const PREVIEW_SCENARIOS = [
  {
    id: "decay",
    label: "Skill decay check",
    userPrompt:
      "My rating stalled around 1480 over the last four rounds. What should I fix first?",
    summaryLabel: "Truth check · Illustrative telemetry",
    truthCheck:
      "Your implementation and greedy accuracy stayed steady (81% AC in the past 30 days), but you haven't solved a dynamic programming or shortest-path problem in 26 days. Both tags appeared in your last two rating drops.",
    milestoneTitle: "MILESTONE 1 (Day 1–3)",
    milestoneGoal: "Rebuild DP & graph recall before the next rated Div. 2 round.",
    tasks: [
      {
        day: "Day 1",
        text: "Solve two 1300–1400 classic 1D/2D DP problems without editorial hints; log state transitions.",
      },
      {
        day: "Day 2",
        text: "Re-attempt your last missed Dijkstra submission and implement it cleanly in a single pass.",
      },
      {
        day: "Day 3",
        text: "Run one timed 60-minute virtual set focused on tags rated 1400–1600, then review wrong answers.",
      },
    ],
  },
  {
    id: "plan",
    label: "Project & DSA balance",
    userPrompt:
      "I have 90 minutes a day this week. How do I balance backend commits with contest prep?",
    summaryLabel: "Context refresh · Illustrative telemetry",
    truthCheck:
      "Your GitHub activity shows steady Express and MongoDB commits across the last two weeks, while Codeforces submissions dropped to one per week. A lightweight split protects both streams without burnout.",
    milestoneTitle: "MILESTONE 1 (Day 1–3)",
    milestoneGoal: "Keep repository momentum while restoring daily problem rhythm.",
    tasks: [
      {
        day: "Day 1",
        text: "45 min: Solve one 1400 constructive problem. 45 min: Add input validation tests to your active API route.",
      },
      {
        day: "Day 2",
        text: "45 min: Practice one BFS/DFS grid problem. 45 min: Document your current schema endpoints in README.",
      },
      {
        day: "Day 3",
        text: "60 min: Virtual contest warmup (A–C). 30 min: Open one clean pull request from your branch.",
      },
    ],
  },
];

const CAPABILITIES = [
  {
    index: "01",
    icon: TrendingDown,
    iconWrap: "bg-[#F7F5F0] border border-[#E5E0D5] text-[#111317]",
    eyebrow: "Diagnosis",
    title: "Skill Decay Analysis",
    description:
      "Tracks how recently you practiced each algorithmic tag alongside recent verdicts, surfacing topics that have gone quiet before they cost you contest rating.",
    points: ["Recency gaps across tags", "Verdict trend shifts", "Strength vs. stall map"],
    accent: "#111317",
  },
  {
    index: "02",
    icon: RefreshCw,
    iconWrap: "bg-[#EFF6FF] border border-[#BFDBFE] text-[#1D4ED8]",
    eyebrow: "Live inputs",
    title: "Dynamic Context Refresh",
    description:
      "Pulls your latest public Codeforces submissions and GitHub repository metadata directly into your coaching context so advice adapts as your work changes.",
    points: ["Codeforces rating & tags", "Public GitHub commit cadence", "No stale static prompts"],
    accent: "#2563EB",
  },
  {
    index: "03",
    icon: Layers,
    iconWrap: "bg-[#FFF3EE] border border-[#FCD6C8] text-[#C84317]",
    eyebrow: "Execution",
    title: "Structured Milestones",
    description:
      "Replaces generic reading lists with sequenced, time-boxed milestones you can actually complete in a few focused sessions—and adjust after your next round.",
    points: ["Day-by-day action plans", "Target difficulty bands", "Clear completion checks"],
    accent: "#F15A29",
    hasSpot: true,
  },
];

export default function ApexAIPage() {
  const location = useLocation();
  const prefersReducedMotion = useReducedMotion();
  const [subtitleIdx, setSubtitleIdx] = useState(0);
  const [activeScenarioId, setActiveScenarioId] = useState("decay");
  const [activeSpineIdx, setActiveSpineIdx] = useState(0);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  useEffect(() => {
    if (prefersReducedMotion) return undefined;
    const timer = window.setInterval(() => {
      setSubtitleIdx((prev) => (prev + 1) % CYCLING_SUBTITLES.length);
    }, 3800);
    return () => window.clearInterval(timer);
  }, [prefersReducedMotion]);

  const activeScenario =
    PREVIEW_SCENARIOS.find((s) => s.id === activeScenarioId) || PREVIEW_SCENARIOS[0];

  const fadeUp = prefersReducedMotion
    ? { initial: false, animate: { opacity: 1, y: 0 } }
    : {
        initial: { opacity: 0, y: 16 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
      };

  return (
    <div className="w-full bg-white text-[#111317] selection:bg-[#FFF3EE] selection:text-[#C84317]">
      {/* ─── SECTION 1: EDITORIAL HERO ─── */}
      <section className="border-b border-stone-200/80 bg-white">
        <MoireInterferencePlate theme="paper-lens">
          <div
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_52%_44%_at_50%_54%,rgba(255,255,255,0.88)_0%,rgba(255,255,255,0.36)_68%,transparent_100%)]"
            aria-hidden="true"
          />

          <div className="relative z-10 mx-auto max-w-4xl px-5 sm:px-8 pt-14 pb-16 sm:pt-20 sm:pb-22 text-center">
          <motion.div {...fadeUp} className="flex flex-col items-center">
            <div className="mb-5">
              <LensCompanion className="w-16 h-16 sm:w-20 sm:h-20" />
            </div>

            <SectionEyebrow dotColor="#4F46E5" className="mb-4">
              APEX AI Coach
            </SectionEyebrow>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-[-0.03em] text-[#111317] leading-[1.06] max-w-3xl">
              Coaching grounded in your{" "}
              <span className="text-[#F15A29]">actual code.</span>
            </h1>

            <div className="mt-5 min-h-[3.5rem] sm:min-h-[2.75rem] w-full max-w-2xl flex items-center justify-center px-2">
              <AnimatePresence mode="wait">
                <motion.p
                  key={subtitleIdx}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.28, ease: "easeOut" }}
                  className="text-base sm:text-lg text-[#525866] leading-relaxed"
                >
                  {CYCLING_SUBTITLES[subtitleIdx]}
                </motion.p>
              </AnimatePresence>
            </div>

            <p className="mt-3 max-w-xl text-sm sm:text-[15px] text-[#6E7685] leading-relaxed">
              Generic prompts produce generic study plans. APEX reads your public
              Codeforces history and GitHub activity to highlight what actually
              needs attention next.
            </p>

            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3 w-full sm:w-auto">
              <MagneticButton className="w-full sm:w-auto">
                <Button
                  as={Link}
                  to="/apex-ai/workspace"
                  variant="coral"
                  size="lg"
                  className="w-full sm:w-auto"
                >
                  Open APEX Workspace
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </MagneticButton>
              <Button
                as="a"
                href="#preview"
                variant="secondary"
                size="lg"
                className="w-full sm:w-auto"
              >
                <MessageSquare className="w-4 h-4 text-[#525866]" />
                See sample session
              </Button>
            </div>
          </motion.div>
          </div>
        </MoireInterferencePlate>
      </section>

      {/* ─── SECTION 2: INTERACTIVE CONVERSATION PREVIEW (OBSIDIAN INK) ─── */}
      <section id="preview" className="mx-auto max-w-6xl px-5 sm:px-8 py-16 sm:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
          <div>
            <SectionEyebrow dotColor="#F15A29" className="mb-2.5">
              Inside the workspace
            </SectionEyebrow>
            <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-[-0.03em] text-[#111317] leading-tight">
              A coaching session built on signal,{" "}
              <span className="text-[#6E7685]">not boilerplate.</span>
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Sample coaching scenarios"
            className="inline-flex items-center rounded-none bg-[#F7F5F0] border border-[#E5E0D5] p-1 self-start sm:self-auto"
          >
            {PREVIEW_SCENARIOS.map((scenario) => {
              const selected = scenario.id === activeScenario.id;
              return (
                <button
                  key={scenario.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveScenarioId(scenario.id)}
                  className={`px-3.5 py-1.5 rounded-none text-xs sm:text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F15A29] ${
                    selected
                      ? "bg-white text-[#111317] shadow-xs border border-stone-200/80"
                      : "text-[#525866] hover:text-[#111317] border border-transparent"
                  }`}
                >
                  {scenario.label}
                </button>
              );
            })}
          </div>
        </div>

        <ParallaxStage>
          <ParallaxLayer speed={0.04}>
            <CausticSilkPlate
              theme="editorial-signal"
              className="rounded-none p-2 sm:p-3 border border-white/10 plate-shadow-lg"
            >
              <Plate
                variant="ink"
                padding="none"
                className="relative overflow-hidden rounded-none bg-[#0D0E12]/95 border border-white/10 shadow-none"
              >

          {/* Top bar */}
          <div className="relative flex flex-wrap items-center justify-between gap-3 px-5 sm:px-7 py-4 border-b border-white/10 bg-white/[0.02]">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5" aria-hidden="true">
                <span className="w-2.5 h-2.5 rounded-full bg-white/20" />
                <span className="w-2.5 h-2.5 rounded-full bg-white/20" />
                <span className="w-2.5 h-2.5 rounded-full bg-white/20" />
              </div>
              <span className="font-mono text-xs text-slate-300">
                apex-session.md
              </span>
            </div>
            <Badge tone="ink-soft">
              <span
                className="w-1.5 h-1.5 rounded-full bg-[#F15A29]"
                aria-hidden="true"
              />
              Sample coaching preview
            </Badge>
          </div>

          {/* Conversation body */}
          <div className="relative p-5 sm:p-8 space-y-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeScenario.id}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
                className="space-y-6"
              >
                {/* User message */}
                <div className="flex flex-col sm:flex-row sm:items-start gap-3">
                  <span className="inline-flex items-center justify-center w-8 h-8 rounded-none bg-white/10 border border-white/15 font-mono text-xs font-semibold text-slate-200 shrink-0">
                    You
                  </span>
                  <div className="rounded-none bg-white/[0.06] border border-white/10 px-4 py-3 text-sm sm:text-[15px] text-slate-100 leading-relaxed max-w-2xl">
                    {activeScenario.userPrompt}
                  </div>
                </div>

                {/* APEX response */}
                <div className="flex flex-col sm:flex-row sm:items-start gap-3">
                  <span className="inline-flex items-center justify-center w-8 h-8 rounded-none bg-[#F15A29]/15 border border-[#F15A29]/35 font-mono text-xs font-semibold text-[#FDBA9F] shrink-0">
                    AI
                  </span>
                  <div className="flex-1 space-y-4">
                    {/* Truth check block */}
                    <div className="rounded-none bg-white/[0.04] border border-white/10 p-4 sm:p-5">
                      <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-amber-300 mb-2">
                        {activeScenario.summaryLabel}
                      </p>
                      <p className="text-sm sm:text-[15px] text-slate-200 leading-relaxed">
                        {activeScenario.truthCheck}
                      </p>
                    </div>

                    {/* Milestone plan */}
                    <div className="rounded-none bg-[#161A22] border border-indigo-400/25 p-4 sm:p-5">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                        <span className="font-mono text-xs font-semibold tracking-wide text-indigo-300">
                          {activeScenario.milestoneTitle}
                        </span>
                        <span className="text-xs text-slate-400">
                          {activeScenario.milestoneGoal}
                        </span>
                      </div>
                      <ul className="space-y-2.5">
                        {activeScenario.tasks.map((task) => (
                          <li
                            key={task.day}
                            className="flex items-start gap-3 text-sm text-slate-200 leading-relaxed"
                          >
                            <span className="font-mono text-[11px] font-semibold text-emerald-300 bg-emerald-500/10 border border-emerald-400/20 rounded-none px-2 py-0.5 shrink-0 mt-0.5">
                              {task.day}
                            </span>
                            <span>{task.text}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Footer metadata bar */}
          <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-5 sm:px-7 py-4 border-t border-white/10 bg-white/[0.02]">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-blue-400" />
                Codeforces verdict history
              </span>
              <span className="inline-flex items-center gap-1.5">
                <GitBranch className="w-3.5 h-3.5 text-emerald-400" />
                Public GitHub activity
              </span>
            </div>
            <Link
              to="/apex-ai/workspace"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-white hover:text-[#FDBA9F] transition-colors"
            >
              Launch with your own data
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
              </Plate>
            </CausticSilkPlate>
          </ParallaxLayer>
        </ParallaxStage>
      </section>

      {/* ─── SECTION 3: 3 CAPABILITY PLATES ─── */}
      <section className="border-t border-stone-200/80 bg-[#FAF9F6]/60">
        <div className="mx-auto max-w-6xl px-5 sm:px-8 py-16 sm:py-20">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div className="max-w-2xl">
              <SectionEyebrow dotColor="#2563EB" className="mb-2.5">
                Core capabilities
              </SectionEyebrow>
              <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-[-0.03em] text-[#111317] leading-tight">
                Three steps from raw history to{" "}
                <span className="text-[#F15A29]">focused practice.</span>
              </h2>
            </div>
            <p className="text-sm text-[#525866] max-w-sm leading-relaxed">
              Every recommendation stays anchored to verifiable public activity
              instead of one-size-fits-all checklists.
            </p>
          </div>

          {/* Interactive Expanding Spines (01 / 02 / 03) */}
          <div className="border border-stone-200/90 bg-white flex flex-col lg:flex-row divide-y lg:divide-y-0 lg:divide-x divide-stone-200/90 lg:min-h-[360px]">
            {CAPABILITIES.map((cap, idx) => {
              const Icon = cap.icon;
              const isExpanded = activeSpineIdx === idx;
              return (
                <button
                  key={cap.title}
                  type="button"
                  aria-expanded={isExpanded}
                  onMouseEnter={() => setActiveSpineIdx(idx)}
                  onFocus={() => setActiveSpineIdx(idx)}
                  onClick={() => setActiveSpineIdx(idx)}
                  className={`group relative text-left flex flex-col justify-between p-6 sm:p-7 rounded-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#F15A29] transition-[flex-grow,background-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isExpanded
                      ? "bg-white lg:flex-[2.6]"
                      : "bg-[#FAF9F6] hover:bg-white lg:flex-[0.95]"
                  }`}
                >
                  {/* Top Header: Index + Icon + Optional Spot */}
                  <div className="w-full flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <span
                        className="font-mono text-xs font-bold tracking-[0.14em]"
                        style={{ color: isExpanded ? cap.accent : "#6E7685" }}
                      >
                        {cap.index}
                      </span>
                      <div
                        className={`w-10 h-10 rounded-none flex items-center justify-center shrink-0 transition-opacity ${cap.iconWrap} ${
                          isExpanded ? "opacity-100" : "opacity-80 group-hover:opacity-100"
                        }`}
                      >
                        <Icon className="w-4 h-4" aria-hidden="true" />
                      </div>
                    </div>

                    {cap.hasSpot && isExpanded && (
                      <SkillDecayCompassSpot className="w-20 h-20 -mt-2 -mr-2 shrink-0 hidden sm:block" />
                    )}
                  </div>

                  {/* Body */}
                  <div className="mt-8 w-full flex flex-col justify-end">
                    <p
                      className="text-[11px] font-semibold uppercase tracking-[0.12em] mb-1.5"
                      style={{ color: cap.accent }}
                    >
                      {cap.eyebrow}
                    </p>
                    <h3 className="font-display text-lg sm:text-xl font-bold text-[#111317] tracking-tight">
                      {cap.title}
                    </h3>

                    <AnimatePresence initial={false}>
                      {isExpanded && (
                        <motion.div
                          initial={prefersReducedMotion ? false : { opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
                          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                          className="overflow-hidden"
                        >
                          <p className="mt-3 text-sm text-[#525866] leading-relaxed max-w-xl">
                            {cap.description}
                          </p>

                          <ul className="mt-6 pt-5 border-t border-stone-100 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                            {cap.points.map((point) => (
                              <li
                                key={point}
                                className="flex items-center gap-2 text-xs font-medium text-[#111317]"
                              >
                                <CheckCircle2
                                  className="w-3.5 h-3.5 shrink-0"
                                  style={{ color: cap.accent }}
                                  aria-hidden="true"
                                />
                                <span>{point}</span>
                              </li>
                            ))}
                          </ul>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {!isExpanded && (
                      <p className="mt-3 text-[11px] font-mono uppercase tracking-[0.1em] text-[#6E7685] inline-flex items-center gap-1.5 group-hover:text-[#111317] transition-colors">
                        Expand blade
                        <ArrowRight className="w-3 h-3" aria-hidden="true" />
                      </p>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─── SECTION 4: GROUNDED CLOSING OBSIDIAN CTA ─── */}
      <section className="mx-auto max-w-6xl px-5 sm:px-8 py-16 sm:py-20">
        <DitherMistPlate
          palette="obsidian-ember"
          className="rounded-none border border-white/10 p-7 sm:p-10 plate-shadow-lg"
        >
          <div
            className="pointer-events-none absolute -inset-7 sm:-inset-10 bg-[radial-gradient(ellipse_75%_85%_at_25%_50%,rgba(13,14,18,0.62)_0%,rgba(13,14,18,0.18)_72%,transparent_100%)]"
            aria-hidden="true"
          />
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="flex flex-col sm:flex-row sm:items-center gap-5 max-w-2xl">
              <div className="shrink-0">
                <LensCompanion dark className="w-16 h-16" />
              </div>
              <div>
                <SectionEyebrow dotColor="#F15A29" dark className="mb-2">
                  APEX Workspace
                </SectionEyebrow>
                <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-[-0.03em] text-white leading-tight">
                  Ready to plan your next{" "}
                  <span className="text-[#F15A29]">breakthrough?</span>
                </h2>
                <p className="mt-2.5 text-sm sm:text-[15px] text-slate-300 leading-relaxed">
                  Connect your Codeforces handle or GitHub account, then open the
                  workspace to generate a coaching plan grounded in your recent work.
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
              <Button
                as={Link}
                to="/apex-ai/workspace"
                variant="coral"
                size="lg"
              >
                Open Workspace
                <ArrowRight className="w-4 h-4" />
              </Button>
              <Button
                as={Link}
                to="/explore"
                variant="ink-ghost"
                size="lg"
              >
                Explore platform
              </Button>
            </div>
          </div>
        </DitherMistPlate>
      </section>
    </div>
  );
}
