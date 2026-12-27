import { Link } from "react-router-dom";
// eslint-disable-next-line no-unused-vars -- used via <motion.div>
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Button, SectionEyebrow } from "../ui/Primitives";
import OpticalRayPlate from "../plates/OpticalRayPlate";
import { MagneticButton } from "../plates/TactilePrimitives";

export default function ClosingCtaSection() {
  return (
    <section className="bg-white">
      <div className="max-w-7xl mx-auto lg:border-x lg:border-stone-200/70 px-4 sm:px-6 lg:px-10 py-16 sm:py-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        >
          <OpticalRayPlate
            theme="ember"
            origin={[0.5, 0.95]}
            rayCount={64}
            className="rounded-none border border-white/10 plate-shadow-lg text-center"
          >
            {/* Soft dark editorial scrim behind headline/body so text stays razor sharp over solid multi-color rays */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "radial-gradient(ellipse 72% 66% at 50% 42%, rgba(13,14,18,0.90) 0%, rgba(13,14,18,0.62) 55%, rgba(13,14,18,0.12) 100%)",
              }}
            />

            <div className="relative z-10 max-w-2xl mx-auto px-6 py-16 sm:px-12 sm:py-24 lg:px-16">
              <SectionEyebrow dark dotColor="#F15A29" className="mb-5">
                Ready when you are
              </SectionEyebrow>

              <h2 className="font-display font-bold tracking-[-0.035em] text-white text-3xl sm:text-5xl lg:text-[54px] leading-[1.06]">
                Stop switching tabs.
                <br />
                <span className="text-slate-400">Start growing </span>
                <span className="text-[#FF8F6B]">deliberately.</span>
              </h2>

              <p className="mt-5 text-[15px] sm:text-base leading-relaxed text-slate-300 max-w-xl mx-auto">
                Connect your Codeforces and GitHub handles in under a minute and
                let CodeLens turn raw activity into clear next steps.
              </p>

              <div className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-3.5">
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
                  to="/signup"
                  variant="ink-ghost"
                  size="lg"
                  className="w-full sm:w-auto"
                >
                  Create free account
                </Button>
              </div>

              <p className="mt-7 text-xs text-slate-400">
                Free &amp; open source · MIT License · Zero ads
              </p>
            </div>
          </OpticalRayPlate>
        </motion.div>
      </div>
    </section>
  );
}
