import { Link } from "react-router-dom";
import { ArrowRight, ShieldCheck, KeyRound, EyeOff, Unlink } from "lucide-react";
import { SectionEyebrow } from "../ui/Primitives";
import GlyphFieldPlate from "../plates/GlyphFieldPlate";
import { MagneticButton } from "../plates/TactilePrimitives";

const OAUTH_SPECS = [
  {
    icon: KeyRound,
    value: "read:user + user:email",
    label: "Exact OAuth 2.0 scopes requested at authorization",
  },
  {
    icon: EyeOff,
    value: "Zero write permissions",
    label: "No push access, no private code reads, no org admin",
  },
  {
    icon: Unlink,
    value: "Instant revocation",
    label: "Disconnect in CodeLens or revoke inside GitHub Settings",
  },
];

export default function HeroSection() {
  return (
    <GlyphFieldPlate
      theme="botanical"
      className="rounded-none border-b border-emerald-950"
    >
      <section className="max-w-6xl mx-auto px-6 sm:px-10 lg:px-12 py-16 sm:py-24 text-white">
        <div className="flex flex-wrap items-center gap-3 mb-6">
          <SectionEyebrow dark dotColor="#C9A46B">
            Integration
          </SectionEyebrow>
          <span className="inline-flex items-center gap-1.5 rounded-none border border-emerald-300/25 bg-emerald-950/60 px-3 py-0.5 text-[11px] font-semibold tracking-wide text-emerald-100">
            <ShieldCheck size={12} strokeWidth={2.2} className="text-[#C9A46B]" />
            Official OAuth 2.0 · Read-only
          </span>
        </div>

        <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.06] text-white max-w-4xl">
          GitHub{" "}
          <span className="text-[#E5C992]">engineering telemetry</span>
        </h1>

        <p className="mt-5 text-base sm:text-lg text-emerald-100/80 max-w-2xl leading-relaxed">
          Authorize CodeLens through GitHub&apos;s official read-only OAuth flow
          to surface commit cadence, pull request merge ratios, and real
          byte-weighted language breakdowns — without touching your source code.
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <MagneticButton>
            <Link
              to="/account-center"
              className="inline-flex items-center justify-center gap-2 rounded-none bg-white px-6 py-3 text-sm font-semibold text-[#062C22] shadow-sm transition-all duration-150 hover:bg-emerald-50 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A46B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#062C22]"
            >
              Connect GitHub
              <ArrowRight className="h-4 w-4" />
            </Link>
          </MagneticButton>
          <Link
            to="/signup"
            className="inline-flex items-center justify-center gap-2 rounded-none border border-emerald-200/25 bg-white/[0.06] px-6 py-3 text-sm font-semibold text-white transition-all duration-150 hover:bg-white/[0.12] hover:border-emerald-200/40 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A46B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#062C22]"
          >
            Create Account
          </Link>
        </div>

        <div className="mt-12 rounded-none border border-emerald-300/20 bg-[#0B3A2E]/85 backdrop-blur-sm grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-emerald-300/20">
          {OAUTH_SPECS.map((spec) => {
            const Icon = spec.icon;
            return (
              <div
                key={spec.value}
                className="p-5 sm:p-6 flex items-start gap-3.5"
              >
                <div className="w-9 h-9 rounded-none bg-emerald-950/80 border border-emerald-400/20 flex items-center justify-center text-[#E5C992] shrink-0">
                  <Icon size={18} strokeWidth={2} />
                </div>
                <div className="min-w-0">
                  <p className="font-mono text-sm font-bold text-white leading-snug">
                    {spec.value}
                  </p>
                  <p className="mt-1 text-xs text-emerald-100/70 leading-relaxed">
                    {spec.label}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </GlyphFieldPlate>
  );
}
