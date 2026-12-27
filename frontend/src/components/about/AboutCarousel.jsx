import { useEffect, useState } from "react";
// eslint-disable-next-line no-unused-vars -- used via <motion.*>
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Badge } from "../ui/Primitives";
import DitherMistPlate from "../plates/DitherMistPlate";

const AUTO_ADVANCE_MS = 5000;

const slides = [
  {
    title: "Competitive Programming",
    description:
      "Practice curated problems and strengthen problem-solving skills through structured rating and tag analytics.",
    tag: "500+ Problems",
    accent: "#2563EB",
  },
  {
    title: "AlgoVerse",
    description:
      "Visualize algorithms and data structures with interactive, step-by-step learning experiences built for intuition.",
    tag: "DSA Visuals",
    accent: "#4F46E5",
  },
  {
    title: "GitHub Intelligence",
    description:
      "Analyze repositories, commit streaks, and language breakdowns to gain deeper insights into engineering activity.",
    tag: "GitHub OAuth",
    accent: "#10B981",
  },
  {
    title: "APEX AI",
    description:
      "Leverage context-aware AI coaching to identify skill gaps, refine problem strategies, and accelerate growth.",
    tag: "AI Coach",
    accent: "#F15A29",
  },
  {
    title: "Community Driven",
    description:
      "Built openly with community feedback, pull requests, and contributions so learners grow together.",
    tag: "Open Source",
    accent: "#D97706",
  },
];

export default function AboutCarousel() {
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  const goPrev = () => {
    setCurrent((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const goNext = () => {
    setCurrent((prev) => (prev + 1) % slides.length);
  };

  useEffect(() => {
    if (paused || prefersReducedMotion) return;

    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % slides.length);
    }, AUTO_ADVANCE_MS);

    return () => clearInterval(timer);
  }, [paused, prefersReducedMotion, current]);

  const active = slides[current];

  return (
    <div
      className="max-w-5xl mx-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F15A29] focus-visible:ring-offset-4 rounded-none"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      tabIndex={0}
      aria-roledescription="carousel"
      aria-label="Platform highlights"
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") {
          goNext();
        }
        if (e.key === "ArrowLeft") {
          goPrev();
        }
      }}
    >
      <DitherMistPlate
        palette="obsidian-ember"
        className="rounded-none text-slate-50 border border-white/10 plate-shadow-lg overflow-hidden"
      >
        <div className="p-7 sm:p-10 md:p-12">
          <div className="flex flex-col gap-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <Badge tone="ink-soft" className="font-mono tabular-nums">
                  {String(current + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}
                </Badge>
                <span className="inline-flex items-center gap-1.5 rounded-none border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold text-slate-100">
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: active.accent }}
                  />
                  {active.tag}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Previous highlight"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-none border border-white/15 bg-white/10 text-white transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F15A29]"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Next highlight"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-none border border-white/15 bg-white/10 text-white transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F15A29]"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div
              className="max-w-2xl min-h-[150px] sm:min-h-[140px] flex flex-col justify-center"
              aria-live="polite"
              aria-atomic="true"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={active.title}
                  initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -10 }}
                  transition={{ duration: prefersReducedMotion ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
                >
                  <h3 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-white mb-4">
                    {active.title}
                  </h3>
                  <p className="text-slate-300 text-base sm:text-lg leading-relaxed">
                    {active.description}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Auto-advance progress bar */}
        <div
          aria-hidden="true"
          className="h-[3px] w-full bg-white/10 overflow-hidden"
        >
          {!prefersReducedMotion && !paused ? (
            <motion.div
              key={`${current}-progress`}
              className="h-full origin-left"
              style={{ backgroundColor: active.accent }}
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: AUTO_ADVANCE_MS / 1000, ease: "linear" }}
            />
          ) : (
            <div
              className="h-full transition-all duration-300"
              style={{
                width: `${((current + 1) / slides.length) * 100}%`,
                backgroundColor: active.accent,
                opacity: paused ? 0.55 : 0.85,
              }}
            />
          )}
        </div>
      </DitherMistPlate>

      <div className="flex items-center justify-center gap-2.5 mt-6">
        {slides.map((slide, index) => (
          <button
            key={slide.title}
            type="button"
            onClick={() => setCurrent(index)}
            aria-label={`Go to slide ${index + 1}: ${slide.title}`}
            aria-current={current === index ? "true" : undefined}
            className={`transition-all duration-300 rounded-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F15A29] focus-visible:ring-offset-2 ${
              current === index
                ? "w-8 h-1.5 bg-[#111317]"
                : "w-3 h-1.5 bg-stone-300 hover:bg-stone-400"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
