import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Check, Flame, Sparkles, TrendingUp } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useCodeforces } from "../hooks/useCodeforces";
import { getGitHubDashboard } from "../services/githubService";
import { Badge, Button, SectionEyebrow } from "../components/ui/Primitives";
import { OdometerValue } from "../components/plates/TactilePrimitives";
import PulseWaveformPlate from "../components/plates/PulseWaveformPlate";
import VerifyModal from "../components/codeforces/VerifyModal";
import DashboardExecutiveSummary from "../components/dashboard/DashboardExecutiveSummary";
import UpcomingContestsWidget from "../components/dashboard/UpcomingContestsWidget";
import ConnectBanner from "../components/dashboard/ConnectBanner";
import LoaderSwitcher from "../components/shared/loaders/LoaderSwitcher";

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

function formatRank(rank) {
  if (!rank || typeof rank !== "string") return "Unrated";
  return rank
    .split(/\s+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
}

function getFormattedDate() {
  return new Intl.DateTimeFormat(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(new Date());
}

const CF_UNLINKED_FEATURES = [
  "Live rating & rank trajectory",
  "Tag mastery & difficulty split",
  "52-week submission streak tracking",
];

const GH_UNLINKED_FEATURES = [
  "52-week commit velocity curve",
  "Merged PR ratio & star count",
  "Active engineering day streak",
];

export default function DashboardPage() {
  const { user, loading } = useAuth();
  const [modalOpen, setModalOpen] = useState(false);
  const ghConnected = Boolean(user?.oauth?.github?.id);
  const [ghData, setGhData] = useState(null);
  const [ghLoading, setGhLoading] = useState(false);
  const [barsReady, setBarsReady] = useState(false);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => setBarsReady(true));
    return () => window.cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    if (!ghConnected) {
      return;
    }
    let active = true;
    const loadGitHub = async () => {
      if (active) setGhLoading(true);
      try {
        const res = await getGitHubDashboard();
        if (active) setGhData(res.data?.data || null);
      } catch {
        if (active) setGhData(null);
      } finally {
        if (active) setGhLoading(false);
      }
    };
    loadGitHub();
    return () => {
      active = false;
    };
  }, [ghConnected]);

  const {
    dashboardSummary: cfData,
    isConnected: cfConnected,
    isPending,
    pendingHandle,
    loading: cfLoading,
    initiateConnect,
    verifyConnect,
    verificationCode,
    connectLoading,
    connectError,
  } = useCodeforces(true);

  if (loading) {
    return <LoaderSwitcher />;
  }

  const todayLabel = getFormattedDate();
  const firstName = user?.name?.trim() || "Engineer";
  const anyConnected = cfConnected || ghConnected;

  // Codeforces streak values
  const cfCurrentStreak = cfConnected && cfData ? cfData.currentStreak ?? 0 : null;
  const cfLongestStreak = cfConnected && cfData ? cfData.longestStreak ?? 0 : null;
  const cfStreakPct =
    cfCurrentStreak !== null && cfLongestStreak !== null
      ? Math.min((cfCurrentStreak / Math.max(cfLongestStreak, 1)) * 100, 100)
      : 0;

  // GitHub streak & activity values
  const ghActiveDays = ghConnected && ghData ? ghData.metrics?.activeDays ?? 0 : null;
  const ghLongestStreak = ghConnected && ghData ? ghData.metrics?.longestStreak ?? 0 : null;
  const ghActivityPct =
    ghActiveDays !== null ? Math.min((ghActiveDays / 365) * 100, 100) : 0;
  const ghRepoCount = ghData?.ownedRepos?.length ?? ghData?.repos?.length ?? null;
  const ghHasMergeRatio = typeof ghData?.metrics?.mergeRatio === "number";

  return (
    <div className="w-full flex-1 flex flex-col bg-white">
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8 sm:space-y-10">
        {/* Editorial Header */}
        <header className="pb-7 border-b border-stone-200/80 flex flex-col md:flex-row md:items-end md:justify-between gap-5">
          <div className="space-y-2.5">
            <SectionEyebrow dotColor="#F15A29">{todayLabel}</SectionEyebrow>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-[44px] font-semibold tracking-tight leading-[1.1] text-[#111317]">
              Command Center
            </h1>
            <p className="text-[15px] sm:text-base text-[#525866]">
              Welcome back, <span className="font-medium text-[#111317]">{firstName}</span>. Here is your live engineering and competitive programming snapshot.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {cfConnected ? (
              <Link
                to="/codeforces"
                className="inline-flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] rounded-none"
              >
                <Badge
                  tone="cobalt"
                  className="hover:border-[#93C5FD] transition-colors cursor-pointer"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB]" />
                  Codeforces linked
                </Badge>
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="inline-flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F15A29] rounded-none cursor-pointer"
                aria-label="Connect Codeforces handle"
              >
                <Badge
                  tone="neutral"
                  className="hover:bg-stone-200/75 hover:border-stone-300 transition-colors cursor-pointer"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-stone-400" />
                  Codeforces offline
                </Badge>
              </button>
            )}

            {ghConnected ? (
              <Link
                to="/github-intelligence"
                className="inline-flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981] rounded-none"
              >
                <Badge
                  tone="emerald"
                  className="hover:border-[#6EE7B7] transition-colors cursor-pointer"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
                  GitHub linked
                </Badge>
              </Link>
            ) : (
              <Link
                to="/account-center"
                className="inline-flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F15A29] rounded-none"
                aria-label="Connect GitHub in Account Center"
              >
                <Badge
                  tone="neutral"
                  className="hover:bg-stone-200/75 hover:border-stone-300 transition-colors cursor-pointer"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-stone-400" />
                  GitHub offline
                </Badge>
              </Link>
            )}
          </div>
        </header>

        {/* AI Executive Briefing / Signal Calibration Plate */}
        <DashboardExecutiveSummary
          cfConnected={cfConnected}
          ghConnected={ghConnected}
          cfLoading={cfLoading}
          ghLoading={ghLoading}
          cfHandle={cfData?.handle || null}
          ghUsername={user?.oauth?.github?.username || ghData?.profile?.login || null}
          onConnectCodeforces={() => setModalOpen(true)}
        />

        {/* Platform Telemetry Ledger + Living Vital Pulse Strip */}
        <section aria-label="Platform telemetry" className="space-y-6">
          {/* Row 1: 2-Column Flush Hairline Telemetry Ledger */}
          <div className="border border-stone-200/90 bg-white grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-stone-200/90">
            {/* Left Bay: Codeforces */}
            <div className="p-6 sm:p-8 min-h-[290px] flex flex-col">
              <div className="flex items-start justify-between gap-3 mb-6">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-none bg-[#EFF6FF] border border-[#BFDBFE]/80 flex items-center justify-center shrink-0">
                    <TrendingUp className="w-4 h-4 text-[#2563EB]" strokeWidth={2} />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-display text-base font-semibold text-[#111317] leading-tight">
                      Codeforces
                    </h3>
                    <p className="text-xs text-[#6E7685] font-mono truncate mt-0.5">
                      {cfConnected && cfData?.handle ? `@${cfData.handle}` : "Competitive programming"}
                    </p>
                  </div>
                </div>
                {cfConnected && cfData ? (
                  <Badge tone="cobalt">{formatRank(cfData.rank)}</Badge>
                ) : (
                  <Badge tone="neutral">Unlinked</Badge>
                )}
              </div>

              {cfLoading ? (
                <div className="flex-1 flex flex-col justify-center space-y-4">
                  <div className="h-10 w-28 rounded-none bg-stone-100 animate-pulse" />
                  <div className="grid grid-cols-2 gap-4 pt-4 border-t border-stone-200/80">
                    <div className="h-10 rounded-none bg-stone-100/80 animate-pulse" />
                    <div className="h-10 rounded-none bg-stone-100/80 animate-pulse" />
                  </div>
                </div>
              ) : cfConnected && cfData ? (
                <>
                  <div className="mb-6">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#525866] mb-1">
                      Current rating
                    </p>
                    <div className="flex items-baseline gap-3">
                      <OdometerValue
                        value={typeof cfData.rating === "number" ? cfData.rating : null}
                        className="font-mono text-4xl font-semibold tracking-tight text-[#111317]"
                      />
                      {typeof cfData.maxRating === "number" && (
                        <span className="font-mono text-xs text-[#6E7685]">
                          Peak <OdometerValue value={cfData.maxRating} className="font-mono" />
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 pt-5 border-t border-stone-200/80">
                    <div>
                      <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-[#6E7685]">
                        Total solved
                      </p>
                      <OdometerValue
                        value={typeof cfData.totalSolved === "number" ? cfData.totalSolved : null}
                        className="block font-mono text-xl font-semibold text-[#111317] mt-1"
                      />
                    </div>
                    <div>
                      <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-[#6E7685]">
                        Contests
                      </p>
                      <OdometerValue
                        value={
                          typeof cfData.contestsParticipated === "number"
                            ? cfData.contestsParticipated
                            : null
                        }
                        className="block font-mono text-xl font-semibold text-[#111317] mt-1"
                      />
                    </div>
                  </div>

                  <Link
                    to="/codeforces"
                    className="group/link mt-auto pt-6 inline-flex items-center justify-between text-xs font-semibold text-[#2563EB] hover:text-[#111317] transition-colors"
                  >
                    <span>Open Codeforces analytics</span>
                    <ArrowUpRight className="w-4 h-4 transition-transform duration-150 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5" />
                  </Link>
                </>
              ) : (
                <div className="flex-1 flex flex-col justify-between gap-5">
                  <div className="space-y-3">
                    <p className="text-sm text-[#525866] leading-relaxed">
                      Connect your handle to pull competitive telemetry into your Command Center.
                    </p>
                    <ul className="space-y-2 rounded-none bg-[#F7F5F0]/80 border border-[#E5E0D5]/80 p-3.5">
                      {CF_UNLINKED_FEATURES.map((feat) => (
                        <li
                          key={feat}
                          className="flex items-center gap-2.5 text-xs text-[#3A4150]"
                        >
                          <span className="w-4 h-4 rounded-none bg-[#EFF6FF] border border-[#BFDBFE] flex items-center justify-center shrink-0">
                            <Check className="w-2.5 h-2.5 text-[#2563EB]" strokeWidth={2.5} />
                          </span>
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => setModalOpen(true)}
                    className="group/link w-full"
                  >
                    Connect handle
                    <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5" />
                  </Button>
                </div>
              )}
            </div>

            {/* Right Bay: GitHub */}
            <div className="p-6 sm:p-8 min-h-[290px] flex flex-col">
              <div className="flex items-start justify-between gap-3 mb-6">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-none bg-[#ECFDF5] border border-[#A7F3D0]/80 flex items-center justify-center shrink-0">
                    <GitHubMark className="w-4 h-4 text-[#047857]" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-display text-base font-semibold text-[#111317] leading-tight">
                      GitHub
                    </h3>
                    <p className="text-xs text-[#6E7685] font-mono truncate mt-0.5">
                      {ghConnected && ghData?.profile?.login
                        ? `@${ghData.profile.login}`
                        : "Code & open source"}
                    </p>
                  </div>
                </div>
                <Badge tone={ghConnected ? "emerald" : "neutral"}>
                  {ghConnected ? "Synced" : "Unlinked"}
                </Badge>
              </div>

              {ghConnected && ghLoading ? (
                <div className="flex-1 flex flex-col justify-center space-y-4">
                  <div className="h-10 w-28 rounded-none bg-stone-100 animate-pulse" />
                  <div className="grid grid-cols-3 gap-4 pt-4 border-t border-stone-200/80">
                    <div className="h-10 rounded-none bg-stone-100/80 animate-pulse" />
                    <div className="h-10 rounded-none bg-stone-100/80 animate-pulse" />
                    <div className="h-10 rounded-none bg-stone-100/80 animate-pulse" />
                  </div>
                </div>
              ) : ghConnected ? (
                <>
                  <div className="mb-6">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#525866] mb-1">
                      Commits · 52 weeks
                    </p>
                    <div className="flex items-baseline gap-3 flex-wrap">
                      <OdometerValue
                        value={
                          typeof ghData?.metrics?.totalCommits === "number"
                            ? ghData.metrics.totalCommits
                            : null
                        }
                        className="font-mono text-4xl font-semibold tracking-tight text-[#111317]"
                      />
                      {typeof ghData?.prs?.total_count === "number" && (
                        <span className="font-mono text-xs text-[#6E7685]">
                          <OdometerValue value={ghData.prs.total_count} className="font-mono" /> public merged PRs
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-4 pt-5 border-t border-stone-200/80">
                    <div>
                      <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-[#6E7685]">
                        Stars
                      </p>
                      <OdometerValue
                        value={typeof ghData?.totalStars === "number" ? ghData.totalStars : null}
                        className="block font-mono text-xl font-semibold text-[#111317] mt-1"
                      />
                    </div>
                    <div>
                      <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-[#6E7685]">
                        {ghHasMergeRatio ? "Public merge rate" : "Public repos"}
                      </p>
                      {ghHasMergeRatio ? (
                        <OdometerValue
                          value={ghData.metrics.mergeRatio}
                          suffix="%"
                          className="block font-mono text-xl font-semibold text-[#111317] mt-1"
                        />
                      ) : (
                        <OdometerValue
                          value={typeof ghRepoCount === "number" ? ghRepoCount : null}
                          className="block font-mono text-xl font-semibold text-[#111317] mt-1"
                        />
                      )}
                    </div>
                    <div>
                      <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-[#6E7685]">
                        Active days
                      </p>
                      <OdometerValue
                        value={
                          typeof ghData?.metrics?.activeDays === "number"
                            ? ghData.metrics.activeDays
                            : null
                        }
                        className="block font-mono text-xl font-semibold text-[#111317] mt-1"
                      />
                    </div>
                  </div>

                  <Link
                    to="/github-intelligence"
                    className="group/link mt-auto pt-6 inline-flex items-center justify-between text-xs font-semibold text-[#047857] hover:text-[#111317] transition-colors"
                  >
                    <span>Open GitHub Intelligence</span>
                    <ArrowUpRight className="w-4 h-4 transition-transform duration-150 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5" />
                  </Link>
                </>
              ) : (
                <div className="flex-1 flex flex-col justify-between gap-5">
                  <div className="space-y-3">
                    <p className="text-sm text-[#525866] leading-relaxed">
                      Link GitHub in Account Center to unify your open-source and commit stats.
                    </p>
                    <ul className="space-y-2 rounded-none bg-[#F7F5F0]/80 border border-[#E5E0D5]/80 p-3.5">
                      {GH_UNLINKED_FEATURES.map((feat) => (
                        <li
                          key={feat}
                          className="flex items-center gap-2.5 text-xs text-[#3A4150]"
                        >
                          <span className="w-4 h-4 rounded-none bg-[#ECFDF5] border border-[#A7F3D0] flex items-center justify-center shrink-0">
                            <Check className="w-2.5 h-2.5 text-[#047857]" strokeWidth={2.5} />
                          </span>
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <Button
                    as={Link}
                    to="/account-center"
                    variant="primary"
                    size="sm"
                    className="group/link w-full"
                  >
                    Connect in Account Center
                    <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5" />
                  </Button>
                </div>
              )}
            </div>
          </div>

          {/* Row 2: Full-Width Living Vital Pulse Strip */}
          <PulseWaveformPlate
            theme="obsidian-vital"
            className="border border-[#111317] p-6 sm:p-8 text-white"
          >
            <div className="flex flex-col gap-6">
              {/* Top header */}
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-none bg-white/[0.06] border border-white/15 flex items-center justify-center shrink-0">
                    <Flame className="w-4 h-4 text-[#F15A29]" strokeWidth={2} />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-display text-base font-semibold text-white leading-tight">
                      Activity &amp; Streaks
                    </h3>
                    <p className="text-xs text-slate-300/80 font-mono mt-0.5">
                      Unified dual-platform vital pulse
                    </p>
                  </div>
                </div>

                <span
                  className={`inline-flex items-center gap-2 rounded-none border px-2.5 py-1 text-[11px] font-semibold tracking-wide font-mono ${
                    anyConnected
                      ? "bg-[#10B981]/12 border-[#34D399]/40 text-[#6EE7B7]"
                      : "bg-white/[0.05] border-white/15 text-slate-300"
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      anyConnected ? "bg-[#34D399] animate-pulse" : "bg-slate-400"
                    }`}
                  />
                  {anyConnected ? "Live" : "Waiting for link"}
                </span>
              </div>

              {/* Dual-platform streak readouts over live ECG trace */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-10 py-6 border-y border-white/10">
                {/* Codeforces Active Run */}
                <div className="space-y-3 bg-[#0B0D11]/45 border border-white/10 p-4 sm:p-5 backdrop-blur-[1px]">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-300">
                      Codeforces Active Run
                    </span>
                    <span className="font-mono tabular-nums text-xs text-slate-300/85">
                      Best{" "}
                      {cfLongestStreak !== null ? (
                        <OdometerValue value={cfLongestStreak} suffix="d" className="font-mono text-white" />
                      ) : (
                        "—"
                      )}
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between gap-3">
                    {cfCurrentStreak !== null ? (
                      <OdometerValue
                        value={cfCurrentStreak}
                        suffix="d"
                        className="font-mono text-3xl font-semibold text-white"
                      />
                    ) : (
                      <span className="font-mono tabular-nums text-3xl font-semibold text-white/70">
                        —
                      </span>
                    )}
                    <span className="text-[11px] font-mono text-slate-300/80">
                      {cfConnected ? "Active run" : "Not linked"}
                    </span>
                  </div>
                  <div className="h-[2px] w-full rounded-none bg-white/15 overflow-hidden">
                    <div
                      className="h-full rounded-none bg-[#60A5FA] transition-[width] duration-700 ease-out motion-reduce:transition-none"
                      style={{ width: barsReady ? `${cfStreakPct}%` : "0%" }}
                    />
                  </div>
                </div>

                {/* GitHub Consistency */}
                <div className="space-y-3 bg-[#0B0D11]/45 border border-white/10 p-4 sm:p-5 backdrop-blur-[1px]">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-300">
                      GitHub Consistency
                    </span>
                    <span className="font-mono tabular-nums text-xs text-slate-300/85">
                      {ghActiveDays !== null ? (
                        <>
                          <OdometerValue value={ghActiveDays} className="font-mono text-white" /> / 365d
                        </>
                      ) : (
                        "—"
                      )}
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between gap-3">
                    {ghLongestStreak !== null ? (
                      <OdometerValue
                        value={ghLongestStreak}
                        suffix="d"
                        className="font-mono text-3xl font-semibold text-white"
                      />
                    ) : (
                      <span className="font-mono tabular-nums text-3xl font-semibold text-white/70">
                        —
                      </span>
                    )}
                    <span className="text-[11px] font-mono text-slate-300/80">
                      {ghConnected ? "Longest streak" : "Not linked"}
                    </span>
                  </div>
                  <div className="h-[2px] w-full rounded-none bg-white/15 overflow-hidden">
                    <div
                      className="h-full rounded-none bg-[#34D399] transition-[width] duration-700 ease-out motion-reduce:transition-none"
                      style={{ width: barsReady ? `${ghActivityPct}%` : "0%" }}
                    />
                  </div>
                </div>
              </div>

              {/* Footer CTA */}
              <div className="flex items-center justify-between gap-4">
                <p className="hidden sm:block text-xs font-mono text-slate-400">
                  Cardiology telemetry mode · real-time consistency signal
                </p>
                <Link
                  to="/apex-ai/workspace"
                  className="group/link ml-auto inline-flex items-center gap-2 border border-white/20 bg-white/[0.06] hover:bg-white hover:text-[#111317] px-4 py-2 text-xs font-semibold text-white transition-colors rounded-none"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#F15A29]" />
                  <span>Ask APEX about your week</span>
                  <ArrowUpRight className="w-4 h-4 transition-transform duration-150 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5" />
                </Link>
              </div>
            </div>
          </PulseWaveformPlate>
        </section>

        {/* Upcoming Contests Widget */}
        <UpcomingContestsWidget />

        {/* Connect Banner — only shown when one platform is already active and CF is still missing */}
        {anyConnected && !cfLoading && !cfConnected && (
          <ConnectBanner onConnect={() => setModalOpen(true)} />
        )}
      </div>

      {/* Verify Modal */}
      <VerifyModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        initiateConnect={initiateConnect}
        verifyConnect={verifyConnect}
        verificationCode={verificationCode}
        pendingHandle={pendingHandle}
        isPending={isPending}
        connectLoading={connectLoading}
        connectError={connectError}
      />
    </div>
  );
}
