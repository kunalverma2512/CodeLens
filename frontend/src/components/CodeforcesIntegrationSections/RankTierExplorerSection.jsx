import { useState } from "react";
// eslint-disable-next-line no-unused-vars -- used via <motion.*>
import { motion, AnimatePresence } from "framer-motion";
import { SectionEyebrow } from "../ui/Primitives";
import { SpotlightCard } from "../plates/TactilePrimitives";

// All 11 official Codeforces rank tiers with authentic colors & rating bounds
const RANK_TIERS = [
  {
    id: "unrated",
    name: "Unrated",
    range: "No rated rounds",
    color: "#6B7280",
    bgTint: "#F3F4F6",
    division: "Start in Div. 4 / Div. 3",
    focus: "Complete your first rated round to establish an initial rating baseline.",
    barStart: 0,
    barWidth: 6,
  },
  {
    id: "newbie",
    name: "Newbie",
    range: "< 1200",
    color: "#808080",
    bgTint: "#F3F4F6",
    division: "Div. 4 · Div. 3 · Div. 2 A",
    focus: "Build fluency in implementation, basic math, sorting, and clean edge-case handling.",
    barStart: 6,
    barWidth: 14,
  },
  {
    id: "pupil",
    name: "Pupil",
    range: "1200 – 1399",
    color: "#008000",
    bgTint: "#ECFDF5",
    division: "Div. 3 · Div. 2 A–B",
    focus: "Strengthen greedy observations, prefix sums, frequency maps, and two pointers.",
    barStart: 20,
    barWidth: 9,
  },
  {
    id: "specialist",
    name: "Specialist",
    range: "1400 – 1599",
    color: "#03A89E",
    bgTint: "#F0FDFA",
    division: "Div. 2 B–C · Educational",
    focus: "Master binary search on answer, basic number theory, and introductory DP states.",
    barStart: 29,
    barWidth: 9,
  },
  {
    id: "expert",
    name: "Expert",
    range: "1600 – 1899",
    color: "#0000FF",
    bgTint: "#EFF6FF",
    division: "Div. 2 C–D · Global",
    focus: "Solve graph traversals, DSU, bitmasking, and multi-dimensional DP reliably under time.",
    barStart: 38,
    barWidth: 12,
  },
  {
    id: "cm",
    name: "Candidate Master",
    range: "1900 – 2099",
    color: "#AA00AA",
    bgTint: "#FDF4FF",
    division: "Div. 2 D–E · Div. 1 A",
    focus: "Develop segment trees, tree DP, shortest paths, and fast constructive proof instincts.",
    barStart: 50,
    barWidth: 9,
  },
  {
    id: "master",
    name: "Master",
    range: "2100 – 2299",
    color: "#FF8C00",
    bgTint: "#FFF7ED",
    division: "Div. 1 A–B",
    focus: "Tackle lazy propagation, combinatorics, invariants, and game theory with precision.",
    barStart: 59,
    barWidth: 8,
  },
  {
    id: "im",
    name: "International Master",
    range: "2300 – 2399",
    color: "#FF8C00",
    bgTint: "#FFF7ED",
    division: "Div. 1 B–C",
    focus: "Combine speed and rigor on heavy data structures, flows, and complex DP transitions.",
    barStart: 67,
    barWidth: 6,
  },
  {
    id: "gm",
    name: "Grandmaster",
    range: "2400 – 2599",
    color: "#FF0000",
    bgTint: "#FEF2F2",
    division: "Div. 1 C–D",
    focus: "Consistent deep mathematical reasoning, FFT/NTT familiarity, and clean zero-WA execution.",
    barStart: 73,
    barWidth: 9,
  },
  {
    id: "igm",
    name: "International Grandmaster",
    range: "2600 – 2999",
    color: "#FF0000",
    bgTint: "#FEF2F2",
    division: "Div. 1 D–E",
    focus: "Elite problem decomposition across string automata, geometry, and advanced graph theory.",
    barStart: 82,
    barWidth: 10,
  },
  {
    id: "lgm",
    name: "Legendary Grandmaster",
    range: "3000+",
    color: "#FF0000",
    bgTint: "#FEF2F2",
    division: "Div. 1 Top Brackets",
    focus: "World-finals caliber intuition combining mathematical proofs with flawless implementation.",
    barStart: 92,
    barWidth: 8,
    legendary: true,
  },
];

function RenderTierHandle({ name, color, legendary }) {
  if (legendary) {
    return (
      <span>
        <span style={{ color: "#111317" }}>{name.charAt(0)}</span>
        <span style={{ color }}>{name.slice(1)}</span>
      </span>
    );
  }
  return <span style={{ color }}>{name}</span>;
}

export default function RankTierExplorerSection() {
  const [selectedId, setSelectedId] = useState("expert");
  const selected =
    RANK_TIERS.find((t) => t.id === selectedId) || RANK_TIERS[4];

  return (
    <section className="bg-white border-b border-stone-200/80 px-6 sm:px-10 lg:px-12 py-16 sm:py-22">
      <div className="max-w-6xl mx-auto">
        <div className="max-w-2xl mb-8">
          <SectionEyebrow dotColor="#2563EB" className="mb-3">
            Rank Explorer
          </SectionEyebrow>
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111317]">
            All 11 official rank tiers
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#525866] leading-relaxed">
            CodeLens maps your live rating and peak rank to official Codeforces
            color brackets. Select a tier to inspect its rating range and focus.
          </p>
        </div>

        {/* Tier Selector Pills */}
        <div
          role="group"
          aria-label="Select a Codeforces rank tier"
          className="flex flex-wrap gap-2 mb-8"
        >
          {RANK_TIERS.map((tier) => {
            const isSelected = tier.id === selectedId;
            return (
              <button
                key={tier.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setSelectedId(tier.id)}
                className={`inline-flex items-center gap-2 rounded-none border px-3.5 py-2 text-xs font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-1 ${
                  isSelected
                    ? "bg-[#111317] text-white border-[#111317]"
                    : "bg-white text-[#334155] border-stone-200 hover:border-stone-300 hover:bg-[#FAF9F6]"
                }`}
              >
                <span
                  aria-hidden="true"
                  className="w-2.5 h-2.5 rounded-full shrink-0 border border-black/10"
                  style={{
                    background: tier.legendary
                      ? "linear-gradient(90deg, #111317 50%, #FF0000 50%)"
                      : tier.color,
                  }}
                />
                <span>{tier.name}</span>
              </button>
            );
          })}
        </div>

        {/* Rating Spectrum Visualizer + Detail Card */}
        <AnimatePresence mode="wait">
          <motion.div
            key={selected.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
          >
            <SpotlightCard
              variant="paper"
              accent="neutral"
              className="p-6 sm:p-8"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 mb-6 border-b border-[#E5E0D5]">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-widest text-[#6E7685]">
                    Official Rank Preview
                  </span>
                  <h3 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight">
                    <RenderTierHandle
                      name={selected.name}
                      color={selected.color}
                      legendary={selected.legendary}
                    />
                  </h3>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <div className="rounded-none bg-white border border-[#E5E0D5] px-4 py-2.5">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-[#6E7685]">
                      Rating Range
                    </p>
                    <p className="font-mono text-base font-bold text-[#111317] tabular-nums">
                      {selected.range}
                    </p>
                  </div>
                  <div className="rounded-none bg-white border border-[#E5E0D5] px-4 py-2.5">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-[#6E7685]">
                      Typical Bracket
                    </p>
                    <p className="font-display text-sm font-semibold text-[#111317]">
                      {selected.division}
                    </p>
                  </div>
                </div>
              </div>

              <p className="text-sm sm:text-base text-[#334155] leading-relaxed mb-6 max-w-3xl">
                {selected.focus}
              </p>

              {/* Full Spectrum Bar */}
              <div>
                <div className="flex items-center justify-between text-[11px] font-mono text-[#6E7685] mb-2">
                  <span>Unrated</span>
                  <span>1400</span>
                  <span>1900</span>
                  <span>2400</span>
                  <span>3000+</span>
                </div>
                <div
                  className="relative h-3 w-full rounded-none overflow-hidden flex bg-stone-200"
                  role="img"
                  aria-label={`${selected.name} sits in the ${selected.range} rating bracket`}
                >
                  {RANK_TIERS.map((tier) => {
                    const active = tier.id === selected.id;
                    return (
                      <button
                        key={tier.id}
                        type="button"
                        onClick={() => setSelectedId(tier.id)}
                        aria-label={`Select ${tier.name}`}
                        style={{
                          width: `${tier.barWidth}%`,
                          backgroundColor: tier.color,
                          opacity: active ? 1 : 0.28,
                        }}
                        className="h-full transition-opacity duration-200 cursor-pointer focus-visible:outline-none"
                      />
                    );
                  })}
                </div>
              </div>
            </SpotlightCard>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
