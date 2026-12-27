import { Badge, SectionEyebrow } from "../ui/Primitives";

const MILESTONES = [
  {
    phase: "01",
    status: "Live",
    tone: "emerald",
    title: "Telemetry & Auth Core",
    description:
      "Public Codeforces sync, read-only GitHub OAuth, HttpOnly session management, and unified contest listings.",
  },
  {
    phase: "02",
    status: "Live",
    tone: "emerald",
    title: "APEX AI Workspace",
    description:
      "Context-aware coaching workspace turning recent verdicts and commits into structured Day 1–3 study plans.",
  },
  {
    phase: "03",
    status: "In progress",
    tone: "coral",
    title: "Interactive Algorithm Simulator",
    description:
      "Step-by-step playback across sorting, graph, DP, and tree algorithms linked directly to live practice tags.",
  },
  {
    phase: "04",
    status: "Planned",
    tone: "neutral",
    title: "Deeper Practice Insights",
    description:
      "Expanded longitudinal progress summaries, exportable contest retrospectives, and community-requested integrations.",
  },
];

export default function RoadmapVisualizer() {
  return (
    <div className="w-full">
      <div className="max-w-2xl mb-10">
        <SectionEyebrow dotColor="#F15A29" className="mb-2.5">
          Roadmap
        </SectionEyebrow>
        <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-[#111317] leading-tight">
          Where CodeLens is{" "}
          <span className="font-bold text-[#525866]">headed next.</span>
        </h2>
      </div>

      {/* Continuous 0px hairline-ruled horizontal ledger */}
      <ol className="border border-stone-200/90 bg-white grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 divide-y md:divide-y-0 lg:divide-x divide-stone-200/90">
        {MILESTONES.map((item, idx) => (
          <li
            key={item.phase}
            className={`p-5 sm:p-6 flex flex-col ${
              idx < 2 ? "md:border-b md:border-stone-200/90 lg:border-b-0" : ""
            } ${
              idx % 2 === 0 ? "md:border-r md:border-stone-200/90 lg:border-r-0" : ""
            }`}
          >
            <div className="flex items-center justify-between gap-3 mb-5 pb-3 border-b border-stone-100">
              <span className="inline-flex items-center justify-center w-8 h-8 rounded-none bg-[#FAF9F6] border border-stone-200 font-mono text-xs font-semibold text-[#111317] tabular-nums">
                {item.phase}
              </span>
              <Badge tone={item.tone}>{item.status}</Badge>
            </div>
            <h3 className="font-display text-base font-bold text-[#111317] tracking-tight mb-2">
              {item.title}
            </h3>
            <p className="text-sm text-[#525866] leading-relaxed">
              {item.description}
            </p>
          </li>
        ))}
      </ol>
    </div>
  );
}
