import { Link } from "react-router-dom";
import { ArrowRight, Compass } from "lucide-react";
import { Button, Plate, SectionEyebrow } from "../ui/Primitives";
import OpticalRayPlate from "../plates/OpticalRayPlate";
import { MagneticButton } from "../plates/TactilePrimitives";
import { TelemetryOrbitSpot } from "../illustrations/CodeLensArt";

export default function ExploreHero() {
  return (
    <section className="border-b border-stone-200/80 bg-white">
      <OpticalRayPlate theme="paper" origin={[0.5, 0.85]} rayCount={48}>
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_68%_64%_at_28%_44%,rgba(255,255,255,0.95)_0%,rgba(255,255,255,0.68)_58%,transparent_100%)]"
          aria-hidden="true"
        />

        <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8 py-14 sm:py-20 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-7">
              <SectionEyebrow dotColor="#F15A29" className="mb-4">
                Platform tour
              </SectionEyebrow>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#111317] leading-[1.08]">
                One workspace for your{" "}
                <span className="font-bold text-[#F15A29]">
                  engineering arc.
                </span>
              </h1>

              <p className="mt-5 max-w-xl text-base sm:text-lg text-[#525866] leading-relaxed">
                CodeLens brings together Codeforces telemetry, public GitHub
                activity, interactive algorithm simulation, and context-aware
                coaching so you can spend less time guessing and more time building.
              </p>

              <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <MagneticButton>
                  <Button
                    as={Link}
                    to="/signup"
                    variant="coral"
                    size="lg"
                    className="w-full sm:w-auto"
                  >
                    Create free account
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </MagneticButton>
                <Button
                  as="a"
                  href="#architecture"
                  variant="secondary"
                  size="lg"
                >
                  <Compass className="w-4 h-4 text-[#525866]" />
                  How it works
                </Button>
              </div>
            </div>

            <div className="lg:col-span-5 flex justify-center lg:justify-end">
              <Plate
                variant="paper"
                padding="md"
                className="w-full max-w-sm flex flex-col items-center gap-4"
              >
                <TelemetryOrbitSpot className="w-full max-w-[260px] h-auto" />
                <div className="w-full pt-3 border-t border-[#E5E0D5] flex items-center justify-between text-xs text-[#525866]">
                  <span className="font-medium text-[#111317]">
                    Signal pipeline
                  </span>
                  <span className="font-mono">CF + GitHub → APEX</span>
                </div>
              </Plate>
            </div>
          </div>
        </div>
      </OpticalRayPlate>
    </section>
  );
}
