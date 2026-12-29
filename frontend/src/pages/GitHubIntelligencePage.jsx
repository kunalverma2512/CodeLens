import { useState, useEffect, useRef, useCallback } from "react";
import { Link } from "react-router-dom";
// eslint-disable-next-line no-unused-vars -- used via <motion.div> / <motion.span> JSX member syntax
import { motion, AnimatePresence } from "framer-motion";
import {
  RefreshCw,
  Building2,
  MapPin,
  Globe,
  Mail,
  AtSign,
  CheckCircle2,
  AlertCircle,
  X,
  ArrowRight,
  Flame,
  GitCommitHorizontal,
  GitMerge,
  LayoutGrid,
  FolderGit2,
  GitPullRequest,
  Activity,
} from "lucide-react";
import {
  getGitHubDashboard,
  syncGitHubDashboard,
} from "../services/githubService";
import {
  ScoreMeter,
  LangBytesChart,
  ActivityChart,
  ContribHeatmap,
  TopReposTable,
  ActivityFeed,
  GistsPanel,
  StarredInsights,
  OrgsPanel,
  PRFootprint,
} from "../components/github/GitHubComponents";
import { fmt } from "../components/github/githubUtils";
import {
  Plate,
  Button,
  Badge,
  SectionEyebrow,
} from "../components/ui/Primitives";
import GrowthRingsPlate from "../components/plates/GrowthRingsPlate";
import { OdometerValue } from "../components/plates/TactilePrimitives";
import { EmptyStateSpot } from "../components/illustrations/CodeLensArt";

function GitHubMark({ className = "w-4 h-4" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.3 3.44 9.8 8.21 11.39.6.11.82-.26.82-.58v-2.03c-3.34.73-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.09-.75.08-.73.08-.73 1.21.08 1.84 1.24 1.84 1.24 1.07 1.84 2.81 1.31 3.5 1 .11-.78.42-1.31.76-1.61-2.66-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.12-.3-.54-1.52.12-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 3-.4c1.02 0 2.04.14 3 .4 2.29-1.55 3.3-1.23 3.3-1.23.66 1.66.24 2.88.12 3.18.77.84 1.24 1.91 1.24 3.22 0 4.61-2.81 5.63-5.48 5.92.43.37.82 1.1.82 2.22v3.29c0 .32.21.7.83.58C20.56 21.8 24 17.3 24 12c0-6.63-5.37-12-12-12z" />
    </svg>
  );
}

// ── Loading Skeleton ──────────────────────────────────────────────────────────

function Skeleton() {
  return (
    <div className="w-full flex-1 bg-white px-4 sm:px-6 md:px-8 py-10 sm:py-12">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="h-64 rounded-none bg-[#16382E]/10 animate-pulse" />
        <div className="h-12 w-full sm:w-[460px] rounded-none bg-stone-100 animate-pulse" />
        <div className="border border-stone-200/70 bg-stone-100 grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-stone-200/70">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-24 animate-pulse" />
          ))}
        </div>
        <div className="h-64 rounded-none bg-stone-100 border border-stone-200/70 animate-pulse" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-72 rounded-none bg-stone-100 border border-stone-200/70 animate-pulse" />
          <div className="h-72 rounded-none bg-stone-100 border border-stone-200/70 animate-pulse" />
        </div>
      </div>
    </div>
  );
}

// ── Not Connected ─────────────────────────────────────────────────────────────

function NotConnected() {
  return (
    <div className="w-full flex-1 bg-white flex items-center justify-center px-4 py-20">
      <Plate
        variant="paper"
        padding="lg"
        className="max-w-md w-full text-center rounded-none"
      >
        <div className="flex justify-center mb-5">
          <EmptyStateSpot className="w-40 h-32" />
        </div>
        <SectionEyebrow dotColor="#10B981" className="mb-2">
          Platform Integration
        </SectionEyebrow>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111317] mb-3">
          GitHub Not Connected
        </h1>
        <p className="text-sm text-[#525866] mb-8 leading-relaxed">
          Connect your GitHub account from Account Center to unlock repository
          analytics, contribution heatmaps, language breakdowns, and PR impact
          metrics.
        </p>
        <Button as={Link} to="/account-center" variant="primary" size="lg">
          <GitHubMark className="w-4 h-4" />
          Connect GitHub
          <ArrowRight className="w-4 h-4" />
        </Button>
      </Plate>
    </div>
  );
}

const sanitizeWebsiteUrl = (raw) => {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const candidate = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : /^[a-z0-9.-]+\.[a-z]{2,}(\/.*)?$/i.test(trimmed)
      ? `https://${trimmed}`
      : null;
  if (!candidate) return null;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
};

// ── Profile Hero ──────────────────────────────────────────────────────────────

function ProfileHero({
  profile,
  totalStars,
  totalForks,
  ownedRepos,
  forkedRepos,
  lastSyncedAt,
  onSync,
  syncing,
  onJumpToRepos,
}) {
  const safeBlogUrl = sanitizeWebsiteUrl(profile?.blog);

  const sideStats = [
    { label: "Followers", val: fmt(profile?.followers) },
    { label: "Following", val: fmt(profile?.following) },
    { label: "Public Repos", val: fmt(profile?.public_repos) },
    { label: "Public Gists", val: fmt(profile?.public_gists) },
  ];

  const bottomStats = [
    { label: "Stars Earned", val: fmt(totalStars), action: onJumpToRepos },
    { label: "Total Forks", val: fmt(totalForks) },
    { label: "Original Repos", val: fmt(ownedRepos?.length), action: onJumpToRepos },
    { label: "Forked Repos", val: fmt(forkedRepos?.length) },
  ];

  return (
    <GrowthRingsPlate
      theme="botanical-ring"
      className="rounded-none text-emerald-50 border border-emerald-900/60 plate-shadow-lg"
    >
      {/* Flex Header Row — zero overlap with profile stats */}
      <div className="px-6 sm:px-8 py-4 border-b border-white/10 flex flex-wrap items-center justify-between gap-3">
        <SectionEyebrow dotColor="#34D399" dark>
          GitHub Intelligence
        </SectionEyebrow>

        <div className="flex flex-wrap items-center gap-3">
          {lastSyncedAt && (
            <span className="text-[11px] font-mono text-emerald-100/80">
              Synced {new Date(lastSyncedAt).toLocaleString()}
            </span>
          )}
          <Button
            onClick={onSync}
            disabled={syncing}
            variant="ink-ghost"
            size="sm"
            className="border-emerald-300/25 hover:bg-white/20"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${syncing ? "animate-spin" : ""}`}
            />
            {syncing ? "Syncing..." : "Sync Data"}
          </Button>
        </div>
      </div>

      {/* Main Profile Body */}
      <div className="p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center gap-6 lg:gap-8">
        <div className="flex flex-col sm:flex-row items-start gap-5 flex-1 min-w-0">
          {profile?.avatar_url && (
            <img
              src={profile.avatar_url}
              alt={profile.login}
              className="w-20 h-20 sm:w-24 sm:h-24 rounded-none border-2 border-emerald-300/30 object-cover shrink-0 bg-emerald-950/50"
            />
          )}

          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-white leading-tight break-words">
                {profile?.name || profile?.login}
              </h1>
              {profile?.hireable && (
                <Badge
                  tone="emerald"
                  className="bg-emerald-500/20 text-emerald-100 border-emerald-400/30"
                >
                  Open to Work
                </Badge>
              )}
            </div>
            <a
              href={`https://github.com/${profile?.login}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-mono text-emerald-100/90 hover:text-white mt-1 transition-colors"
            >
              <GitHubMark className="w-3.5 h-3.5" />
              @{profile?.login}
            </a>

            {profile?.bio && (
              <p className="mt-3 text-sm text-emerald-50/90 max-w-2xl leading-relaxed">
                {profile.bio}
              </p>
            )}

            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-emerald-50/85">
              {profile?.company && (
                <span className="inline-flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-emerald-300/90" />
                  {profile.company}
                </span>
              )}
              {profile?.location && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-emerald-300/90" />
                  {profile.location}
                </span>
              )}
              {safeBlogUrl && (
                <a
                  href={safeBlogUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 underline underline-offset-4 decoration-emerald-300/40 hover:text-white transition-colors"
                >
                  <Globe className="w-3.5 h-3.5 text-emerald-300/90" />
                  Website
                </a>
              )}
              {profile?.twitter_username && (
                <span className="inline-flex items-center gap-1.5">
                  <AtSign className="w-3.5 h-3.5 text-emerald-300/90" />
                  {profile.twitter_username}
                </span>
              )}
              {profile?.email && (
                <span className="inline-flex items-center gap-1.5 break-all">
                  <Mail className="w-3.5 h-3.5 text-emerald-300/90 shrink-0" />
                  {profile.email}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Side Stat Grid */}
        <div className="grid grid-cols-2 gap-px bg-white/15 border border-white/15 lg:w-64 shrink-0">
          {sideStats.map(({ label, val }) => (
            <div
              key={label}
              className="rounded-none bg-[#062C22]/75 backdrop-blur-[2px] px-3.5 py-3"
            >
              <p className="text-xl sm:text-2xl font-bold font-mono text-white leading-none">
                {val}
              </p>
              <p className="text-[11px] text-emerald-100/80 mt-1">{label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom 4-Stat Strip with seamless hairline dividers */}
      <div className="border-t border-white/10 bg-white/10 grid grid-cols-2 sm:grid-cols-4 gap-px">
        {bottomStats.map(({ label, val, action }) =>
          action ? (
            <button
              key={label}
              type="button"
              onClick={action}
              className="group bg-[#062C22]/80 backdrop-blur-[2px] px-5 py-4 text-center transition-colors border border-transparent hover:bg-[#08382B]/90 hover:border-emerald-300/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-300/70 cursor-pointer"
            >
              <p className="text-2xl sm:text-3xl font-bold font-mono text-white leading-none tabular-nums">
                {val}
              </p>
              <p className="inline-flex items-center justify-center gap-1 text-[11px] font-medium text-emerald-100/80 group-hover:text-white mt-1.5 transition-colors">
                {label}
                <ArrowRight className="w-3 h-3 opacity-0 -translate-x-0.5 group-hover:opacity-90 group-hover:translate-x-0 transition-all" aria-hidden="true" />
              </p>
            </button>
          ) : (
            <div
              key={label}
              className="bg-[#062C22]/80 backdrop-blur-[2px] px-5 py-4 text-center"
            >
              <p className="text-2xl sm:text-3xl font-bold font-mono text-white leading-none tabular-nums">
                {val}
              </p>
              <p className="text-[11px] font-medium text-emerald-100/80 mt-1.5">
                {label}
              </p>
            </div>
          )
        )}
      </div>
    </GrowthRingsPlate>
  );
}

// ── Scores Section ────────────────────────────────────────────────────────────

function ScoresSection({ metrics }) {
  const scores = [
    {
      label: "Consistency",
      score: metrics.consistencyScore,
      desc: `${metrics.activeDays} active days of 365`,
    },
    {
      label: "Collaboration",
      score: metrics.collabScore,
      desc: `${fmt(metrics.totalPRs)} PRs + ${fmt(metrics.totalReviews)} reviews (52w)`,
    },
    {
      label: "Open Source Impact",
      score: metrics.osScore,
      desc: "Public owned repos receiving community stars",
    },
    {
      label: "Language Diversity",
      score: metrics.diversityScore,
      desc: `${metrics.langBreakdown?.length ?? 0} languages detected`,
    },
  ];

  const hasMergeRatio =
    metrics.mergeRatio !== null && metrics.mergeRatio !== undefined;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <SectionEyebrow dotColor="#10B981" className="mb-1">
            Developer Intelligence
          </SectionEyebrow>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#111317]">
            CodeLens Performance Scores
          </h2>
        </div>
      </div>

      {/* Flush Horizontal Metric Spec Strip */}
      <div
        className={`border border-stone-200/90 bg-white divide-y sm:divide-y-0 sm:divide-x divide-stone-200/90 grid grid-cols-1 ${
          hasMergeRatio ? "sm:grid-cols-3" : "sm:grid-cols-2"
        }`}
      >
        <div className="px-5 py-4 sm:px-6 flex items-center gap-4 transition-colors hover:bg-[#FAF9F6]">
          <div className="w-10 h-10 rounded-none bg-[#FEF7E0] border border-[#FDE68A] text-[#B45309] flex items-center justify-center shrink-0">
            <Flame className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#6E7685]">
              Best Streak
            </p>
            <p className="text-2xl sm:text-3xl font-bold font-mono text-[#111317] leading-tight">
              <OdometerValue value={metrics.longestStreak ?? 0} />
              <span className="text-sm font-sans font-medium text-[#6E7685] ml-1.5">
                days
              </span>
            </p>
          </div>
        </div>

        <div className="px-5 py-4 sm:px-6 flex items-center gap-4 transition-colors hover:bg-[#FAF9F6]">
          <div className="w-10 h-10 rounded-none bg-[#F7F5F0] border border-[#E5E0D5] text-[#16382E] flex items-center justify-center shrink-0">
            <GitCommitHorizontal className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#6E7685]">
              Commits (52w)
            </p>
            <p className="text-2xl sm:text-3xl font-bold font-mono text-[#111317] leading-tight">
              <OdometerValue
                value={metrics.totalCommits ?? 0}
                formatter={fmt}
              />
            </p>
          </div>
        </div>

        {hasMergeRatio && (
          <div className="px-5 py-4 sm:px-6 flex items-center gap-4 transition-colors hover:bg-[#FAF9F6]">
            <div className="w-10 h-10 rounded-none bg-[#ECFDF5] border border-[#A7F3D0] text-[#047857] flex items-center justify-center shrink-0">
              <GitMerge className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#6E7685]">
                Public PR Merge Rate
              </p>
              <p className="text-2xl sm:text-3xl font-bold font-mono text-[#111317] leading-tight">
                <OdometerValue value={metrics.mergeRatio} suffix="%" />
              </p>
              <p className="text-[10px] text-[#6E7685] mt-0.5">
                All-time · public repos
              </p>
            </div>
          </div>
        )}
      </div>

      {/* 4-Row Ruled Score Ledger */}
      <div className="border border-stone-200/90 bg-white divide-y divide-stone-200/90">
        {scores.map((s) => (
          <ScoreMeter key={s.label} {...s} />
        ))}
      </div>
    </div>
  );
}

// ── Main ──────────────────────────────────────────────────────────────────────

const TABS = [
  { id: "overview", label: "Overview", icon: LayoutGrid },
  { id: "repositories", label: "Repositories", icon: FolderGit2 },
  { id: "prs", label: "Pull Requests", icon: GitPullRequest },
  { id: "activity", label: "Activity & Interests", icon: Activity },
];

export default function GitHubIntelligencePage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [errorCode, setErrorCode] = useState(null);
  const [syncing, setSyncing] = useState(false);
  const [syncMsg, setSyncMsg] = useState(null);
  const [activeTab, setActiveTab] = useState("overview");
  const syncTimerRef = useRef(null);
  const tablistRef = useRef(null);
  const tabRefs = useRef({});

  useEffect(() => {
    let cancelled = false;
    getGitHubDashboard()
      .then((res) => {
        if (!cancelled) setData(res.data.data);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.response?.data?.message || err.message);
          setErrorCode(err.response?.data?.code || null);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (syncTimerRef.current) {
        clearTimeout(syncTimerRef.current);
      }
    };
  }, []);

  const handleRetry = useCallback(() => {
    setError(null);
    setErrorCode(null);
    setLoading(true);
    getGitHubDashboard()
      .then((res) => setData(res.data.data))
      .catch((err) => {
        setError(err.response?.data?.message || err.message);
        setErrorCode(err.response?.data?.code || null);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSync = async () => {
    setSyncing(true);
    setSyncMsg(null);
    if (syncTimerRef.current) {
      clearTimeout(syncTimerRef.current);
    }
    try {
      const res = await syncGitHubDashboard();
      setData(res.data.data);
      setSyncMsg({ type: "success", text: "Dashboard synced successfully." });
    } catch (err) {
      setSyncMsg({
        type: "error",
        text: err.response?.data?.message || "Failed to sync dashboard.",
      });
    } finally {
      setSyncing(false);
      syncTimerRef.current = setTimeout(() => {
        setSyncMsg(null);
        syncTimerRef.current = null;
      }, 5000);
    }
  };

  const handleJumpToRepos = useCallback(() => {
    setActiveTab("repositories");
    window.requestAnimationFrame(() => {
      tablistRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }, []);

  const handleTabKeyDown = useCallback((e, idx) => {
    let nextIdx = null;
    if (e.key === "ArrowRight") nextIdx = (idx + 1) % TABS.length;
    else if (e.key === "ArrowLeft") nextIdx = (idx - 1 + TABS.length) % TABS.length;
    else if (e.key === "Home") nextIdx = 0;
    else if (e.key === "End") nextIdx = TABS.length - 1;

    if (nextIdx !== null) {
      e.preventDefault();
      const nextTab = TABS[nextIdx];
      setActiveTab(nextTab.id);
      tabRefs.current[nextTab.id]?.focus();
    }
  }, []);

  if (loading && !data) return <Skeleton />;
  if (errorCode === "GITHUB_NOT_CONNECTED" || error?.toLowerCase().includes("not connected")) return <NotConnected />;
  if (error) {
    const isTokenExpired =
      errorCode === "GITHUB_TOKEN_INVALID" ||
      /token invalid|expired|reconnect/i.test(error);
    return (
      <div className="w-full flex-1 bg-white flex items-center justify-center px-4 py-20">
        <Plate
          variant="paper"
          padding="lg"
          className="max-w-md w-full text-center rounded-none"
        >
          <div className="w-12 h-12 rounded-none bg-[#FFF1F2] border border-[#FECDD3] text-[#E11D48] flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold text-[#111317] mb-2">
            Failed to load GitHub data
          </h1>
          <p className="text-sm text-[#525866] leading-relaxed">{error}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {isTokenExpired && (
              <Button as={Link} to="/account-center" variant="primary" size="md">
                Reconnect GitHub
              </Button>
            )}
            <Button onClick={handleRetry} variant="secondary" size="md">
              <RefreshCw className="w-4 h-4" />
              Retry
            </Button>
          </div>
        </Plate>
      </div>
    );
  }
  if (!data) return <NotConnected />;

  const {
    profile,
    orgs,
    ownedRepos,
    forkedRepos,
    topByStars,
    totalStars,
    totalForks,
    langByBytes,
    contributions,
    events,
    gists,
    starred,
    starredTopics,
    starredLangs,
    prs,
    issues,
    metrics,
  } = data;

  const tabCounts = {
    repositories: topByStars?.length || 0,
    prs: (prs?.total_count || 0) + (issues?.total_count || 0),
    activity: (events?.length || 0) + (gists?.length || 0),
  };

  const memberSinceDate = profile?.created_at ? new Date(profile.created_at) : null;
  const accountYears =
    memberSinceDate && !Number.isNaN(memberSinceDate.getTime())
      ? Math.max(0, new Date().getFullYear() - memberSinceDate.getFullYear())
      : null;

  return (
    <div className="w-full flex-1 bg-white px-4 sm:px-6 md:px-8 py-8 sm:py-12 relative">
      {/* Sync Toast Notification */}
      <AnimatePresence>
        {syncMsg && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2 }}
            className="fixed top-20 left-1/2 -translate-x-1/2 z-50 w-full max-w-md px-4"
          >
            <div
              className={`rounded-none border px-4 py-3 flex items-center justify-between gap-3 popover-shadow ${
                syncMsg.type === "error"
                  ? "bg-[#FFF1F2] border-[#FECDD3] text-[#BE123C]"
                  : "bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]"
              }`}
            >
              <div className="flex items-center gap-2.5 text-sm font-semibold">
                {syncMsg.type === "error" ? (
                  <AlertCircle className="w-4 h-4 shrink-0" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                )}
                <span>{syncMsg.text}</span>
              </div>
              <button
                type="button"
                onClick={() => setSyncMsg(null)}
                aria-label="Dismiss notification"
                className="opacity-70 hover:opacity-100 transition-opacity"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-w-7xl mx-auto space-y-8">
        {/* Hero */}
        <ProfileHero
          profile={profile}
          totalStars={totalStars}
          totalForks={totalForks}
          ownedRepos={ownedRepos}
          forkedRepos={forkedRepos}
          lastSyncedAt={data.lastSyncedAt}
          onSync={handleSync}
          syncing={syncing}
          onJumpToRepos={handleJumpToRepos}
        />

        {/* Tabbed Workspace Navigation */}
        <div ref={tablistRef} className="flex items-center justify-between gap-4 scroll-mt-20">
          <div
            role="tablist"
            aria-label="GitHub analytics sections"
            className="inline-flex items-center gap-1 rounded-none bg-[#F7F5F0] border border-[#E5E0D5] p-1.5 overflow-x-auto no-scrollbar max-w-full"
          >
            {TABS.map((tab, idx) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              const count = tabCounts[tab.id];
              return (
                <button
                  key={tab.id}
                  ref={(el) => {
                    tabRefs.current[tab.id] = el;
                  }}
                  id={`github-tab-${tab.id}`}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-controls={`github-panel-${tab.id}`}
                  tabIndex={isActive ? 0 : -1}
                  onClick={() => setActiveTab(tab.id)}
                  onKeyDown={(e) => handleTabKeyDown(e, idx)}
                  className={`relative inline-flex items-center gap-2 px-4 py-2 rounded-none text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16382E]/50 ${
                    isActive
                      ? "text-[#111317]"
                      : "text-[#525866] hover:text-[#111317]"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="github-active-tab"
                      transition={{
                        type: "spring",
                        stiffness: 420,
                        damping: 34,
                      }}
                      className="absolute inset-0 rounded-none bg-white border border-stone-200/90 plate-shadow"
                    />
                  )}
                  <Icon className="relative z-10 w-4 h-4 shrink-0" />
                  <span className="relative z-10">{tab.label}</span>
                  {count > 0 && (
                    <span
                      className={`relative z-10 rounded-none px-1.5 py-0.5 text-[10px] font-mono font-semibold leading-none tabular-nums ${
                        isActive
                          ? "bg-[#F7F5F0] text-[#111317]"
                          : "bg-black/[0.06] text-[#525866]"
                      }`}
                    >
                      {fmt(count)}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Tab Panels */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            id={`github-panel-${activeTab}`}
            role="tabpanel"
            aria-labelledby={`github-tab-${activeTab}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="space-y-6"
          >
            {activeTab === "overview" && (
              <>
                {metrics && <ScoresSection metrics={metrics} />}
                <ContribHeatmap contributions={contributions} />
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <LangBytesChart langByBytes={langByBytes} />
                  <ActivityChart activityByMonth={metrics?.activityByMonth} />
                </div>
              </>
            )}

            {activeTab === "repositories" &&
              (topByStars?.length > 0 ? (
                <TopReposTable repos={topByStars} />
              ) : (
                <Plate
                  variant="paper"
                  padding="lg"
                  className="text-center rounded-none"
                >
                  <div className="flex justify-center mb-3">
                    <EmptyStateSpot className="w-32 h-24" />
                  </div>
                  <p className="text-base font-bold text-[#111317]">
                    No repositories found
                  </p>
                  <p className="text-sm text-[#525866] mt-1">
                    Sync your GitHub account once you have public repositories.
                  </p>
                </Plate>
              ))}

            {activeTab === "prs" && (
              <PRFootprint
                prs={prs}
                issues={issues}
                mergeRatio={metrics?.mergeRatio}
              />
            )}

            {activeTab === "activity" && (
              <>
                {(events?.length > 0 || gists?.length > 0) && (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <ActivityFeed events={events} />
                    <GistsPanel gists={gists} />
                  </div>
                )}

                <StarredInsights
                  starred={starred}
                  starredTopics={starredTopics}
                  starredLangs={starredLangs}
                />

                {orgs?.length > 0 && <OrgsPanel orgs={orgs} />}

                {profile && (
                  <div className="pt-2">
                    <SectionEyebrow dotColor="#6E7685" className="mb-3">
                      Developer Footprint
                    </SectionEyebrow>
                    <div className="flex flex-wrap gap-2.5">
                      {[
                        {
                          label: "Account Age",
                          val:
                            accountYears === null
                              ? "—"
                              : accountYears === 0
                                ? "Under 1 yr"
                                : `${accountYears} yr${accountYears === 1 ? "" : "s"}`,
                        },
                        {
                          label: "Member Since",
                          val: memberSinceDate
                            ? memberSinceDate.getFullYear()
                            : "—",
                        },
                        {
                          label: "Public Repos",
                          val: fmt(profile.public_repos),
                        },
                        {
                          label: "Public Gists",
                          val: fmt(profile.public_gists),
                        },
                        {
                          label: "Community",
                          val: `${fmt(profile.followers)} followers`,
                        },
                        {
                          label: "Availability",
                          val: profile.hireable ? "Open to Work" : "Active Builder",
                        },
                      ].map(({ label, val }) => (
                        <div
                          key={label}
                          className="inline-flex items-center gap-2 rounded-none bg-[#F7F5F0] border border-[#E5E0D5] px-4 py-2"
                        >
                          <span className="text-[11px] font-medium text-[#6E7685]">
                            {label}
                          </span>
                          <span className="h-3 w-px bg-[#D5CEC0]" aria-hidden="true" />
                          <span className="text-xs font-semibold font-mono text-[#111317] tabular-nums">
                            {String(val)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
