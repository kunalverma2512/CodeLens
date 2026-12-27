import { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  Bot,
  Bug,
  Check,
  CheckCircle2,
  Copy,
  FileText,
  GitBranch,
  MonitorSmartphone,
  Server,
  ShieldCheck,
} from "lucide-react";
import { Button, Badge, SectionEyebrow } from "../components/ui/Primitives";
import { SpotlightCard } from "../components/plates/TactilePrimitives";

const CATEGORIES = [
  {
    id: "UI / Layout",
    num: "01",
    icon: MonitorSmartphone,
    tone: "cobalt",
    tag: "UI / UX",
    title: "UI / Layout",
    desc: "Layout breaks, responsive glitches, alignment issues, or contrast bugs across desktop and mobile.",
  },
  {
    id: "Codeforces Sync",
    num: "02",
    icon: Server,
    tone: "amber",
    tag: "Sync",
    title: "Codeforces Sync",
    desc: "Handle lookup errors, submission verdict mismatches, stale ratings, or API rate-limit issues.",
  },
  {
    id: "GitHub OAuth",
    num: "03",
    icon: GitBranch,
    tone: "emerald",
    tag: "Auth",
    title: "GitHub OAuth",
    desc: "OAuth callback issues, missing public repositories, or language breakdown sync failures.",
  },
  {
    id: "APEX AI",
    num: "04",
    icon: Bot,
    tone: "coral",
    tag: "AI Coach",
    title: "APEX AI",
    desc: "Workspace streaming stalls, missing metric context, formatting quirks, or unexpected responses.",
  },
];

const STEPS = [
  {
    step: "01",
    title: "Reproducible steps",
    desc: "List the exact sequence of actions that triggered the issue so maintainers can verify it quickly.",
  },
  {
    step: "02",
    title: "Expected vs. actual",
    desc: "Contrast what you expected to see with what actually happened. Screenshots help accelerate triage.",
  },
  {
    step: "03",
    title: "Environment snapshot",
    desc: "Your browser, viewport, and route are attached automatically below to eliminate back-and-forth.",
  },
];

function detectBrowserName() {
  if (typeof navigator === "undefined") return "Unknown";
  const ua = navigator.userAgent;
  if (ua.includes("Firefox/")) return `Firefox ${ua.match(/Firefox\/(\d+)/)?.[1] || ""}`.trim();
  if (ua.includes("Edg/")) return `Edge ${ua.match(/Edg\/(\d+)/)?.[1] || ""}`.trim();
  if (ua.includes("Chrome/")) return `Chrome ${ua.match(/Chrome\/(\d+)/)?.[1] || ""}`.trim();
  if (ua.includes("Safari/") && ua.includes("Version/")) {
    return `Safari ${ua.match(/Version\/(\d+)/)?.[1] || ""}`.trim();
  }
  return "Web Browser";
}

function getViewportLabel() {
  if (typeof window === "undefined") return "—";
  return `${window.innerWidth}×${window.innerHeight}`;
}

export default function BugReportsPage() {
  const location = useLocation();
  const [category, setCategory] = useState("UI / Layout");
  const [title, setTitle] = useState("");
  const [steps, setSteps] = useState("1. Navigate to \n2. Interact with \n3. Observe ");
  const [expected, setExpected] = useState("");
  const [actual, setActual] = useState("");
  const [copied, setCopied] = useState(false);
  const [viewport, setViewport] = useState(getViewportLabel);
  const browser = useMemo(() => detectBrowserName(), []);

  useEffect(() => {
    const onResize = () => setViewport(getViewportLabel());
    window.addEventListener("resize", onResize, { passive: true });
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const issueTitle = useMemo(() => {
    const trimmed = title.trim();
    return trimmed ? `[${category}] ${trimmed}` : `[${category}] Bug report`;
  }, [category, title]);

  const markdownReport = useMemo(() => {
    const lines = [
      `## Category`,
      category,
      "",
      `## Steps to Reproduce`,
      steps.trim() || "1. Open the affected page\n2. Trigger the issue\n3. Observe the result",
    ];
    if (expected.trim()) {
      lines.push("", `## Expected Behavior`, expected.trim());
    }
    if (actual.trim()) {
      lines.push("", `## Actual Behavior`, actual.trim());
    }
    lines.push(
      "",
      `## Environment`,
      `- **Viewport:** ${viewport}`,
      `- **Browser:** ${browser}`,
      `- **Route:** ${location.pathname}`
    );
    return lines.join("\n");
  }, [category, steps, expected, actual, viewport, browser, location.pathname]);

  const githubIssueUrl = useMemo(() => {
    const params = new URLSearchParams({
      title: issueTitle,
      body: markdownReport,
    });
    return `https://github.com/kunalverma2512/CodeLens/issues/new?${params.toString()}`;
  }, [issueTitle, markdownReport]);

  const handleCopy = async () => {
    const fullText = `# ${issueTitle}\n\n${markdownReport}`;
    try {
      await navigator.clipboard.writeText(fullText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = fullText;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "absolute";
      textarea.style.left = "-9999px";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    }
  };

  const inputClassName =
    "w-full rounded-none border border-stone-200 bg-white px-3.5 py-2.5 text-sm text-[#111317] placeholder:text-[#6E7685] transition-colors focus:border-[#111317] focus:outline-none focus:ring-2 focus:ring-[#F15A29]/25";

  return (
    <div className="w-full bg-white text-[#111317] overflow-x-clip">
      {/* Hero */}
      <section className="relative bg-white border-b border-stone-200/80 px-6 sm:px-10 lg:px-16 py-16 sm:py-24">
        <div className="max-w-6xl mx-auto">
          <div className="max-w-3xl mb-12">
            <div className="mb-5">
              <Badge tone="coral">
                <ShieldCheck className="h-3.5 w-3.5" />
                Quality Assurance
              </Badge>
            </div>

            <h1 className="font-display text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.08] text-[#111317] mb-6">
              Help us build a{" "}
              <span className="text-[#6E7685]">sharper</span>{" "}
              CodeLens.
            </h1>

            <p className="text-base sm:text-lg text-[#525866] leading-relaxed max-w-2xl mb-8">
              Spotted a broken layout, sync snag, or unexpected error? Use the
              interactive builder below to draft a clean Markdown report and
              open it directly on GitHub Issues.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <Button as="a" href="#report-builder" variant="primary" size="lg">
                Build a Report
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button
                as="a"
                href="https://github.com/kunalverma2512/CodeLens/issues"
                target="_blank"
                rel="noopener noreferrer"
                variant="secondary"
                size="lg"
              >
                <Bug className="h-4 w-4 text-[#F15A29]" />
                Browse Open Issues
                <ArrowUpRight className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Flush 3-Cell Horizontal Spec Strip */}
          <div className="border border-stone-200/90 bg-white grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-stone-200/90">
            <div className="p-5 sm:p-6 flex items-center gap-4">
              <div className="h-10 w-10 rounded-none bg-[#F7F5F0] border border-stone-200 flex items-center justify-center shrink-0">
                <Bug className="h-5 w-5 text-[#059669]" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6E7685]">
                  Issue Tracker
                </p>
                <p className="font-display text-base font-bold text-[#111317]">
                  GitHub Issues
                </p>
              </div>
            </div>

            <div className="p-5 sm:p-6 flex items-center gap-4">
              <div className="h-10 w-10 rounded-none bg-[#F7F5F0] border border-stone-200 flex items-center justify-center shrink-0">
                <FileText className="h-5 w-5 text-[#111317]" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6E7685]">
                  Triage Workflow
                </p>
                <p className="font-display text-base font-bold text-[#111317]">
                  Public &amp; Community-Led
                </p>
              </div>
            </div>

            <div className="p-5 sm:p-6 flex items-center gap-4">
              <div className="h-10 w-10 rounded-none bg-[#F7F5F0] border border-stone-200 flex items-center justify-center shrink-0">
                <GitBranch className="h-5 w-5 text-[#2563EB]" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6E7685]">
                  Repository
                </p>
                <p className="font-mono text-sm font-semibold text-[#111317] truncate">
                  kunalverma2512/CodeLens
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* What we track — Sharp Ruled Master-Detail Selector Rail */}
      <section className="px-6 sm:px-10 lg:px-16 py-16 sm:py-24">
        <div className="max-w-6xl mx-auto">
          <div className="max-w-2xl mb-10">
            <SectionEyebrow dotColor="#2563EB" className="mb-3">
              Categories
            </SectionEyebrow>
            <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-[#111317] mb-3">
              What we track
            </h2>
            <p className="text-base text-[#525866] leading-relaxed">
              Select an area below to highlight it and pre-populate the report
              builder so contributors can isolate the fix faster.
            </p>
          </div>

          <div
            role="group"
            aria-label="Issue tracking categories"
            className="border border-stone-200/90 bg-white divide-y divide-stone-200/90"
          >
            {CATEGORIES.map((item) => {
              const Icon = item.icon;
              const isSelected = category === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => {
                    setCategory(item.id);
                    document.getElementById("report-builder")?.scrollIntoView({ behavior: "smooth" });
                  }}
                  className={`group relative w-full text-left px-5 sm:px-7 py-5 sm:py-6 flex flex-col md:flex-row md:items-center gap-4 md:gap-6 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#F15A29] ${
                    isSelected
                      ? "bg-[#F7F5F0]/80"
                      : "bg-white hover:bg-[#F7F5F0]/50"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`absolute left-0 top-0 bottom-0 w-[3px] transition-colors ${
                      isSelected ? "bg-[#F15A29]" : "bg-transparent group-hover:bg-stone-300"
                    }`}
                  />

                  <div className="flex items-center gap-4 md:w-64 shrink-0">
                    <span
                      className={`font-mono text-xs font-semibold tabular-nums transition-colors ${
                        isSelected ? "text-[#F15A29]" : "text-[#6E7685]"
                      }`}
                    >
                      {item.num}
                    </span>
                    <div
                      className={`h-9 w-9 rounded-none border flex items-center justify-center shrink-0 transition-colors ${
                        isSelected
                          ? "bg-[#111317] text-white border-[#111317]"
                          : "bg-[#F7F5F0] text-[#111317] border-stone-200/90 group-hover:border-stone-300"
                      }`}
                    >
                      <Icon className="h-4 w-4" strokeWidth={1.9} />
                    </div>
                    <span className="font-display text-base sm:text-lg font-bold text-[#111317]">
                      {item.title}
                    </span>
                  </div>

                  <p className="text-sm text-[#525866] leading-relaxed flex-1 md:pr-4">
                    {item.desc}
                  </p>

                  <div className="flex items-center justify-between md:justify-end gap-4 shrink-0">
                    <Badge tone={item.tone}>{item.tag}</Badge>
                    <span
                      className={`inline-flex items-center gap-1 font-mono text-[11px] font-semibold uppercase tracking-wider transition-colors ${
                        isSelected
                          ? "text-[#F15A29]"
                          : "text-[#6E7685] group-hover:text-[#111317]"
                      }`}
                    >
                      {isSelected ? "Selected" : "Select"}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Interactive Bug Report Builder */}
      <section
        id="report-builder"
        className="scroll-mt-20 px-6 sm:px-10 lg:px-16 py-16 sm:py-24 bg-[#111317] text-slate-50 border-y border-white/10"
      >
        <div className="max-w-6xl mx-auto grid lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left guidance */}
          <div className="lg:col-span-5">
            <SectionEyebrow dotColor="#F15A29" dark className="mb-3">
              Interactive Builder
            </SectionEyebrow>
            <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-white mb-6">
              Draft a clean GitHub issue in seconds
            </h2>

            <div className="space-y-5 mb-8">
              {STEPS.map((item) => (
                <div key={item.step} className="flex gap-4">
                  <span className="font-mono text-sm font-semibold text-[#F15A29] pt-0.5 shrink-0">
                    {item.step}
                  </span>
                  <div>
                    <h3 className="font-display text-base font-bold text-white mb-1">
                      {item.title}
                    </h3>
                    <p className="text-sm text-slate-300 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Auto-detected client environment readout */}
            <div className="rounded-none border border-white/10 bg-white/[0.04] p-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400 mb-3">
                Auto-Detected Environment
              </p>
              <dl className="grid grid-cols-1 gap-2 font-mono text-xs">
                <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-2">
                  <dt className="text-slate-400">Viewport</dt>
                  <dd className="text-emerald-300 tabular-nums">{viewport}</dd>
                </div>
                <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-2">
                  <dt className="text-slate-400">Browser</dt>
                  <dd className="text-slate-100">{browser}</dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-slate-400">Route</dt>
                  <dd className="text-slate-100 truncate">{location.pathname}</dd>
                </div>
              </dl>
            </div>
          </div>

          {/* Right builder card */}
          <div className="lg:col-span-7">
            <div className="rounded-none bg-white text-[#111317] border border-stone-200 p-6 sm:p-7 plate-shadow-lg space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 pb-4">
                <div className="flex items-center gap-2.5">
                  <FileText className="h-4 w-4 text-[#2563EB]" />
                  <span className="font-mono text-xs font-semibold text-[#111317]">
                    bug_report.md
                  </span>
                </div>
                <Badge tone="neutral" className="font-mono">
                  live preview
                </Badge>
              </div>

              {/* Category selector */}
              <div>
                <span className="block text-xs font-semibold text-[#525866] mb-2">
                  Category
                </span>
                <div
                  role="group"
                  aria-label="Bug report category"
                  className="flex flex-wrap gap-2"
                >
                  {CATEGORIES.map((item) => {
                    const active = category === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setCategory(item.id)}
                        aria-pressed={active}
                        className={`rounded-none px-3.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F15A29] ${
                          active
                            ? "bg-[#111317] text-white"
                            : "bg-[#F7F5F0] text-[#525866] border border-[#E5E0D5] hover:border-stone-300 hover:text-[#111317]"
                        }`}
                      >
                        {item.id}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Title */}
              <div>
                <label htmlFor="bug-title" className="block text-xs font-semibold text-[#525866] mb-1.5">
                  Issue Title
                </label>
                <input
                  id="bug-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Rating chart clips horizontally on mobile viewport"
                  className={inputClassName}
                />
              </div>

              {/* Steps */}
              <div>
                <label htmlFor="bug-steps" className="block text-xs font-semibold text-[#525866] mb-1.5">
                  Steps to Reproduce
                </label>
                <textarea
                  id="bug-steps"
                  rows={4}
                  value={steps}
                  onChange={(e) => setSteps(e.target.value)}
                  className={`${inputClassName} font-mono text-xs resize-y`}
                />
              </div>

              {/* Expected / Actual */}
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="bug-expected" className="block text-xs font-semibold text-[#525866] mb-1.5">
                    Expected (optional)
                  </label>
                  <input
                    id="bug-expected"
                    type="text"
                    value={expected}
                    onChange={(e) => setExpected(e.target.value)}
                    placeholder="What should happen?"
                    className={inputClassName}
                  />
                </div>
                <div>
                  <label htmlFor="bug-actual" className="block text-xs font-semibold text-[#525866] mb-1.5">
                    Actual (optional)
                  </label>
                  <input
                    id="bug-actual"
                    type="text"
                    value={actual}
                    onChange={(e) => setActual(e.target.value)}
                    placeholder="What happened instead?"
                    className={inputClassName}
                  />
                </div>
              </div>

              {/* Live Markdown output */}
              <div>
                <p className="text-xs font-semibold text-[#525866] mb-1.5">
                  Generated Markdown Preview
                </p>
                <pre className="rounded-none bg-[#F7F5F0] border border-[#E5E0D5] p-3.5 font-mono text-[11px] leading-relaxed text-[#111317] overflow-x-auto max-h-44 whitespace-pre-wrap">
                  {`# ${issueTitle}\n\n${markdownReport}`}
                </pre>
              </div>

              {/* Actions */}
              <div className="pt-2 border-t border-stone-200 flex flex-wrap items-center justify-between gap-3">
                <Button
                  type="button"
                  onClick={handleCopy}
                  variant="secondary"
                  size="md"
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4 text-[#10B981]" />
                      Copied Markdown
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      Copy Markdown Report
                    </>
                  )}
                </Button>

                <Button
                  as="a"
                  href={githubIssueUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="coral"
                  size="md"
                >
                  Open Pre-Filled GitHub Issue
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="px-6 sm:px-10 lg:px-16 py-16 sm:py-24">
        <div className="max-w-3xl mx-auto text-center">
          <SpotlightCard variant="paper" accent="emerald" className="p-7 sm:p-10">
            <div className="mx-auto mb-5 h-14 w-14 rounded-none bg-white border border-[#E5E0D5] flex items-center justify-center shadow-xs">
              <CheckCircle2 className="h-7 w-7 text-[#10B981]" />
            </div>
            <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-[#111317] mb-4">
              Every clear report helps the community.
            </h2>
            <p className="text-base text-[#525866] leading-relaxed max-w-xl mx-auto mb-8">
              Check if an issue is already tracked or jump straight into a pull
              request — CodeLens is maintained transparently on GitHub.
            </p>
            <Button
              as="a"
              href="https://github.com/kunalverma2512/CodeLens/issues"
              target="_blank"
              rel="noopener noreferrer"
              variant="primary"
              size="lg"
            >
              View GitHub Issues
              <ArrowUpRight className="h-4 w-4" />
            </Button>
          </SpotlightCard>
        </div>
      </section>
    </div>
  );
}
