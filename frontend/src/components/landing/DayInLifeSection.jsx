import { useState } from "react";
// eslint-disable-next-line no-unused-vars -- used via <motion.div>
import { AnimatePresence, motion } from "framer-motion";
import { Check, Clock, Flame, Moon, Sun } from "lucide-react";
import { SectionEyebrow } from "../ui/Primitives";
import DitherMistPlate from "../plates/DitherMistPlate";
import GrowthRingsPlate from "../plates/GrowthRingsPlate";
import PulseWaveformPlate from "../plates/PulseWaveformPlate";

const MOMENTS = [
  {
    id: "morning",
    time: "08:30 AM",
    label: "Morning Warm-Up",
    plate: "growth-rings",
    theme: "paper-timber",
    plateBorder: "border-[#E5E0D5]",
    dark: false,
    icon: Sun,
    headline: "One calm problem before the day gets loud.",
    lead: "Before checking messages,",
    body: "you glance at a single decaying tag—Dynamic Programming at 24%—and solve one crisp warm-up problem over coffee.",
    note: "Zero streak guilt. Just twenty honest minutes.",
    card: {
      eyebrow: "Today’s Warm-Up",
      badge: "25 min",
      title: "DP · Coin Combinations II",
      meta: "Last touched 19 days ago · Rating 1400",
      rows: [
        { k: "Focus", v: "State transition order" },
        { k: "Hint", v: "Avoid double-counting permutations" },
      ],
      footer: "Ready when your coffee is",
    },
  },
  {
    id: "afternoon",
    time: "02:15 PM",
    label: "Deep Shipping",
    plate: "dither-mist",
    palette: "botanical-mist",
    plateBorder: "border-emerald-900/40",
    dark: true,
    icon: Flame,
    headline: "Real pull requests stay part of the same story.",
    lead: "Between lectures or standups,",
    body: "your commits, reviews, and merged PRs keep updating automatically beside your problem-solving history—no manual logging.",
    note: "Shipping code counts just as much as passing tests.",
    card: {
      eyebrow: "Active Repository",
      badge: "Merged",
      title: "feat/cache-query-results",
      meta: "3 files changed · +142 / -38 lines",
      rows: [
        { k: "PR ratio", v: "84% merged this month" },
        { k: "Streak", v: "14 consecutive active days" },
      ],
      footer: "Synced quietly from GitHub",
    },
  },
  {
    id: "evening",
    time: "08:05 PM",
    label: "Contest Hour",
    plate: "pulse-waveform",
    theme: "cobalt-trace",
    plateBorder: "border-[#BFDBFE]/80",
    dark: false,
    icon: Clock,
    headline: "Show up knowing where your footing is strong.",
    lead: "Five minutes before Div. 2,",
    body: "you skip frantic scrolling and check your pacing notes—steady on greedy and graphs, patient on problem C.",
    note: "Calm preparation beats last-minute cramming.",
    card: {
      eyebrow: "Pre-Contest Note",
      badge: "Starts in 05m",
      title: "Codeforces Round (Div. 2)",
      meta: "Target pace · A (8m) · B (22m) · C (55m)",
      rows: [
        { k: "Strongest", v: "Greedy & sorting · 88%" },
        { k: "Watch out", v: "Check edge cases on DP C" },
      ],
      footer: "Timer stays quiet until you’re in",
    },
  },
  {
    id: "night",
    time: "11:10 PM",
    label: "Quiet Review",
    plate: "dither-mist",
    palette: "obsidian-ember",
    plateBorder: "border-white/10",
    dark: true,
    icon: Moon,
    headline: "Close the laptop with tomorrow already clear.",
    lead: "Right before wrapping up,",
    body: "APEX distills today’s solves and commits into three small, grounded steps for tomorrow—so you never wake up wondering where to start.",
    note: "Rest well. The plan stays right here.",
    card: {
      eyebrow: "Tomorrow’s Sketch",
      badge: "3 steps",
      title: "Day 1 · Steady rebuild",
      meta: "Generated from today’s live signals",
      rows: [
        { k: "Step 01", v: "Revisit DP submission from Div. 2 C" },
        { k: "Step 02", v: "Finish open review comment on API PR" },
      ],
      footer: "Saved quietly to your studio",
    },
  },
];

export default function DayInLifeSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const current = MOMENTS[activeIndex];
  const Icon = current.icon;

  return (
    <section className="bg-white border-b border-stone-200/80">
      <div className="max-w-7xl mx-auto lg:border-x lg:border-stone-200/70 px-4 sm:px-6 lg:px-10 py-20 sm:py-28">
        {/* Heading */}
        <div className="max-w-2xl mb-12 sm:mb-14">
          <SectionEyebrow dotColor="#F15A29" className="mb-4">
            Built for real rhythm
          </SectionEyebrow>
          <h2 className="font-display font-bold tracking-[-0.03em] text-[#111317] text-3xl sm:text-4xl lg:text-[46px] leading-[1.08]">
            Software that fits the way you{" "}
            <span className="text-[#F15A29]">actually grow.</span>
          </h2>
        </div>

        {/* Stripe-style 4-column Active-Rail Switcher */}
        <div
          role="tablist"
          aria-label="A day in the life with CodeLens"
          className="grid grid-cols-2 lg:grid-cols-4 border-t border-stone-200"
        >
          {MOMENTS.map((moment, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={moment.id}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => setActiveIndex(idx)}
                className={`relative text-left pt-5 pb-5 pr-4 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F15A29] focus-visible:ring-inset ${
                  isActive ? "text-[#111317]" : "text-[#6E7685] hover:text-[#111317]"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="dayRailBeam"
                    transition={{ type: "spring", stiffness: 360, damping: 32 }}
                    className="absolute left-0 right-0 -top-[1px] h-[2px] bg-gradient-to-r from-[#F15A29] to-[#111317]"
                  />
                )}
                <p
                  className={`font-mono text-[11px] font-semibold tracking-[0.06em] ${
                    isActive ? "text-[#F15A29]" : "text-[#6E7685]"
                  }`}
                >
                  {moment.time}
                </p>
                <p className="mt-1 font-display text-sm sm:text-[15px] font-semibold">
                  {moment.label}
                </p>
              </button>
            );
          })}
        </div>

        {/* 12-column editorial stage */}
        <div className="mt-6 sm:mt-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              role="tabpanel"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center"
            >
              {/* Left: Calm human storytelling */}
              <div className="lg:col-span-5">
                <div className="inline-flex items-center gap-2 font-mono text-xs font-medium text-[#6E7685] mb-4">
                  <Icon className="w-3.5 h-3.5 text-[#F15A29]" />
                  <span>{current.time}</span>
                  <span aria-hidden="true" className="text-stone-300">
                    /
                  </span>
                  <span>{current.label}</span>
                </div>

                <h3 className="font-display font-bold tracking-[-0.03em] text-[#111317] text-2xl sm:text-[32px] leading-[1.14]">
                  {current.headline}
                </h3>

                <p className="mt-5 text-[16px] leading-[1.65] text-[#6E7685]">
                  <span className="font-medium text-[#111317]">
                    {current.lead}
                  </span>{" "}
                  {current.body}
                </p>

                <blockquote className="mt-6 pl-4 border-l-2 border-[#F15A29] text-[15px] sm:text-base font-medium leading-relaxed text-[#111317]">
                  “{current.note}”
                </blockquote>
              </div>

              {/* Right: Nature & biomedical surface plate cradling an intimate snapshot card */}
              <div className="lg:col-span-7">
                {(() => {
                  const plateClassName = `rounded-none border ${current.plateBorder} p-6 sm:p-8 lg:p-10 min-h-[300px] sm:min-h-[330px] flex items-center`;
                  const snapshotCard = (
                    <div
                      className={`w-full max-w-md mx-auto rounded-none border p-5 sm:p-6 plate-shadow-lg ${
                        current.dark
                          ? "bg-[#0D0E12]/90 backdrop-blur-sm border-white/15 text-white"
                          : "bg-white border-stone-200/95 text-[#111317]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3 mb-4">
                        <span
                          className={`font-mono text-[10px] font-semibold uppercase tracking-[0.12em] ${
                            current.dark ? "text-slate-400" : "text-[#6E7685]"
                          }`}
                        >
                          {current.card.eyebrow}
                        </span>
                        <span
                          className={`inline-flex items-center rounded-none border px-2.5 py-0.5 font-mono text-[10px] font-semibold ${
                            current.dark
                              ? "bg-white/10 border-white/15 text-[#FF8F6B]"
                              : "bg-[#FFF3EE] border-[#FCD6C8] text-[#C84317]"
                          }`}
                        >
                          {current.card.badge}
                        </span>
                      </div>

                      <h4 className="font-display text-lg font-semibold tracking-[-0.02em]">
                        {current.card.title}
                      </h4>
                      <p
                        className={`mt-1 text-xs font-mono ${
                          current.dark ? "text-slate-400" : "text-[#6E7685]"
                        }`}
                      >
                        {current.card.meta}
                      </p>

                      <div
                        className={`mt-5 pt-4 border-t space-y-2.5 ${
                          current.dark ? "border-white/10" : "border-stone-200/80"
                        }`}
                      >
                        {current.card.rows.map((row) => (
                          <div
                            key={row.k}
                            className="flex items-baseline justify-between gap-4 text-xs"
                          >
                            <span
                              className={`font-mono shrink-0 ${
                                current.dark ? "text-slate-400" : "text-[#6E7685]"
                              }`}
                            >
                              {row.k}
                            </span>
                            <span className="text-right font-medium">
                              {row.v}
                            </span>
                          </div>
                        ))}
                      </div>

                      <div
                        className={`mt-5 pt-3.5 border-t flex items-center gap-2 text-[11px] ${
                          current.dark
                            ? "border-white/10 text-emerald-300"
                            : "border-stone-200/80 text-[#047857]"
                        }`}
                      >
                        <Check className="w-3.5 h-3.5 shrink-0" />
                        <span>{current.card.footer}</span>
                      </div>
                    </div>
                  );

                  if (current.plate === "growth-rings") {
                    return (
                      <GrowthRingsPlate
                        theme={current.theme}
                        className={plateClassName}
                      >
                        {snapshotCard}
                      </GrowthRingsPlate>
                    );
                  }
                  if (current.plate === "pulse-waveform") {
                    return (
                      <PulseWaveformPlate
                        theme={current.theme}
                        className={plateClassName}
                      >
                        {snapshotCard}
                      </PulseWaveformPlate>
                    );
                  }
                  return (
                    <DitherMistPlate
                      palette={current.palette}
                      intensity={0.88}
                      className={plateClassName}
                    >
                      {snapshotCard}
                    </DitherMistPlate>
                  );
                })()}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
