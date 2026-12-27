import { useState } from "react";
// eslint-disable-next-line no-unused-vars -- used via <motion.*>
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Database, Layers, Sparkles } from "lucide-react";
import { Badge } from "../ui/Primitives";
import FlowFieldStreamPlate from "../plates/FlowFieldStreamPlate";

const PIPELINE_STAGES = [
  {
    id: "ingest",
    step: "01",
    label: "Ingest",
    title: "Pull live public signals",
    badge: "Setup",
    tone: "cobalt",
    icon: Database,
    detail:
      "Connect a public Codeforces handle and optional read-only GitHub OAuth. The Express backend fetches only public telemetry — never private repositories or source code.",
    inputLabel: "External Sources",
    inputShape: `{
  "codeforces": "/api/user.status?handle=tourist&count=200",
  "github": "/users/{login}/repos?sort=updated&per_page=30"
}`,
    outputLabel: "Raw Snapshot",
    outputShape: `{
  "submissionsCount": 200,
  "publicRepos": 28,
  "fetchedAt": "2026-12-27T18:20:00Z"
}`,
  },
  {
    id: "normalize",
    step: "02",
    label: "Normalize",
    title: "Unify tags, ratings & cadence",
    badge: "Sync",
    tone: "emerald",
    icon: Layers,
    detail:
      "Heterogeneous platform payloads are mapped into a consistent internal schema: verdict ratios, topic accuracy, difficulty bands, and 30-day commit velocity.",
    inputLabel: "Verdicts + Repos",
    inputShape: `{
  "verdicts": ["OK", "WRONG_ANSWER", "TIME_LIMIT_EXCEEDED"],
  "languages": ["C++", "TypeScript", "Python"]
}`,
    outputLabel: "Normalized Metrics",
    outputShape: `{
  "weakTags": ["dp", "shortest paths"],
  "ratingBand": "1400-1600",
  "activeStreakDays": 12
}`,
  },
  {
    id: "synthesize",
    step: "03",
    label: "Synthesize",
    title: "Feed structured context to APEX",
    badge: "Action",
    tone: "amber",
    icon: Sparkles,
    detail:
      "Compact telemetry summaries ground Gemini-powered coaching sessions so study plans target your real weak topics and recent solving cadence instead of generic advice.",
    inputLabel: "APEX Context",
    inputShape: `{
  "goal": "Break 1600 rating",
  "focusTopics": ["dp", "shortest paths"],
  "availableHoursPerDay": 2
}`,
    outputLabel: "Structured Plan",
    outputShape: `{
  "day1": ["Solve 2x dp @ 1400", "Review transition state"],
  "day2": ["Dijkstra drill @ 1500", "Push practice notes"]
}`,
  },
];

export default function PlatformSync() {
  const [activeIdx, setActiveIdx] = useState(0);
  const prefersReducedMotion = useReducedMotion();
  const stage = PIPELINE_STAGES[activeIdx];
  const StageIcon = stage.icon;

  return (
    <FlowFieldStreamPlate
      theme="paper-wind"
      className="mt-6 rounded-none border border-stone-200/90 p-5 sm:p-8"
    >
      {/* Interactive Stage Switcher Tabs */}
      <div
        role="tablist"
        aria-label="Data pipeline stages"
        className="grid grid-cols-1 md:grid-cols-3 border border-stone-200/90 bg-white/85 backdrop-blur-[2px] divide-y md:divide-y-0 md:divide-x divide-stone-200/90 mb-5"
      >
        {PIPELINE_STAGES.map((item, idx) => {
          const isActive = idx === activeIdx;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls={`pipeline-panel-${item.id}`}
              onClick={() => setActiveIdx(idx)}
              className={`relative text-left rounded-none p-4 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#111317] ${
                isActive
                  ? "bg-white"
                  : "bg-transparent hover:bg-white/70"
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-2">
                  <span
                    className={`font-mono text-xs font-semibold rounded-none px-2 py-0.5 border ${
                      isActive
                        ? "bg-[#111317] text-white border-[#111317]"
                        : "bg-[#F7F5F0] text-[#111317] border-[#E5E0D5]"
                    }`}
                  >
                    {item.step}
                  </span>
                  <span className="font-display text-sm font-bold text-[#111317]">
                    {item.label}
                  </span>
                </div>
                {idx < PIPELINE_STAGES.length - 1 ? (
                  <ArrowRight
                    className={`hidden md:block w-3.5 h-3.5 transition-colors ${
                      isActive ? "text-[#111317]" : "text-[#9CA3AF]"
                    }`}
                    aria-hidden="true"
                  />
                ) : (
                  <Badge tone={item.tone}>{item.badge}</Badge>
                )}
              </div>
              <p className="text-xs text-[#525866] leading-snug">{item.title}</p>
            </button>
          );
        })}
      </div>

      {/* Stage Detail & Input/Output Shape Preview */}
      <AnimatePresence mode="wait">
        <motion.div
          key={stage.id}
          id={`pipeline-panel-${stage.id}`}
          role="tabpanel"
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.18 }}
          className="rounded-none bg-white/95 backdrop-blur-[2px] border border-stone-200/90 p-5"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 pb-4 border-b border-stone-200/80">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-none bg-[#F7F5F0] border border-[#E5E0D5] flex items-center justify-center text-[#111317] shrink-0">
                <StageIcon className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-display text-base font-bold text-[#111317]">
                  {stage.step} · {stage.title}
                </h3>
                <p className="text-sm text-[#525866] mt-0.5 leading-relaxed max-w-2xl">
                  {stage.detail}
                </p>
              </div>
            </div>
            <Badge tone={stage.tone} className="self-start sm:self-center shrink-0">
              {stage.badge}
            </Badge>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-11 gap-3 items-stretch">
            <div className="lg:col-span-5 rounded-none bg-[#FAF8F4] border border-[#E5E0D5] p-3.5 overflow-x-auto">
              <span className="block font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#6E7685] mb-2">
                Input · {stage.inputLabel}
              </span>
              <pre className="font-mono text-[11px] leading-relaxed text-[#111317]">
                <code>{stage.inputShape}</code>
              </pre>
            </div>

            <div className="hidden lg:flex lg:col-span-1 items-center justify-center text-[#6E7685]">
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </div>

            <div className="lg:col-span-5 rounded-none bg-[#0D0E12] border border-white/10 p-3.5 overflow-x-auto">
              <span className="block font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400 mb-2">
                Output · {stage.outputLabel}
              </span>
              <pre className="font-mono text-[11px] leading-relaxed text-emerald-300">
                <code>{stage.outputShape}</code>
              </pre>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </FlowFieldStreamPlate>
  );
}
