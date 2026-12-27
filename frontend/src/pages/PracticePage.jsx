import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Search,
  X,
  Tag,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  RotateCcw,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Sparkles,
  Shuffle,
  ArrowUpRight,
} from "lucide-react";
import useDebounce from "../hooks/useDebounce";
import { Plate, Button, Badge, SectionEyebrow } from "../components/ui/Primitives";
import { EmptyStateSpot } from "../components/illustrations/CodeLensArt";
import GlyphFieldPlate from "../components/plates/GlyphFieldPlate";

// ─── Constants ────────────────────────────────────────────────────────────────

const CF_API = "https://codeforces.com/api/problemset.problems";
const CF_BASE = "https://codeforces.com/problemset/problem";

const PAGE_SIZE = 50;

const RATING_RANGES = [
  { label: "All Ratings", min: 0, max: Infinity },
  { label: "800", min: 800, max: 800 },
  { label: "900", min: 900, max: 900 },
  { label: "1000", min: 1000, max: 1000 },
  { label: "1100", min: 1100, max: 1100 },
  { label: "1200", min: 1200, max: 1200 },
  { label: "1300", min: 1300, max: 1300 },
  { label: "1400", min: 1400, max: 1400 },
  { label: "1500", min: 1500, max: 1500 },
  { label: "1600", min: 1600, max: 1600 },
  { label: "1700", min: 1700, max: 1700 },
  { label: "1800", min: 1800, max: 1800 },
  { label: "1900", min: 1900, max: 1900 },
  { label: "2000", min: 2000, max: 2000 },
  { label: "2100", min: 2100, max: 2100 },
  { label: "2200", min: 2200, max: 2200 },
  { label: "2300", min: 2300, max: 2300 },
  { label: "2400+", min: 2400, max: Infinity },
];

const DIFFICULTY_PRESETS = [
  { id: "beginner", label: "800–1100", tone: "emerald", min: 800, max: 1100, ring: "ring-emerald-600/70" },
  { id: "easy", label: "1200–1500", tone: "cobalt", min: 1200, max: 1500, ring: "ring-blue-600/70" },
  { id: "medium", label: "1600–1900", tone: "indigo", min: 1600, max: 1900, ring: "ring-indigo-600/70" },
  { id: "hard", label: "2000–2300", tone: "amber", min: 2000, max: 2300, ring: "ring-amber-600/70" },
  { id: "expert", label: "2400+", tone: "rose", min: 2400, max: Infinity, ring: "ring-rose-600/70" },
];

const SORT_OPTIONS = [
  { value: "rating-asc", label: "Rating (Easiest First)" },
  { value: "rating-desc", label: "Rating (Hardest First)" },
  { value: "solved-desc", label: "Most Solved" },
  { value: "solved-asc", label: "Least Solved" },
  { value: "name-asc", label: "Name A–Z" },
  { value: "contest-desc", label: "Newest Contest" },
];

const ALL_TAGS = [
  "2-sat", "binary search", "bitmasks", "brute force", "chinese remainder theorem",
  "combinatorics", "constructive algorithms", "data structures", "dfs and similar",
  "divide and conquer", "dp", "dsu", "expression parsing", "fft", "flows",
  "games", "geometry", "graph matchings", "graphs", "greedy", "hashing",
  "implementation", "interactive", "math", "matrices", "meet-in-the-middle",
  "number theory", "probabilities", "schedules", "shortest paths", "sortings",
  "special", "string suffix structures", "strings", "ternary search", "trees", "two pointers",
];

// ─── Rating → Semantic difficulty badge ───────────────────────────────────────

function getDifficultyMeta(rating) {
  if (!rating) return { label: "Unrated", tone: "neutral" };
  if (rating <= 1100) return { label: "Beginner", tone: "emerald" };
  if (rating <= 1500) return { label: "Easy", tone: "cobalt" };
  if (rating <= 1900) return { label: "Medium", tone: "indigo" };
  if (rating <= 2300) return { label: "Hard", tone: "amber" };
  return { label: "Expert", tone: "rose" };
}

function parseTagsParam(raw) {
  if (!raw) return [];
  return raw
    .split(/[;,]/)
    .map((t) => t.trim().toLowerCase())
    .filter((t) => t && ALL_TAGS.includes(t));
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function LoadingState() {
  return (
    <Plate variant="white" padding="none" className="overflow-hidden" aria-busy="true">
      <div className="hidden sm:flex items-center px-5 py-3 bg-[#F7F5F0] border-b border-stone-200">
        <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6E7685]">
          Fetching live problemset from Codeforces…
        </span>
      </div>
      <div className="divide-y divide-stone-100">
        {Array.from({ length: 8 }).map((_, idx) => (
          <div key={idx} className="px-5 py-4 animate-pulse flex items-center gap-4">
            <div className="w-8 h-3 rounded-none bg-stone-100 hidden sm:block" />
            <div className="w-16 h-4 rounded-none bg-stone-200/80" />
            <div className="flex-1 h-4 rounded-none bg-stone-200/70 max-w-md" />
            <div className="w-32 h-5 rounded-none bg-stone-100 hidden md:block" />
            <div className="w-14 h-5 rounded-none bg-stone-200/70" />
          </div>
        ))}
      </div>
    </Plate>
  );
}

function ErrorBanner({ message, onRetry }) {
  return (
    <Plate variant="rose" padding="lg" className="text-center my-8">
      <div className="flex flex-col items-center gap-3">
        <div className="w-12 h-12 rounded-none bg-white border border-[#FECDD3] flex items-center justify-center text-[#BE123C]">
          <AlertCircle size={24} strokeWidth={2} />
        </div>
        <h2 className="text-xl font-display font-semibold text-[#111317]">
          Failed to Load Problems
        </h2>
        <p className="text-sm text-[#BE123C] max-w-md">{message}</p>
        <Button variant="primary" size="md" onClick={onRetry} className="mt-2">
          <RotateCcw size={15} />
          Retry Request
        </Button>
      </div>
    </Plate>
  );
}

function ProblemRow({ problem, stats, index, selectedTags, onToggleTag, isHighlighted }) {
  const key = `${problem.contestId}/${problem.index}`;
  const url = `${CF_BASE}/${problem.contestId}/${problem.index}`;
  const { label: diffLabel, tone: diffTone } = getDifficultyMeta(problem.rating);
  const solvedCount = stats?.solvedCount;
  const formattedSolved =
    solvedCount != null
      ? solvedCount >= 1000
        ? `${(solvedCount / 1000).toFixed(1)}k`
        : solvedCount.toLocaleString()
      : "—";

  return (
    <div
      id={`problem-row-${problem.contestId}-${problem.index}`}
      data-problem-key={key}
      className={`group flex flex-col sm:flex-row sm:items-center gap-3 px-4 sm:px-5 py-4 border-b border-stone-200/75 last:border-b-0 transition-colors duration-200 ${
        isHighlighted
          ? "bg-[#FEF7E0] ring-2 ring-inset ring-[#D97706]/50"
          : "bg-white hover:bg-[#F7F5F0]/80"
      }`}
    >
      {/* Primary navigable link wrapping row metadata (excluding interactive tag buttons) */}
      <div className="flex flex-1 min-w-0 flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
        <span className="hidden sm:block w-10 text-xs font-mono text-[#6E7685] tabular-nums shrink-0">
          {index + 1}
        </span>

        <span className="inline-flex items-center justify-between sm:justify-start gap-2 sm:w-20 shrink-0">
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono text-xs font-semibold text-[#2563EB] bg-[#EFF6FF] border border-[#BFDBFE] rounded-none px-2 py-0.5 sm:bg-transparent sm:border-0 sm:px-0 sm:py-0 sm:text-[#525866] hover:text-[#2563EB]"
          >
            {key}
          </a>
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Open ${problem.name} on Codeforces`}
            className="text-[#6E7685] group-hover:text-[#2563EB] sm:hidden shrink-0"
          >
            <ExternalLink size={13} aria-hidden="true" />
          </a>
        </span>

        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1 min-w-0 font-display font-semibold text-sm sm:text-[15px] text-[#111317] hover:text-[#2563EB] group-hover:text-[#2563EB] transition-colors leading-snug focus-visible:outline-none focus-visible:underline"
        >
          {problem.name}
        </a>
      </div>

      {/* Clickable tag filter buttons (siblings of <a> for valid HTML) */}
      <div className="flex flex-wrap gap-1.5 sm:w-48 lg:w-64 shrink-0">
        {(problem.tags || []).slice(0, 3).map((t) => {
          const active = selectedTags.includes(t);
          return (
            <button
              key={t}
              type="button"
              aria-pressed={active}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onToggleTag(t);
              }}
              title={active ? `Remove tag filter: ${t}` : `Filter by tag: ${t}`}
              className={`text-[11px] font-medium rounded-none border px-2 py-0.5 leading-tight transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
                active
                  ? "bg-[#111317] text-white border-[#111317]"
                  : "text-[#525866] bg-[#F7F5F0] border-[#E5E0D5] hover:border-[#2563EB] hover:text-[#2563EB] hover:bg-[#EFF6FF]"
              }`}
            >
              {t}
            </button>
          );
        })}
        {problem.tags?.length > 3 && (
          <span className="text-[11px] font-medium text-[#6E7685] px-1 py-0.5">
            +{problem.tags.length - 3}
          </span>
        )}
      </div>

      {/* Meta columns */}
      <div className="flex items-center justify-between sm:justify-end gap-4 pt-2 sm:pt-0 border-t border-stone-100 sm:border-t-0 shrink-0">
        <div className="flex items-center gap-1.5 sm:w-16 sm:justify-center">
          <span className="text-[11px] font-medium uppercase tracking-wider text-[#6E7685] sm:hidden">
            Rating
          </span>
          {problem.rating ? (
            <span className="font-mono text-sm font-semibold text-[#111317] tabular-nums">
              {problem.rating}
            </span>
          ) : (
            <span className="text-xs text-[#6E7685]">—</span>
          )}
        </div>

        <div className="sm:w-20 lg:flex justify-center hidden">
          <Badge tone={diffTone}>{diffLabel}</Badge>
        </div>

        <div className="flex items-center gap-1.5 sm:w-16 sm:justify-end">
          <span className="text-[11px] font-medium uppercase tracking-wider text-[#6E7685] sm:hidden">
            Solved
          </span>
          <span className="font-mono text-xs sm:text-sm font-medium text-[#525866] tabular-nums">
            {formattedSolved}
          </span>
        </div>

        <div className="sm:hidden">
          <Badge tone={diffTone}>{diffLabel}</Badge>
        </div>

        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Open ${problem.name} on Codeforces`}
          className="hidden sm:flex w-6 justify-end text-[#6E7685] opacity-50 hover:opacity-100 group-hover:opacity-100 hover:text-[#2563EB] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] rounded-none"
        >
          <ExternalLink size={14} aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}

function TagPill({ tag, selected, onToggle }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={() => onToggle(tag)}
      className={`text-[11px] font-medium rounded-none border px-2.5 py-1 transition-colors duration-150 ${
        selected
          ? "bg-[#111317] text-white border-[#111317]"
          : "bg-[#F7F5F0] text-[#525866] border-[#E5E0D5] hover:border-[#2563EB] hover:text-[#2563EB] hover:bg-[#EFF6FF]"
      }`}
    >
      {tag}
    </button>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function PracticePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const urlTagRaw = searchParams.get("tag") || "";

  const [problems, setProblems] = useState([]);
  const [statsMap, setStatsMap] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearch = useDebounce(searchQuery, 300);
  const [selectedTags, setSelectedTags] = useState(() => parseTagsParam(urlTagRaw));
  const [tagInput, setTagInput] = useState("");
  const [ratingIdx, setRatingIdx] = useState(0);
  const [presetId, setPresetId] = useState(null);
  const [sortBy, setSortBy] = useState("rating-asc");
  const [showTagPanel, setShowTagPanel] = useState(false);
  const [surpriseProblem, setSurpriseProblem] = useState(null);
  const [highlightedKey, setHighlightedKey] = useState(null);

  const [page, setPage] = useState(1);

  const searchRef = useRef(null);
  const tagPanelRef = useRef(null);

  // Sync tag filter whenever route query param changes externally (e.g. from AlgoVerse)
  useEffect(() => {
    const parsed = parseTagsParam(urlTagRaw);
    setSelectedTags((prev) => {
      const same =
        prev.length === parsed.length && prev.every((t, i) => t === parsed[i]);
      return same ? prev : parsed;
    });
  }, [urlTagRaw]);

  const updateTagsAndUrl = useCallback(
    (nextTags) => {
      setSelectedTags(nextTags);
      setPage(1);
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (nextTags.length > 0) next.set("tag", nextTags.join(","));
          else next.delete("tag");
          return next;
        },
        { replace: true }
      );
    },
    [setSearchParams]
  );

  // ── Fetch from CF API ──────────────────────────────────────────────────────
  const fetchProblems = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const tagParam = selectedTags.length
        ? `?tags=${encodeURIComponent(selectedTags.join(";"))}`
        : "";
      const res = await fetch(`${CF_API}${tagParam}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      if (json.status !== "OK") throw new Error(json.comment || "CF API error");

      const sm = {};
      (json.result.problemStatistics || []).forEach((s) => {
        sm[`${s.contestId}/${s.index}`] = s;
      });
      setStatsMap(sm);
      setProblems(json.result.problems || []);
      setPage(1);
    } catch (e) {
      setError(e.message || "Unknown error");
    } finally {
      setLoading(false);
    }
  }, [selectedTags]);

  useEffect(() => {
    fetchProblems();
  }, [fetchProblems]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch]);

  useEffect(() => {
    const handleOutside = (e) => {
      if (tagPanelRef.current && !tagPanelRef.current.contains(e.target)) {
        setShowTagPanel(false);
      }
    };
    const handleEscape = (e) => {
      if (e.key === "Escape") setShowTagPanel(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  // ── Filtering + Sorting ────────────────────────────────────────────────────
  const activePreset = useMemo(
    () => DIFFICULTY_PRESETS.find((p) => p.id === presetId) || null,
    [presetId]
  );

  const filtered = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    const range = activePreset || RATING_RANGES[ratingIdx];

    return problems.filter((p) => {
      if (q) {
        const nameMatch = p.name.toLowerCase().includes(q);
        const idMatch = `${p.contestId}/${p.index}`.toLowerCase().includes(q);
        const tagMatch = (p.tags || []).some((t) => t.toLowerCase().includes(q));
        if (!nameMatch && !idMatch && !tagMatch) return false;
      }
      if (range.min !== 0 || range.max !== Infinity) {
        if (!p.rating) return false;
        if (p.rating < range.min || p.rating > range.max) return false;
      }
      return true;
    });
  }, [problems, debouncedSearch, ratingIdx, activePreset]);

  const sorted = useMemo(() => {
    const arr = [...filtered];
    switch (sortBy) {
      case "rating-asc":
        return arr.sort((a, b) => (a.rating || 9999) - (b.rating || 9999));
      case "rating-desc":
        return arr.sort((a, b) => (b.rating || 0) - (a.rating || 0));
      case "solved-desc":
        return arr.sort((a, b) => {
          const sa = statsMap[`${a.contestId}/${a.index}`]?.solvedCount || 0;
          const sb = statsMap[`${b.contestId}/${b.index}`]?.solvedCount || 0;
          return sb - sa;
        });
      case "solved-asc":
        return arr.sort((a, b) => {
          const sa = statsMap[`${a.contestId}/${a.index}`]?.solvedCount || 0;
          const sb = statsMap[`${b.contestId}/${b.index}`]?.solvedCount || 0;
          return sa - sb;
        });
      case "name-asc":
        return arr.sort((a, b) => a.name.localeCompare(b.name));
      case "contest-desc":
        return arr.sort((a, b) => (b.contestId || 0) - (a.contestId || 0));
      default:
        return arr;
    }
  }, [filtered, sortBy, statsMap]);

  const totalPages = Math.ceil(sorted.length / PAGE_SIZE);
  const paginated = sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const toggleTag = useCallback(
    (tag) => {
      const next = selectedTags.includes(tag)
        ? selectedTags.filter((t) => t !== tag)
        : [...selectedTags, tag];
      updateTagsAndUrl(next);
    },
    [selectedTags, updateTagsAndUrl]
  );

  const togglePreset = (id) => {
    setPresetId((prev) => (prev === id ? null : id));
    setRatingIdx(0);
    setPage(1);
  };

  const handleSurpriseMe = () => {
    if (sorted.length === 0) return;
    let pickIdx = Math.floor(Math.random() * sorted.length);
    if (sorted.length > 1 && surpriseProblem) {
      const currKey = `${surpriseProblem.contestId}/${surpriseProblem.index}`;
      if (`${sorted[pickIdx].contestId}/${sorted[pickIdx].index}` === currKey) {
        pickIdx = (pickIdx + 1) % sorted.length;
      }
    }
    const picked = sorted[pickIdx];
    const pickedKey = `${picked.contestId}/${picked.index}`;
    const targetPage = Math.floor(pickIdx / PAGE_SIZE) + 1;
    setSurpriseProblem(picked);
    setHighlightedKey(pickedKey);
    setPage(targetPage);

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.setTimeout(() => {
      const el = document.getElementById(
        `problem-row-${picked.contestId}-${picked.index}`
      );
      el?.scrollIntoView({
        behavior: reduced ? "auto" : "smooth",
        block: "center",
      });
    }, 80);
  };

  const filteredTagList = ALL_TAGS.filter((t) =>
    t.toLowerCase().includes(tagInput.toLowerCase())
  );

  const clearAll = () => {
    setSearchQuery("");
    updateTagsAndUrl([]);
    setRatingIdx(0);
    setPresetId(null);
    setSortBy("rating-asc");
    setSurpriseProblem(null);
    setHighlightedKey(null);
    setPage(1);
  };

  const hasFilters =
    Boolean(debouncedSearch) ||
    selectedTags.length > 0 ||
    ratingIdx !== 0 ||
    presetId !== null ||
    sortBy !== "rating-asc";

  const scrollToTop = () => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  };

  return (
    <div className="min-h-screen bg-white text-[#111317]">
      {/* ── Obsidian Glyph Field Header Plate ───────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 pb-6">
        <GlyphFieldPlate
          theme="obsidian"
          className="rounded-none border border-white/10 plate-shadow-lg"
        >
          <div className="text-slate-50 px-6 sm:px-10 py-9 sm:py-12">
            <div className="relative flex flex-col lg:flex-row lg:items-end justify-between gap-8">
              <div className="max-w-2xl">
                <SectionEyebrow dark dotColor="#2563EB" className="mb-4">
                  CodeLens / Practice Arena
                </SectionEyebrow>
                <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight leading-[1.06] text-white">
                  Practice{" "}
                  <span className="font-semibold text-[#93C5FD]">
                    curated
                  </span>{" "}
                  CP problems
                </h1>
                <p className="mt-4 text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
                  Browse the complete Codeforces problemset live. Filter by rating band,
                  click any tag chip to narrow topics, or launch a random match — open
                  problems directly on Codeforces.
                </p>
              </div>

              <div className="flex flex-wrap sm:flex-nowrap items-stretch gap-3 shrink-0">
                <div className="rounded-none bg-[#2563EB] text-white px-6 py-4 min-w-[160px] flex flex-col justify-between">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-blue-100">
                    <Sparkles size={12} />
                    Live Index
                  </span>
                  <div className="mt-2 font-mono text-3xl sm:text-4xl font-semibold tabular-nums leading-none">
                    {loading ? "—" : problems.length.toLocaleString()}
                  </div>
                  <span className="mt-1.5 text-xs text-blue-100">
                    {selectedTags.length > 0 ? "Matching tags" : "Total problems"}
                  </span>
                </div>

                <div className="rounded-none bg-white/[0.06] border border-white/10 px-5 py-4 min-w-[130px] flex flex-col justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                    Topics
                  </span>
                  <div className="mt-2 font-mono text-3xl font-semibold tabular-nums text-white leading-none">
                    {ALL_TAGS.length}
                  </div>
                  <span className="mt-1.5 text-xs text-slate-400">Filterable tags</span>
                </div>
              </div>
            </div>
          </div>
        </GlyphFieldPlate>
      </section>

      {/* ── Sticky Filter Bar ───────────────────────────────────────────── */}
      <div className="sticky top-[var(--nav-height)] z-40 bg-white/95 backdrop-blur-md border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5">
          <div className="flex flex-col lg:flex-row gap-2.5">
            {/* Search */}
            <div className="flex-1 flex items-center rounded-none border border-stone-200 bg-[#F7F5F0]/70 focus-within:bg-white focus-within:border-[#2563EB] focus-within:ring-2 focus-within:ring-[#2563EB]/15 transition-all min-w-0">
              <Search
                size={16}
                className="ml-3.5 mr-2.5 text-[#6E7685] shrink-0"
                aria-hidden="true"
              />
              <input
                ref={searchRef}
                type="text"
                aria-label="Search problems by name, ID, or tag"
                placeholder="Search by problem name, ID (e.g. 1900/A), or tag…"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 py-2.5 pr-3 bg-transparent text-sm text-[#111317] placeholder:text-[#6E7685] outline-none min-w-0"
              />
              {searchQuery && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => {
                    setSearchQuery("");
                    searchRef.current?.focus();
                  }}
                  className="mr-2 p-1 rounded-none text-[#6E7685] hover:text-[#111317] hover:bg-stone-200/70 transition-colors shrink-0"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 sm:flex items-stretch gap-2.5 shrink-0">
              {/* Rating filter */}
              <select
                aria-label="Filter by exact rating"
                value={ratingIdx}
                onChange={(e) => {
                  setRatingIdx(Number(e.target.value));
                  setPresetId(null);
                  setPage(1);
                }}
                className="rounded-none border border-stone-200 bg-white px-3.5 py-2.5 text-xs sm:text-sm font-medium text-[#111317] outline-none cursor-pointer hover:border-stone-300 focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 transition-all"
              >
                {RATING_RANGES.map((r, i) => (
                  <option key={r.label} value={i}>
                    {r.label}
                  </option>
                ))}
              </select>

              {/* Sort */}
              <select
                aria-label="Sort problems"
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value);
                  setPage(1);
                }}
                className="rounded-none border border-stone-200 bg-white px-3.5 py-2.5 text-xs sm:text-sm font-medium text-[#111317] outline-none cursor-pointer hover:border-stone-300 focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 transition-all"
              >
                {SORT_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>

              {/* Tags toggle + mobile-safe popover */}
              <div className="relative" ref={tagPanelRef}>
                <button
                  type="button"
                  aria-expanded={showTagPanel}
                  aria-haspopup="true"
                  onClick={() => setShowTagPanel((v) => !v)}
                  className={`w-full h-full inline-flex items-center justify-center gap-2 rounded-none border px-4 py-2.5 text-xs sm:text-sm font-semibold transition-all whitespace-nowrap ${
                    selectedTags.length > 0 || showTagPanel
                      ? "bg-[#111317] text-white border-[#111317]"
                      : "bg-white text-[#111317] border-stone-200 hover:bg-[#F7F5F0] hover:border-stone-300"
                  }`}
                >
                  <Tag size={14} />
                  <span>Tags{selectedTags.length > 0 ? ` (${selectedTags.length})` : ""}</span>
                  {showTagPanel ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                </button>

                {showTagPanel && (
                  <div className="absolute top-full right-0 mt-2 w-[min(360px,calc(100vw-2rem))] rounded-none bg-white border border-stone-200 z-50 popover-shadow overflow-hidden">
                    <div className="p-3 border-b border-stone-100 bg-[#F7F5F0]/60">
                      <div className="flex items-center rounded-none border border-stone-200 bg-white px-2.5">
                        <Search size={13} className="text-[#6E7685] shrink-0" />
                        <input
                          type="text"
                          aria-label="Filter topic tags"
                          placeholder="Filter tags…"
                          value={tagInput}
                          onChange={(e) => setTagInput(e.target.value)}
                          className="w-full px-2 py-2 text-xs text-[#111317] placeholder:text-[#6E7685] outline-none bg-transparent"
                        />
                        {tagInput && (
                          <button
                            type="button"
                            onClick={() => setTagInput("")}
                            className="text-[#6E7685] hover:text-[#111317]"
                          >
                            <X size={12} />
                          </button>
                        )}
                      </div>
                    </div>
                    <div className="p-3 flex flex-wrap gap-1.5 max-h-64 overflow-y-auto">
                      {filteredTagList.length === 0 ? (
                        <p className="text-xs text-[#6E7685] py-4 w-full text-center">
                          No tags matching “{tagInput}”
                        </p>
                      ) : (
                        filteredTagList.map((t) => (
                          <TagPill
                            key={t}
                            tag={t}
                            selected={selectedTags.includes(t)}
                            onToggle={toggleTag}
                          />
                        ))
                      )}
                    </div>
                    {selectedTags.length > 0 && (
                      <div className="border-t border-stone-100 bg-[#F7F5F0]/60 px-3 py-2.5 flex justify-between items-center">
                        <span className="text-xs font-medium text-[#525866]">
                          {selectedTags.length} selected
                        </span>
                        <button
                          type="button"
                          onClick={() => updateTagsAndUrl([])}
                          className="text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8] transition-colors"
                        >
                          Clear Tags
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Surprise Me */}
              <Button
                variant="secondary"
                size="md"
                onClick={handleSurpriseMe}
                disabled={loading || sorted.length === 0}
                className="whitespace-nowrap border-[#E5E0D5] bg-[#FEF7E0] text-[#92400E] hover:bg-[#FDE68A]/70 hover:text-[#78350F]"
              >
                <Shuffle size={14} />
                Surprise Me
              </Button>
            </div>
          </div>

          {/* Active filter chips */}
          {hasFilters && (
            <div className="flex flex-wrap items-center gap-2 mt-3">
              <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#6E7685]">
                Active:
              </span>
              {debouncedSearch && (
                <span className="inline-flex items-center gap-1 rounded-none border border-stone-200 bg-[#F7F5F0] px-2.5 py-0.5 text-xs font-medium text-[#111317]">
                  “{debouncedSearch}”
                  <button
                    type="button"
                    aria-label="Remove search filter"
                    onClick={() => setSearchQuery("")}
                    className="text-[#6E7685] hover:text-[#111317]"
                  >
                    <X size={12} />
                  </button>
                </span>
              )}
              {activePreset && (
                <span className="inline-flex items-center gap-1 rounded-none border border-[#FDE68A] bg-[#FEF7E0] px-2.5 py-0.5 text-xs font-medium text-[#92400E]">
                  Band: {activePreset.label}
                  <button
                    type="button"
                    aria-label="Remove rating band filter"
                    onClick={() => setPresetId(null)}
                    className="text-[#B45309] hover:text-[#78350F]"
                  >
                    <X size={12} />
                  </button>
                </span>
              )}
              {ratingIdx !== 0 && !activePreset && (
                <span className="inline-flex items-center gap-1 rounded-none border border-[#BFDBFE] bg-[#EFF6FF] px-2.5 py-0.5 text-xs font-medium text-[#1D4ED8]">
                  Rating: {RATING_RANGES[ratingIdx].label}
                  <button
                    type="button"
                    aria-label="Remove rating filter"
                    onClick={() => setRatingIdx(0)}
                    className="text-[#2563EB] hover:text-[#1E40AF]"
                  >
                    <X size={12} />
                  </button>
                </span>
              )}
              {selectedTags.map((t) => (
                <span
                  key={t}
                  className="inline-flex items-center gap-1 rounded-none bg-[#111317] text-white px-2.5 py-0.5 text-xs font-medium"
                >
                  {t}
                  <button
                    type="button"
                    aria-label={`Remove tag ${t}`}
                    onClick={() => toggleTag(t)}
                    className="text-slate-300 hover:text-white"
                  >
                    <X size={12} />
                  </button>
                </span>
              ))}
              <button
                type="button"
                onClick={clearAll}
                className="text-xs font-semibold text-[#525866] hover:text-[#F15A29] transition-colors ml-1"
              >
                Clear All
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ── Main Content ────────────────────────────────────────────────── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Difficulty quick-filter presets + counts */}
        {!loading && !error && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <span className="text-sm font-semibold text-[#111317] font-mono tabular-nums">
                {sorted.length.toLocaleString()} problems
              </span>
              {sorted.length !== problems.length && (
                <span className="text-xs text-[#6E7685]">
                  (filtered from {problems.length.toLocaleString()})
                </span>
              )}
              <div
                className="flex flex-wrap items-center gap-1.5 sm:pl-2 sm:border-l sm:border-stone-200"
                role="group"
                aria-label="Difficulty band quick filters"
              >
                {DIFFICULTY_PRESETS.map((preset) => {
                  const isActive = presetId === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => togglePreset(preset.id)}
                      className={`rounded-none transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-1 ${
                        isActive
                          ? `ring-2 ring-offset-1 ${preset.ring} scale-[1.03]`
                          : "opacity-85 hover:opacity-100"
                      }`}
                    >
                      <Badge tone={preset.tone}>{preset.label}</Badge>
                    </button>
                  );
                })}
              </div>
            </div>
            <span className="text-xs font-mono text-[#6E7685] tabular-nums shrink-0">
              Page {page} of {totalPages || 1}
            </span>
          </div>
        )}

        {/* Surprise Me Quick Launch Card */}
        {surpriseProblem && !loading && !error && (
          <Plate
            variant="paper"
            padding="md"
            className="mb-5 border-[#FDE68A] bg-[#FEF7E0]/75 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#B45309]">
                  <Shuffle size={12} />
                  Random Pick
                </span>
                <Badge tone={getDifficultyMeta(surpriseProblem.rating).tone}>
                  {surpriseProblem.rating || "Unrated"}
                </Badge>
                <span className="font-mono text-xs text-[#6E7685]">
                  {surpriseProblem.contestId}/{surpriseProblem.index}
                </span>
              </div>
              <h2 className="font-display text-lg font-semibold text-[#111317] truncate">
                {surpriseProblem.name}
              </h2>
              {surpriseProblem.tags?.length > 0 && (
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {surpriseProblem.tags.slice(0, 4).map((t) => (
                    <span
                      key={t}
                      className="text-[11px] font-medium text-[#525866] bg-white border border-[#E5E0D5] rounded-none px-2 py-0.5"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <Button
                as="a"
                href={`${CF_BASE}/${surpriseProblem.contestId}/${surpriseProblem.index}`}
                target="_blank"
                rel="noopener noreferrer"
                variant="primary"
                size="sm"
              >
                Open on Codeforces
                <ArrowUpRight size={14} />
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={handleSurpriseMe}
                disabled={sorted.length <= 1}
              >
                <Shuffle size={13} />
                Re-roll
              </Button>
              <button
                type="button"
                aria-label="Dismiss random pick"
                onClick={() => {
                  setSurpriseProblem(null);
                  setHighlightedKey(null);
                }}
                className="p-2 rounded-none text-[#6E7685] hover:text-[#111317] hover:bg-white/80 transition-colors"
              >
                <X size={15} />
              </button>
            </div>
          </Plate>
        )}

        {loading && <LoadingState />}

        {error && !loading && (
          <ErrorBanner message={error} onRetry={fetchProblems} />
        )}

        {!loading && !error && (
          <>
            {sorted.length === 0 ? (
              <Plate variant="paper" padding="lg" className="text-center my-4">
                <div className="flex flex-col items-center gap-3 py-6">
                  <EmptyStateSpot className="w-36 h-28" />
                  <h2 className="text-lg font-display font-semibold text-[#111317]">
                    No Problems Found
                  </h2>
                  <p className="text-sm text-[#525866] max-w-md">
                    Try broadening your search query, choosing a different rating band, or
                    removing one of your topic tags.
                  </p>
                  <Button variant="primary" size="md" onClick={clearAll} className="mt-2">
                    Clear All Filters
                  </Button>
                </div>
              </Plate>
            ) : (
              <Plate variant="white" padding="none" className="overflow-hidden">
                {/* Table header (desktop) */}
                <div className="hidden sm:flex items-center gap-3 px-5 py-3 bg-[#F7F5F0] border-b border-stone-200 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6E7685]">
                  <span className="w-10 shrink-0">#</span>
                  <span className="w-20 shrink-0">ID</span>
                  <span className="flex-1 min-w-0">Problem Name</span>
                  <span className="w-48 lg:w-64 shrink-0">Topics</span>
                  <span className="w-16 text-center shrink-0">Rating</span>
                  <span className="w-20 hidden lg:block text-center shrink-0">Level</span>
                  <span className="w-16 text-right shrink-0">Solved</span>
                  <span className="w-6 shrink-0" />
                </div>

                <div>
                  {paginated.map((p, i) => {
                    const key = `${p.contestId}/${p.index}`;
                    return (
                      <ProblemRow
                        key={`${p.contestId}-${p.index}`}
                        problem={p}
                        stats={statsMap[key]}
                        index={(page - 1) * PAGE_SIZE + i}
                        selectedTags={selectedTags}
                        onToggleTag={toggleTag}
                        isHighlighted={highlightedKey === key}
                      />
                    );
                  })}
                </div>
              </Plate>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  aria-label="First page"
                  onClick={() => {
                    setPage(1);
                    scrollToTop();
                  }}
                  disabled={page === 1}
                >
                  <ChevronsLeft size={14} />
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setPage((p) => Math.max(1, p - 1));
                    scrollToTop();
                  }}
                  disabled={page === 1}
                >
                  <ChevronLeft size={14} />
                  Prev
                </Button>

                {(() => {
                  const pages = [];
                  const start = Math.max(1, page - 2);
                  const end = Math.min(totalPages, page + 2);
                  for (let pg = start; pg <= end; pg++) {
                    pages.push(
                      <button
                        key={pg}
                        type="button"
                        aria-current={pg === page ? "page" : undefined}
                        onClick={() => {
                          setPage(pg);
                          scrollToTop();
                        }}
                        className={`w-9 h-9 rounded-none border font-mono text-xs font-semibold tabular-nums transition-colors ${
                          pg === page
                            ? "bg-[#111317] text-white border-[#111317]"
                            : "bg-white text-[#525866] border-stone-200 hover:bg-[#F7F5F0] hover:text-[#111317]"
                        }`}
                      >
                        {pg}
                      </button>
                    );
                  }
                  return pages;
                })()}

                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setPage((p) => Math.min(totalPages, p + 1));
                    scrollToTop();
                  }}
                  disabled={page === totalPages}
                >
                  Next
                  <ChevronRight size={14} />
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  aria-label="Last page"
                  onClick={() => {
                    setPage(totalPages);
                    scrollToTop();
                  }}
                  disabled={page === totalPages}
                >
                  <ChevronsRight size={14} />
                </Button>

                <span className="text-xs font-mono text-[#6E7685] tabular-nums ml-2">
                  {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, sorted.length)} of{" "}
                  {sorted.length.toLocaleString()}
                </span>
              </div>
            )}
          </>
        )}
      </div>

      {/* ── Footer Attribution Strip ────────────────────────────────────── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-14 mt-4">
        <div className="border-t border-stone-200 pt-6 flex flex-wrap items-center justify-between gap-4 text-xs text-[#6E7685]">
          <p>
            Data sourced live from{" "}
            <a
              href="https://codeforces.com/api/problemset.problems"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#111317] hover:text-[#2563EB] underline underline-offset-4 decoration-stone-300 hover:decoration-[#2563EB] transition-colors"
            >
              Codeforces Problemset API
            </a>
          </p>
          <p>Rate limit: 1 req / 2s · Opens problem directly on Codeforces</p>
        </div>
      </div>
    </div>
  );
}
