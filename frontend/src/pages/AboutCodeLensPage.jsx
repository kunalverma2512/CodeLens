import { Link } from "react-router-dom";
import {
  ArrowRight,
  BarChart3,
  Bot,
  Compass,
  GitBranch,
  Layers,
  Sparkles,
  Trophy,
  Users,
} from "lucide-react";
import AboutCarousel from "../components/about/AboutCarousel";
import { Plate, Button, Badge, SectionEyebrow } from "../components/ui/Primitives";
import { TelemetryOrbitSpot } from "../components/illustrations/CodeLensArt";
import FlowFieldStreamPlate from "../components/plates/FlowFieldStreamPlate";
import DitherMistPlate from "../components/plates/DitherMistPlate";
import { SpotlightCard } from "../components/plates/TactilePrimitives";

const problems = [
  {
    number: "01",
    title: "Practice drift",
    desc: "Schedules shift and momentum fades when there is no calm signal showing daily consistency.",
    accent: "coral",
  },
  {
    number: "02",
    title: "Unmeasured growth",
    desc: "Without clear milestones or decay indicators, long-term improvement feels anecdotal.",
    accent: "cobalt",
  },
  {
    number: "03",
    title: "Split telemetry",
    desc: "Checking contest ratings in one tab and repository output in another hides the bigger picture.",
    accent: "emerald",
  },
  {
    number: "04",
    title: "Fragmented workflows",
    desc: "Problem drills, algorithm visuals, and project metrics rarely share a single workspace.",
    accent: "amber",
  },
];

const values = [
  { label: "Consistency", desc: "Small daily signals compound faster than sporadic sprints.", accent: "coral" },
  { label: "Clarity", desc: "Turn noisy activity logs into legible engineering insight.", accent: "cobalt" },
  { label: "Simplicity", desc: "Focused workflows free of unnecessary dashboards or clutter.", accent: "neutral" },
  { label: "Accessibility", desc: "Open and approachable for students and working engineers alike.", accent: "emerald" },
  { label: "Community", desc: "Shaped openly by contributors, learners, and builders worldwide.", accent: "amber" },
];

const features = [
  {
    icon: BarChart3,
    accent: "cobalt",
    tone: "cobalt",
    tag: "Analytics",
    title: "Learning analytics",
    desc: "Monitor skill decay, verdict ratios, and topic momentum to focus effort where it counts.",
  },
  {
    icon: Compass,
    accent: "neutral",
    tone: "neutral",
    tag: "Roadmaps",
    title: "Structured roadmaps",
    desc: "Follow sequenced practice pathways designed to turn isolated solves into durable habits.",
  },
  {
    icon: GitBranch,
    accent: "emerald",
    tone: "emerald",
    tag: "GitHub",
    title: "GitHub intelligence",
    desc: "Surface public repository output, commit streaks, and language share via read-only OAuth.",
  },
  {
    icon: Trophy,
    accent: "amber",
    tone: "amber",
    tag: "Contests",
    title: "Competitive programming",
    desc: "Review Codeforces ratings, contest timelines, and upcoming round reminders in one view.",
  },
  {
    icon: Bot,
    accent: "coral",
    tone: "coral",
    tag: "AI Coach",
    title: "APEX AI guidance",
    desc: "Receive context-aware coaching grounded in your real coding metrics rather than generic tips.",
  },
  {
    icon: Users,
    accent: "cobalt",
    tone: "indigo",
    tag: "Open Source",
    title: "Community driven",
    desc: "Every release evolves openly through pull requests, discussions, and public issue triage.",
  },
];

const principles = [
  { label: "01", text: "Learn consistently across platforms" },
  { label: "02", text: "Build verifiable engineering skills" },
  { label: "03", text: "Measure growth with honest signals" },
  { label: "04", text: "Turn practice into career momentum" },
  { label: "05", text: "Contribute to an open ecosystem" },
];

export default function AboutCodeLensPage() {
  return (
    <div className="w-full bg-white text-[#111317] overflow-x-clip">
      {/* Hero */}
      <FlowFieldStreamPlate
        theme="paper-wind"
        className="border-b border-stone-200/90"
      >
        <section className="px-6 sm:px-10 lg:px-16 py-16 sm:py-24">
          <div className="max-w-6xl mx-auto grid lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-7">
              <SectionEyebrow dotColor="#F15A29" className="mb-5">
                About CodeLens
              </SectionEyebrow>

              <h1 className="font-display text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.08] text-[#111317] mb-6">
                Consistent{" "}
                <span className="text-[#6E7685]">engineering growth,</span>{" "}
                made legible.
              </h1>

              <p className="text-base sm:text-lg text-[#525866] leading-relaxed max-w-xl mb-8">
                An open-source workspace uniting Codeforces telemetry, GitHub
                activity, algorithm intuition, and grounded AI coaching without
                dashboard clutter.
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <Button as={Link} to="/explore" variant="coral" size="lg">
                  Explore Platform
                  <ArrowRight className="h-4 w-4" />
                </Button>
                <Button as={Link} to="/faq" variant="secondary" size="lg">
                  Read the FAQ
                </Button>
              </div>
            </div>

            <div className="lg:col-span-5">
              <Plate variant="ink" padding="lg" className="relative overflow-hidden">
                <div className="relative z-10">
                  <div className="flex items-center justify-between mb-6 pb-4 border-b border-white/10">
                    <span className="font-mono text-xs text-slate-300">
                      codelens://manifesto
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-emerald-300">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                      Active
                    </span>
                  </div>
                  <ul className="space-y-3.5 font-mono text-xs sm:text-sm">
                    {principles.map((p) => (
                      <li key={p.label} className="flex items-start gap-3">
                        <span className="text-[#F15A29] shrink-0">{p.label}</span>
                        <span className="text-slate-200">{p.text}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </Plate>
            </div>
          </div>
        </section>
      </FlowFieldStreamPlate>

      {/* Pillars strip */}
      <section className="border-b border-stone-200/80 px-6 sm:px-10 lg:px-16 py-12 bg-[#F7F5F0]/60">
        <div className="max-w-6xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
          {[
            { title: "All-in-one", desc: "Unified telemetry workspace" },
            { title: "Signal-first", desc: "Zero vanity leaderboards" },
            { title: "Open source", desc: "Built transparently under MIT" },
            { title: "Context-aware", desc: "AI coaching backed by metrics" },
          ].map((stat) => (
            <div key={stat.title} className="border-l-2 border-[#E5E0D5] pl-4 sm:pl-5">
              <p className="font-display text-xl sm:text-2xl font-bold text-[#111317]">
                {stat.title}
              </p>
              <p className="text-xs sm:text-sm text-[#525866] mt-1">{stat.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Story */}
      <section className="px-6 sm:px-10 lg:px-16 py-16 sm:py-24">
        <div className="max-w-6xl mx-auto">
          <SectionEyebrow dotColor="#2563EB" className="mb-3">
            01 · Our Story
          </SectionEyebrow>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-[#111317]">
              Why we built CodeLens
            </h2>
            <TelemetryOrbitSpot className="w-40 h-32 shrink-0 hidden md:block" />
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            <SpotlightCard variant="paper" accent="neutral" className="p-7 sm:p-10">
              <Badge tone="neutral" className="font-mono mb-5">01 · The Gap</Badge>
              <h3 className="font-display text-xl sm:text-2xl font-bold text-[#111317] mb-3">
                Good signals live in separate silos.
              </h3>
              <p className="text-[#525866] leading-relaxed">
                Contest judges track problem solves while Git tracks shipped
                code. Developers end up stitching spreadsheets or guessing where
                their actual weaknesses sit.
              </p>
            </SpotlightCard>

            <DitherMistPlate
              palette="botanical-mist"
              className="rounded-none text-slate-50 border border-emerald-950/30 plate-shadow-lg"
            >
              <div className="p-7 sm:p-10">
                <Badge tone="ink-soft" className="font-mono mb-5">02 · The Approach</Badge>
                <h3 className="font-display text-xl sm:text-2xl font-bold text-white mb-3">
                  One calm intelligence layer.
                </h3>
                <p className="text-emerald-50/90 leading-relaxed">
                  We pull public Codeforces history and read-only GitHub data
                  into a shared schema — powering AlgoVerse practice and APEX AI
                  recommendations from real activity.
                </p>
              </div>
            </DitherMistPlate>
          </div>
        </div>
      </section>

      {/* Problems — Asymmetric Hairline Split */}
      <section className="px-6 sm:px-10 lg:px-16 py-16 sm:py-24 bg-[#F7F5F0] border-y border-[#E5E0D5]">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <SectionEyebrow dotColor="#F15A29" className="mb-3">
              02 · Problems We Solve
            </SectionEyebrow>
            <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-[#111317] mb-4">
              Removing friction from daily practice
            </h2>
            <p className="text-sm sm:text-base text-[#525866] leading-relaxed max-w-md">
              Developer growth stalls when telemetry is scattered across tabs
              and momentum goes unmeasured. We focus on four structural gaps.
            </p>
          </div>

          <div className="lg:col-span-7 border-t border-b border-stone-300/80 divide-y divide-stone-300/80">
            {problems.map((item) => (
              <div
                key={item.title}
                className="py-6 sm:py-7 flex items-start gap-5 sm:gap-7"
              >
                <span className="font-mono text-xs font-semibold text-[#F15A29] tabular-nums pt-1 shrink-0">
                  {item.number}
                </span>
                <div>
                  <h3 className="font-display text-lg sm:text-xl font-bold text-[#111317] mb-1.5">
                    {item.title}
                  </h3>
                  <p className="text-sm sm:text-[15px] text-[#525866] leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Mission & Vision — crisp White + Obsidian contrast pairing */}
      <section className="px-6 sm:px-10 lg:px-16 py-16 sm:py-24">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-6">
          <SpotlightCard
            variant="white"
            accent="neutral"
            className="p-7 sm:p-10"
          >
            <SectionEyebrow dotColor="#2563EB" className="mb-4">
              03 · Our Mission
            </SectionEyebrow>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#111317] mb-4">
              Durable habits over{" "}
              <span className="text-[#6E7685]">short sprints.</span>
            </h2>
            <p className="text-[#525866] leading-relaxed">
              Give students and working engineers an accessible, structured view
              of their momentum so steady practice feels rewarding and
              measurable.
            </p>
          </SpotlightCard>

          <SpotlightCard
            variant="ink"
            accent="coral"
            className="p-7 sm:p-10"
          >
            <SectionEyebrow dotColor="#F15A29" dark className="mb-4">
              04 · Our Vision
            </SectionEyebrow>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white mb-4">
              An open standard for{" "}
              <span className="text-slate-400">developer growth.</span>
            </h2>
            <p className="text-slate-300 leading-relaxed">
              Build a transparent, self-hostable ecosystem where contributors
              and learners own their metrics and share knowledge without
              gatekeeping.
            </p>
          </SpotlightCard>
        </div>
      </section>

      {/* Platform Highlights — Ruled 6-Row Architectural Index Ledger */}
      <section className="px-6 sm:px-10 lg:px-16 py-16 sm:py-24 bg-[#F7F5F0]/60 border-y border-stone-200/80">
        <div className="max-w-6xl mx-auto">
          <div className="max-w-2xl mb-10">
            <SectionEyebrow dotColor="#4F46E5" className="mb-3">
              05 · Platform Highlights
            </SectionEyebrow>
            <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-[#111317]">
              Everything designed to work together
            </h2>
          </div>

          <div className="border border-stone-200/90 bg-white divide-y divide-stone-200/90">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  className="px-5 sm:px-7 py-5 sm:py-6 flex flex-col md:flex-row md:items-center gap-4 md:gap-6 transition-colors hover:bg-[#F7F5F0]/60"
                >
                  <div className="flex items-center gap-4 md:w-72 shrink-0">
                    <span className="font-mono text-xs font-semibold text-[#6E7685] tabular-nums w-6 shrink-0">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <div className="h-9 w-9 rounded-none bg-[#F7F5F0] border border-stone-200/90 flex items-center justify-center text-[#111317] shrink-0">
                      <Icon className="h-4 w-4" strokeWidth={1.9} />
                    </div>
                    <h3 className="font-display text-base sm:text-lg font-bold text-[#111317]">
                      {feature.title}
                    </h3>
                  </div>

                  <p className="text-sm text-[#525866] leading-relaxed flex-1">
                    {feature.desc}
                  </p>

                  <div className="shrink-0">
                    <Badge tone={feature.tone}>{feature.tag}</Badge>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Carousel */}
      <section className="px-6 sm:px-10 lg:px-16 py-16 sm:py-24">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <SectionEyebrow dotColor="#10B981" className="mb-3 justify-center">
              06 · Interactive Tour
            </SectionEyebrow>
            <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-[#111317]">
              Explore what CodeLens brings together
            </h2>
          </div>
          <AboutCarousel />
        </div>
      </section>

      {/* Values */}
      <section className="px-6 sm:px-10 lg:px-16 py-16 sm:py-20 bg-[#F7F5F0] border-y border-[#E5E0D5]">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-xl mx-auto mb-10">
            <SectionEyebrow dotColor="#D97706" className="mb-3 justify-center">
              07 · Core Values
            </SectionEyebrow>
            <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-[#111317]">
              Principles behind every release
            </h2>
          </div>

          {/* Flush 5-Cell Horizontal Spec Strip */}
          <div className="border border-stone-200/90 bg-stone-200/90 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-px">
            {values.map((v, idx) => (
              <div
                key={v.label}
                className="bg-white p-5 sm:p-6 flex flex-col justify-between text-left"
              >
                <span className="font-mono text-[11px] font-semibold text-[#6E7685] tabular-nums mb-4">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <div>
                  <p className="font-display text-base font-bold text-[#111317] mb-1.5">
                    {v.label}
                  </p>
                  <p className="text-xs text-[#525866] leading-relaxed">{v.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Community + CTA */}
      <section className="px-6 sm:px-10 lg:px-16 py-16 sm:py-24">
        <div className="max-w-5xl mx-auto">
          <DitherMistPlate
            palette="obsidian-ember"
            className="rounded-none border border-white/10 plate-shadow-lg"
          >
            <div className="p-7 sm:p-10 text-center">
              <div className="relative z-10 max-w-2xl mx-auto">
                <div className="inline-flex items-center gap-2 rounded-none border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold text-slate-200 mb-6">
                  <Sparkles className="h-3.5 w-3.5 text-[#F15A29]" />
                  Open Source &amp; Community Driven
                </div>

                <h2 className="font-display text-2xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white mb-5">
                  Start your learning journey with CodeLens.
                </h2>

                <p className="text-slate-300 text-base sm:text-lg leading-relaxed mb-8">
                  Explore the platform, connect your profiles, and help shape the
                  future of open-source developer analytics.
                </p>

                <div className="grid grid-cols-3 gap-3 max-w-md mx-auto mb-9">
                  {[
                    { icon: Layers, label: "Open Source" },
                    { icon: Users, label: "Collaboration" },
                    { icon: Sparkles, label: "Innovation" },
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <div
                        key={item.label}
                        className="rounded-none border border-white/10 bg-white/5 px-3 py-3 flex flex-col items-center gap-1.5"
                      >
                        <Icon className="h-4 w-4 text-slate-200" />
                        <span className="text-xs font-medium text-slate-300">{item.label}</span>
                      </div>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center justify-center gap-3">
                  <Button as={Link} to="/explore" variant="coral" size="lg">
                    Explore Platform
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                  <Button
                    as="a"
                    href="https://github.com/kunalverma2512/CodeLens"
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="ink-ghost"
                    size="lg"
                  >
                    View on GitHub
                  </Button>
                </div>
              </div>
            </div>
          </DitherMistPlate>
        </div>
      </section>
    </div>
  );
}
