import { useState, useEffect } from "react";
import { ChevronUp } from "lucide-react";
import ExploreHero from "../components/explore/ExploreHero";
import FeatureGrid from "../components/explore/FeatureGrid";
import PlatformSync from "../components/explore/PlatformSync";
import ArchitectureDeepDive from "../components/explore/ArchitectureDeepDive";
import DataPrivacy from "../components/explore/DataPrivacy";
import RoadmapVisualizer from "../components/explore/RoadmapVisualizer";
import OpenSourceVision from "../components/explore/OpenSourceVision";
import FAQSection from "../components/explore/FAQSection";
import SubscribeNewsletter from "../components/explore/SubscribeNewsletter";
import FinalCTA from "../components/explore/FinalCTA";

export default function ExplorePage() {
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          setShowScrollTop(window.scrollY > 500);
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTop = () => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  };

  return (
    <div className="w-full bg-white text-[#111317] flex flex-col">
      {/* Section 1: Hero */}
      <ExploreHero />

      {/* Section 2: Core Surfaces & Sync Pipeline */}
      <section className="mx-auto w-full max-w-6xl px-5 sm:px-8 py-16 sm:py-20">
        <FeatureGrid />
        <PlatformSync />
      </section>

      {/* Section 3: Architecture & Privacy Side-by-Side */}
      <section
        id="architecture"
        className="w-full border-y border-stone-200/80 bg-[#FAF9F6]/60"
      >
        <div className="mx-auto max-w-6xl px-5 sm:px-8 py-16 sm:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-6">
              <ArchitectureDeepDive />
            </div>
            <div className="lg:col-span-6">
              <DataPrivacy />
            </div>
          </div>
        </div>
      </section>

      {/* Section 4: Roadmap & Open Source Vision */}
      <section className="mx-auto w-full max-w-6xl px-5 sm:px-8 py-16 sm:py-20">
        <RoadmapVisualizer />
        <OpenSourceVision />
      </section>

      {/* Section 5: FAQ Accordion */}
      <section className="w-full border-y border-stone-200/80 bg-[#FAF9F6]/60">
        <div className="mx-auto max-w-6xl px-5 sm:px-8 py-16 sm:py-20">
          <FAQSection />
        </div>
      </section>

      {/* Section 6: Community Feed & Final CTA */}
      <section className="mx-auto w-full max-w-6xl px-5 sm:px-8 py-16 sm:py-20">
        <SubscribeNewsletter />
        <FinalCTA />
      </section>

      {showScrollTop && (
        <button
          type="button"
          onClick={scrollToTop}
          className="fixed right-6 sm:right-8 w-11 h-11 rounded-none bg-[#111317] text-white flex items-center justify-center cursor-pointer z-50 border border-white/15 plate-shadow-lg hover:bg-[#F15A29] hover:border-[#F15A29] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F15A29] focus-visible:ring-offset-2"
          style={{ bottom: "calc(1.5rem + env(safe-area-inset-bottom, 0px))" }}
          aria-label="Scroll to top"
        >
          <ChevronUp className="w-5 h-5" />
        </button>
      )}
    </div>
  );
}
