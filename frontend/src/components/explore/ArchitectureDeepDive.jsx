import { useState, useCallback } from "react";
import { Copy, Check } from "lucide-react";
import { SectionEyebrow, Badge } from "../ui/Primitives";
import TopoContourPlate from "../plates/TopoContourPlate";

const PAYLOAD_TABS = [
  {
    id: "codeforces",
    label: "Codeforces",
    filename: "cf-snapshot.json",
    json: `{
  "handle": "sample_coder",
  "rating": 1542,
  "maxRating": 1588,
  "rank": "specialist",
  "recentVerdicts": { "OK": 14, "WA": 5, "TLE": 2 },
  "topicAccuracy": {
    "greedy": 0.82,
    "dp": 0.44,
    "shortest paths": 0.50
  }
}`,
  },
  {
    id: "github",
    label: "GitHub",
    filename: "gh-activity.json",
    json: `{
  "scope": "read:user (public only)",
  "publicRepos": 19,
  "topLanguages": ["TypeScript", "C++", "Python"],
  "last30Days": {
    "commits": 47,
    "activeDays": 18,
    "longestStreak": 7
  }
}`,
  },
  {
    id: "apex",
    label: "APEX Context",
    filename: "apex-context.json",
    json: `{
  "profile": { "ratingBand": "1400-1600", "streakDays": 18 },
  "priorityGaps": ["dp", "shortest paths"],
  "constraints": { "dailyMinutes": 90, "horizonDays": 3 },
  "outputFormat": "structured-study-plan-v1"
}`,
  },
];

export default function ArchitectureDeepDive() {
  const [activeId, setActiveId] = useState(PAYLOAD_TABS[0].id);
  const [copied, setCopied] = useState(false);

  const currentTab = PAYLOAD_TABS.find((t) => t.id === activeId) || PAYLOAD_TABS[0];

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(currentTab.json);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }, [currentTab.json]);

  return (
    <TopoContourPlate
      theme="obsidian-teal"
      className="rounded-none border border-white/10 p-6 sm:p-8 flex flex-col justify-between h-full plate-shadow-lg"
    >
      <div className="relative">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <SectionEyebrow dotColor="#2DD4BF" dark>
            Architecture
          </SectionEyebrow>
          <Badge tone="ink-soft">Express · MongoDB · Gemini</Badge>
        </div>

        <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white leading-tight mb-3">
          Direct APIs, structured{" "}
          <span className="font-bold text-teal-300">
            telemetry.
          </span>
        </h2>

        <p className="text-sm text-slate-300 leading-relaxed mb-6">
          The React client talks to an authenticated Express API that coordinates
          MongoDB persistence, public Codeforces and GitHub fetches, and context
          assembly for Gemini-powered coaching.
        </p>
      </div>

      <div className="relative rounded-none bg-[#070B0E]/90 border border-white/10 overflow-hidden backdrop-blur-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 border-b border-white/10 bg-white/[0.03]">
          <div className="flex items-center gap-1" role="tablist" aria-label="Telemetry payload examples">
            {PAYLOAD_TABS.map((tab) => {
              const active = tab.id === activeId;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setActiveId(tab.id);
                    setCopied(false);
                  }}
                  className={`rounded-none px-2.5 py-1 font-mono text-[11px] font-medium transition-colors ${
                    active
                      ? "bg-teal-400/20 text-teal-200 border border-teal-400/35"
                      : "text-slate-400 hover:text-slate-200 border border-transparent"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-none border border-white/15 bg-white/5 hover:bg-white/10 px-2.5 py-1 font-mono text-[11px] text-slate-200 transition-colors"
          >
            {copied ? (
              <Check className="w-3 h-3 text-emerald-400" />
            ) : (
              <Copy className="w-3 h-3" />
            )}
            {copied ? "Copied" : "Copy JSON"}
          </button>
        </div>

        <div className="flex items-center justify-between px-4 pt-3 text-[11px] font-mono text-slate-400">
          <span>{currentTab.filename}</span>
          <span className="text-teal-300/90">sample payload</span>
        </div>

        <pre className="p-4 pt-2 overflow-x-auto [color-scheme:dark] font-mono text-xs leading-relaxed text-slate-200">
          <code>{currentTab.json}</code>
        </pre>
      </div>
    </TopoContourPlate>
  );
}
