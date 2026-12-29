import { useState, useMemo } from "react";
// eslint-disable-next-line no-unused-vars -- used via <motion.div> JSX member syntax
import { motion } from "framer-motion";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import {
  Star,
  GitFork,
  AlertCircle,
  GitMerge,
  GitPullRequest,
  GitCommitHorizontal,
  GitBranch,
  MessageSquare,
  ExternalLink,
  Code2,
  Bookmark,
  Tag,
  Trash2,
  Eye,
  FileCode2,
  Clock,
} from "lucide-react";

import { Plate, Badge, SectionEyebrow } from "../ui/Primitives";
import { OdometerValue } from "../plates/TactilePrimitives";
import {
  COLORS,
  HEATMAP_STEPS,
  fmt,
  getHeatmapColor,
  timeAgo,
} from "./githubUtils";

function ChartTooltip({ active, payload, label, valueFormatter, unitLabel }) {
  if (!active || !payload?.length) return null;
  const item = payload[0];
  const formatted = valueFormatter
    ? valueFormatter(item.value)
    : fmt(item.value);
  return (
    <div className="rounded-none border border-stone-200 bg-white px-3.5 py-2.5 popover-shadow">
      <p className="text-[11px] font-semibold text-[#525866] mb-0.5">{label}</p>
      <p className="text-sm font-bold text-[#111317] font-mono">
        {formatted}
        {unitLabel && (
          <span className="ml-1.5 text-[11px] font-sans font-medium text-[#6E7685]">
            {unitLabel}
          </span>
        )}
      </p>
    </div>
  );
}

// ── Primitive components ──────────────────────────────────────────────────────

export function SectionLabel({ text, dotColor = "#10B981", dark = false }) {
  return (
    <SectionEyebrow dotColor={dotColor} dark={dark} className="mb-1.5">
      {text}
    </SectionEyebrow>
  );
}

export function SectionTitle({ children, dark = false, className = "" }) {
  return (
    <h2
      className={`text-xl sm:text-2xl font-bold tracking-tight leading-tight ${
        dark ? "text-emerald-50" : "text-[#111317]"
      } ${className}`}
    >
      {children}
    </h2>
  );
}

export function Card({ children, className = "", dark = false }) {
  return (
    <Plate
      variant={dark ? "forest" : "white"}
      padding="md"
      className={className}
    >
      {children}
    </Plate>
  );
}

export function StatCard({ label, value, sub, dark = false }) {
  return (
    <Plate
      variant={dark ? "forest" : "white"}
      padding="sm"
      interactive
      className="flex flex-col justify-between"
    >
      <p
        className={`text-[11px] font-semibold uppercase tracking-[0.12em] mb-2 ${
          dark ? "text-emerald-200/75" : "text-[#6E7685]"
        }`}
      >
        {label}
      </p>
      <p
        className={`text-3xl sm:text-4xl font-bold tracking-tight font-mono leading-none ${
          dark ? "text-white" : "text-[#111317]"
        }`}
      >
        {value}
      </p>
      {sub && (
        <p
          className={`text-xs mt-2 ${
            dark ? "text-emerald-200/70" : "text-[#525866]"
          }`}
        >
          {sub}
        </p>
      )}
    </Plate>
  );
}

// ── Score Meter ───────────────────────────────────────────────────────────────

function getGradeMeta(pct) {
  if (pct >= 80) return { grade: "Elite", tone: "emerald", bar: "#059669" };
  if (pct >= 60) return { grade: "Strong", tone: "cobalt", bar: "#2563EB" };
  if (pct >= 40) return { grade: "Growing", tone: "amber", bar: "#D97706" };
  return { grade: "Emerging", tone: "neutral", bar: "#64748B" };
}

export function ScoreMeter({ label, score, desc }) {
  const pct = Math.min(100, Math.max(0, score ?? 0));
  const { grade, tone, bar } = getGradeMeta(pct);

  return (
    <div className="grid grid-cols-1 md:grid-cols-[240px_1fr_auto] items-start md:items-center gap-4 px-5 py-4 sm:px-6 transition-colors hover:bg-[#FAF9F6]">
      <div className="min-w-0">
        <p className="text-sm font-semibold text-[#111317] truncate">{label}</p>
        {desc && (
          <p className="text-xs text-[#6E7685] mt-0.5 leading-snug">{desc}</p>
        )}
      </div>

      <div className="w-full h-2 rounded-none bg-stone-100 overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          whileInView={{ width: `${pct}%` }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          className="h-full rounded-none"
          style={{ backgroundColor: bar }}
        />
      </div>

      <div className="flex items-center justify-between md:justify-end gap-3 w-full md:w-36 shrink-0">
        <Badge tone={tone}>{grade}</Badge>
        <div className="flex items-baseline gap-0.5 tabular-nums">
          <OdometerValue
            value={pct}
            className="text-xl sm:text-2xl font-bold tracking-tight font-mono text-[#111317] leading-none"
          />
          <span className="text-[11px] font-medium text-[#6E7685] font-mono">
            /100
          </span>
        </div>
      </div>
    </div>
  );
}

// ── Language Bytes Chart ──────────────────────────────────────────────────────

export function LangBytesChart({ langByBytes }) {
  if (!langByBytes?.length) return null;
  const total = langByBytes.reduce((s, l) => s + l.bytes, 0) || 1;

  return (
    <Card>
      <div className="mb-5">
        <SectionLabel text="Code Composition" dotColor="#16382E" />
        <SectionTitle>Languages by Bytes Written</SectionTitle>
      </div>
      <div className="w-full h-[220px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={langByBytes}
            margin={{ top: 8, right: 8, left: 0, bottom: 4 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#E7E5E4"
            />
            <XAxis
              dataKey="name"
              tick={{ fontWeight: 500, fontSize: 11, fill: "#525866" }}
              axisLine={false}
              tickLine={false}
              dy={6}
            />
            <YAxis
              width={46}
              tick={{ fontWeight: 500, fontSize: 11, fill: "#6E7685" }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`}
            />
            <Tooltip
              cursor={{ fill: "rgba(22, 56, 46, 0.05)" }}
              content={
                <ChartTooltip
                  valueFormatter={(v) => `${(v / 1024).toFixed(1)} KB`}
                />
              }
            />
            <Bar dataKey="bytes" radius={[0, 0, 0, 0]} maxBarSize={44}>
              {langByBytes.map((entry, i) => (
                <Cell
                  key={entry.name || i}
                  fill={COLORS[i % COLORS.length]}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="flex flex-wrap gap-2 mt-5 pt-4 border-t border-stone-100">
        {langByBytes.map((l, i) => {
          const pct = ((l.bytes / total) * 100).toFixed(1);
          return (
            <div
              key={l.name}
              className="inline-flex items-center gap-2 rounded-none bg-[#F7F5F0] border border-[#E5E0D5] px-3 py-1"
            >
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: COLORS[i % COLORS.length] }}
              />
              <span className="text-xs font-medium text-[#111317]">
                {l.name}
              </span>
              <span className="text-[11px] font-mono text-[#6E7685]">
                {pct}%
              </span>
            </div>
          );
        })}
      </div>
    </Card>
  );
}

// ── Activity by Month chart ───────────────────────────────────────────────────

export function ActivityChart({ activityByMonth }) {
  if (!activityByMonth?.length) return null;

  return (
    <Card>
      <div className="mb-5">
        <SectionLabel text="Temporal Pattern" dotColor="#10B981" />
        <SectionTitle>Monthly Contribution Pulse</SectionTitle>
      </div>
      <div className="w-full h-[220px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={activityByMonth}
            margin={{ top: 8, right: 8, left: 0, bottom: 4 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#E7E5E4"
            />
            <XAxis
              dataKey="month"
              tick={{ fontWeight: 500, fontSize: 11, fill: "#525866" }}
              axisLine={false}
              tickLine={false}
              dy={6}
            />
            <YAxis
              width={40}
              allowDecimals={false}
              tick={{ fontWeight: 500, fontSize: 11, fill: "#6E7685" }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              cursor={{ fill: "rgba(16, 185, 129, 0.06)" }}
              content={<ChartTooltip unitLabel="contributions" />}
            />
            <Bar
              dataKey="count"
              fill="#10B981"
              radius={[0, 0, 0, 0]}
              maxBarSize={36}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}

// ── Heatmap ───────────────────────────────────────────────────────────────────

const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const WEEKDAY_LABELS = [
  { row: 0, label: "" },
  { row: 1, label: "Mon" },
  { row: 2, label: "" },
  { row: 3, label: "Wed" },
  { row: 4, label: "" },
  { row: 5, label: "Fri" },
  { row: 6, label: "" },
];

function formatHeatmapDate(isoDate) {
  if (!isoDate) return "";
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function ContribHeatmap({ contributions }) {
  const [activeDay, setActiveDay] = useState(null);

  const weeks = useMemo(
    () => contributions?.contributionCalendar?.weeks || [],
    [contributions]
  );

  const maxC = useMemo(
    () =>
      weeks
        .flatMap((w) => w.contributionDays || [])
        .reduce((m, d) => Math.max(m, d.contributionCount || 0), 1),
    [weeks]
  );

  const monthLabels = useMemo(() => {
    const labels = [];
    let lastMonth = -1;
    let lastCol = -99;
    weeks.forEach((week, wi) => {
      const firstDay = week.contributionDays?.[0];
      if (!firstDay?.date) return;
      const d = new Date(`${firstDay.date}T00:00:00`);
      if (Number.isNaN(d.getTime())) return;
      const m = d.getMonth();
      if (m !== lastMonth && wi - lastCol >= 3) {
        labels.push({ col: wi, label: MONTH_NAMES[m] });
        lastMonth = m;
        lastCol = wi;
      } else if (m !== lastMonth) {
        lastMonth = m;
      }
    });
    return labels;
  }, [weeks]);

  if (!contributions) return null;

  const total = contributions.contributionCalendar?.totalContributions || 0;

  const summaryStats = [
    { label: "Commits", v: contributions.totalCommitContributions },
    { label: "PRs Opened", v: contributions.totalPullRequestContributions },
    { label: "Issues", v: contributions.totalIssueContributions },
    { label: "Repos Created", v: contributions.totalRepositoryContributions },
    {
      label: "PR Reviews",
      v: contributions.totalPullRequestReviewContributions,
    },
  ];

  // Build aligned 7-row columns (padding leading empty slots for a partial first week)
  const colWidthPx = 15; // 12px cell + 3px gap

  return (
    <Card>
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-5">
        <div>
          <SectionLabel text="52-Week Activity" dotColor="#10B981" />
          <SectionTitle>Contribution Graph</SectionTitle>
        </div>
        <div className="flex flex-wrap items-center gap-4 sm:flex-col sm:items-end sm:gap-1.5">
          <div className="sm:text-right">
            <OdometerValue
              value={total}
              className="text-3xl sm:text-4xl font-bold font-mono tracking-tight text-[#111317] leading-none"
            />
            <p className="text-xs text-[#6E7685] mt-1">
              Total contributions this year
            </p>
          </div>
          <div className="inline-flex items-center gap-1.5 text-[11px] text-[#6E7685]">
            <span>Less</span>
            {HEATMAP_STEPS.map((hex) => (
              <span
                key={hex}
                className="w-2.5 h-2.5 rounded-none"
                style={{ backgroundColor: hex }}
              />
            ))}
            <span>More</span>
          </div>
        </div>
      </div>

      {/* Reactive Hover/Focus Readout Pill */}
      <div className="mb-4 flex items-center justify-between gap-3">
        <div
          aria-live="polite"
          className="inline-flex items-center gap-2.5 rounded-none border border-[#E5E0D5] bg-[#F7F5F0] px-3.5 py-1.5 text-xs min-h-[30px]"
        >
          {activeDay ? (
            <>
              <span
                className="w-2.5 h-2.5 rounded-none shrink-0 border border-black/10"
                style={{
                  backgroundColor: getHeatmapColor(
                    activeDay.contributionCount,
                    maxC
                  ),
                }}
                aria-hidden="true"
              />
              <span className="font-mono font-bold text-[#111317] tabular-nums">
                {activeDay.contributionCount} contribution
                {activeDay.contributionCount === 1 ? "" : "s"}
              </span>
              <span className="text-[#6E7685]">on</span>
              <span className="font-medium text-[#111317]">
                {formatHeatmapDate(activeDay.date)}
              </span>
            </>
          ) : (
            <>
              <span
                className="w-2 h-2 rounded-full bg-[#10B981] shrink-0"
                aria-hidden="true"
              />
              <span className="text-[#525866]">
                Hover or focus any day cell to inspect daily contributions
              </span>
            </>
          )}
        </div>
      </div>

      <div
        className="overflow-x-auto pb-2 -mx-1 px-1"
        onMouseLeave={() => setActiveDay(null)}
      >
        <div className="inline-flex flex-col min-w-max">
          {/* Month Labels Row */}
          <div className="relative h-5 ml-9 mb-1" style={{ width: `${weeks.length * colWidthPx}px` }}>
            {monthLabels.map(({ col, label }) => (
              <span
                key={`${label}-${col}`}
                style={{ left: `${col * colWidthPx}px` }}
                className="absolute top-0 text-[10px] font-medium text-[#6E7685] select-none whitespace-nowrap"
              >
                {label}
              </span>
            ))}
          </div>

          {/* Weekday Labels + Grid */}
          <div className="flex items-start gap-2">
            <div className="flex flex-col gap-[3px] w-7 shrink-0 text-right pr-0.5 select-none">
              {WEEKDAY_LABELS.map(({ row, label }) => (
                <span
                  key={row}
                  className="h-3 leading-3 text-[10px] font-medium text-[#6E7685]"
                >
                  {label}
                </span>
              ))}
            </div>

            <div className="flex gap-[3px]">
              {weeks.map((week, wi) => {
                const days = week.contributionDays || [];
                let padTop = 0;
                if (wi === 0 && days.length > 0 && days.length < 7 && days[0]?.date) {
                  const first = new Date(`${days[0].date}T00:00:00`);
                  if (!Number.isNaN(first.getTime())) {
                    padTop = first.getDay();
                  }
                }
                return (
                  <div key={wi} className="flex flex-col gap-[3px]">
                    {Array.from({ length: padTop }).map((_, pi) => (
                      <div key={`pad-${pi}`} className="w-3 h-3" aria-hidden="true" />
                    ))}
                    {days.map((day, di) => {
                      const isSelected = activeDay?.date === day.date;
                      const labelText = `${day.contributionCount} contribution${day.contributionCount === 1 ? "" : "s"} on ${formatHeatmapDate(day.date)}`;
                      return (
                        <button
                          key={day.date || di}
                          type="button"
                          aria-label={labelText}
                          onMouseEnter={() => setActiveDay(day)}
                          onFocus={() => setActiveDay(day)}
                          onBlur={() =>
                            setActiveDay((prev) =>
                              prev?.date === day.date ? null : prev
                            )
                          }
                          className={`w-3 h-3 rounded-none p-0 border-0 transition-transform duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111317] focus-visible:ring-offset-1 ${
                            isSelected ? "scale-125 ring-1 ring-[#16382E]/50 z-10" : "hover:scale-125"
                          }`}
                          style={{
                            backgroundColor: getHeatmapColor(
                              day.contributionCount,
                              maxC
                            ),
                          }}
                        />
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-5 border border-[#E5E0D5] bg-[#F7F5F0]/60 grid grid-cols-1 sm:grid-cols-5 divide-y sm:divide-y-0 sm:divide-x divide-[#E5E0D5]">
        {summaryStats.map(({ label, v }) => (
          <div
            key={label}
            className="px-4 py-3.5 text-center"
          >
            <OdometerValue
              value={typeof v === "number" ? v : Number(v) || 0}
              formatter={fmt}
              className="text-xl sm:text-2xl font-bold font-mono text-[#111317] leading-none"
            />
            <p className="text-[11px] font-medium text-[#525866] mt-1.5">
              {label}
            </p>
          </div>
        ))}
      </div>
    </Card>
  );
}

// ── Top Repos Table ───────────────────────────────────────────────────────────

const SORT_OPTIONS = [
  { id: "stars", label: "Stars", icon: Star },
  { id: "forks", label: "Forks", icon: GitFork },
  { id: "updated", label: "Updated", icon: Clock },
];

export function TopReposTable({ repos }) {
  const [sortBy, setSortBy] = useState("stars");
  const [langFilter, setLangFilter] = useState("All");

  const languages = useMemo(() => {
    if (!repos?.length) return [];
    const counts = new Map();
    repos.forEach((r) => {
      if (r.language) {
        counts.set(r.language, (counts.get(r.language) || 0) + 1);
      }
    });
    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([name]) => name);
  }, [repos]);

  const displayedRepos = useMemo(() => {
    if (!repos?.length) return [];
    const filtered =
      langFilter === "All"
        ? repos
        : repos.filter((r) => r.language === langFilter);

    return [...filtered]
      .sort((a, b) => {
        if (sortBy === "forks") return (b.forks_count || 0) - (a.forks_count || 0);
        if (sortBy === "updated") {
          return (
            new Date(b.pushed_at || 0).getTime() -
            new Date(a.pushed_at || 0).getTime()
          );
        }
        return (b.stargazers_count || 0) - (a.stargazers_count || 0);
      })
      .slice(0, 10);
  }, [repos, sortBy, langFilter]);

  if (!repos?.length) return null;

  const sortTitle =
    sortBy === "forks"
      ? "Top Repositories by Forks"
      : sortBy === "updated"
        ? "Recently Updated Repositories"
        : "Top Repositories by Stars";

  return (
    <Card>
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-5">
        <div>
          <SectionLabel text="Project Portfolio · Public Repos" dotColor="#16382E" />
          <SectionTitle>{sortTitle}</SectionTitle>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Sort Switcher */}
          <div
            role="group"
            aria-label="Sort repositories"
            className="inline-flex items-center gap-1 rounded-none bg-[#F7F5F0] border border-[#E5E0D5] p-1"
          >
            {SORT_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              const active = sortBy === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSortBy(opt.id)}
                  aria-pressed={active}
                  className={`inline-flex items-center gap-1.5 rounded-none px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? "bg-white text-[#111317] border border-stone-200/90 shadow-xs"
                      : "text-[#525866] hover:text-[#111317] border border-transparent"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                  {opt.label}
                </button>
              );
            })}
          </div>

          <Badge tone="neutral">
            Showing {displayedRepos.length}
            {langFilter !== "All" ? ` · ${langFilter}` : ""}
          </Badge>
        </div>
      </div>

      {/* Quick Language Filter Pills */}
      {languages.length > 0 && (
        <div
          role="group"
          aria-label="Filter by language"
          className="flex flex-wrap items-center gap-1.5 mb-5 pb-4 border-b border-stone-100"
        >
          {["All", ...languages].map((lang) => {
            const active = langFilter === lang;
            return (
              <button
                key={lang}
                type="button"
                onClick={() => setLangFilter(lang)}
                aria-pressed={active}
                className={`rounded-none px-3 py-1 text-xs font-semibold transition-colors border cursor-pointer ${
                  active
                    ? "bg-[#111317] text-white border-[#111317]"
                    : "bg-white text-[#525866] border-stone-200 hover:border-stone-300 hover:text-[#111317]"
                }`}
              >
                {lang}
              </button>
            );
          })}
        </div>
      )}

      <div className="overflow-x-auto -mx-2 px-2">
        <table className="w-full min-w-[680px] text-left border-collapse text-sm">
          <thead>
            <tr className="border-b border-stone-200 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#6E7685]">
              <th className="pb-3 pr-4">Repository</th>
              <th className="pb-3 pr-4">Language</th>
              <th className="pb-3 pr-4 text-right">
                <span className="inline-flex items-center gap-1">
                  <Star className="w-3.5 h-3.5 text-amber-500" />
                  Stars
                </span>
              </th>
              <th className="pb-3 pr-4 text-right">
                <span className="inline-flex items-center gap-1">
                  <GitFork className="w-3.5 h-3.5 text-[#6E7685]" />
                  Forks
                </span>
              </th>
              <th className="pb-3 pr-4 text-right">
                <span className="inline-flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 text-[#6E7685]" />
                  Issues
                </span>
              </th>
              <th className="pb-3 text-right">Updated</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {displayedRepos.map((r) => (
              <tr
                key={r.id}
                className="group hover:bg-[#F7F5F0]/80 transition-colors"
              >
                <td className="py-3.5 pr-4">
                  <a
                    href={r.html_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-semibold text-[#111317] group-hover:text-[#16382E] transition-colors"
                  >
                    <span>{r.name}</span>
                    <ExternalLink className="w-3.5 h-3.5 opacity-0 -translate-x-0.5 group-hover:opacity-70 group-hover:translate-x-0 transition-all" />
                  </a>
                  {r.description && (
                    <p className="text-xs text-[#6E7685] mt-0.5 max-w-sm truncate">
                      {r.description}
                    </p>
                  )}
                </td>
                <td className="py-3.5 pr-4 whitespace-nowrap">
                  {r.language ? (
                    <Badge tone="neutral">{r.language}</Badge>
                  ) : (
                    <span className="text-xs text-[#6E7685]">—</span>
                  )}
                </td>
                <td className="py-3.5 pr-4 text-right font-mono font-semibold text-[#111317] tabular-nums">
                  {fmt(r.stargazers_count)}
                </td>
                <td className="py-3.5 pr-4 text-right font-mono text-[#525866] tabular-nums">
                  {fmt(r.forks_count)}
                </td>
                <td className="py-3.5 pr-4 text-right font-mono text-[#525866] tabular-nums">
                  {fmt(r.open_issues_count)}
                </td>
                <td className="py-3.5 text-right text-xs text-[#6E7685] whitespace-nowrap font-mono tabular-nums">
                  {new Date(r.pushed_at).toLocaleDateString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

// ── Activity Feed ─────────────────────────────────────────────────────────────

const EVENT_META = {
  PushEvent: {
    label: "Pushed code",
    icon: GitCommitHorizontal,
    cls: "bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]",
  },
  PullRequestEvent: {
    label: "Pull request",
    icon: GitPullRequest,
    cls: "bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]",
  },
  IssuesEvent: {
    label: "Opened issue",
    icon: AlertCircle,
    cls: "bg-[#FEF7E0] text-[#B45309] border-[#FDE68A]",
  },
  CreateEvent: {
    label: "Created branch / tag",
    icon: GitBranch,
    cls: "bg-[#EEF2FF] text-[#4338CA] border-[#C7D2FE]",
  },
  WatchEvent: {
    label: "Starred repository",
    icon: Star,
    cls: "bg-[#FEF7E0] text-[#B45309] border-[#FDE68A]",
  },
  ForkEvent: {
    label: "Forked repository",
    icon: GitFork,
    cls: "bg-stone-100 text-stone-700 border-stone-200",
  },
  DeleteEvent: {
    label: "Deleted branch",
    icon: Trash2,
    cls: "bg-[#FFF1F2] text-[#BE123C] border-[#FECDD3]",
  },
  IssueCommentEvent: {
    label: "Issue comment",
    icon: MessageSquare,
    cls: "bg-[#F7F5F0] text-[#525866] border-[#E5E0D5]",
  },
  PullRequestReviewEvent: {
    label: "Reviewed PR",
    icon: Eye,
    cls: "bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]",
  },
  ReleaseEvent: {
    label: "Released version",
    icon: Tag,
    cls: "bg-[#FFF3EE] text-[#C84317] border-[#FCD6C8]",
  },
};

export function ActivityFeed({ events }) {
  if (!events?.length) return null;
  const items = events.filter((e) => EVENT_META[e.type]).slice(0, 15);
  if (!items.length) return null;

  return (
    <Card>
      <div className="mb-5">
        <SectionLabel text="Real-time Feed" dotColor="#10B981" />
        <SectionTitle>Recent Activity</SectionTitle>
      </div>
      <div className="divide-y divide-stone-100">
        {items.map((e, i) => {
          const meta = EVENT_META[e.type];
          const Icon = meta.icon;
          const repoName = e.repo?.name?.split("/")[1] || e.repo?.name || "";
          return (
            <div
              key={`${e.id || i}-${e.created_at}`}
              className="flex items-center justify-between gap-3 rounded-none px-2.5 py-2.5 -mx-2.5 hover:bg-[#F7F5F0]/80 transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`w-8 h-8 rounded-none border flex items-center justify-center shrink-0 ${meta.cls}`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#111317] truncate">
                    {meta.label}
                  </p>
                  {repoName && (
                    <p className="text-xs text-[#6E7685] font-mono truncate">
                      {repoName}
                    </p>
                  )}
                </div>
              </div>
              <span className="text-[11px] font-mono text-[#6E7685] whitespace-nowrap shrink-0">
                {timeAgo(e.created_at)}
              </span>
            </div>
          );
        })}
      </div>
    </Card>
  );
}

// ── Gists Panel ───────────────────────────────────────────────────────────────

export function GistsPanel({ gists }) {
  if (!gists?.length) return null;

  return (
    <Card>
      <div className="mb-5">
        <SectionLabel text="Public Knowledge Base" dotColor="#2563EB" />
        <SectionTitle>Gists & Snippets</SectionTitle>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {gists.slice(0, 8).map((g) => {
          const filename = Object.keys(g.files || {})[0] || "Untitled gist";
          const file = g.files?.[filename];
          return (
            <a
              key={g.id}
              href={g.html_url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col justify-between rounded-none border border-[#E5E0D5] bg-[#F7F5F0]/60 p-4 hover:bg-[#F7F5F0] hover:border-stone-300 transition-colors"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#111317] font-mono truncate">
                    <FileCode2 className="w-3.5 h-3.5 text-[#16382E] shrink-0" />
                    <span className="truncate">{filename}</span>
                  </span>
                  <ExternalLink className="w-3.5 h-3.5 text-[#6E7685] opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                </div>
                {g.description && (
                  <p className="text-xs text-[#525866] mt-1.5 line-clamp-2">
                    {g.description}
                  </p>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-3 pt-2.5 border-t border-[#E5E0D5]/80 text-[11px] text-[#6E7685]">
                {file?.language && (
                  <span className="inline-flex items-center gap-1 font-medium text-[#111317]">
                    <Code2 className="w-3 h-3 text-[#10B981]" />
                    {file.language}
                  </span>
                )}
                <span className="inline-flex items-center gap-1 font-mono">
                  <MessageSquare className="w-3 h-3" />
                  {g.comments ?? 0}
                </span>
                <span className="font-mono ml-auto">
                  {new Date(g.created_at).toLocaleDateString()}
                </span>
              </div>
            </a>
          );
        })}
      </div>
    </Card>
  );
}

// ── Starred repos topics ──────────────────────────────────────────────────────

export function StarredInsights({ starredTopics, starredLangs, starred }) {
  if (!starred?.length) return null;

  return (
    <Card>
      <div className="mb-6">
        <SectionLabel text="Learning & Inspiration" dotColor="#D97706" />
        <SectionTitle>Starred Repos Intelligence</SectionTitle>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#6E7685] mb-3.5">
            Favorite Languages in Starred
          </p>
          <div className="space-y-3">
            {starredLangs?.slice(0, 6).map((l, i) => {
              const max = starredLangs[0]?.count || 1;
              return (
                <div key={l.name} className="flex items-center gap-3">
                  <span className="text-xs font-medium text-[#111317] w-24 truncate shrink-0">
                    {l.name}
                  </span>
                  <div className="flex-1 h-2 rounded-none bg-stone-100 overflow-hidden">
                    <div
                      className="h-full rounded-none transition-all duration-500"
                      style={{
                        width: `${(l.count / max) * 100}%`,
                        backgroundColor: COLORS[i % COLORS.length],
                      }}
                    />
                  </div>
                  <span className="text-xs font-mono font-semibold text-[#525866] w-6 text-right">
                    {l.count}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#6E7685] mb-3.5">
            Top Topics in Starred
          </p>
          <div className="flex flex-wrap gap-2">
            {starredTopics?.slice(0, 16).map(({ topic, count }) => (
              <span
                key={topic}
                className="inline-flex items-center gap-1.5 rounded-none bg-[#F7F5F0] border border-[#E5E0D5] px-3 py-1 text-xs font-medium text-[#111317]"
              >
                <span>{topic}</span>
                <span className="text-[11px] font-mono text-[#6E7685]">
                  {count}
                </span>
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-7 pt-6 border-t border-stone-100">
        <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#6E7685] mb-3.5 inline-flex items-center gap-1.5">
          <Bookmark className="w-3.5 h-3.5 text-amber-600" />
          Recently Starred
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {starred.slice(0, 6).map((r) => (
            <a
              key={r.id}
              href={r.html_url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-start justify-between gap-3 rounded-none border border-stone-200/90 bg-white p-3.5 hover:bg-[#F7F5F0]/80 hover:border-stone-300 transition-colors"
            >
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#111317] group-hover:text-[#16382E] truncate">
                  {r.full_name}
                </p>
                {r.description && (
                  <p className="text-xs text-[#6E7685] mt-1 line-clamp-1">
                    {r.description}
                  </p>
                )}
              </div>
              <Badge tone="amber" className="shrink-0 font-mono">
                <Star className="w-3 h-3" />
                {fmt(r.stargazers_count)}
              </Badge>
            </a>
          ))}
        </div>
      </div>
    </Card>
  );
}

// ── Orgs ─────────────────────────────────────────────────────────────────────

export function OrgsPanel({ orgs }) {
  if (!orgs?.length) return null;

  return (
    <Plate variant="paper" padding="md" className="bg-[#F7F5F0] border-[#E5E0D5]">
      <div className="mb-5">
        <SectionLabel text="Affiliations" dotColor="#16382E" />
        <SectionTitle>Organizations</SectionTitle>
      </div>
      <div className="flex flex-wrap gap-3">
        {orgs.map((org) => (
          <a
            key={org.id}
            href={`https://github.com/${org.login}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-3 rounded-none border border-[#E5E0D5] bg-white px-4 py-2.5 text-[#111317] hover:border-stone-300 hover:bg-stone-50 transition-colors"
          >
            <img
              src={org.avatar_url}
              alt={org.login}
              className="w-7 h-7 rounded-none object-cover bg-stone-100 border border-stone-200/80"
            />
            <span className="text-sm font-semibold">{org.login}</span>
            <ExternalLink className="w-3.5 h-3.5 text-[#6E7685]" />
          </a>
        ))}
      </div>
    </Plate>
  );
}

// ── PR/Issues footprint ───────────────────────────────────────────────────────

export function PRFootprint({ prs, issues, mergeRatio }) {
  const prsCount = prs?.total_count ?? 0;
  const issuesCount = issues?.total_count ?? 0;
  const hasMergeRatio = mergeRatio !== null && mergeRatio !== undefined;

  const kpis = [
    { label: "Public Merged PRs", val: prsCount, accent: "cobalt" },
    {
      label: "Public Merge Rate",
      val: hasMergeRatio ? mergeRatio : null,
      suffix: hasMergeRatio ? "%" : "",
      accent: "emerald",
    },
    { label: "Public Issues", val: issuesCount, accent: "amber" },
    {
      label: "Total Public Activity",
      val: prsCount + issuesCount,
      accent: "neutral",
    },
  ];

  return (
    <Card>
      <div className="mb-6">
        <SectionLabel text="Open Source Footprint · Public Repos" dotColor="#10B981" />
        <SectionTitle>Pull Requests & Issues</SectionTitle>
        <p className="text-xs text-[#6E7685] mt-1.5 max-w-2xl">
          All-time public repositories only. Private repo PRs and issues are never accessed because CodeLens uses read-only public GitHub OAuth.
        </p>
      </div>

      <div className="border border-stone-200/90 bg-white divide-y sm:divide-y-0 sm:divide-x divide-stone-200/90 grid grid-cols-1 sm:grid-cols-4 mb-7">
        {kpis.map((kpi) => (
          <div key={kpi.label} className="px-5 py-5 text-center transition-colors hover:bg-[#FAF9F6]">
            {typeof kpi.val === "number" ? (
              <OdometerValue
                value={kpi.val}
                suffix={kpi.suffix || ""}
                formatter={kpi.suffix ? (n) => String(n) : fmt}
                className="text-2xl sm:text-3xl font-bold font-mono text-[#111317] leading-none"
              />
            ) : (
              <p className="text-2xl sm:text-3xl font-bold font-mono text-[#111317] leading-none">
                —
              </p>
            )}
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#6E7685] mt-2">
              {kpi.label}
            </p>
          </div>
        ))}
      </div>

      {prs?.items?.length > 0 && (
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#6E7685] mb-3">
            Recent Merged Pull Requests
          </p>
          <div className="divide-y divide-stone-100">
            {prs.items.slice(0, 12).map((pr) => {
              const repoPath = pr.repository_url?.split("/repos/")[1] || "";
              return (
                <a
                  key={pr.id}
                  href={pr.html_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-start justify-between gap-4 rounded-none px-2.5 py-3 -mx-2.5 hover:bg-[#F7F5F0]/85 transition-colors"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-none bg-[#ECFDF5] border border-[#A7F3D0] text-[#047857] flex items-center justify-center shrink-0 mt-0.5">
                      <GitMerge className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#111317] group-hover:text-[#16382E] line-clamp-1">
                        {pr.title}
                      </p>
                      {repoPath && (
                        <p className="text-xs font-mono text-[#6E7685] truncate mt-0.5">
                          {repoPath}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 pt-0.5">
                    <span className="text-[11px] font-mono text-[#6E7685] whitespace-nowrap">
                      {timeAgo(pr.created_at)}
                    </span>
                    <ExternalLink className="w-3.5 h-3.5 text-[#6E7685] opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                </a>
              );
            })}
          </div>
        </div>
      )}
    </Card>
  );
}
