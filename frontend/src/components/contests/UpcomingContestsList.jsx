import { useState, useMemo } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  Bell,
  BellOff,
  Calendar,
  CalendarPlus,
  Timer,
  ExternalLink,
  RotateCcw,
  AlertCircle,
  ArrowRight,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useContests } from "../../hooks/useContests";
import { Plate, Button, Badge } from "../ui/Primitives";
import { SpotlightCard } from "../plates/TactilePrimitives";
import { EmptyStateSpot } from "../illustrations/CodeLensArt";
import ContestCountdown from "./ContestCountdown";

const DIVISIONS = [
  "all",
  "Div. 1",
  "Div. 2",
  "Div. 1 + 2",
  "Div. 3",
  "Div. 4",
  "Educational",
  "Global",
  "Kotlin Heroes",
  "ICPC",
  "Other",
];

function formatStartTime(startTimeSeconds) {
  return new Date(startTimeSeconds * 1000).toLocaleString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatDuration(durationSeconds) {
  const totalMinutes = Math.round(durationSeconds / 60);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return minutes ? `${hours}h ${minutes}m` : `${hours}h`;
}

function buildGoogleCalendarUrl(contest) {
  const toGCalDate = (sec) =>
    new Date(sec * 1000)
      .toISOString()
      .replace(/[-:]/g, "")
      .replace(/\.\d{3}Z$/, "Z");
  const start = toGCalDate(contest.startTimeSeconds);
  const end = toGCalDate(contest.startTimeSeconds + contest.durationSeconds);
  const url = `https://codeforces.com/contest/${contest.contestId}`;
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: contest.name,
    dates: `${start}/${end}`,
    details: `Codeforces ${contest.division} round — ${url}`,
    location: url,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

function divisionTone(division) {
  switch (division) {
    case "Div. 1":
      return "rose";
    case "Div. 1 + 2":
    case "Global":
      return "indigo";
    case "Div. 2":
      return "cobalt";
    case "Div. 3":
    case "Div. 4":
      return "emerald";
    case "Educational":
      return "amber";
    case "Kotlin Heroes":
    case "ICPC":
      return "coral";
    default:
      return "neutral";
  }
}

/**
 * @param {boolean} compact        - Dashboard-widget mode: top N contests, no filters.
 * @param {number}  limit          - Max contests to show in compact mode.
 * @param {boolean} hideFooterLink - Suppress the bottom "View All Upcoming Contests" link when embedded with an existing header link.
 */
export default function UpcomingContestsList({
  compact = false,
  limit = 3,
  hideFooterLink = false,
}) {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const { contests, loading, error, toggleReminder, refetch } = useContests();
  const [division, setDivision] = useState("all");
  const [reminderError, setReminderError] = useState(null);

  const visibleContests = useMemo(() => {
    const filtered =
      division === "all" ? contests : contests.filter((c) => c.division === division);
    return compact ? filtered.slice(0, limit) : filtered;
  }, [contests, division, compact, limit]);

  const handleReminderClick = async (contestId) => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }
    setReminderError(null);
    try {
      await toggleReminder(contestId);
    } catch {
      setReminderError("Couldn't update reminder. Please try again.");
    }
  };

  if (loading) {
    return (
      <div
        className={
          compact
            ? "grid grid-cols-1 md:grid-cols-3 gap-4"
            : "grid grid-cols-1 lg:grid-cols-2 gap-5"
        }
        aria-busy="true"
        aria-label="Loading upcoming contests"
      >
        {Array.from({ length: compact ? limit : 4 }).map((_, idx) => (
          <Plate key={idx} variant="white" padding={compact ? "sm" : "md"}>
            <div className="animate-pulse space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="h-5 w-16 rounded-none bg-stone-200/80" />
                <div className="h-5 w-24 rounded-none bg-stone-100" />
              </div>
              <div className="h-5 w-4/5 rounded-none bg-stone-200/80" />
              <div className="h-4 w-3/5 rounded-none bg-stone-100" />
              <div className="h-9 w-full rounded-none bg-stone-100 mt-2" />
            </div>
          </Plate>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <Plate variant="rose" padding="md" className="text-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-none bg-white border border-[#FECDD3] flex items-center justify-center text-[#BE123C]">
            <AlertCircle size={20} strokeWidth={2} />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-semibold text-[#111317]">
              Unable to load upcoming contests
            </p>
            <p className="text-xs sm:text-sm text-[#BE123C]">{error}</p>
          </div>
          <Button variant="secondary" size="sm" onClick={() => refetch()}>
            <RotateCcw size={14} strokeWidth={2} />
            Retry
          </Button>
        </div>
      </Plate>
    );
  }

  return (
    <div>
      {!compact && (
        <div
          className="flex flex-nowrap sm:flex-wrap overflow-x-auto no-scrollbar gap-2 mb-6 pb-1"
          role="group"
          aria-label="Filter contests by division"
        >
          {DIVISIONS.map((div) => {
            const isActive = division === div;
            return (
              <button
                key={div}
                type="button"
                aria-pressed={isActive}
                onClick={() => setDivision(div)}
                className={`shrink-0 whitespace-nowrap rounded-none px-4 py-2 text-xs font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2 ${
                  isActive
                    ? "bg-[#111317] text-white border border-[#111317]"
                    : "bg-white text-[#525866] border border-stone-200 hover:border-stone-300 hover:text-[#111317] hover:bg-[#F7F5F0]"
                }`}
              >
                {div === "all" ? "All Divisions" : div}
              </button>
            );
          })}
        </div>
      )}

      {reminderError && (
        <div
          role="alert"
          className="mb-4 flex items-center gap-2 rounded-none border border-[#FECDD3] bg-[#FFF1F2] px-4 py-2.5 text-xs font-medium text-[#BE123C]"
        >
          <AlertCircle size={15} className="shrink-0" />
          <span>{reminderError}</span>
        </div>
      )}

      {!visibleContests.length ? (
        <Plate variant="paper" padding="lg" className="text-center">
          <div className="flex flex-col items-center gap-3">
            <EmptyStateSpot className="w-32 h-24" />
            <p className="text-sm font-semibold text-[#111317]">
              {division === "all"
                ? "No upcoming Codeforces contests scheduled right now."
                : `No upcoming ${division} contests scheduled right now.`}
            </p>
            <p className="text-xs text-[#525866] max-w-sm">
              {division === "all"
                ? "Check back shortly — contest schedules refresh automatically."
                : "Try switching back to All Divisions to see every scheduled round."}
            </p>
            {!compact && division !== "all" && (
              <Button variant="secondary" size="sm" onClick={() => setDivision("all")} className="mt-1">
                Show All Divisions
              </Button>
            )}
          </div>
        </Plate>
      ) : (
        <div
          className={
            compact
              ? "grid grid-cols-1 md:grid-cols-3 gap-4"
              : "grid grid-cols-1 lg:grid-cols-2 gap-5"
          }
        >
          {visibleContests.map((contest) => {
            const contestUrl = `https://codeforces.com/contest/${contest.contestId}`;
            const calendarUrl = buildGoogleCalendarUrl(contest);
            return (
              <SpotlightCard
                key={contest.contestId}
                as="article"
                variant="white"
                accent="cobalt"
                className={`flex flex-col h-full transition-transform duration-200 hover:-translate-y-0.5 ${
                  compact ? "p-4" : "p-5 sm:p-6"
                }`}
              >
                <div className="flex flex-col h-full">
                  <div
                    className={`flex items-start justify-between gap-2 ${
                      compact ? "mb-2.5" : "mb-3.5"
                    }`}
                  >
                    <Badge tone={divisionTone(contest.division)} className="shrink-0">
                      {contest.division}
                    </Badge>
                    <ContestCountdown
                      msUntilStart={contest.msUntilStart}
                      isRunning={contest.isRunning}
                      isTesting={contest.isTesting}
                      compact={compact}
                    />
                  </div>

                  <h3
                    className={`font-display font-semibold tracking-tight text-[#111317] ${
                      compact
                        ? "text-sm leading-snug mb-2.5 line-clamp-2 min-h-[2.6em]"
                        : "text-lg leading-snug mb-3"
                    }`}
                  >
                    <a
                      href={contestUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-[#2563EB] transition-colors inline-flex items-start gap-1.5 group"
                    >
                      <span>{contest.name}</span>
                    </a>
                  </h3>

                  <div
                    className={
                      compact
                        ? "flex flex-col gap-1.5 text-xs text-[#525866] mb-4"
                        : "flex flex-row flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#525866] mb-5"
                    }
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar size={compact ? 12 : 14} className="text-[#6E7685] shrink-0" />
                      <span>{formatStartTime(contest.startTimeSeconds)}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
                      <Timer size={compact ? 12 : 14} className="text-[#6E7685] shrink-0" />
                      <span>{formatDuration(contest.durationSeconds)}</span>
                    </span>
                  </div>

                  <div className="mt-auto flex items-center gap-2">
                    <Button
                      variant={contest.hasReminder ? "primary" : "secondary"}
                      size="sm"
                      onClick={() => handleReminderClick(contest.contestId)}
                      className="flex-1"
                    >
                      {contest.hasReminder ? (
                        <>
                          <Bell size={compact ? 13 : 14} strokeWidth={2.25} />
                          {compact ? "Set" : "Reminder Set"}
                        </>
                      ) : (
                        <>
                          <BellOff size={compact ? 13 : 14} strokeWidth={2} />
                          Remind Me
                        </>
                      )}
                    </Button>
                    <a
                      href={calendarUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Add to Google Calendar"
                      aria-label={`Add ${contest.name} to Google Calendar`}
                      className="inline-flex items-center justify-center rounded-none border border-stone-200 bg-[#F7F5F0] text-[#525866] hover:text-[#2563EB] hover:border-[#BFDBFE] hover:bg-[#EFF6FF] transition-colors h-[34px] px-2.5 shrink-0"
                    >
                      <CalendarPlus size={14} strokeWidth={2} />
                    </a>
                    <a
                      href={contestUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Open ${contest.name} on Codeforces`}
                      className="inline-flex items-center justify-center rounded-none border border-stone-200 bg-[#F7F5F0] text-[#525866] hover:text-[#111317] hover:border-stone-300 hover:bg-[#EFEBE2] transition-colors h-[34px] px-2.5 shrink-0"
                    >
                      <ExternalLink size={14} strokeWidth={2} />
                    </a>
                  </div>
                </div>
              </SpotlightCard>
            );
          })}
        </div>
      )}

      {compact && !hideFooterLink && (
        <div className="mt-4 flex justify-center sm:justify-end">
          <Link
            to="/contests/codeforces"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8] transition-colors"
          >
            View All Upcoming Contests
            <ArrowRight size={13} />
          </Link>
        </div>
      )}
    </div>
  );
}
