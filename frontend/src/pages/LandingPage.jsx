import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
// eslint-disable-next-line no-unused-vars -- used via <motion.div> and <motion.span>
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Compass } from "lucide-react";
import { Button, SectionEyebrow } from "../components/ui/Primitives";
import OpticalRayPlate from "../components/plates/OpticalRayPlate";
import { ParallaxLayer, ParallaxStage } from "../components/plates/ParallaxStage";
import { MagneticButton } from "../components/plates/TactilePrimitives";
import HeroTelemetryDemo from "../components/landing/HeroTelemetryDemo";
import FragmentationSection from "../components/landing/FragmentationSection";
import ArsenalBento from "../components/landing/ArsenalBento";
import DayInLifeSection from "../components/landing/DayInLifeSection";
import ClosingCtaSection from "../components/landing/ClosingCtaSection";

const ROLES = ["coder", "engineer", "builder", "problem solver"];

const TRUST_ITEMS = [
  "Open Source · MIT License",
  "Real API telemetry",
  "Zero ads",
];

export default function LandingPage() {
  const location = useLocation();
  const [roleIndex, setRoleIndex] = useState(0);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  useEffect(() => {
    const timer = setInterval(() => {
      setRoleIndex((prev) => (prev + 1) % ROLES.length);
    }, 2800);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="min-h-screen bg-white text-[#111317] font-sans overflow-x-clip">
      {/* ───── ACT I: QUIET OPTICAL ARRIVAL ───── */}
      <section className="relative bg-white border-b border-stone-200/80">
        <OpticalRayPlate
          theme="paper"
          origin={[0.74, 0.48]}
          rayCount={64}
          className="min-h-[calc(100svh-var(--nav-height))] flex items-center bg-white"
        >
          {/* Readability scrim behind left editorial copy so solid multi-color rays burst vibrantly on the open canvas */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 w-full lg:w-[60%]"
            style={{
              background:
                "radial-gradient(ellipse 88% 78% at 24% 50%, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.78) 52%, rgba(255,255,255,0) 100%)",
            }}
          />

          <ParallaxStage className="relative z-10 w-full max-w-7xl mx-auto lg:border-x lg:border-stone-200/70 px-4 sm:px-6 lg:px-10 py-14 sm:py-18 lg:py-20 min-h-[calc(100svh-var(--nav-height))] flex items-center">
            <div className="w-full grid grid-cols-1 lg:grid-cols-[1.08fr_0.92fr] gap-12 lg:gap-14 items-center">
              {/* Left column: Editorial headline, two-tone value prop, CTAs, trust */}
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                className="max-w-2xl"
              >
                <SectionEyebrow dotColor="#F15A29" className="mb-5">
                  Developer Intelligence Platform
                </SectionEyebrow>

                <h1 className="font-display font-bold tracking-[-0.035em] text-[#111317] text-[clamp(2.25rem,4.3vw,4.25rem)] leading-[1.06]">
                  <span className="block text-[#111317]">Signal, not noise,</span>
                  <span className="block text-[#6E7685]">
                    for every{" "}
                    <span className="inline-grid align-bottom overflow-hidden py-1 -my-1">
                      {/* Invisible widest phrase locks width & height across transitions */}
                      <span
                        aria-hidden="true"
                        className="col-start-1 row-start-1 invisible font-display font-bold tracking-[-0.035em] pr-1 whitespace-nowrap"
                      >
                        problem solver
                      </span>
                      <AnimatePresence mode="wait" initial={false}>
                        <motion.span
                          key={ROLES[roleIndex]}
                          initial={{ y: "60%", opacity: 0 }}
                          animate={{ y: "0%", opacity: 1 }}
                          exit={{ y: "-60%", opacity: 0 }}
                          transition={{
                            duration: 0.32,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                          className="col-start-1 row-start-1 font-display font-bold tracking-[-0.035em] text-[#F15A29] pr-1 whitespace-nowrap"
                        >
                          {ROLES[roleIndex]}
                        </motion.span>
                      </AnimatePresence>
                    </span>
                  </span>
                </h1>

                <p className="mt-6 text-[16px] sm:text-[17.5px] leading-[1.6] text-[#525866] max-w-[52ch]">
                  <span className="font-medium text-[#111317]">
                    One calm instrument for your engineering craft.
                  </span>{" "}
                  CodeLens reads your Codeforces contests, GitHub commits, and
                  skill-decay curves—and turns them into grounded roadmaps.
                </p>

                <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <MagneticButton className="w-full sm:w-auto">
                    <Button
                      as={Link}
                      to="/dashboard"
                      variant="coral"
                      size="lg"
                      className="w-full group"
                    >
                      Open Dashboard
                      <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                    </Button>
                  </MagneticButton>
                  <Button
                    as={Link}
                    to="/explore"
                    variant="secondary"
                    size="lg"
                    className="group"
                  >
                    <Compass className="w-4 h-4 text-[#525866] group-hover:text-[#111317] transition-colors" />
                    Explore platform
                  </Button>
                </div>

                <ul className="mt-8 pt-6 border-t border-stone-200/80 flex flex-wrap items-center gap-x-6 gap-y-2.5 text-xs font-medium text-[#525866]">
                  {TRUST_ITEMS.map((item) => (
                    <li key={item} className="inline-flex items-center gap-2">
                      <span
                        aria-hidden="true"
                        className="w-1.5 h-1.5 rounded-full bg-[#10B981]"
                      />
                      {item}
                    </li>
                  ))}
                </ul>
              </motion.div>

              {/* Right column: Foreground Parallax telemetry preview gliding gently over optical rays */}
              <ParallaxLayer speed={0.14} className="w-full">
                <motion.div
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.65,
                    delay: 0.1,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="w-full"
                >
                  <HeroTelemetryDemo />
                </motion.div>
              </ParallaxLayer>
            </div>
          </ParallaxStage>
        </OpticalRayPlate>
      </section>

      {/* ───── ACT II: WIRED SIGNAL CONVERGENCE ───── */}
      <FragmentationSection />

      {/* ───── ACT III: PINNED STACKING INSTRUMENT PLATES ───── */}
      <ArsenalBento />

      {/* ───── ACT IV: A DAY IN THE LIFE ───── */}
      <DayInLifeSection />

      {/* ───── ACT V: OBSIDIAN EMBER FOCAL CLOSING ───── */}
      <ClosingCtaSection />
    </div>
  );
}
