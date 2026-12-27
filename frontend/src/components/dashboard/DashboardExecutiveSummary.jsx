import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import { getDashboardSummary } from "../../services/aiService";
import CausticSilkPlate from "../plates/CausticSilkPlate";

const FOLLOW_UP_PROMPTS = [
  { label: "Build a 3-day focus plan", to: "/apex-ai/workspace" },
  { label: "Diagnose decaying tags", to: "/apex-ai/workspace" },
];

/**
 * Split-Stage Living Intelligence Briefing at the top of the Command Center.
 * Left stage: serene white editorial surface for scannable telemetry prose.
 * Right stage: full-bleed CausticSilkPlate hosting live synthesis context.
 */
export default function DashboardExecutiveSummary() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef(null);
  const isMountedRef = useRef(true);

  const loadSummary = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const res = await getDashboardSummary();
      if (isMountedRef.current) {
        const text = res?.data?.summary ?? res?.summary ?? null;
        setSummary(typeof text === "string" && text.trim() ? text : null);
        setLoading(false);
      }
    } catch {
      if (isMountedRef.current) {
        setError(true);
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    isMountedRef.current = true;
    const fetchInitial = async () => {
      try {
        const res = await getDashboardSummary();
        if (isMountedRef.current) {
          const text = res?.data?.summary ?? res?.summary ?? null;
          setSummary(typeof text === "string" && text.trim() ? text : null);
          setLoading(false);
        }
      } catch {
        if (isMountedRef.current) {
          setError(true);
          setLoading(false);
        }
      }
    };
    fetchInitial();
    return () => {
      isMountedRef.current = false;
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleCopyReport = async () => {
    if (!summary) return;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(summary);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = summary;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "absolute";
        textarea.style.left = "-9999px";
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
      }
      setCopied(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  if (loading) {
    return (
      <section
        aria-busy="true"
        aria-label="APEX Executive Briefing loading"
        className="w-full rounded-none bg-white border border-stone-200/90 plate-shadow overflow-hidden grid grid-cols-1 lg:grid-cols-[1.85fr_1fr]"
      >
        {/* Left Reading Stage Skeleton */}
        <div className="bg-white p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-7 min-w-0">
          <div className="space-y-5">
            <div className="flex items-center justify-between gap-4">
              <div className="h-4 w-48 rounded-none bg-stone-200/80 animate-pulse" />
              <div className="h-7 w-24 rounded-none bg-stone-100 animate-pulse" />
            </div>
            <div className="h-8 w-64 sm:w-80 rounded-none bg-stone-200/90 animate-pulse" />
            <div className="space-y-3 pt-1 max-w-[70ch]">
              <div className="border-l-2 border-stone-200 pl-4 space-y-2.5">
                <div className="h-4 w-full rounded-none bg-stone-200/75 animate-pulse" />
                <div className="h-4 w-11/12 rounded-none bg-stone-200/75 animate-pulse" />
              </div>
              <div className="h-4 w-5/6 rounded-none bg-stone-100 animate-pulse" />
              <div className="h-4 w-4/6 rounded-none bg-stone-100 animate-pulse" />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-4 border-t border-stone-100">
            <div className="h-7 w-40 rounded-none bg-stone-100 animate-pulse" />
            <div className="h-7 w-36 rounded-none bg-stone-100 animate-pulse" />
          </div>
        </div>

        {/* Right Living Signal Stage */}
        <CausticSilkPlate
          theme="editorial-signal"
          className="rounded-none min-h-[190px] lg:min-h-full border-t lg:border-t-0 lg:border-l border-white/10"
        >
          <div className="h-full p-6 sm:p-7 flex flex-col justify-between gap-6 text-white">
            <div className="space-y-3">
              <span className="inline-flex items-center gap-2 rounded-none bg-white/10 backdrop-blur-sm border border-white/15 px-3 py-1 text-[11px] font-semibold tracking-wide text-slate-100">
                <span className="w-1.5 h-1.5 rounded-full bg-[#60A5FA] animate-pulse" />
                Telemetry Synthesis · Syncing
              </span>
              <p className="text-xs text-slate-300 font-mono">
                Gemini Grounded
              </p>
            </div>

            <div className="space-y-4">
              <div className="pt-4 border-t border-white/15 flex items-center justify-between text-xs font-mono text-slate-300">
                <span>Preparing readout</span>
                <span className="text-white/70">...</span>
              </div>
              <Link
                to="/apex-ai/workspace"
                className="group/studio inline-flex items-center justify-between w-full rounded-none bg-white/12 hover:bg-white/20 border border-white/15 px-4 py-2.5 text-xs font-semibold text-white transition-colors"
              >
                <span>Continue in APEX Studio</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover/studio:translate-x-0.5" />
              </Link>
            </div>
          </div>
        </CausticSilkPlate>
      </section>
    );
  }

  if (error || !summary) {
    return (
      <section
        aria-label="APEX Executive Briefing status"
        className="w-full rounded-none bg-white border border-stone-200/90 plate-shadow overflow-hidden grid grid-cols-1 lg:grid-cols-[1.85fr_1fr]"
      >
        {/* Left Stage */}
        <div className="bg-white p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-6 min-w-0">
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#525866]">
              <span
                aria-hidden="true"
                className={`w-2 h-2 rounded-full ${error ? "bg-[#F15A29]" : "bg-[#2563EB]"}`}
              />
              APEX Executive Briefing
            </div>

            <h2 className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#111317]">
              {error
                ? "Briefing is temporarily unavailable"
                : "Connect your accounts to unlock briefings"}
            </h2>

            <p className="border-l-2 border-[#F15A29] pl-4 text-[14.5px] sm:text-[15px] leading-[1.7] text-[#3A4150] max-w-[64ch]">
              {error
                ? "We could not synthesize your executive report right now. Your live Codeforces and GitHub telemetry below remains current."
                : "Link your Codeforces handle or GitHub account so APEX can turn your weekly commits, contests, and topic verdicts into a crisp editorial summary."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-4 border-t border-stone-100">
            {error ? (
              <button
                type="button"
                onClick={loadSummary}
                className="inline-flex items-center gap-2 rounded-none bg-[#111317] hover:bg-[#1F242D] text-white px-4 py-2 text-xs font-semibold transition-colors cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Retry Briefing
              </button>
            ) : (
              <>
                <Link
                  to="/codeforces"
                  className="group/link inline-flex items-center gap-1.5 rounded-none bg-[#F7F5F0] hover:bg-[#EFEBE2] border border-[#E5E0D5] px-3.5 py-2 text-xs font-semibold text-[#111317] transition-colors"
                >
                  Connect Codeforces
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#2563EB] transition-transform group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5" />
                </Link>
                <Link
                  to="/account-center"
                  className="group/link inline-flex items-center gap-1.5 rounded-none bg-[#F7F5F0] hover:bg-[#EFEBE2] border border-[#E5E0D5] px-3.5 py-2 text-xs font-semibold text-[#111317] transition-colors"
                >
                  Link GitHub
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#10B981] transition-transform group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5" />
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Right Living Signal Stage */}
        <CausticSilkPlate
          theme="editorial-signal"
          className="rounded-none min-h-[190px] lg:min-h-full border-t lg:border-t-0 lg:border-l border-white/10"
        >
          <div className="h-full p-6 sm:p-7 flex flex-col justify-between gap-6 text-white">
            <div className="space-y-3">
              <span className="inline-flex items-center gap-2 rounded-none bg-white/10 backdrop-blur-sm border border-white/15 px-3 py-1 text-[11px] font-semibold tracking-wide text-slate-100">
                <span
                  className={`w-1.5 h-1.5 rounded-full ${error ? "bg-[#F15A29]" : "bg-amber-400"}`}
                />
                {error ? "Telemetry Synthesis · Retry" : "Telemetry Synthesis · Standby"}
              </span>
              <p className="text-xs text-slate-300 font-mono">
                Gemini Grounded
              </p>
            </div>

            <div className="space-y-4">
              <p className="text-xs text-slate-200/85 leading-relaxed pt-4 border-t border-white/15">
                {error
                  ? "Jump directly into the studio to ask targeted questions about your recent telemetry."
                  : "Once linked, briefings update automatically with your latest submissions and pull requests."}
              </p>
              <Link
                to="/apex-ai/workspace"
                className="group/studio inline-flex items-center justify-between w-full rounded-none bg-white hover:bg-stone-100 px-4 py-2.5 text-xs font-semibold text-[#111317] transition-colors shadow-sm"
              >
                <span>Continue in APEX Studio</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover/studio:translate-x-0.5" />
              </Link>
            </div>
          </div>
        </CausticSilkPlate>
      </section>
    );
  }

  const paragraphs = summary
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  const wordCount = summary.trim().split(/\s+/).filter(Boolean).length;
  const readingMinutes = Math.max(1, Math.ceil(wordCount / 180));

  return (
    <section
      aria-label="APEX Executive Briefing"
      className="w-full rounded-none bg-white border border-stone-200/90 plate-shadow overflow-hidden grid grid-cols-1 lg:grid-cols-[1.85fr_1fr]"
    >
      {/* Left Pure White Reading Stage */}
      <div className="bg-white p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-7 min-w-0">
        <div className="space-y-5">
          {/* Top Metadata Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-stone-100">
            <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#525866]">
              <span className="relative flex h-2 w-2" aria-hidden="true">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#10B981] opacity-60" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#10B981]" />
              </span>
              APEX Executive Briefing
            </div>

            <button
              type="button"
              onClick={handleCopyReport}
              aria-label="Copy executive briefing report"
              className={`inline-flex items-center gap-1.5 rounded-none border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                copied
                  ? "bg-[#ECFDF5] border-[#A7F3D0] text-[#047857]"
                  : "bg-[#F7F5F0] border-[#E5E0D5] text-[#525866] hover:text-[#111317] hover:bg-[#EFEBE2]"
              }`}
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  Copy Report
                </>
              )}
            </button>
          </div>

          <h2 className="font-display text-xl sm:text-2xl lg:text-[26px] font-semibold tracking-tight leading-tight text-[#111317]">
            Executive Telemetry Report
          </h2>

          {/* Scannable plain-text paragraphs */}
          <div className="space-y-4 max-w-[72ch]">
            {paragraphs.map((para, idx) =>
              idx === 0 ? (
                <p
                  key={idx}
                  className="border-l-2 border-[#F15A29] pl-4 text-[15px] sm:text-[15.5px] leading-[1.7] text-[#1E232D] font-normal"
                >
                  {para}
                </p>
              ) : (
                <p
                  key={idx}
                  className="text-[14.5px] sm:text-[15px] leading-[1.72] text-[#3A4150] font-normal"
                >
                  {para}
                </p>
              )
            )}
          </div>
        </div>

        {/* Compact follow-up prompts */}
        <div className="flex flex-wrap items-center gap-2 pt-4 border-t border-stone-100">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6E7685] mr-1">
            <Sparkles className="w-3 h-3 text-[#F15A29]" />
            Follow up
          </span>
          {FOLLOW_UP_PROMPTS.map((item) => (
            <Link
              key={item.label}
              to={item.to}
              className="group/prompt inline-flex items-center gap-1.5 rounded-none bg-[#F7F5F0] hover:bg-[#FFF3EE] border border-[#E5E0D5] hover:border-[#FCD6C8] px-3 py-1.5 text-xs font-medium text-[#111317] hover:text-[#C84317] transition-colors"
            >
              {item.label}
              <ArrowUpRight className="w-3 h-3 transition-transform duration-150 group-hover/prompt:translate-x-0.5 group-hover/prompt:-translate-y-0.5" />
            </Link>
          ))}
        </div>
      </div>

      {/* Right Full-Bleed Living Signal Companion Stage */}
      <CausticSilkPlate
        theme="editorial-signal"
        className="rounded-none min-h-[190px] lg:min-h-full border-t lg:border-t-0 lg:border-l border-white/10"
      >
        <div className="h-full p-6 sm:p-7 flex flex-col justify-between gap-6 text-white">
          <div className="space-y-3">
            <span className="inline-flex items-center gap-2 rounded-none bg-white/10 backdrop-blur-sm border border-white/15 px-3 py-1 text-[11px] font-semibold tracking-wide text-slate-100">
              <span className="w-1.5 h-1.5 rounded-full bg-[#34D399]" />
              Telemetry Synthesis · Active
            </span>
            <p className="text-xs text-slate-200/85 font-mono">
              Gemini Grounded
            </p>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 pt-4 border-t border-white/15">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-300/80">
                  Read Time
                </p>
                <p className="font-mono tabular-nums text-lg font-semibold text-white mt-0.5">
                  {readingMinutes} min
                </p>
              </div>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-300/80">
                  Length
                </p>
                <p className="font-mono tabular-nums text-lg font-semibold text-white mt-0.5">
                  {wordCount} words
                </p>
              </div>
            </div>

            <p className="text-[11px] font-mono text-slate-300/85">
              {paragraphs.length} briefing section{paragraphs.length !== 1 ? "s" : ""} distilled from live telemetry
            </p>

            <Link
              to="/apex-ai/workspace"
              className="group/studio inline-flex items-center justify-between w-full rounded-none bg-white hover:bg-stone-100 px-4 py-2.5 text-xs font-semibold text-[#111317] transition-colors shadow-sm"
            >
              <span>Continue in APEX Studio</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover/studio:translate-x-0.5" />
            </Link>
          </div>
        </div>
      </CausticSilkPlate>
    </section>
  );
}
