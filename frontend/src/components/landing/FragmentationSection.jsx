// eslint-disable-next-line no-unused-vars -- used via <motion.div>
import { motion } from "framer-motion";
import { Check, Activity } from "lucide-react";
import { SectionEyebrow } from "../ui/Primitives";
import FlowFieldStreamPlate from "../plates/FlowFieldStreamPlate";
import { SpotlightCard } from "../plates/TactilePrimitives";
import { ParallaxLayer, ParallaxStage } from "../plates/ParallaxStage";

const SOURCE_NODES = [
  {
    source: "Codeforces",
    metric: "1,482 rating",
    detail: "Strong contests, silent on shipped work",
    dot: "#2563EB",
    accent: "cobalt",
    traceY: 50,
  },
  {
    source: "GitHub",
    metric: "348 commits",
    detail: "Steady PR pace, blind to weak tags",
    dot: "#10B981",
    accent: "emerald",
    traceY: 146,
  },
  {
    source: "Contests",
    metric: "Div. 2 in 4h",
    detail: "No readiness check against fatigue",
    dot: "#F15A29",
    accent: "coral",
    traceY: 242,
  },
  {
    source: "Practice",
    metric: "DP 0.24",
    detail: "Last solved 19 days ago · fading",
    dot: "#D97706",
    accent: "amber",
    traceY: 338,
  },
];

const UNIFIED_OUTCOMES = [
  {
    lead: "Detects decaying DP",
    rest: "before contest day.",
  },
  {
    lead: "Balances contest rating",
    rest: "with shipped PRs.",
  },
  {
    lead: "Generates concrete Day 1–3 milestones",
    rest: "via APEX.",
  },
];

export default function FragmentationSection() {
  return (
    <section className="bg-white">
      <div className="max-w-7xl mx-auto lg:border-x lg:border-stone-200/70 px-4 sm:px-6 lg:px-10 py-20 sm:py-28">
        {/* Header — Apple-style scannable two-tone highlight prose */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-3xl mb-12 sm:mb-16"
        >
          <SectionEyebrow dotColor="#F15A29" className="mb-4">
            Signal Convergence
          </SectionEyebrow>
          <h2 className="font-display font-bold tracking-[-0.03em] text-[#111317] text-3xl sm:text-4xl lg:text-[46px] leading-[1.08]">
            Scattered tabs hide{" "}
            <span className="text-[#F15A29]">what actually matters.</span>
          </h2>
          <p className="mt-5 text-[16px] sm:text-[18px] leading-[1.6] text-[#6E7685] max-w-[60ch]">
            A{" "}
            <span className="text-[#111317] font-medium">
              rising contest rating
            </span>{" "}
            can mask an empty commit graph. Active{" "}
            <span className="text-[#111317] font-medium">
              open-source shipping
            </span>{" "}
            can hide fading DP fundamentals. CodeLens wires every live stream
            into{" "}
            <span className="text-[#111317] font-medium">
              one readable picture
            </span>
            .
          </p>
        </motion.div>

        {/* Parallax showcase: gossamer curl-noise flow streams carrying cursor-lit SpotlightCard nodes */}
        <ParallaxStage className="relative">
          <FlowFieldStreamPlate
            theme="paper-wind"
            className="rounded-none border border-stone-200/90 py-8 sm:py-10 lg:py-14 px-5 sm:px-8 lg:px-12"
          >
            {/* Foreground physically wired nodes drifting gently ahead */}
            <ParallaxLayer speed={0.11} className="relative z-10 overflow-visible">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-0 items-stretch">
                {/* Left: 4 isolated source nodes */}
                <div className="lg:col-span-5 flex flex-col justify-between gap-3.5">
                  {SOURCE_NODES.map((node, index) => (
                    <motion.div
                      key={node.source}
                      initial={{ opacity: 0, x: -12 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{
                        duration: 0.45,
                        delay: index * 0.06,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                    >
                      <SpotlightCard
                        variant="white"
                        accent={node.accent}
                        className="px-4 py-3.5 sm:px-5 sm:py-4"
                      >
                        <div className="flex items-center justify-between gap-4">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2.5">
                              <span
                                aria-hidden="true"
                                className="w-2.5 h-2.5 rounded-full shrink-0 ring-4 ring-stone-100"
                                style={{ backgroundColor: node.dot }}
                              />
                              <span className="font-display text-sm font-semibold text-[#111317]">
                                {node.source}
                              </span>
                              <span
                                className="text-stone-300"
                                aria-hidden="true"
                              >
                                ·
                              </span>
                              <span className="font-mono text-xs font-medium text-[#111317] truncate">
                                {node.metric}
                              </span>
                            </div>
                            <p className="mt-1 pl-5 text-xs text-[#6E7685] truncate">
                              {node.detail}
                            </p>
                          </div>

                          {/* Right-edge terminal pin (desktop only) */}
                          <span
                            aria-hidden="true"
                            className="hidden lg:block w-2 h-2 rounded-full border border-stone-300 bg-white shrink-0 transition-colors group-hover:border-[#F15A29]"
                          />
                        </div>
                      </SpotlightCard>
                    </motion.div>
                  ))}
                </div>

                {/* Center Desktop: Orthogonal hairline circuit bus converging 4 traces into 1 trunk */}
                <div
                  aria-hidden="true"
                  className="hidden lg:flex lg:col-span-2 items-center justify-center"
                >
                  <svg
                    viewBox="0 0 120 388"
                    fill="none"
                    preserveAspectRatio="none"
                    className="w-full h-full max-h-[388px] overflow-visible"
                  >
                    {/* 4 individual horizontal traces meeting the vertical bus at x=62 */}
                    {SOURCE_NODES.map((node) => (
                      <g key={node.source}>
                        <path
                          d={`M 0 ${node.traceY} L 62 ${node.traceY}`}
                          stroke="#D6D3CD"
                          strokeWidth="1.25"
                        />
                        <circle
                          cx="4"
                          cy={node.traceY}
                          r="2.5"
                          fill={node.dot}
                        />
                        <circle
                          cx="62"
                          cy={node.traceY}
                          r="3"
                          fill="#FFFFFF"
                          stroke="#9CA3AF"
                          strokeWidth="1.25"
                        />
                      </g>
                    ))}

                    {/* Vertical collector spine */}
                    <line
                      x1="62"
                      y1="50"
                      x2="62"
                      y2="338"
                      stroke="#C7C3BA"
                      strokeWidth="1.25"
                    />

                    {/* Single output trunk line into the Optical Hub */}
                    <line
                      x1="62"
                      y1="194"
                      x2="120"
                      y2="194"
                      stroke="#111317"
                      strokeWidth="1.5"
                    />
                    <circle
                      cx="62"
                      cy="194"
                      r="4.5"
                      fill="#F15A29"
                      stroke="#FFFFFF"
                      strokeWidth="2"
                    />
                    <circle cx="116" cy="194" r="3" fill="#111317" />
                  </svg>
                </div>

                {/* Center Mobile: subtle vertical connecting hairline */}
                <div
                  aria-hidden="true"
                  className="flex lg:hidden flex-col items-center py-2"
                >
                  <div className="w-2 h-2 rounded-full bg-stone-300" />
                  <div className="w-px h-7 bg-stone-300" />
                  <div className="w-2.5 h-2.5 rounded-full bg-[#F15A29] ring-4 ring-white" />
                  <div className="w-px h-7 bg-[#111317]" />
                </div>

                {/* Right: Crisp Obsidian/White CodeLens Optical Hub */}
                <motion.div
                  initial={{ opacity: 0, x: 12 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    duration: 0.5,
                    delay: 0.16,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="lg:col-span-5 flex flex-col justify-center"
                >
                  <div className="rounded-none bg-white border border-stone-200/95 plate-shadow-lg overflow-hidden">
                    {/* Obsidian instrument header */}
                    <div className="bg-[#111317] px-5 py-4 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <span className="w-7 h-7 rounded-none bg-[#F15A29]/20 border border-[#F15A29]/40 flex items-center justify-center">
                          <Activity className="w-3.5 h-3.5 text-[#FF8F6B]" />
                        </span>
                        <div>
                          <p className="font-display text-sm font-semibold text-white leading-tight">
                            CodeLens Optical Hub
                          </p>
                          <p className="font-mono text-[10px] text-slate-400">
                            4 live streams · 1 graph
                          </p>
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1.5 rounded-none bg-white/10 border border-white/15 px-2.5 py-0.5 font-mono text-[10px] text-emerald-300">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
                        SYNCED
                      </span>
                    </div>

                    {/* Unified outcomes */}
                    <div className="p-5 sm:p-6 space-y-4">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6E7685]">
                        Unified outcomes
                      </p>
                      <ul className="space-y-3.5">
                        {UNIFIED_OUTCOMES.map((item) => (
                          <li
                            key={item.lead}
                            className="flex items-start gap-3 text-[14px] leading-snug"
                          >
                            <span className="w-5 h-5 rounded-none bg-[#ECFDF5] border border-[#A7F3D0] flex items-center justify-center shrink-0 mt-0.5">
                              <Check className="w-3 h-3 text-[#047857]" />
                            </span>
                            <span className="text-[#6E7685]">
                              <span className="font-medium text-[#111317]">
                                {item.lead}
                              </span>{" "}
                              {item.rest}
                            </span>
                          </li>
                        ))}
                      </ul>

                      <div className="pt-4 mt-2 border-t border-stone-200/80 flex items-center justify-between text-[11px] font-mono text-[#6E7685]">
                        <span>IN: CF · GH · Contests · Forge</span>
                        <span className="text-[#F15A29] font-semibold">
                          OUT: Roadmap
                        </span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </div>
            </ParallaxLayer>
          </FlowFieldStreamPlate>
        </ParallaxStage>
      </div>
    </section>
  );
}
