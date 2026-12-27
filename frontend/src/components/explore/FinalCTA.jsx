import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Button, SectionEyebrow } from "../ui/Primitives";
import CausticSilkPlate from "../plates/CausticSilkPlate";
import { MagneticButton } from "../plates/TactilePrimitives";

export default function FinalCTA() {
  return (
    <CausticSilkPlate
      theme="obsidian-gold"
      className="mt-6 rounded-none border border-white/10 p-7 sm:p-10 plate-shadow-lg"
    >
      <div
        className="pointer-events-none absolute -inset-7 sm:-inset-10 bg-[radial-gradient(ellipse_75%_85%_at_25%_50%,rgba(14,13,12,0.58)_0%,rgba(14,13,12,0.18)_72%,transparent_100%)]"
        aria-hidden="true"
      />

      <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
        <div className="max-w-2xl">
          <SectionEyebrow dotColor="#D97706" dark className="mb-2.5">
            Get started
          </SectionEyebrow>
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white leading-tight">
            Stop guessing.{" "}
            <span className="font-bold text-[#FDE68A]">
              Start measuring.
            </span>
          </h2>
          <p className="mt-3 text-sm sm:text-[15px] text-slate-300 leading-relaxed">
            Create a free account, connect your Codeforces handle or GitHub
            profile, and bring your coding activity into one calm workspace.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
          <MagneticButton>
            <Button
              as={Link}
              to="/signup"
              variant="coral"
              size="lg"
              className="w-full sm:w-auto"
            >
              Create your account
              <ArrowRight className="w-4 h-4" />
            </Button>
          </MagneticButton>
          <Button as={Link} to="/apex-ai" variant="ink-ghost" size="lg">
            Meet APEX AI
          </Button>
        </div>
      </div>
    </CausticSilkPlate>
  );
}
