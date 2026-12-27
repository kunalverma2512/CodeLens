import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  RefreshCw,
  TrendingUp,
} from "lucide-react";
import {
  getDashboardSummary,
  refreshDashboardSummary,
} from "../../services/aiService";
import CausticSilkPlate from "../plates/CausticSilkPlate";

function GitHubMark({ className = "w-4 h-4" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z"
      />
    </svg>
  );
}

const CALIBRATION_LAYERS = [
  {
    index: "01",
    title: "Reality Verdict",
    detail: "One plain read on whether your numbers show growth or comfort-zone stalling.",
  },
  {
    index: "02",
    title: "Blind Spot Audit",
    detail: "Surfaces decaying tags, verdict spikes, and commit-to-review imbalances.",
  },
  {
    index: "03",
    title: "7-Day Protocol",
    detail: "Concrete rating bands, struggled problems, and repo habits to fix this week.",
  },
];

const SEVERITY_STYLE = {
  critical: {
    dot: "bg-[#F15A29]",
    badge: "bg-[#FFF3EE] border-[#FCD6C8] text-[#B83812]",
    label: "Critical",
  },
  warning: {
    dot: "bg-amber-500",
    badge: "bg-amber-50 border-amber-200 text-amber-800",
    label: "Watch",
  },
  solid: {
    dot: "bg-[#10B981]",
    badge: "bg-[#ECFDF5] border-[#A7F3D0] text-[#047857]",
    label: "Solid",
  },
};

function formatRelativeAge(isoString) {
  if (!isoString) return "Pending";
  const ms = Date.now() - new Date(isoString).getTime();
  if (!Number.isFinite(ms) || ms < 0) return "Just now";
  const mins = Math.floor(ms / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

function getCoverageLabel(hasCf, hasGh) {
  if (hasCf && hasGh) return "CF + GH";
  if (hasCf) return "CF ONLY";
  if (hasGh) return "GH ONLY";
  return "UNLINKED";
}

function normalizePayload(res) {
  const data = res?.data ?? res;
  if (!data || typeof data !== "object") return null;

  return {
    status: data.status || (data.report || data.summary ? "ready" : "unlinked"),
    summary: typeof data.summary === "string" ? data.summary : null,
    report: data.report && typeof data.report === "object" ? data.report : null,
    connectedPlatforms: data.connectedPlatforms || { codeforces: false, github: false },
    generatedAt: data.generatedAt || null,
    cached: Boolean(data.cached),
    syncedAt: data.syncedAt || { codeforces: null, github: null },
  };
}

/**
 * Split-Stage Command Center Reality Briefing.
 * - 0 platforms connected: renders the Signal Calibration Plate WITHOUT calling Gemini.
 * - 1 or 2 platforms connected: renders a structured, humanized reality dossier
 *   with blind-spot deep links into APEX Studio and real sync-freshness telemetry.
 */
export default function DashboardExecutiveSummary({
  cfConnected = false,
  ghConnected = false,
  cfLoading = false,
  ghLoading = false,
  cfHandle = null,
  ghUsername = null,
  onConnectCodeforces,
}) {
  const [payload, setPayload] = useState(null);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [refreshError, setRefreshError] = useState(null);
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef(null);
  const isMountedRef = useRef(true);

  const checkingConnections = cfLoading || ghLoading;
  const anyConnected = cfConnected || ghConnected;

  const fetchBriefing = useCallback(async ({ force = false } = {}) => {
    if (force) {
      setRefreshing(true);
      setRefreshError(null);
    } else {
      setLoading(true);
      setError(null);
    }

    try {
      const res = force
        ? await refreshDashboardSummary()
        : await getDashboardSummary();
      if (!isMountedRef.current) return;
      const normalized = normalizePayload(res);
      setPayload(normalized);
      setError(null);
      setRefreshError(null);
    } catch (err) {
      if (!isMountedRef.current) return;
      const message =
        err?.response?.data?.message ||
        "We could not generate your reality briefing right now.";
      if (force) {
        setRefreshError(message);
      } else {
        setError(message);
      }
    } finally {
      if (isMountedRef.current) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, []);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  // Only invoke the AI briefing endpoint once connection checks finish AND at least one platform is linked
  useEffect(() => {
    if (checkingConnections) return;
    if (!anyConnected) {
      setPayload(null);
      setError(null);
      setRefreshError(null);
      setLoading(false);
      return;
    }
    fetchBriefing({ force: false });
  }, [checkingConnections, anyConnected, cfConnected, ghConnected, fetchBriefing]);

  const handleCopyReport = async () => {
    const text = payload?.summary;
    if (!text) return;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = text;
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

  // ── State 1: Checking platform link status OR loading briefing ─────────────
  if (checkingConnections || loading) {
    return (
      <section
        aria-busy="true"
        aria-label="Command Center Reality Briefing loading"
        className="w-full rounded-none bg-white border border-stone-200/90 plate-shadow overflow-hidden grid grid-cols-1 lg:grid-cols-[1.85fr_1fr]"
      >
        <div className="bg-white p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-7 min-w-0">
          <div className="space-y-5">
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-stone-200/80">
              <div className="h-3.5 w-44 rounded-none bg-stone-200/80 animate-pulse" />
              <div className="h-7 w-28 rounded-none bg-stone-100 animate-pulse" />
            </div>
            <div className="border-l-2 border-stone-200 pl-4 space-y-2.5">
              <div className="h-6 w-11/12 rounded-none bg-stone-200/85 animate-pulse" />
              <div className="h-6 w-3/4 rounded-none bg-stone-200/75 animate-pulse" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-stone-200/80 border border-stone-200/80">
              <div className="bg-white p-4 space-y-2">
                <div className="h-3 w-24 rounded-none bg-stone-200/75 animate-pulse" />
                <div className="h-4 w-full rounded-none bg-stone-100 animate-pulse" />
                <div className="h-4 w-5/6 rounded-none bg-stone-100 animate-pulse" />
              </div>
              <div className="bg-white p-4 space-y-2">
                <div className="h-3 w-28 rounded-none bg-stone-200/75 animate-pulse" />
                <div className="h-4 w-full rounded-none bg-stone-100 animate-pulse" />
                <div className="h-4 w-4/6 rounded-none bg-stone-100 animate-pulse" />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 pt-4 border-t border-stone-200/80">
            <div className="h-6 w-32 rounded-none bg-stone-100 animate-pulse" />
            <div className="h-6 w-36 rounded-none bg-stone-100 animate-pulse" />
          </div>
        </div>

        <CausticSilkPlate
          theme="editorial-signal"
          className="rounded-none min-h-[200px] lg:min-h-full border-t lg:border-t-0 lg:border-l border-white/10"
        >
          <div className="h-full p-6 sm:p-7 flex flex-col justify-between gap-6 text-white">
            <div className="space-y-3">
              <span className="inline-flex items-center gap-2 rounded-none bg-white/10 border border-white/15 px-3 py-1 text-[11px] font-mono font-medium uppercase tracking-[0.1em] text-slate-100">
                <span className="w-1.5 h-1.5 rounded-full bg-[#60A5FA] animate-pulse" />
                {checkingConnections ? "Checking Links" : "Synthesizing Dossier"}
              </span>
              <p className="text-xs text-slate-300 font-mono">
                {checkingConnections
                  ? "Verifying connected platforms"
                  : "Reading synced telemetry"}
              </p>
            </div>
            <div className="space-y-3 pt-4 border-t border-white/15">
              <div className="h-4 w-3/4 rounded-none bg-white/10 animate-pulse" />
              <div className="h-10 w-full rounded-none bg-white/15 animate-pulse" />
            </div>
          </div>
        </CausticSilkPlate>
      </section>
    );
  }

  // ── State 2: 0 Platforms Connected — Signal Calibration Plate ──────────────
  if (!anyConnected || payload?.status === "unlinked") {
    return (
      <section
        aria-label="Signal calibration onboarding"
        className="w-full rounded-none bg-white border border-stone-200/90 plate-shadow overflow-hidden grid grid-cols-1 lg:grid-cols-[1.85fr_1fr]"
      >
        {/* Left Pure White Calibration Stage */}
        <div className="bg-white p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-8 min-w-0">
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-stone-200/80">
              <div className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#525866]">
                <span aria-hidden="true" className="w-2 h-2 rounded-none bg-[#F15A29]" />
                Command Center · Signal Calibration
              </div>
              <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#6E7685] border border-stone-200 bg-[#F7F5F0] px-2.5 py-1">
                0 / 2 Linked
              </span>
            </div>

            <div className="space-y-2.5 max-w-[62ch]">
              <h2 className="font-display text-2xl sm:text-[28px] font-semibold tracking-tight leading-[1.15] text-[#111317]">
                Connect your engineering signal
              </h2>
              <p className="text-[14.5px] sm:text-[15px] leading-[1.68] text-[#454D5D]">
                Your reality briefing runs on live submission and repository history. Link Codeforces or GitHub below so the Command Center can audit your real gaps with zero placeholder advice.
              </p>
            </div>

            {/* 2-Channel Signal Conduit */}
            <div className="grid grid-cols-1 sm:grid-cols-2 border border-stone-200/90 divide-y sm:divide-y-0 sm:divide-x divide-stone-200/90">
              {/* Channel 01: Codeforces */}
              <div className="p-5 flex flex-col justify-between gap-5 bg-white hover:bg-[#FAF9F6] transition-colors">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#2563EB]">
                      CH 01 · Codeforces
                    </span>
                    <TrendingUp className="w-4 h-4 text-[#2563EB]" strokeWidth={2} />
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-display text-base font-semibold text-[#111317]">
                      Problem-solving history
                    </h3>
                    <p className="text-[13px] leading-relaxed text-[#525866]">
                      Unlocks tag decay tracking, comfort-zone detection, verdict patterns, and contest trajectory.
                    </p>
                  </div>
                </div>

                {onConnectCodeforces ? (
                  <button
                    type="button"
                    onClick={onConnectCodeforces}
                    className="group/cf inline-flex items-center justify-between w-full rounded-none bg-[#111317] hover:bg-[#2563EB] text-white px-4 py-2.5 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <span>Connect handle</span>
                    <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover/cf:translate-x-0.5 group-hover/cf:-translate-y-0.5" />
                  </button>
                ) : (
                  <Link
                    to="/codeforces"
                    className="group/cf inline-flex items-center justify-between w-full rounded-none bg-[#111317] hover:bg-[#2563EB] text-white px-4 py-2.5 text-xs font-semibold transition-colors"
                  >
                    <span>Connect handle</span>
                    <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover/cf:translate-x-0.5 group-hover/cf:-translate-y-0.5" />
                  </Link>
                )}
              </div>

              {/* Channel 02: GitHub */}
              <div className="p-5 flex flex-col justify-between gap-5 bg-white hover:bg-[#FAF9F6] transition-colors">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#047857]">
                      CH 02 · GitHub
                    </span>
                    <GitHubMark className="w-4 h-4 text-[#111317]" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-display text-base font-semibold text-[#111317]">
                      Engineering output
                    </h3>
                    <p className="text-[13px] leading-relaxed text-[#525866]">
                      Unlocks 52-week commit cadence, PR merge ratios, review habits, and language distribution.
                    </p>
                  </div>
                </div>

                <Link
                  to="/account-center"
                  className="group/gh inline-flex items-center justify-between w-full rounded-none bg-white hover:bg-[#111317] text-[#111317] hover:text-white border border-[#111317] px-4 py-2.5 text-xs font-semibold transition-colors"
                >
                  <span>Link GitHub</span>
                  <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover/gh:translate-x-0.5 group-hover/gh:-translate-y-0.5" />
                </Link>
              </div>
            </div>
          </div>

          {/* What Unlocks Preview Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-5 border-t border-stone-200/80">
            {CALIBRATION_LAYERS.map((layer) => (
              <div key={layer.index} className="space-y-1">
                <p className="font-mono text-[11px] font-semibold text-[#111317] flex items-center gap-2">
                  <span className="text-[#F15A29]">{layer.index}</span>
                  <span>{layer.title}</span>
                </p>
                <p className="text-xs leading-relaxed text-[#6E7685]">
                  {layer.detail}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Right Living Standby Stage */}
        <CausticSilkPlate
          theme="obsidian-gold"
          className="rounded-none min-h-[240px] lg:min-h-full border-t lg:border-t-0 lg:border-l border-white/10"
        >
          <div className="h-full p-6 sm:p-7 flex flex-col justify-between gap-6 text-white">
            <div className="space-y-3">
              <span className="inline-flex items-center gap-2 rounded-none bg-white/[0.07] border border-white/15 px-3 py-1 font-mono text-[10.5px] font-semibold uppercase tracking-[0.12em] text-slate-200">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                AI Briefing · Standby
              </span>
              <p className="font-mono text-[11px] text-slate-400">
                No Gemini call made until a channel is linked.
              </p>
            </div>

            <div className="space-y-5">
              <div className="bg-[#0B0D11]/60 border border-white/10 p-4 space-y-2.5">
                <div className="flex items-baseline justify-between">
                  <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-slate-400">
                    Channels Active
                  </span>
                  <span className="font-mono text-lg font-semibold text-white tabular-nums">
                    0 / 2
                  </span>
                </div>
                <div className="h-[2px] w-full bg-white/10">
                  <div className="h-full w-0 bg-[#F15A29]" />
                </div>
                <p className="text-xs leading-relaxed text-slate-300/90">
                  Link even one account to generate your first grounded briefing. Linking both enables cross-platform gap checks.
                </p>
              </div>

              <Link
                to="/apex-ai/workspace"
                className="group/studio inline-flex items-center justify-between w-full rounded-none bg-white hover:bg-stone-100 px-4 py-2.5 text-xs font-semibold text-[#111317] transition-colors"
              >
                <span>Open APEX Studio</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover/studio:translate-x-0.5" />
              </Link>
            </div>
          </div>
        </CausticSilkPlate>
      </section>
    );
  }

  // ── State 3: Connected, Waiting on Initial Sync Data ───────────────────────
  if (!error && payload?.status === "syncing") {
    return (
      <section
        aria-label="Briefing awaiting initial sync"
        className="w-full rounded-none bg-white border border-stone-200/90 plate-shadow overflow-hidden grid grid-cols-1 lg:grid-cols-[1.85fr_1fr]"
      >
        <div className="bg-white p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-6 min-w-0">
          <div className="space-y-4">
            <div className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#525866] flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#2563EB] animate-pulse" />
              Reality Briefing · Waiting on Sync
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#111317]">
              Your account is linked. First telemetry snapshot is still syncing.
            </h2>
            <p className="border-l-2 border-[#2563EB] pl-4 text-[14.5px] leading-[1.68] text-[#3A4150] max-w-[64ch]">
              Once Codeforces or GitHub finishes writing its initial snapshot, click below to synthesize your reality briefing from real numbers.
            </p>
          </div>

          <div className="pt-4 border-t border-stone-200/80 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => fetchBriefing({ force: false })}
              className="inline-flex items-center gap-2 rounded-none bg-[#111317] hover:bg-[#1F242D] text-white px-4 py-2 text-xs font-semibold transition-colors cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Check sync status
            </button>
          </div>
        </div>

        <CausticSilkPlate
          theme="editorial-signal"
          className="rounded-none min-h-[200px] lg:min-h-full border-t lg:border-t-0 lg:border-l border-white/10"
        >
          <div className="h-full p-6 sm:p-7 flex flex-col justify-between gap-6 text-white">
            <span className="inline-flex w-fit items-center gap-2 rounded-none bg-white/10 border border-white/15 px-3 py-1 font-mono text-[10.5px] uppercase tracking-[0.12em]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#60A5FA] animate-pulse" />
              Syncing · {getCoverageLabel(cfConnected, ghConnected)}
            </span>
            <Link
              to="/apex-ai/workspace"
              className="group/studio inline-flex items-center justify-between w-full rounded-none bg-white hover:bg-stone-100 px-4 py-2.5 text-xs font-semibold text-[#111317] transition-colors"
            >
              <span>Open APEX Studio</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover/studio:translate-x-0.5" />
            </Link>
          </div>
        </CausticSilkPlate>
      </section>
    );
  }

  // ── State 4: Error ─────────────────────────────────────────────────────────
  if (error || (!payload?.report && !payload?.summary)) {
    return (
      <section
        aria-label="Reality Briefing status"
        className="w-full rounded-none bg-white border border-stone-200/90 plate-shadow overflow-hidden grid grid-cols-1 lg:grid-cols-[1.85fr_1fr]"
      >
        <div className="bg-white p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-6 min-w-0">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#525866]">
              <span aria-hidden="true" className="w-2 h-2 rounded-none bg-[#F15A29]" />
              Reality Briefing · Unavailable
            </div>

            <h2 className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#111317]">
              Could not load your briefing right now
            </h2>

            <p className="border-l-2 border-[#F15A29] pl-4 text-[14.5px] leading-[1.68] text-[#3A4150] max-w-[64ch]">
              {error || "Your live Codeforces and GitHub metrics below remain available."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-4 border-t border-stone-200/80">
            <button
              type="button"
              onClick={() => fetchBriefing({ force: false })}
              className="inline-flex items-center gap-2 rounded-none bg-[#111317] hover:bg-[#1F242D] text-white px-4 py-2 text-xs font-semibold transition-colors cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Retry Briefing
            </button>
          </div>
        </div>

        <CausticSilkPlate
          theme="editorial-signal"
          className="rounded-none min-h-[190px] lg:min-h-full border-t lg:border-t-0 lg:border-l border-white/10"
        >
          <div className="h-full p-6 sm:p-7 flex flex-col justify-between gap-6 text-white">
            <span className="inline-flex w-fit items-center gap-2 rounded-none bg-white/10 border border-white/15 px-3 py-1 font-mono text-[10.5px] uppercase tracking-[0.12em]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#F15A29]" />
              Synthesis · Retry
            </span>
            <Link
              to="/apex-ai/workspace"
              className="group/studio inline-flex items-center justify-between w-full rounded-none bg-white hover:bg-stone-100 px-4 py-2.5 text-xs font-semibold text-[#111317] transition-colors"
            >
              <span>Continue in APEX Studio</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover/studio:translate-x-0.5" />
            </Link>
          </div>
        </CausticSilkPlate>
      </section>
    );
  }

  // ── State 5: Connected & Ready — Structured Reality Dossier ────────────────
  const report = payload.report;
  const effectiveCf = Boolean(payload.connectedPlatforms?.codeforces ?? cfConnected);
  const effectiveGh = Boolean(payload.connectedPlatforms?.github ?? ghConnected);
  const coverageLabel = getCoverageLabel(effectiveCf, effectiveGh);
  const isPartial = cfConnected !== ghConnected;

  const fallbackParagraphs = payload.summary
    ? payload.summary
        .split(/\n{2,}/)
        .map((p) => p.trim())
        .filter(Boolean)
    : [];

  return (
    <section
      aria-label="Command Center Reality Briefing"
      className="w-full rounded-none bg-white border border-stone-200/90 plate-shadow overflow-hidden grid grid-cols-1 lg:grid-cols-[1.85fr_1fr]"
    >
      {/* Left Pure White Reading Stage */}
      <div className="bg-white p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-7 min-w-0">
        <div className="space-y-6">
          {/* Top Metadata Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-stone-200/80">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#111317]">
                <span className="relative flex h-2 w-2" aria-hidden="true">
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-[#10B981]" />
                </span>
                Reality Briefing
              </div>
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] border border-stone-200 bg-[#F7F5F0] text-[#525866] px-2 py-0.5">
                {coverageLabel}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => fetchBriefing({ force: true })}
                disabled={refreshing}
                aria-label="Re-analyze telemetry report"
                className="inline-flex items-center gap-1.5 rounded-none border border-[#E5E0D5] bg-white hover:bg-[#F7F5F0] disabled:opacity-60 px-3 py-1.5 text-xs font-semibold text-[#525866] hover:text-[#111317] transition-colors cursor-pointer disabled:cursor-not-allowed"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`} />
                {refreshing ? "Analyzing..." : "Re-analyze"}
              </button>

              <button
                type="button"
                onClick={handleCopyReport}
                aria-label="Copy reality briefing report"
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
          </div>

          {refreshError && (
            <div
              role="alert"
              className="border border-[#FCD6C8] bg-[#FFF3EE] px-4 py-2.5 text-xs text-[#B83812]"
            >
              {refreshError}
            </div>
          )}

          {report ? (
            <>
              {/* Blunt Headline Verdict */}
              <div className="space-y-2">
                <p className="border-l-2 border-[#F15A29] pl-4 font-display text-lg sm:text-[21px] font-semibold tracking-tight leading-[1.35] text-[#111317] max-w-[66ch]">
                  {report.headline}
                </p>
                {report.coverageNote && (
                  <p className="pl-4 font-mono text-[11px] text-[#6E7685]">
                    {report.coverageNote}
                  </p>
                )}
              </div>

              {/* Partial-Connection Notice */}
              {isPartial && (
                <div className="flex flex-wrap items-center justify-between gap-3 border border-stone-200 bg-[#FAF9F6] px-4 py-2.5 text-xs text-[#454D5D]">
                  <span>
                    {cfConnected
                      ? "Codeforces is linked. Connect GitHub to catch engineering and review blind spots."
                      : "GitHub is linked. Connect Codeforces to diagnose algorithmic decay and contest gaps."}
                  </span>
                  {cfConnected ? (
                    <Link
                      to="/account-center"
                      className="inline-flex items-center gap-1 font-semibold text-[#111317] hover:text-[#047857] whitespace-nowrap"
                    >
                      Link GitHub
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>
                  ) : onConnectCodeforces ? (
                    <button
                      type="button"
                      onClick={onConnectCodeforces}
                      className="inline-flex items-center gap-1 font-semibold text-[#111317] hover:text-[#2563EB] whitespace-nowrap cursor-pointer"
                    >
                      Connect Codeforces
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <Link
                      to="/codeforces"
                      className="inline-flex items-center gap-1 font-semibold text-[#111317] hover:text-[#2563EB] whitespace-nowrap"
                    >
                      Connect Codeforces
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>
                  )}
                </div>
              )}

              {/* Reality Checks */}
              <div className="space-y-2.5">
                <h3 className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#6E7685]">
                  Reality Checks
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 border border-stone-200/90 divide-y md:divide-y-0 md:gap-px md:bg-stone-200/90">
                  {report.realityChecks.map((check, idx) => {
                    const style = SEVERITY_STYLE[check.severity] || SEVERITY_STYLE.warning;
                    const spansFull =
                      report.realityChecks.length % 2 === 1 &&
                      idx === report.realityChecks.length - 1;
                    return (
                      <div
                        key={`${check.label}-${idx}`}
                        className={`bg-white p-4 space-y-2 ${spansFull ? "md:col-span-2" : ""}`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#111317]">
                            <span className={`w-1.5 h-1.5 rounded-none ${style.dot}`} />
                            {check.label}
                          </span>
                          <span
                            className={`font-mono text-[10px] font-semibold px-2 py-0.5 border ${style.badge}`}
                          >
                            {check.evidence}
                          </span>
                        </div>
                        <p className="text-[13.5px] leading-[1.6] text-[#3A4150]">
                          {check.finding}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Blind Spots with APEX Deep Links */}
              <div className="space-y-2.5">
                <h3 className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#6E7685]">
                  Blind Spots
                </h3>
                <div className="border-t border-b border-stone-200/90 divide-y divide-stone-200/90">
                  {report.blindSpots.map((spot, idx) => (
                    <div
                      key={`${spot.title}-${idx}`}
                      className="py-3.5 flex flex-col sm:flex-row sm:items-start justify-between gap-3"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[13.5px] font-semibold text-[#111317]">
                            {spot.title}
                          </span>
                          <span className="font-mono text-[10.5px] text-[#525866] bg-[#F7F5F0] border border-[#E5E0D5] px-1.5 py-0.5">
                            {spot.metric}
                          </span>
                        </div>
                        <p className="text-[13px] leading-[1.58] text-[#454D5D] max-w-[68ch]">
                          {spot.detail}
                        </p>
                      </div>

                      <Link
                        to="/apex-ai/workspace"
                        state={{ initialPrompt: spot.apexPrompt }}
                        className="group/spot shrink-0 inline-flex items-center gap-1.5 self-start rounded-none border border-[#E5E0D5] bg-[#FAF9F6] hover:bg-[#111317] hover:border-[#111317] px-3 py-1.5 text-[11.5px] font-semibold text-[#111317] hover:text-white transition-colors"
                      >
                        Ask APEX
                        <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover/spot:translate-x-0.5 group-hover/spot:-translate-y-0.5" />
                      </Link>
                    </div>
                  ))}
                </div>
              </div>

              {/* Next 7-Day Protocol */}
              <div className="space-y-2.5">
                <h3 className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#6E7685]">
                  Next 7 Days
                </h3>
                <div className="grid grid-cols-1 gap-2.5">
                  {report.next7Days.map((action, idx) => (
                    <div
                      key={`${action.step}-${idx}`}
                      className="flex items-start gap-3.5 bg-[#FAF9F6] border border-stone-200/80 px-4 py-3"
                    >
                      <span className="font-mono text-xs font-semibold text-[#F15A29] pt-0.5 shrink-0">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <div className="space-y-1 min-w-0 flex-1">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <p className="text-[13.5px] font-semibold text-[#111317]">
                            {action.step}
                          </p>
                          <span className="font-mono text-[10.5px] font-medium text-[#2563EB] bg-[#EFF6FF] border border-[#BFDBFE]/80 px-2 py-0.5">
                            {action.target}
                          </span>
                        </div>
                        <p className="text-[12.5px] leading-relaxed text-[#525866]">
                          {action.why}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div className="space-y-4 max-w-[72ch]">
              {fallbackParagraphs.map((para, idx) =>
                idx === 0 ? (
                  <p
                    key={idx}
                    className="border-l-2 border-[#F15A29] pl-4 text-[15px] leading-[1.7] text-[#1E232D]"
                  >
                    {para}
                  </p>
                ) : (
                  <p
                    key={idx}
                    className="text-[14.5px] leading-[1.72] text-[#3A4150]"
                  >
                    {para}
                  </p>
                )
              )}
            </div>
          )}
        </div>
      </div>

      {/* Right Full-Bleed Signal Coverage & Freshness Stage */}
      <CausticSilkPlate
        theme="editorial-signal"
        className="rounded-none min-h-[220px] lg:min-h-full border-t lg:border-t-0 lg:border-l border-white/10"
      >
        <div className="h-full p-6 sm:p-7 flex flex-col justify-between gap-7 text-white">
          <div className="space-y-3">
            <span className="inline-flex items-center gap-2 rounded-none bg-white/10 border border-white/15 px-3 py-1 font-mono text-[10.5px] font-semibold uppercase tracking-[0.12em] text-slate-100">
              <span className="w-1.5 h-1.5 rounded-full bg-[#34D399]" />
              {payload.cached ? "Cached Snapshot" : "Fresh Synthesis"}
            </span>
            <p className="font-mono text-[11px] text-slate-300">
              Generated {formatRelativeAge(payload.generatedAt)}
            </p>
          </div>

          <div className="space-y-5">
            <div className="border-t border-white/15 pt-4 space-y-3">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-300/80">
                Signal Coverage
              </p>

              <div className="space-y-2.5 text-xs">
                <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-white/10">
                  <div className="min-w-0">
                    <p className="font-semibold text-white">Codeforces</p>
                    <p className="font-mono text-[10.5px] text-slate-300/80 truncate">
                      {effectiveCf
                        ? cfHandle
                          ? `@${cfHandle}`
                          : "Linked"
                        : "Not linked"}
                    </p>
                  </div>
                  <span
                    className={`font-mono text-[10.5px] px-2 py-0.5 border shrink-0 ${
                      effectiveCf
                        ? "border-[#60A5FA]/40 bg-[#60A5FA]/15 text-[#BFDBFE]"
                        : "border-white/15 bg-white/5 text-slate-400"
                    }`}
                  >
                    {effectiveCf
                      ? formatRelativeAge(payload.syncedAt?.codeforces)
                      : "Off"}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-semibold text-white">GitHub</p>
                    <p className="font-mono text-[10.5px] text-slate-300/80 truncate">
                      {effectiveGh
                        ? ghUsername
                          ? `@${ghUsername}`
                          : "Linked"
                        : "Not linked"}
                    </p>
                  </div>
                  <span
                    className={`font-mono text-[10.5px] px-2 py-0.5 border shrink-0 ${
                      effectiveGh
                        ? "border-[#34D399]/40 bg-[#34D399]/15 text-[#A7F3D0]"
                        : "border-white/15 bg-white/5 text-slate-400"
                    }`}
                  >
                    {effectiveGh
                      ? formatRelativeAge(payload.syncedAt?.github)
                      : "Off"}
                  </span>
                </div>
              </div>
            </div>

            <Link
              to="/apex-ai/workspace"
              className="group/studio inline-flex items-center justify-between w-full rounded-none bg-white hover:bg-stone-100 px-4 py-2.5 text-xs font-semibold text-[#111317] transition-colors"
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
