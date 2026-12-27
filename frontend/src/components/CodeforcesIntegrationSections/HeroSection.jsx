import { Link } from "react-router-dom";
import { ArrowRight, Code2, ShieldCheck, Activity, Layers } from "lucide-react";
import { Badge, Button, SectionEyebrow } from "../ui/Primitives";
import MagneticMatrixPlate from "../plates/MagneticMatrixPlate";
import { MagneticButton } from "../plates/TactilePrimitives";

const HONEST_SPECS = [
  {
    icon: Code2,
    value: "Official CF REST API",
    label: "Queries public user.info, user.rating & user.status endpoints",
  },
  {
    icon: Layers,
    value: "11 Official Rank Tiers",
    label: "Unrated through Legendary Grandmaster rating brackets",
  },
  {
    icon: Activity,
    value: "Real-Time Rating & Verdict Sync",
    label: "On-demand contest deltas, submission verdicts & tag telemetry",
  },
];

export default function HeroSection() {
  return (
    <MagneticMatrixPlate
      theme="cobalt-light"
      className="rounded-none border-b border-stone-200/80"
    >
      <section className="max-w-6xl mx-auto px-6 sm:px-10 lg:px-12 py-16 sm:py-24">
        <div className="flex flex-wrap items-center gap-3 mb-6">
          <SectionEyebrow dotColor="#2563EB">Integration</SectionEyebrow>
          <Badge tone="cobalt">
            <ShieldCheck size={12} strokeWidth={2.2} />
            Public API · Read-only
          </Badge>
        </div>

        <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.06] text-[#111317] max-w-4xl">
          Codeforces{" "}
          <span className="text-[#2563EB]">connected to CodeLens</span>
        </h1>

        <p className="mt-5 text-base sm:text-lg text-[#525866] max-w-2xl leading-relaxed">
          Verify handle ownership with a one-time profile token and turn your
          public competitive programming history into structured rating curves,
          verdict ratios, and topic mastery diagnostics.
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <MagneticButton>
            <Button as={Link} to="/codeforces" variant="primary" size="lg">
              Connect Codeforces
              <ArrowRight className="h-4 w-4" />
            </Button>
          </MagneticButton>
          <Button as={Link} to="/contests/codeforces" variant="secondary" size="lg">
            View Live Contests
          </Button>
        </div>

        <div className="mt-12 rounded-none border border-stone-200/90 bg-white/92 backdrop-blur-sm grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-stone-200/90">
          {HONEST_SPECS.map((spec) => {
            const Icon = spec.icon;
            return (
              <div
                key={spec.value}
                className="p-5 sm:p-6 flex items-start gap-3.5"
              >
                <div className="w-9 h-9 rounded-none bg-[#EFF6FF] border border-[#BFDBFE] flex items-center justify-center text-[#2563EB] shrink-0">
                  <Icon size={18} strokeWidth={2} />
                </div>
                <div className="min-w-0">
                  <p className="font-display text-sm font-bold text-[#111317] leading-snug">
                    {spec.value}
                  </p>
                  <p className="mt-1 text-xs text-[#525866] leading-relaxed">
                    {spec.label}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </MagneticMatrixPlate>
  );
}
