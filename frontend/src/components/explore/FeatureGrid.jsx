import { useState } from "react";
import { Link } from "react-router-dom";
import { Activity, GitBranch, Sparkles, Code2, ArrowRight } from "lucide-react";
import { SectionEyebrow } from "../ui/Primitives";

const FEATURES = [
  {
    index: "01",
    to: "/codeforces",
    icon: Activity,
    iconWrap: "bg-[#EFF6FF] border border-[#BFDBFE] text-[#1D4ED8]",
    label: "Codeforces",
    labelColor: "#2563EB",
    accentBar: "#2563EB",
    title: "Codeforces Telemetry",
    description:
      "Inspect your rating curve, submission verdicts, problem difficulty spread, and tag coverage directly from the public Codeforces API.",
    cta: "Open analytics",
  },
  {
    index: "02",
    to: "/github",
    icon: GitBranch,
    iconWrap: "bg-[#ECFDF5] border border-[#A7F3D0] text-[#047857]",
    label: "GitHub",
    labelColor: "#059669",
    accentBar: "#10B981",
    title: "GitHub Intelligence",
    description:
      "Follow commit cadence, repository languages, and public contribution streaks through a minimal read-only GitHub OAuth connection.",
    cta: "Inspect activity",
  },
  {
    index: "03",
    to: "/apex-ai",
    icon: Sparkles,
    iconWrap: "bg-[#FFF1EC] border border-[#FCD9CC] text-[#C2410C]",
    label: "APEX AI",
    labelColor: "#F15A29",
    accentBar: "#F15A29",
    title: "APEX AI Coaching",
    description:
      "Turn real performance gaps and recent coding activity into structured, time-boxed practice milestones powered by Google Gemini.",
    cta: "Launch APEX",
  },
  {
    index: "04",
    to: "/practice",
    icon: Code2,
    iconWrap: "bg-[#FEF7E0] border border-[#FDE68A] text-[#B45309]",
    label: "Practice",
    labelColor: "#D97706",
    accentBar: "#D97706",
    title: "Practice Arena",
    description:
      "Filter the live Codeforces problemset by rating bands and topic tags, jump in with Surprise Me, and open problems straight on Codeforces.",
    cta: "Browse problemset",
  },
];

export default function FeatureGrid() {
  const [activeIdx, setActiveIdx] = useState(0);

  return (
    <div className="w-full">
      <div className="max-w-2xl mb-10">
        <SectionEyebrow dotColor="#2563EB" className="mb-2.5">
          What is inside
        </SectionEyebrow>
        <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-[#111317] leading-tight">
          Four connected surfaces,{" "}
          <span className="font-bold text-[#525866]">zero clutter.</span>
        </h2>
      </div>

      {/* Interactive Expanding Spines — flush 0px architectural band */}
      <div
        className="w-full border border-stone-200/90 bg-white flex flex-col lg:flex-row divide-y lg:divide-y-0 lg:divide-x divide-stone-200/90 lg:min-h-[300px]"
      >
        {FEATURES.map((item, idx) => {
          const Icon = item.icon;
          const isActive = idx === activeIdx;

          return (
            <Link
              key={item.title}
              to={item.to}
              data-active={isActive ? "true" : "false"}
              onMouseEnter={() => setActiveIdx(idx)}
              onFocus={() => setActiveIdx(idx)}
              onClick={() => setActiveIdx(idx)}
              className={`group relative rounded-none flex flex-col justify-between p-5 sm:p-6 overflow-hidden transition-[flex-grow,background-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#111317] ${
                isActive
                  ? "bg-white lg:flex-[2.2]"
                  : "bg-[#FAF9F6] hover:bg-white lg:flex-[1]"
              }`}
            >
              {/* Top row: index + icon */}
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-xs font-semibold tabular-nums text-[#6E7685]">
                    {item.index}
                  </span>
                  <span
                    className={`font-mono text-[11px] font-semibold uppercase tracking-[0.12em] ${
                      isActive ? "inline" : "inline lg:hidden"
                    }`}
                    style={{ color: item.labelColor }}
                  >
                    {item.label}
                  </span>
                </div>

                <div
                  className={`w-9 h-9 rounded-none flex items-center justify-center shrink-0 transition-colors ${item.iconWrap}`}
                >
                  <Icon className="w-4 h-4" />
                </div>
              </div>

              {/* Collapsed desktop spine label */}
              <div
                className={`hidden ${
                  isActive ? "lg:hidden" : "lg:flex"
                } flex-1 flex-col justify-end pt-8 min-w-0`}
              >
                <span
                  className="w-1.5 h-1.5 rounded-full mb-3 shrink-0"
                  style={{ backgroundColor: item.accentBar }}
                  aria-hidden="true"
                />
                <span className="font-display text-base font-bold tracking-tight text-[#111317] whitespace-nowrap">
                  {item.label}
                </span>
                <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#6E7685] mt-1">
                  Inspect →
                </span>
              </div>

              {/* Expanded content (always shown on mobile/tablet; revealed when active on desktop) */}
              <div
                className={`${
                  isActive ? "flex" : "flex lg:hidden"
                } flex-col justify-end pt-8 lg:pt-12 max-w-md`}
              >
                <div className="flex items-center gap-2 mb-2">
                  <span
                    className="w-1.5 h-1.5 rounded-full shrink-0"
                    style={{ backgroundColor: item.accentBar }}
                    aria-hidden="true"
                  />
                  <span
                    className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em]"
                    style={{ color: item.labelColor }}
                  >
                    Surface {item.index}
                  </span>
                </div>

                <h3 className="font-display text-xl sm:text-2xl font-bold text-[#111317] tracking-tight mb-2.5">
                  {item.title}
                </h3>

                <p className="text-sm text-[#525866] leading-relaxed mb-6">
                  {item.description}
                </p>

                <div className="mt-auto inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.08em] text-[#111317] group-hover:text-[#F15A29] transition-colors">
                  <span>{item.cta}</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none" />
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
