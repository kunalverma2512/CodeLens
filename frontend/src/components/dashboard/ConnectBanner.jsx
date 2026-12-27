import { Link } from "react-router-dom";
import { ArrowRight, Radio } from "lucide-react";
import { Button, SectionEyebrow } from "../ui/Primitives";
import DitherMistPlate from "../plates/DitherMistPlate";

/**
 * Obsidian Ember banner shown on the Command Center when Codeforces is not linked.
 * Props:
 *   onConnect — optional callback to open the VerifyModal directly
 */
export default function ConnectBanner({ onConnect }) {
  return (
    <DitherMistPlate
      palette="obsidian-ember"
      className="w-full rounded-none text-slate-50 border border-white/10 plate-shadow-lg"
    >
      <div className="p-7 sm:p-10 lg:p-12 flex flex-col lg:flex-row lg:items-center gap-8 lg:gap-10">
        {/* Left — Copy & CTA */}
        <div className="flex-1 min-w-0 space-y-4">
          <SectionEyebrow dark dotColor="#F15A29">
            Action required
          </SectionEyebrow>

          <h2 className="font-display text-2xl sm:text-3xl lg:text-[34px] font-semibold tracking-tight leading-tight text-white">
            Connect your Codeforces handle
          </h2>

          <p className="text-sm sm:text-[15px] leading-relaxed text-slate-200 max-w-xl">
            Link your competitive programming profile to unlock rating history,
            topic mastery, daily streak tracking, and APEX growth briefings
            tailored to your contests.
          </p>

          <div className="pt-2">
            {onConnect ? (
              <Button
                variant="coral"
                size="lg"
                onClick={onConnect}
                className="group/cta"
              >
                Connect Codeforces
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover/cta:translate-x-1" />
              </Button>
            ) : (
              <Button
                as={Link}
                to="/codeforces"
                variant="coral"
                size="lg"
                className="group/cta"
              >
                Connect Codeforces
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover/cta:translate-x-1" />
              </Button>
            )}
          </div>
        </div>

        {/* Fixed vertical divider */}
        <div
          aria-hidden="true"
          className="hidden lg:block self-stretch w-px bg-white/15 shrink-0"
        />

        {/* Right — Dark-Native Translucent Optical-Ring Telemetry Badge */}
        <div className="flex items-center justify-center lg:justify-end shrink-0">
          <div className="relative w-full max-w-[260px] sm:w-[248px] rounded-none bg-white/[0.04] backdrop-blur-sm border border-white/10 p-6 flex flex-col items-center text-center gap-4">
            <div className="relative w-28 h-28 flex items-center justify-center">
              {/* Concentric architectural reticle frames */}
              <span
                aria-hidden="true"
                className="absolute inset-0 rounded-none border border-white/10"
              />
              <span
                aria-hidden="true"
                className="absolute inset-3 rounded-none border border-dashed border-white/20"
              />
              <span
                aria-hidden="true"
                className="absolute inset-6 rounded-none border border-[#60A5FA]/35 bg-[#2563EB]/10"
              />
              {/* Orbital signal LED dots */}
              <span
                aria-hidden="true"
                className="absolute -top-1 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-[#F15A29] shadow-[0_0_10px_#F15A29]"
              />
              <span
                aria-hidden="true"
                className="absolute bottom-2 -right-1 w-2 h-2 rounded-full bg-[#34D399]"
              />
              <span
                aria-hidden="true"
                className="absolute top-1/2 -left-1 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-[#60A5FA]"
              />
              {/* Core receiver icon */}
              <div className="relative z-10 w-10 h-10 rounded-none bg-white/10 border border-white/20 flex items-center justify-center">
                <Radio className="w-4 h-4 text-white" />
              </div>
            </div>

            <div className="space-y-1">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-white">
                CF Signal Link
              </p>
              <p className="text-[11px] text-slate-300/85">
                Public ratings · Contests · Streaks
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-1.5 pt-2 border-t border-white/10 w-full">
              {["Rating", "Tags", "Heatmap"].map((label) => (
                <span
                  key={label}
                  className="font-mono text-[10px] font-medium text-slate-200/90 bg-white/[0.06] border border-white/10 rounded-none px-2 py-0.5"
                >
                  {label}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </DitherMistPlate>
  );
}
