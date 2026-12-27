import { Link } from "react-router-dom";
import {
  Trophy,
  Timer,
  ExternalLink,
  ArrowRight,
  Layers,
  ShieldCheck,
} from "lucide-react";
import UpcomingContestsList from "../components/contests/UpcomingContestsList";
import ContestPlatformBar from "../components/contests/ContestPlatformBar";
import MagneticMatrixPlate from "../components/plates/MagneticMatrixPlate";
import { MagneticButton } from "../components/plates/TactilePrimitives";
import { Badge, SectionEyebrow, Button } from "../components/ui/Primitives";

const FORMAT_REFERENCE = [
  {
    division: "Div. 4",
    tone: "emerald",
    rating: "< 1400",
    duration: "2h 15m",
    cadence: "1–2× monthly · 7–8 tasks",
    notes: "Accessible entry rounds focused on implementation, loops, prefix sums, and clean edge cases.",
  },
  {
    division: "Div. 3",
    tone: "emerald",
    rating: "< 1600",
    duration: "2h 15m",
    cadence: "2–3× monthly · 6–8 tasks",
    notes: "Smooth difficulty ramp blending greedy logic, sorting, binary search, and introductory DP.",
  },
  {
    division: "Div. 2",
    tone: "cobalt",
    rating: "< 2100",
    duration: "2h",
    cadence: "Weekly core · 5–6 tasks",
    notes: "Core weekly rated round with hacking phase and steep progression from A through F.",
  },
  {
    division: "Educational",
    tone: "amber",
    rating: "Rated ≤ 2099",
    duration: "2h",
    cadence: "1–2× monthly · 6–7 tasks",
    notes: "Extended 12-hour open hacking window; favors classical techniques and clean proofs.",
  },
  {
    division: "Div. 1",
    tone: "rose",
    rating: "≥ 1900",
    duration: "2h",
    cadence: "Biweekly / paired · 5–6 tasks",
    notes: "Advanced rounds covering segment trees, combinatorics, invariants, and heavy DP.",
  },
  {
    division: "Div. 1 + 2 / Global",
    tone: "indigo",
    rating: "All ratings",
    duration: "2h – 3h",
    cadence: "Monthly flagship · 6–9 tasks",
    notes: "Combined leaderboard rounds open to every tier with wide rating spans across problems.",
  },
];

export default function ContestCodeforcesPage() {
  return (
    <div className="w-full min-h-screen bg-white text-[#111317]">
      {/* ── Cobalt Magnetic Matrix Header ──────────────────────────────── */}
      <MagneticMatrixPlate
        theme="cobalt-light"
        className="rounded-none border-b border-stone-200/80"
      >
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <div className="max-w-2xl">
              <div className="flex flex-wrap items-center gap-3 mb-4">
                <SectionEyebrow dotColor="#2563EB">
                  Contest Hub / Codeforces
                </SectionEyebrow>
                <Badge tone="cobalt">
                  <Trophy size={12} strokeWidth={2.2} />
                  Live Schedule Sync
                </Badge>
              </div>
              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.06] text-[#111317]">
                Codeforces{" "}
                <span className="text-[#2563EB]">contests</span>
              </h1>
              <p className="mt-4 text-sm sm:text-base text-[#525866] leading-relaxed max-w-xl">
                Track every upcoming rated round live with division filters,
                one-click Google Calendar exports, and browser reminders.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <MagneticButton>
                <Button as={Link} to="/codeforces" variant="primary" size="md">
                  Connect Handle
                  <ArrowRight size={15} />
                </Button>
              </MagneticButton>
              <a
                href="https://codeforces.com/contests"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-none border border-stone-200 bg-white px-4 py-2.5 text-sm font-semibold text-[#111317] hover:border-stone-300 hover:bg-[#FAF9F6] transition-colors"
              >
                Official Calendar
                <ExternalLink size={14} />
              </a>
            </div>
          </div>
        </section>
      </MagneticMatrixPlate>

      {/* ── Unified Platform Navigation Rail ───────────────────────────── */}
      <ContestPlatformBar />

      {/* ── Live Upcoming Contests Tracker ─────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <SectionEyebrow dotColor="#2563EB" className="mb-2">
              Live Feed
            </SectionEyebrow>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#111317]">
              Upcoming Contests
            </h2>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#525866]">
            <ShieldCheck size={14} className="text-[#2563EB]" />
            Synced from official Codeforces API
          </span>
        </div>
        <UpcomingContestsList />
      </section>

      {/* ── Division Format Architectural Specification Ledger ─────────── */}
      <section className="border-t border-stone-200/80 bg-[#FAF9F6]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <SectionEyebrow dotColor="#2563EB" className="mb-2">
                Round Reference
              </SectionEyebrow>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#111317]">
                Division formats &amp; eligibility
              </h2>
            </div>
            <Badge tone="neutral">
              <Layers size={12} strokeWidth={2.2} />
              6 Core Formats
            </Badge>
          </div>

          <div className="rounded-none border border-stone-200/90 bg-white divide-y divide-stone-200/90">
            <div className="hidden lg:grid lg:grid-cols-12 gap-4 px-6 py-3 bg-[#F7F5F0] text-[10px] font-semibold uppercase tracking-[0.14em] text-[#6E7685]">
              <div className="lg:col-span-3">Division</div>
              <div className="lg:col-span-2">Rating Range</div>
              <div className="lg:col-span-2">Duration</div>
              <div className="lg:col-span-5">Cadence</div>
            </div>
            {FORMAT_REFERENCE.map((item) => (
              <div
                key={item.division}
                className="grid grid-cols-1 lg:grid-cols-12 gap-3 lg:gap-4 px-5 sm:px-6 py-5 items-start lg:items-center hover:bg-[#FAF9F6]/70 transition-colors"
              >
                <div className="lg:col-span-3 flex items-center gap-2.5">
                  <Badge tone={item.tone}>{item.division}</Badge>
                </div>
                <div className="lg:col-span-2 font-mono text-xs sm:text-sm font-semibold text-[#111317] tabular-nums">
                  <span className="lg:hidden text-[10px] uppercase tracking-wider text-[#6E7685] mr-2 font-sans">
                    Rating
                  </span>
                  {item.rating}
                </div>
                <div className="lg:col-span-2 font-mono text-xs sm:text-sm text-[#525866] tabular-nums inline-flex items-center gap-1.5">
                  <Timer size={13} className="text-[#6E7685] shrink-0" />
                  <span>{item.duration}</span>
                </div>
                <div className="lg:col-span-5 min-w-0">
                  <p className="font-mono text-xs font-semibold text-[#2563EB]">
                    {item.cadence}
                  </p>
                  <p className="mt-1 text-xs sm:text-sm text-[#525866] leading-relaxed">
                    {item.notes}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
