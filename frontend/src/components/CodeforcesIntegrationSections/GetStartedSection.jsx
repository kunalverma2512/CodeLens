import { Link } from "react-router-dom";
import { ArrowRight, TrendingUp, BarChart2, Flame, Trophy } from "lucide-react";
import { Button, SectionEyebrow } from "../ui/Primitives";
import { MagneticButton, SpotlightCard } from "../plates/TactilePrimitives";

const MODULES = [
  { icon: TrendingUp, label: "Rating Curve", desc: "Per-contest delta & peak tier" },
  { icon: BarChart2, label: "Verdict Split", desc: "AC, WA, TLE & RE breakdown" },
  { icon: Flame, label: "Solve Streaks", desc: "Daily cadence & problem ratings" },
  { icon: Trophy, label: "Live Contests", desc: "Division filters & reminders" },
];

export default function GetStartedSection() {
  return (
    <section className="bg-white px-6 sm:px-10 lg:px-12 py-16 sm:py-22">
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6">
          <SectionEyebrow dotColor="#2563EB" className="mb-3">
            Ready to Sync
          </SectionEyebrow>
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111317] mb-4">
            Link your handle in under two minutes
          </h2>
          <p className="text-sm sm:text-base text-[#525866] leading-relaxed mb-7 max-w-xl">
            Open the Codeforces dashboard in CodeLens, verify your handle with
            the temporary code, and unlock structured contest and submission
            analytics immediately.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <MagneticButton>
              <Button as={Link} to="/codeforces" variant="primary" size="lg">
                Connect Codeforces
                <ArrowRight className="h-4 w-4" />
              </Button>
            </MagneticButton>
            <Button as={Link} to="/signup" variant="secondary" size="lg">
              Create Account
            </Button>
          </div>
        </div>

        <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-px bg-stone-200/90 border border-stone-200/90">
          {MODULES.map((mod) => {
            const Icon = mod.icon;
            return (
              <SpotlightCard
                key={mod.label}
                variant="paper"
                accent="cobalt"
                className="p-5 !border-0"
              >
                <div className="w-9 h-9 rounded-none bg-white border border-stone-200 flex items-center justify-center text-[#2563EB] mb-3">
                  <Icon size={18} strokeWidth={2} />
                </div>
                <p className="font-display text-sm font-bold text-[#111317]">
                  {mod.label}
                </p>
                <p className="mt-1 text-xs text-[#525866]">{mod.desc}</p>
              </SpotlightCard>
            );
          })}
        </div>
      </div>
    </section>
  );
}
