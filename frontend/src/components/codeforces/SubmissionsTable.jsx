import { useMemo, useState } from "react";
import { ExternalLink, Search, X } from "lucide-react";
import { Badge } from "../ui/Primitives";
import { EmptyStateSpot } from "../illustrations/CodeLensArt";

const VERDICT_META = {
  OK: { label: "AC", tone: "emerald" },
  WRONG_ANSWER: { label: "WA", tone: "rose" },
  TIME_LIMIT_EXCEEDED: { label: "TLE", tone: "amber" },
  RUNTIME_ERROR: { label: "RE", tone: "indigo" },
  MEMORY_LIMIT_EXCEEDED: { label: "MLE", tone: "indigo" },
  COMPILATION_ERROR: { label: "CE", tone: "neutral" },
};

const getVerdictMeta = (verdict) => {
  if (VERDICT_META[verdict]) return VERDICT_META[verdict];
  return { label: verdict?.slice(0, 6) || "—", tone: "neutral" };
};

const FILTER_OPTIONS = [
  { key: "all", label: "All" },
  { key: "OK", label: "AC" },
  { key: "WRONG_ANSWER", label: "WA" },
  { key: "TIME_LIMIT_EXCEEDED", label: "TLE" },
  { key: "other", label: "Other" },
];

const formatDate = (unixSeconds) => {
  if (!unixSeconds) return "—";
  return new Date(unixSeconds * 1000).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

const getProblemUrl = (problem) => {
  if (!problem?.contestId || !problem?.index) return null;
  return `https://codeforces.com/problemset/problem/${problem.contestId}/${problem.index}`;
};

const isOtherVerdict = (verdict) =>
  verdict !== "OK" &&
  verdict !== "WRONG_ANSWER" &&
  verdict !== "TIME_LIMIT_EXCEEDED";

/**
 * Responsive recent submissions view with semantic verdict badges,
 * verdict counts, quick problem/tag search, optional selectedTag filtering,
 * and a "Show all" toggle beyond 25 items.
 */
export default function SubmissionsTable({
  submissions = [],
  selectedTag = null,
  onClearTag,
}) {
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [showAll, setShowAll] = useState(false);

  const normalizedQuery = search.trim().toLowerCase();

  // Base set scoped by selectedTag and quick search query
  const scoped = useMemo(() => {
    return submissions.filter((s) => {
      const tags = s.problem?.tags || [];
      if (selectedTag && !tags.includes(selectedTag)) {
        return false;
      }
      if (normalizedQuery) {
        const nameMatch = (s.problem?.name || "")
          .toLowerCase()
          .includes(normalizedQuery);
        const tagMatch = tags.some((t) =>
          t.toLowerCase().includes(normalizedQuery)
        );
        const indexMatch = (s.problem?.index || "")
          .toLowerCase()
          .includes(normalizedQuery);
        if (!nameMatch && !tagMatch && !indexMatch) {
          return false;
        }
      }
      return true;
    });
  }, [submissions, selectedTag, normalizedQuery]);

  // Verdict counts across the active scoped pool
  const verdictCounts = useMemo(() => {
    const pool = showAll ? scoped : scoped.slice(0, 25);
    const counts = {
      all: pool.length,
      OK: 0,
      WRONG_ANSWER: 0,
      TIME_LIMIT_EXCEEDED: 0,
      other: 0,
    };
    for (const s of pool) {
      if (s.verdict === "OK") counts.OK += 1;
      else if (s.verdict === "WRONG_ANSWER") counts.WRONG_ANSWER += 1;
      else if (s.verdict === "TIME_LIMIT_EXCEEDED") counts.TIME_LIMIT_EXCEEDED += 1;
      else counts.other += 1;
    }
    return counts;
  }, [scoped, showAll]);

  const pool = useMemo(
    () => (showAll ? scoped : scoped.slice(0, 25)),
    [scoped, showAll]
  );

  const filtered = useMemo(() => {
    if (filter === "all") return pool;
    if (filter === "other") {
      return pool.filter((s) => isOtherVerdict(s.verdict));
    }
    return pool.filter((s) => s.verdict === filter);
  }, [pool, filter]);

  if (submissions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
        <EmptyStateSpot className="w-28 h-22 mb-3 opacity-90" />
        <p className="font-display text-sm font-semibold text-[#111317]">
          No recent submissions found
        </p>
        <p className="text-xs text-[#6E7685] mt-1">
          Submit a solution on Codeforces and refresh to see it logged here.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Filter + search + selected tag bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div
            className="inline-flex flex-wrap items-center gap-1 p-1 rounded-none bg-[#F7F5F0] border border-[#E5E0D5]"
            role="group"
            aria-label="Filter submissions by verdict"
          >
            {FILTER_OPTIONS.map((opt) => {
              const active = filter === opt.key;
              const count = verdictCounts[opt.key] ?? 0;
              return (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setFilter(opt.key)}
                  aria-pressed={active}
                  className={`px-3 py-1 rounded-none text-xs font-semibold transition-colors cursor-pointer tabular-nums ${
                    active
                      ? "bg-white text-[#111317] shadow-2xs border border-stone-200/80"
                      : "text-[#525866] hover:text-[#111317] border border-transparent"
                  }`}
                >
                  {opt.label}{" "}
                  <span
                    className={`font-mono text-[11px] ${
                      active ? "text-[#2563EB]" : "text-[#6E7685]"
                    }`}
                  >
                    ({count})
                  </span>
                </button>
              );
            })}
          </div>

          {selectedTag && (
            <button
              type="button"
              onClick={onClearTag}
              className="inline-flex items-center gap-1.5 rounded-none bg-[#EFF6FF] border border-[#BFDBFE] px-3 py-1 text-xs font-semibold text-[#1D4ED8] hover:bg-[#DBEAFE] transition-colors cursor-pointer"
            >
              <span className="capitalize">Tag: {selectedTag}</span>
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 sm:flex-initial sm:w-56">
            <Search
              aria-hidden="true"
              className="w-3.5 h-3.5 text-[#6E7685] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search problem or tag..."
              aria-label="Search submissions by problem name or tag"
              className="w-full pl-8 pr-7 py-1.5 rounded-none border border-stone-200 bg-[#F7F5F0]/60 text-xs text-[#111317] placeholder:text-[#6E7685] focus:outline-none focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 transition-all"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-[#6E7685] hover:text-[#111317] p-0.5 cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>

          <p className="text-xs font-mono text-[#6E7685] tabular-nums whitespace-nowrap">
            Showing {filtered.length} of {scoped.length}
          </p>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-none bg-[#F7F5F0]/60 border border-[#E5E0D5] py-8 px-4 text-center space-y-2">
          <p className="text-sm font-medium text-[#525866]">
            No submissions match your current filters.
          </p>
          {(selectedTag || search || filter !== "all") && (
            <button
              type="button"
              onClick={() => {
                setFilter("all");
                setSearch("");
                onClearTag?.();
              }}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
            >
              Reset all filters
            </button>
          )}
        </div>
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden md:block overflow-x-auto -mx-6 sm:-mx-7 px-6 sm:px-7">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b border-stone-200 text-left">
                  <th className="py-3 pr-3 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#6E7685] w-10">
                    #
                  </th>
                  <th className="py-3 px-3 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#6E7685]">
                    Problem
                  </th>
                  <th className="py-3 px-3 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#6E7685]">
                    Rating
                  </th>
                  <th className="py-3 px-3 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#6E7685]">
                    Tags
                  </th>
                  <th className="py-3 px-3 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#6E7685]">
                    Language
                  </th>
                  <th className="py-3 px-3 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#6E7685]">
                    Verdict
                  </th>
                  <th className="py-3 pl-3 text-right text-[11px] font-semibold uppercase tracking-[0.1em] text-[#6E7685]">
                    Date
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {filtered.map((sub, i) => {
                  const meta = getVerdictMeta(sub.verdict);
                  const url = getProblemUrl(sub.problem);
                  const tags = sub.problem?.tags || [];
                  const extraTags = tags.length > 2 ? tags.length - 2 : 0;

                  return (
                    <tr
                      key={sub.submissionId || i}
                      className="hover:bg-[#F7F5F0]/70 transition-colors"
                    >
                      <td className="py-3.5 pr-3 font-mono text-xs text-[#6E7685] tabular-nums">
                        {i + 1}
                      </td>
                      <td className="py-3.5 px-3">
                        <div className="flex items-center gap-2 min-w-0">
                          {sub.problem?.index && (
                            <span className="inline-flex items-center justify-center px-1.5 py-0.5 rounded-none bg-[#F7F5F0] border border-[#E5E0D5] font-mono text-[11px] font-semibold text-[#111317] shrink-0">
                              {sub.problem.index}
                            </span>
                          )}
                          {url ? (
                            <a
                              href={url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="group inline-flex items-center gap-1.5 font-medium text-sm text-[#111317] hover:text-[#2563EB] transition-colors truncate max-w-[260px]"
                            >
                              <span className="truncate">
                                {sub.problem?.name || "Unknown Problem"}
                              </span>
                              <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                            </a>
                          ) : (
                            <span className="font-medium text-sm text-[#111317] truncate max-w-[260px]">
                              {sub.problem?.name || "Unknown Problem"}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3.5 px-3 font-mono text-xs font-semibold tabular-nums text-[#111317]">
                        {sub.problem?.rating || "—"}
                      </td>
                      <td className="py-3.5 px-3">
                        <div className="flex flex-wrap items-center gap-1">
                          {tags.slice(0, 2).map((tag) => (
                            <span
                              key={tag}
                              className={`inline-flex items-center px-2 py-0.5 rounded-none text-[11px] font-medium ${
                                selectedTag === tag
                                  ? "bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE]"
                                  : "bg-stone-100 text-[#525866]"
                              }`}
                            >
                              {tag}
                            </span>
                          ))}
                          {extraTags > 0 && (
                            <span className="text-[11px] font-mono text-[#6E7685]">
                              +{extraTags}
                            </span>
                          )}
                          {tags.length === 0 && (
                            <span className="text-xs text-[#6E7685]">—</span>
                          )}
                        </div>
                      </td>
                      <td className="py-3.5 px-3 text-xs font-mono text-[#525866] whitespace-nowrap">
                        {sub.programmingLanguage?.split(" ")[0] || "—"}
                      </td>
                      <td className="py-3.5 px-3">
                        <Badge tone={meta.tone} className="font-mono">
                          {meta.label}
                        </Badge>
                      </td>
                      <td className="py-3.5 pl-3 text-right font-mono text-xs text-[#6E7685] tabular-nums whitespace-nowrap">
                        {formatDate(sub.creationTimeSeconds)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="md:hidden space-y-3">
            {filtered.map((sub, i) => {
              const meta = getVerdictMeta(sub.verdict);
              const url = getProblemUrl(sub.problem);
              const tags = sub.problem?.tags || [];

              return (
                <div
                  key={sub.submissionId || i}
                  className="rounded-none bg-[#F7F5F0]/60 border border-[#E5E0D5] p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        {sub.problem?.index && (
                          <span className="inline-flex items-center px-1.5 py-0.5 rounded-none bg-white border border-stone-200 font-mono text-[11px] font-semibold text-[#111317] shrink-0">
                            {sub.problem.index}
                          </span>
                        )}
                        {url ? (
                          <a
                            href={url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-display font-semibold text-sm text-[#111317] hover:text-[#2563EB] inline-flex items-center gap-1 min-w-0"
                          >
                            <span className="truncate">
                              {sub.problem?.name || "Unknown Problem"}
                            </span>
                            <ExternalLink className="w-3 h-3 shrink-0" />
                          </a>
                        ) : (
                          <span className="font-display font-semibold text-sm text-[#111317] truncate">
                            {sub.problem?.name || "Unknown Problem"}
                          </span>
                        )}
                      </div>
                      <p className="font-mono text-[11px] text-[#6E7685] tabular-nums">
                        {formatDate(sub.creationTimeSeconds)} ·{" "}
                        {sub.programmingLanguage?.split(" ")[0] || "—"}
                      </p>
                    </div>
                    <Badge tone={meta.tone} className="font-mono shrink-0">
                      {meta.label}
                    </Badge>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {sub.problem?.rating && (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-none bg-[#EFF6FF] border border-[#BFDBFE] font-mono text-[11px] font-semibold text-[#1D4ED8] tabular-nums">
                        {sub.problem.rating}
                      </span>
                    )}
                    {tags.slice(0, 3).map((tag) => (
                      <span
                        key={tag}
                        className={`inline-flex items-center px-2 py-0.5 rounded-none text-[11px] ${
                          selectedTag === tag
                            ? "bg-[#EFF6FF] border border-[#BFDBFE] text-[#1D4ED8] font-medium"
                            : "bg-white border border-stone-200/80 text-[#525866]"
                        }`}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Show all toggle beyond 25 */}
          {scoped.length > 25 && (
            <div className="pt-2 flex justify-center">
              <button
                type="button"
                onClick={() => setShowAll((prev) => !prev)}
                className="inline-flex items-center gap-1.5 rounded-none bg-[#F7F5F0] hover:bg-[#EFEBE2] border border-[#E5E0D5] px-4 py-2 text-xs font-semibold text-[#111317] transition-colors cursor-pointer"
              >
                {showAll
                  ? "Show latest 25"
                  : `Show all ${scoped.length} submissions`}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
