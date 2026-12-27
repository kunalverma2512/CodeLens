import { useState } from "react";
// eslint-disable-next-line no-unused-vars -- used via <motion.*>
import { motion, AnimatePresence } from "framer-motion";
import { GitCommit, GitPullRequest, Code2 } from "lucide-react";
import { SectionEyebrow } from "../ui/Primitives";

const CADENCE_BARS = [24, 48, 36, 72, 64, 90, 44, 58, 82, 52, 76, 60];
const PR_ROWS = [
  { label: "Merged", pct: "78%", color: "#047857", note: "Shipped to default branch" },
  { label: "Open", pct: "14%", color: "#2563EB", note: "Awaiting review or checks" },
  { label: "Closed", pct: "8%", color: "#94A3B8", note: "Superseded or withdrawn" },
];
const LANGUAGE_BYTES = [
  { name: "TypeScript", pct: 46, bytes: "1.42 MB", color: "#2563EB" },
  { name: "JavaScript", pct: 28, bytes: "864 KB", color: "#D97706" },
  { name: "Python", pct: 16, bytes: "492 KB", color: "#10B981" },
  { name: "CSS / Other", pct: 10, bytes: "308 KB", color: "#94A3B8" },
];

const SIGNALS = [
  {
    id: "cadence",
    num: "01",
    title: "Commit Cadence",
    short: "Active coding days, rolling weekly momentum & streaks.",
    icon: GitCommit,
    description:
      "Tracks active coding days, rolling weekly momentum, and streak consistency across your public contribution timeline.",
    footerLeft: "12-week rolling window",
    footerRight: "Public contribution events",
  },
  {
    id: "prs",
    num: "02",
    title: "PR Merge Ratios",
    short: "Merged vs. open and closed shipping throughput.",
    icon: GitPullRequest,
    description:
      "Distinguishes merged contributions from open or closed pull requests so you can track real shipping throughput across repos.",
    footerLeft: "Author PR distribution",
    footerRight: "Public repositories only",
  },
  {
    id: "languages",
    num: "03",
    title: "Language Bytes",
    short: "Weighted byte totals from GitHub's Languages API.",
    icon: Code2,
    description:
      "Weighted directly from GitHub's Languages API byte totals — reflecting what you actually write instead of naive repo counts.",
    footerLeft: "Source byte weighting",
    footerRight: "3.08 MB illustrative sample",
  },
];

export default function TelemetryShowcaseSection() {
  const [activeId, setActiveId] = useState("cadence");
  const active = SIGNALS.find((s) => s.id === activeId) || SIGNALS[0];
  const ActiveIcon = active.icon;

  return (
    <section className="bg-white border-b border-stone-200/80 px-6 sm:px-10 lg:px-12 py-16 sm:py-22">
      <div className="max-w-6xl mx-auto">
        <div className="max-w-2xl mb-10">
          <SectionEyebrow dotColor="#10B981" className="mb-3">
            Developer Telemetry
          </SectionEyebrow>
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111317]">
            Signals built for engineers
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#525866] leading-relaxed">
            No generic repo counts. CodeLens turns public GitHub metadata into
            concrete consistency, review, and language-byte distributions.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 rounded-none border border-stone-200/90 bg-white">
          {/* Master selector column */}
          <div
            role="group"
            aria-label="Select telemetry signal specimen"
            className="lg:col-span-5 divide-y divide-stone-200/90 border-b lg:border-b-0 lg:border-r border-stone-200/90"
          >
            {SIGNALS.map((signal) => {
              const isSelected = signal.id === activeId;
              const Icon = signal.icon;
              return (
                <button
                  key={signal.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setActiveId(signal.id)}
                  className={`relative w-full text-left p-6 sm:p-7 flex items-start gap-4 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#10B981] ${
                    isSelected
                      ? "bg-[#FAF9F6]"
                      : "bg-white hover:bg-[#FAF9F6]/60"
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="gh-telemetry-rail"
                      transition={{ type: "spring", stiffness: 460, damping: 36 }}
                      className="absolute inset-y-0 left-0 w-[3px] bg-[#047857]"
                    />
                  )}
                  <span
                    className={`font-mono text-xs font-bold tabular-nums pt-1 shrink-0 ${
                      isSelected ? "text-[#047857]" : "text-[#6E7685]"
                    }`}
                  >
                    {signal.num}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2.5 mb-1.5">
                      <Icon
                        size={16}
                        strokeWidth={2}
                        className={isSelected ? "text-[#047857]" : "text-[#6E7685]"}
                      />
                      <span
                        className={`font-display text-base font-bold tracking-tight ${
                          isSelected ? "text-[#111317]" : "text-[#334155]"
                        }`}
                      >
                        {signal.title}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-[#525866] leading-relaxed">
                      {signal.short}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Detail specimen frame */}
          <div className="lg:col-span-7 bg-[#FAF9F6] p-6 sm:p-8 flex flex-col">
            <AnimatePresence mode="wait">
              <motion.div
                key={active.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
                className="flex flex-col h-full rounded-none border border-stone-200/90 bg-white p-6"
              >
                <div className="flex items-start justify-between gap-4 pb-5 mb-6 border-b border-stone-200/90">
                  <div className="flex items-start gap-3.5">
                    <div className="w-10 h-10 rounded-none bg-[#ECFDF5] border border-[#A7F3D0] flex items-center justify-center text-[#047857] shrink-0">
                      <ActiveIcon size={19} strokeWidth={2} />
                    </div>
                    <div>
                      <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#047857]">
                        Specimen {active.num} / 03
                      </p>
                      <h3 className="font-display text-xl font-bold text-[#111317] mt-0.5">
                        {active.title}
                      </h3>
                    </div>
                  </div>
                  <span className="shrink-0 font-mono text-[11px] font-semibold text-[#047857] bg-[#ECFDF5] border border-[#A7F3D0] rounded-none px-2.5 py-1">
                    Illustrative
                  </span>
                </div>

                <p className="text-sm text-[#525866] leading-relaxed mb-7">
                  {active.description}
                </p>

                <div className="mt-auto rounded-none border border-[#E5E0D5] bg-[#FAF9F6] p-5">
                  {active.id === "cadence" && (
                    <div>
                      <div
                        className="h-36 flex items-end justify-between gap-2"
                        aria-hidden="true"
                      >
                        {CADENCE_BARS.map((h, i) => (
                          <div
                            key={i}
                            className="flex-1 h-full flex flex-col justify-end"
                          >
                            <span
                              className="w-full rounded-none transition-all"
                              style={{
                                height: `${h}%`,
                                backgroundColor:
                                  h > 70 ? "#047857" : h > 45 ? "#10B981" : "#A7F3D0",
                              }}
                            />
                          </div>
                        ))}
                      </div>
                      <div className="mt-3 pt-3 border-t border-[#E5E0D5] flex items-center justify-between text-[11px] font-mono text-[#6E7685]">
                        <span>W1</span>
                        <span>W4</span>
                        <span>W8</span>
                        <span>W12</span>
                      </div>
                    </div>
                  )}

                  {active.id === "prs" && (
                    <div className="space-y-4">
                      {PR_ROWS.map((row) => (
                        <div key={row.label} className="space-y-1.5">
                          <div className="flex items-center justify-between gap-3 text-xs">
                            <span className="font-mono font-semibold text-[#111317]">
                              {row.label}
                              <span className="ml-2 font-sans font-normal text-[#6E7685]">
                                {row.note}
                              </span>
                            </span>
                            <span className="font-mono font-bold text-[#111317] tabular-nums">
                              {row.pct}
                            </span>
                          </div>
                          <div className="h-3 w-full rounded-none bg-white border border-stone-200 overflow-hidden">
                            <div
                              className="h-full rounded-none"
                              style={{ width: row.pct, backgroundColor: row.color }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {active.id === "languages" && (
                    <div className="space-y-5">
                      <div className="h-5 w-full rounded-none overflow-hidden flex border border-stone-200">
                        {LANGUAGE_BYTES.map((lang) => (
                          <div
                            key={lang.name}
                            style={{ width: `${lang.pct}%`, backgroundColor: lang.color }}
                            className="h-full"
                          />
                        ))}
                      </div>
                      <div className="divide-y divide-[#E5E0D5] border-t border-b border-[#E5E0D5]">
                        {LANGUAGE_BYTES.map((lang) => (
                          <div
                            key={lang.name}
                            className="py-2.5 flex items-center justify-between gap-3 text-xs"
                          >
                            <span className="inline-flex items-center gap-2 font-medium text-[#111317]">
                              <span
                                className="w-2.5 h-2.5 rounded-full shrink-0"
                                style={{ backgroundColor: lang.color }}
                              />
                              {lang.name}
                            </span>
                            <span className="font-mono text-[#6E7685] tabular-nums">
                              {lang.bytes} ·{" "}
                              <strong className="text-[#111317]">{lang.pct}%</strong>
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="mt-4 pt-3 flex items-center justify-between text-[11px] font-mono text-[#6E7685]">
                  <span>{active.footerLeft}</span>
                  <span>{active.footerRight}</span>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
