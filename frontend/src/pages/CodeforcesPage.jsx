import { createElement, useMemo, useState } from "react";
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  BarChart3,
  Building2,
  Clock,
  ExternalLink,
  Flame,
  Loader2,
  MapPin,
  RefreshCw,
  TrendingUp,
  Trophy,
  Unlink,
  X,
} from "lucide-react";
import { useCodeforces } from "../hooks/useCodeforces";
import VerifyModal from "../components/codeforces/VerifyModal";
import RatingChart from "../components/codeforces/RatingChart";
import ActivityHeatmap from "../components/codeforces/ActivityHeatmap";
import SubmissionsTable from "../components/codeforces/SubmissionsTable";
import { Button, Plate, SectionEyebrow } from "../components/ui/Primitives";
import DitherMistPlate from "../components/plates/DitherMistPlate";
import MagneticMatrixPlate from "../components/plates/MagneticMatrixPlate";
import { OdometerValue } from "../components/plates/TactilePrimitives";

// ── Official Codeforces Rank Colors (exact lowercase lookup) ─────────────────
const RANK_COLORS = {
  "legendary grandmaster": {
    text: "text-[#FF0000]",
    dot: "#FF0000",
    bg: "bg-white",
  },
  "international grandmaster": {
    text: "text-[#FF2222]",
    dot: "#FF2222",
    bg: "bg-white",
  },
  grandmaster: {
    text: "text-[#FF3333]",
    dot: "#FF3333",
    bg: "bg-white",
  },
  "international master": {
    text: "text-[#FF8C00]",
    dot: "#FF8C00",
    bg: "bg-white",
  },
  master: {
    text: "text-[#FF8C00]",
    dot: "#FF8C00",
    bg: "bg-white",
  },
  "candidate master": {
    text: "text-[#AA00AA]",
    dot: "#AA00AA",
    bg: "bg-white",
  },
  expert: {
    text: "text-[#0000FF]",
    dot: "#2563EB",
    bg: "bg-white",
  },
  specialist: {
    text: "text-[#03A89E]",
    dot: "#03A89E",
    bg: "bg-white",
  },
  pupil: {
    text: "text-[#008000]",
    dot: "#16A34A",
    bg: "bg-white",
  },
  newbie: {
    text: "text-[#808080]",
    dot: "#808080",
    bg: "bg-white",
  },
  unrated: {
    text: "text-[#6E7685]",
    dot: "#94A3B8",
    bg: "bg-white/95",
  },
};

const getRankStyle = (rank = "") =>
  RANK_COLORS[rank.toLowerCase()] || RANK_COLORS.unrated;

const toPlainObject = (val) => {
  if (!val) return {};
  if (val instanceof Map) return Object.fromEntries(val);
  return val;
};

// Authentic Codeforces rating tier colors for difficulty histogram
const DIFFICULTY_TIERS = [
  { label: "<1200", color: "#10B981" },
  { label: "1200–1399", color: "#0891B2" },
  { label: "1400–1599", color: "#2563EB" },
  { label: "1600–1899", color: "#7C3AED" },
  { label: "1900–2099", color: "#D97706" },
  { label: "2100+", color: "#E11D48" },
];

const getDifficultyTierColor = (ratingKey) => {
  if (ratingKey === "unrated") return "#64748B";
  if (ratingKey === "2500plus") return "#E11D48";
  const r = parseInt(ratingKey, 10);
  if (!Number.isFinite(r)) return "#64748B";
  if (r < 1200) return "#10B981";
  if (r < 1400) return "#0891B2";
  if (r < 1600) return "#2563EB";
  if (r < 1900) return "#7C3AED";
  if (r < 2100) return "#D97706";
  return "#E11D48";
};

// ── Sub-components ───────────────────────────────────────────────────────────

function NotConnectedPage({ onOpenModal }) {
  return (
    <div className="flex-1 w-full bg-white px-4 sm:px-6 py-10 sm:py-16 flex flex-col items-center justify-center">
      <DitherMistPlate
        palette="obsidian-ember"
        className="w-full max-w-4xl rounded-none border border-white/10 plate-shadow-lg mb-8 sm:mb-10"
      >
        <div className="px-6 sm:px-10 lg:px-12 py-12 sm:py-16 text-center flex flex-col items-center text-slate-50">
          {/* Dark-native architectural icon frame */}
          <div className="relative w-20 h-20 rounded-none bg-white/[0.06] border border-white/15 ring-8 ring-white/[0.03] flex items-center justify-center mb-7">
            <span
              aria-hidden="true"
              className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-[#F15A29] shadow-[0_0_10px_#F15A29]"
            />
            <TrendingUp className="w-8 h-8 text-[#93C5FD]" strokeWidth={1.75} />
          </div>

          <SectionEyebrow dotColor="#F15A29" dark className="mb-3">
            Codeforces Telemetry
          </SectionEyebrow>

          <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-white leading-[1.08] mb-4">
            Connect your{" "}
            <span className="text-[#93C5FD]">Codeforces</span> profile
          </h1>

          <p className="text-sm sm:text-base text-slate-200 leading-relaxed max-w-xl mx-auto mb-8">
            Verify handle ownership in under 30 seconds by temporarily placing a
            one-time code in your Codeforces Last Name. No password needed — we
            only read public ratings, contests, and submissions.
          </p>

          <Button
            variant="coral"
            size="lg"
            onClick={onOpenModal}
            className="group/cta"
          >
            Connect Codeforces
            <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover/cta:translate-x-1" />
          </Button>
        </div>
      </DitherMistPlate>

      {/* Flush Horizontal Metric Spec Strip */}
      <div className="w-full max-w-4xl border border-stone-200/90 bg-stone-200/90 gap-px grid grid-cols-2 lg:grid-cols-4">
        {[
          {
            icon: TrendingUp,
            label: "Rating History",
            hint: "Tier-aware curve",
            color: "text-[#2563EB]",
          },
          {
            icon: Flame,
            label: "Activity Heatmap",
            hint: "52-week UTC grid",
            color: "text-[#F15A29]",
          },
          {
            icon: BarChart3,
            label: "Tag Analytics",
            hint: "Click-to-filter log",
            color: "text-[#2563EB]",
          },
          {
            icon: Trophy,
            label: "Contest Stats",
            hint: "Ranks & verdicts",
            color: "text-[#D97706]",
          },
        ].map((item) => (
          <div
            key={item.label}
            className="bg-white p-5 sm:p-6 flex flex-col items-center text-center gap-2.5 hover:bg-[#FAF9F6] transition-colors"
          >
            <span className="w-9 h-9 rounded-none bg-[#F7F5F0] border border-stone-200/90 flex items-center justify-center">
              {createElement(item.icon, {
                className: `w-4 h-4 ${item.color}`,
              })}
            </span>
            <span className="text-xs font-semibold text-[#111317]">
              {item.label}
            </span>
            <span className="text-[11px] font-mono text-[#6E7685]">{item.hint}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function ProfileHero({ profile, syncing, onRefresh, onDisconnect }) {
  const [confirmDisconnect, setConfirmDisconnect] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);

  const rankStyle = getRankStyle(profile?.rank);
  const showAvatar = Boolean(profile?.avatar) && !avatarFailed;
  const initials = (profile?.handle || "CF").slice(0, 2).toUpperCase();

  return (
    <MagneticMatrixPlate
      theme="cobalt-light"
      className="rounded-none border border-stone-200/90 plate-shadow p-6 sm:p-8 lg:p-10"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        {/* Identity */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-5 min-w-0">
          {showAvatar ? (
            <img
              src={profile.avatar}
              alt={`${profile.handle} avatar`}
              onError={() => setAvatarFailed(true)}
              className="w-20 h-20 sm:w-24 sm:h-24 rounded-none object-cover border border-stone-200 bg-white shadow-xs shrink-0"
            />
          ) : (
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-none bg-[#EFF6FF] border border-[#BFDBFE] flex items-center justify-center font-mono text-2xl font-bold text-[#1D4ED8] shadow-xs shrink-0">
              {initials}
            </div>
          )}

          <div className="min-w-0">
            <SectionEyebrow dotColor="#2563EB" className="mb-2">
              Connected Handle
            </SectionEyebrow>

            <div className="flex flex-wrap items-center gap-3">
              <h1 className="font-mono text-2xl sm:text-4xl font-bold tracking-tight text-[#111317] break-all">
                {profile?.handle}
              </h1>
              <span
                className={`inline-flex items-center gap-1.5 rounded-none border border-stone-200/90 px-3 py-1 text-xs font-bold capitalize shadow-2xs ${rankStyle.bg} ${rankStyle.text}`}
              >
                <span
                  aria-hidden="true"
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: rankStyle.dot }}
                />
                {profile?.rank || "Unrated"}
              </span>
            </div>

            {/* Metadata row */}
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#525866]">
              {profile?.handle && (
                <a
                  href={`https://codeforces.com/profile/${encodeURIComponent(profile.handle)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[#2563EB] hover:text-[#111317] transition-colors font-medium"
                >
                  codeforces.com/profile
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
              {profile?.country && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#6E7685]" />
                  {profile.country}
                </span>
              )}
              {profile?.organization && (
                <span className="inline-flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-[#6E7685]" />
                  <span className="truncate max-w-[260px]">
                    {profile.organization}
                  </span>
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Live Rating Callout + Actions */}
        <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row sm:items-center lg:items-end xl:items-center gap-4 shrink-0">
          <div className="rounded-none bg-white/85 backdrop-blur-xs border border-stone-200/90 px-4 py-2.5 flex items-baseline gap-2.5 shadow-2xs">
            <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#6E7685]">
              Live Rating
            </span>
            <OdometerValue
              value={typeof profile?.rating === "number" ? profile.rating : null}
              className="font-mono text-2xl font-bold tracking-tight text-[#111317]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              variant="secondary"
              size="md"
              onClick={onRefresh}
              disabled={syncing}
            >
              <RefreshCw className={`w-4 h-4 ${syncing ? "animate-spin" : ""}`} />
              {syncing ? "Syncing..." : "Refresh"}
            </Button>

            {!confirmDisconnect ? (
              <Button
                variant="ghost"
                size="md"
                onClick={() => setConfirmDisconnect(true)}
                className="text-[#525866] hover:text-[#BE123C] hover:bg-[#FFF1F2] bg-white/75"
              >
                <Unlink className="w-4 h-4" />
                Disconnect
              </Button>
            ) : (
              <div className="inline-flex flex-wrap items-center gap-2 rounded-none bg-[#FFF1F2] border border-[#FECDD3] p-1">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setConfirmDisconnect(false)}
                >
                  Cancel
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => {
                    setConfirmDisconnect(false);
                    onDisconnect();
                  }}
                >
                  Confirm Disconnect
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Footer sync metadata */}
      {profile?.lastSyncedAt && (
        <div className="mt-6 pt-4 border-t border-stone-200/80 flex flex-wrap items-center justify-between gap-2 text-xs text-[#6E7685]">
          <span className="inline-flex items-center gap-1.5 font-mono">
            <Clock className="w-3.5 h-3.5" />
            Last synced: {new Date(profile.lastSyncedAt).toLocaleString()}
          </span>
          {profile?.maxRank && (
            <span className="capitalize">
              Peak rank:{" "}
              <strong className="text-[#111317] font-semibold">
                {profile.maxRank}
              </strong>
            </span>
          )}
        </div>
      )}
    </MagneticMatrixPlate>
  );
}

function TagsChart({ byTag = {}, selectedTag, onToggleTag }) {
  const [hoveredTag, setHoveredTag] = useState(null);

  const sorted = useMemo(() => {
    const entries = Object.entries(toPlainObject(byTag)).filter(
      ([, v]) => Number(v) > 0
    );
    return entries.sort((a, b) => Number(b[1]) - Number(a[1])).slice(0, 12);
  }, [byTag]);

  if (!sorted.length) {
    return (
      <p className="text-sm text-[#6E7685] py-8 text-center">
        No tag data recorded yet.
      </p>
    );
  }

  const max = Number(sorted[0][1]) || 1;
  const total = sorted.reduce((acc, [, v]) => acc + Number(v), 0) || 1;

  return (
    <div className="space-y-2.5">
      {sorted.map(([tag, rawCount]) => {
        const count = Number(rawCount);
        const pct = Math.max(4, Math.round((count / max) * 100));
        const share = Math.round((count / total) * 100);
        const isHovered = hoveredTag === tag;
        const isSelected = selectedTag === tag;

        return (
          <button
            key={tag}
            type="button"
            onClick={() => onToggleTag?.(tag)}
            onMouseEnter={() => setHoveredTag(tag)}
            onMouseLeave={() => setHoveredTag(null)}
            aria-pressed={isSelected}
            className={`w-full text-left rounded-none px-2.5 py-2 -mx-2.5 transition-colors cursor-pointer space-y-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
              isSelected
                ? "bg-[#EFF6FF] ring-1 ring-[#BFDBFE]"
                : "hover:bg-[#F7F5F0]/80"
            }`}
          >
            <div className="flex items-center justify-between gap-3 text-xs">
              <span
                className={`font-medium capitalize truncate ${
                  isSelected ? "text-[#1D4ED8] font-semibold" : "text-[#111317]"
                }`}
              >
                {tag}
              </span>
              {/* Fixed tabular-nums width prevents layout jitter on hover */}
              <span className="font-mono tabular-nums text-[#525866] w-20 text-right shrink-0">
                <strong className={isSelected ? "text-[#1D4ED8]" : "text-[#111317]"}>
                  {count}
                </strong>
                <span
                  className={`inline-block w-10 text-right transition-opacity duration-150 ${
                    isHovered || isSelected
                      ? "opacity-100 text-[#2563EB]"
                      : "opacity-0"
                  }`}
                >
                  {share}%
                </span>
              </span>
            </div>
            <div className="h-2.5 w-full rounded-none bg-[#F1F5F9] overflow-hidden">
              <div
                className="h-full rounded-none transition-all duration-300"
                style={{
                  width: `${pct}%`,
                  backgroundColor: isSelected
                    ? "#1D4ED8"
                    : isHovered
                      ? "#1D4ED8"
                      : "#2563EB",
                }}
              />
            </div>
          </button>
        );
      })}
    </div>
  );
}

function DifficultyChart({ byRating = {} }) {
  const [hoveredBucket, setHoveredBucket] = useState(null);

  const buckets = useMemo(() => {
    return Object.entries(toPlainObject(byRating))
      .filter(([, v]) => Number(v) > 0)
      .sort(([a], [b]) => {
        if (a === "unrated") return 1;
        if (b === "unrated") return -1;
        return parseInt(a, 10) - parseInt(b, 10);
      });
  }, [byRating]);

  if (!buckets.length) {
    return (
      <p className="text-sm text-[#6E7685] py-8 text-center">
        No difficulty distribution recorded yet.
      </p>
    );
  }

  const max = Math.max(...buckets.map(([, v]) => Number(v)), 1);

  return (
    <div className="space-y-4">
      <div className="space-y-3">
        {buckets.map(([rating, rawCount]) => {
          const count = Number(rawCount);
          const pct = Math.max(4, Math.round((count / max) * 100));
          const label = rating === "2500plus" ? "2500+" : rating;
          const isHovered = hoveredBucket === rating;
          const barColor = getDifficultyTierColor(rating);

          return (
            <div
              key={rating}
              onMouseEnter={() => setHoveredBucket(rating)}
              onMouseLeave={() => setHoveredBucket(null)}
              className="flex items-center gap-3 group"
            >
              <span
                className={`font-mono text-xs tabular-nums w-16 shrink-0 text-right ${
                  rating === "unrated"
                    ? "text-[#6E7685] capitalize"
                    : "font-semibold text-[#525866]"
                }`}
              >
                {label}
              </span>
              <div className="flex-1 h-3 rounded-none bg-[#F1F5F9] overflow-hidden">
                <div
                  className="h-full rounded-none transition-all duration-300"
                  style={{
                    width: `${pct}%`,
                    backgroundColor: barColor,
                    opacity: hoveredBucket && !isHovered ? 0.45 : 1,
                  }}
                />
              </div>
              <span
                className="font-mono text-xs tabular-nums w-9 shrink-0 text-right transition-colors font-semibold"
                style={{ color: isHovered ? barColor : "#525866" }}
              >
                {count}
              </span>
            </div>
          );
        })}
      </div>

      {/* Compact rating tier color key */}
      <div className="pt-3 border-t border-stone-100 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[10px] font-mono text-[#6E7685]">
        {DIFFICULTY_TIERS.map((tier) => (
          <span key={tier.label} className="inline-flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="w-2 h-2 rounded-full shrink-0"
              style={{ backgroundColor: tier.color }}
            />
            {tier.label}
          </span>
        ))}
      </div>
    </div>
  );
}

// ── Main Page ────────────────────────────────────────────────────────────────

export default function CodeforcesPage() {
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedTag, setSelectedTag] = useState(null);

  const {
    profile,
    ratingHistory,
    submissions,
    isConnected,
    isPending,
    loading,
    syncing,
    error,
    clearError,
    verificationCode,
    pendingHandle,
    connectLoading,
    connectError,
    initiateConnect,
    verifyConnect,
    refresh,
    disconnect,
  } = useCodeforces();

  const handleToggleTag = (tag) => {
    setSelectedTag((prev) => (prev === tag ? null : tag));
  };

  // ── Loading ────────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-white py-24 px-6">
        <div className="w-11 h-11 rounded-full border-[3px] border-stone-200 border-t-[#2563EB] animate-cl-spin mb-4" />
        <p className="font-display text-sm font-semibold text-[#111317]">
          Loading Codeforces telemetry…
        </p>
        <p className="text-xs text-[#6E7685] mt-1">
          Fetching ratings, heatmap, and recent verdicts
        </p>
      </div>
    );
  }

  // ── Not connected ──────────────────────────────────────────────────────────
  if (!isConnected) {
    return (
      <div className="flex-1 flex flex-col bg-white">
        {isPending && (
          <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6">
            <div className="rounded-none bg-[#FEF7E0] border border-[#FDE68A] px-5 py-4 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-8 h-8 rounded-none bg-white border border-[#FDE68A] text-[#B45309] flex items-center justify-center shrink-0">
                  <Clock className="w-4 h-4" />
                </span>
                <p className="text-xs sm:text-sm font-medium text-[#78350F]">
                  Pending verification for handle:{" "}
                  <strong className="font-mono font-bold text-[#111317]">
                    {pendingHandle || "your account"}
                  </strong>
                </p>
              </div>
              <Button
                variant="primary"
                size="sm"
                onClick={() => setModalOpen(true)}
              >
                Resume Verification
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>
        )}

        <NotConnectedPage onOpenModal={() => setModalOpen(true)} />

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

  // ── Connected data prep ────────────────────────────────────────────────────
  const stats = profile?.stats || {};
  const dailyActivity = toPlainObject(stats.dailyActivity);
  const byTag = toPlainObject(stats.byTag);
  const byRating = toPlainObject(stats.byRating);

  const verdictBreakdown = [
    {
      code: "AC",
      count: stats.acceptedSubmissions ?? 0,
      color: "bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]",
    },
    {
      code: "WA",
      count: stats.wrongAnswers ?? 0,
      color: "bg-[#FFF1F2] text-[#BE123C] border-[#FECDD3]",
    },
    {
      code: "TLE",
      count: stats.timeLimitExceeded ?? 0,
      color: "bg-[#FEF7E0] text-[#B45309] border-[#FDE68A]",
    },
    {
      code: "RE",
      count: stats.runtimeErrors ?? 0,
      color: "bg-[#EEF2FF] text-[#4338CA] border-[#C7D2FE]",
    },
    {
      code: "CE",
      count: stats.compilationErrors ?? 0,
      color: "bg-stone-100 text-stone-700 border-stone-200/80",
    },
  ];

  // ── Connected view ─────────────────────────────────────────────────────────
  return (
    <div className="flex-1 w-full bg-white text-[#111317] pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 space-y-6 sm:space-y-8">
        {/* Profile Hero (Full-Bleed Interactive Dot Matrix) */}
        <ProfileHero
          profile={profile}
          syncing={syncing}
          onRefresh={refresh}
          onDisconnect={disconnect}
        />

        {/* Sync status banners */}
        {(syncing || profile?.syncStatus === "syncing") && (
          <div className="rounded-none bg-[#EFF6FF] border border-[#BFDBFE] px-5 py-3.5 flex items-center gap-3">
            <Loader2 className="w-4 h-4 text-[#2563EB] animate-spin shrink-0" />
            <p className="text-xs sm:text-sm font-medium text-[#1E3A8A]">
              Syncing Codeforces submissions and rating history...
            </p>
          </div>
        )}

        {profile?.syncStatus === "failed" && !syncing && (
          <div className="rounded-none bg-[#FEF7E0] border border-[#FDE68A] px-5 py-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-start gap-3 min-w-0">
              <AlertTriangle className="w-4 h-4 text-[#B45309] shrink-0 mt-0.5" />
              <p className="text-xs sm:text-sm font-medium text-[#78350F]">
                Last sync failed
                {profile.syncError ? `: ${profile.syncError}` : "."}
              </p>
            </div>
            <Button variant="primary" size="sm" onClick={refresh}>
              <RefreshCw className="w-3.5 h-3.5" />
              Retry Sync
            </Button>
          </div>
        )}

        {/* KPI Hierarchy */}
        <section className="space-y-4" aria-label="Key Codeforces metrics">
          {/* Flush Horizontal Metric Spec Strip */}
          <div className="border border-stone-200/90 bg-stone-200/90 gap-px grid grid-cols-2 lg:grid-cols-4">
            <div className="bg-white p-6 flex flex-col justify-between h-full">
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#1D4ED8]">
                Rating
              </span>
              <OdometerValue
                value={typeof profile?.rating === "number" ? profile.rating : null}
                className="mt-2 font-mono text-4xl font-bold tracking-tight text-[#111317] leading-none"
              />
              <span className="mt-2.5 text-xs text-[#6E7685] capitalize">
                {profile?.rank || "Unrated"}
              </span>
            </div>

            <div className="bg-white p-6 flex flex-col justify-between h-full">
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#525866]">
                Solved
              </span>
              <OdometerValue
                value={typeof stats.totalSolved === "number" ? stats.totalSolved : null}
                className="mt-2 font-mono text-4xl font-bold tracking-tight text-[#111317] leading-none"
              />
              <span className="mt-2.5 text-xs text-[#6E7685]">
                {stats.totalSubmissions != null
                  ? `${stats.totalSubmissions.toLocaleString()} total submissions`
                  : "Unique problems solved"}
              </span>
            </div>

            <div className="bg-white p-6 flex flex-col justify-between h-full">
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#B45309]">
                Contests
              </span>
              <OdometerValue
                value={
                  typeof stats.contestsParticipated === "number"
                    ? stats.contestsParticipated
                    : null
                }
                className="mt-2 font-mono text-4xl font-bold tracking-tight text-[#111317] leading-none"
              />
              <span className="mt-2.5 text-xs text-[#6E7685]">
                Rated rounds played
              </span>
            </div>

            <div className="bg-white p-6 flex flex-col justify-between h-full">
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#C84317]">
                Current Streak
              </span>
              <p className="mt-2 font-mono text-4xl font-bold tracking-tight tabular-nums text-[#111317] leading-none">
                {typeof stats.currentStreak === "number" ? (
                  <>
                    <OdometerValue value={stats.currentStreak} className="font-mono" />
                    <span className="text-base font-medium text-[#C84317] ml-1.5">
                      {stats.currentStreak === 1 ? "day" : "days"}
                    </span>
                  </>
                ) : (
                  "—"
                )}
              </p>
              <span className="mt-2.5 text-xs text-[#6E7685]">
                Consecutive active days
              </span>
            </div>
          </div>

          {/* Compact secondary strip */}
          <Plate
            variant="white"
            padding="sm"
            className="flex flex-col xl:flex-row xl:items-center justify-between gap-4"
          >
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 xl:gap-8">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#6E7685]">
                  Peak Rating
                </p>
                <p className="font-mono text-base font-bold tabular-nums text-[#111317] mt-0.5">
                  {profile?.maxRating ?? "—"}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#6E7685]">
                  Acceptance Rate
                </p>
                <p className="font-mono text-base font-bold tabular-nums text-[#111317] mt-0.5">
                  {stats.successRate != null ? `${stats.successRate}%` : "—"}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#6E7685]">
                  Best Rank
                </p>
                <p className="font-mono text-base font-bold tabular-nums text-[#111317] mt-0.5">
                  {stats.bestRank != null ? `#${stats.bestRank}` : "—"}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#6E7685]">
                  Longest Streak
                </p>
                <p className="font-mono text-base font-bold tabular-nums text-[#111317] mt-0.5">
                  {stats.longestStreak != null ? `${stats.longestStreak}d` : "—"}
                </p>
              </div>
            </div>

            <div className="pt-3 xl:pt-0 xl:pl-6 border-t xl:border-t-0 xl:border-l border-stone-200 flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#6E7685] mr-1">
                Verdicts
              </span>
              {verdictBreakdown.map((v) => (
                <span
                  key={v.code}
                  className={`inline-flex items-center gap-1.5 rounded-none border px-2.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums ${v.color}`}
                >
                  <span>{v.code}</span>
                  <span className="opacity-80">{v.count}</span>
                </span>
              ))}
            </div>
          </Plate>
        </section>

        {/* Rating History */}
        <Plate as="section" variant="white" padding="md">
          <div className="mb-5">
            <SectionEyebrow dotColor="#2563EB" className="mb-1.5">
              Performance
            </SectionEyebrow>
            <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#111317]">
              Rating History
            </h2>
          </div>
          <RatingChart history={ratingHistory} />
        </Plate>

        {/* Activity Heatmap */}
        <Plate as="section" variant="white" padding="md">
          <div className="mb-5">
            <SectionEyebrow dotColor="#2563EB" className="mb-1.5">
              Consistency
            </SectionEyebrow>
            <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#111317]">
              Submission Activity
            </h2>
          </div>
          <ActivityHeatmap dailyActivity={dailyActivity} />
        </Plate>

        {/* 2-col Tags + Difficulty */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Plate variant="white" padding="md">
            <div className="mb-5 flex items-start justify-between gap-3">
              <div>
                <SectionEyebrow dotColor="#2563EB" className="mb-1.5">
                  Topics
                </SectionEyebrow>
                <h2 className="font-display text-xl font-bold tracking-tight text-[#111317]">
                  Problems by Tag
                </h2>
                <p className="text-[11px] text-[#6E7685] mt-1">
                  Click any tag to filter recent submissions below
                </p>
              </div>
              {selectedTag && (
                <button
                  type="button"
                  onClick={() => setSelectedTag(null)}
                  className="inline-flex items-center gap-1 rounded-none bg-[#EFF6FF] border border-[#BFDBFE] px-2.5 py-1 text-[11px] font-semibold text-[#1D4ED8] hover:bg-[#DBEAFE] transition-colors shrink-0 cursor-pointer"
                >
                  Clear
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
            <TagsChart
              byTag={byTag}
              selectedTag={selectedTag}
              onToggleTag={handleToggleTag}
            />
          </Plate>

          <Plate variant="white" padding="md">
            <div className="mb-5">
              <SectionEyebrow dotColor="#7C3AED" className="mb-1.5">
                Difficulty
              </SectionEyebrow>
              <h2 className="font-display text-xl font-bold tracking-tight text-[#111317]">
                Problems by Rating
              </h2>
              <p className="text-[11px] text-[#6E7685] mt-1">
                Colored by official Codeforces rating tiers
              </p>
            </div>
            <DifficultyChart byRating={byRating} />
          </Plate>
        </section>

        {/* Recent Submissions */}
        <Plate as="section" variant="white" padding="md">
          <div className="mb-5">
            <SectionEyebrow dotColor="#F15A29" className="mb-1.5">
              Telemetry Log
            </SectionEyebrow>
            <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#111317]">
              Recent Submissions
            </h2>
          </div>
          <SubmissionsTable
            submissions={submissions}
            selectedTag={selectedTag}
            onClearTag={() => setSelectedTag(null)}
          />
        </Plate>
      </div>

      {/* Dismissible error toast */}
      {error && (
        <div
          role="alert"
          className="fixed bottom-5 left-4 right-4 sm:left-auto sm:right-6 z-50 sm:max-w-md rounded-none bg-[#111317] text-slate-50 border border-white/10 popover-shadow px-4 py-3.5 flex items-start gap-3"
        >
          <AlertCircle className="w-4 h-4 text-[#FB7185] shrink-0 mt-0.5" />
          <p className="text-xs sm:text-sm font-medium text-slate-100 leading-snug flex-1">
            {error}
          </p>
          <button
            type="button"
            onClick={clearError}
            aria-label="Dismiss error"
            className="text-slate-400 hover:text-white transition-colors shrink-0 p-0.5"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
