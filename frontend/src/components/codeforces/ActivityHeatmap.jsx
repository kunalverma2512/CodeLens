import { useMemo, useState } from "react";
import { ArrowRight } from "lucide-react";

const HEATMAP_STEPS = [
  "#F1F5F9",
  "#DBEAFE",
  "#93C5FD",
  "#3B82F6",
  "#1D4ED8",
];

const WEEKDAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTH_NAMES = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

const getIntensityColor = (count) => {
  if (count === 0) return HEATMAP_STEPS[0];
  if (count <= 2) return HEATMAP_STEPS[1];
  if (count <= 5) return HEATMAP_STEPS[2];
  if (count <= 10) return HEATMAP_STEPS[3];
  return HEATMAP_STEPS[4];
};

/**
 * 52-week 5-step cobalt submission activity heatmap.
 * Uses pure-UTC day keys (DST safe) and supports keyboard focus inspection.
 */
export default function ActivityHeatmap({ dailyActivity = {} }) {
  const [hoveredCell, setHoveredCell] = useState(null);

  const { weeks, monthLabels, rowLabels, totalCount, activeDays, busiestDay } =
    useMemo(() => {
      const now = new Date();
      const todayUtcMs = Date.UTC(
        now.getUTCFullYear(),
        now.getUTCMonth(),
        now.getUTCDate()
      );
      const DAY_MS = 86_400_000;
      const builtWeeks = [];
      const labels = [];
      let lastMonth = -1;
      let sum = 0;
      let active = 0;
      let best = { key: null, count: 0 };

      // Build 52 weeks × 7 days (pure UTC keys — DST safe)
      for (let w = 51; w >= 0; w--) {
        const week = [];
        const firstDayMs = todayUtcMs - (w * 7 + 6) * DAY_MS;
        const firstDate = new Date(firstDayMs);
        const month = firstDate.getUTCMonth();

        if (month !== lastMonth) {
          const colIdx = 51 - w;
          // Avoid crowded label at col 0 if col 1/2 starts a new month
          if (labels.length > 0 && colIdx - labels[labels.length - 1].colIdx < 3) {
            labels.pop();
          }
          labels.push({ colIdx, label: MONTH_NAMES[month] });
          lastMonth = month;
        }

        for (let d = 6; d >= 0; d--) {
          const key = new Date(todayUtcMs - (w * 7 + d) * DAY_MS)
            .toISOString()
            .slice(0, 10);
          const count = Number(dailyActivity[key] || 0);
          sum += count;
          if (count > 0) active += 1;
          if (count > best.count) {
            best = { key, count };
          }
          week.push({ key, count });
        }
        builtWeeks.push(week);
      }

      // Derive exact UTC weekday names for rows 0..6
      const weekdays = Array.from({ length: 7 }, (_, r) => {
        const dayMs = todayUtcMs - (51 * 7 + (6 - r)) * DAY_MS;
        const utcDay = new Date(dayMs).getUTCDay();
        return r % 2 === 1 ? WEEKDAY_NAMES[utcDay] : "";
      });

      return {
        weeks: builtWeeks,
        monthLabels: labels,
        rowLabels: weekdays,
        totalCount: sum,
        activeDays: active,
        busiestDay: best,
      };
    }, [dailyActivity]);

  const monthByCol = useMemo(() => {
    const map = {};
    for (const item of monthLabels) {
      map[item.colIdx] = item.label;
    }
    return map;
  }, [monthLabels]);

  return (
    <div className="space-y-4">
      {/* Subtle summary row */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[#525866]">
          <span>
            <strong className="font-mono tabular-nums text-[#111317]">
              {totalCount.toLocaleString()}
            </strong>{" "}
            submissions in 52 weeks
          </span>
          <span className="text-stone-300" aria-hidden="true">
            •
          </span>
          <span>
            <strong className="font-mono tabular-nums text-[#111317]">
              {activeDays}
            </strong>{" "}
            active day{activeDays !== 1 ? "s" : ""}
          </span>
          {busiestDay.count > 0 && busiestDay.key && (
            <>
              <span className="text-stone-300" aria-hidden="true">
                •
              </span>
              <span>
                Busiest day:{" "}
                <strong className="font-mono tabular-nums text-[#111317]">
                  {busiestDay.count}
                </strong>{" "}
                <span className="font-mono text-[#6E7685]">
                  ({busiestDay.key})
                </span>
              </span>
            </>
          )}
        </div>

        <div className="h-5 flex items-center">
          {hoveredCell ? (
            <span className="inline-flex items-center gap-1.5 rounded-none bg-[#EFF6FF] border border-[#BFDBFE] px-2.5 py-0.5 font-mono text-[11px] text-[#1D4ED8] tabular-nums">
              <span>{hoveredCell.key}</span>
              <span className="text-[#93C5FD]">·</span>
              <span className="font-semibold">
                {hoveredCell.count} submission{hoveredCell.count !== 1 ? "s" : ""}
              </span>
            </span>
          ) : (
            <span className="text-[11px] text-[#6E7685] hidden sm:inline">
              Hover or focus a square for exact daily count
            </span>
          )}
        </div>
      </div>

      {/* Heatmap grid with horizontal scroll on compact viewports */}
      <div className="overflow-x-auto pb-2 -mx-1 px-1">
        <div className="inline-flex flex-col min-w-max">
          {/* Month labels */}
          <div className="flex items-end mb-2 pl-8">
            {weeks.map((_, wi) => (
              <div key={wi} className="w-[15px] shrink-0 relative h-3.5">
                {monthByCol[wi] && (
                  <span className="absolute left-0 top-0 text-[10px] font-mono font-medium text-[#6E7685] whitespace-nowrap">
                    {monthByCol[wi]}
                  </span>
                )}
              </div>
            ))}
          </div>

          <div className="flex gap-2">
            {/* Weekday labels */}
            <div className="flex flex-col gap-[3px] w-6 shrink-0">
              {rowLabels.map((lbl, r) => (
                <div
                  key={r}
                  className="h-3 flex items-center justify-end text-[10px] font-mono text-[#6E7685] leading-none"
                >
                  {lbl}
                </div>
              ))}
            </div>

            {/* 52 weeks × 7 days */}
            <div
              role="grid"
              aria-label="52-week submission activity heatmap"
              className="flex gap-[3px]"
              onMouseLeave={() => setHoveredCell(null)}
            >
              {weeks.map((week, wi) => (
                <div key={wi} role="row" className="flex flex-col gap-[3px]">
                  {week.map(({ key, count }) => (
                    <div
                      key={key}
                      role="gridcell"
                      tabIndex={0}
                      aria-label={`${key}: ${count} submission${count !== 1 ? "s" : ""}`}
                      title={`${key}: ${count} submission${count !== 1 ? "s" : ""}`}
                      onMouseEnter={() => setHoveredCell({ key, count })}
                      onFocus={() => setHoveredCell({ key, count })}
                      onBlur={() => setHoveredCell(null)}
                      className="w-3 h-3 rounded-none transition-transform duration-100 hover:scale-125 hover:ring-2 hover:ring-[#2563EB]/40 focus-visible:outline-none focus-visible:scale-125 focus-visible:ring-2 focus-visible:ring-[#2563EB] cursor-default"
                      style={{ backgroundColor: getIntensityColor(count) }}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Footer: mobile scroll cue + 5-step Cobalt legend */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <span className="inline-flex sm:hidden items-center gap-1 text-[11px] text-[#6E7685]">
          Scroll horizontally to inspect 52 weeks
          <ArrowRight className="w-3 h-3" />
        </span>

        <div className="flex items-center gap-1.5 ml-auto">
          <span className="text-[11px] text-[#6E7685] mr-1">Less</span>
          {HEATMAP_STEPS.map((color, i) => (
            <span
              key={color}
              aria-hidden="true"
              title={
                i === 0
                  ? "0 submissions"
                  : i === 1
                    ? "1–2 submissions"
                    : i === 2
                      ? "3–5 submissions"
                      : i === 3
                        ? "6–10 submissions"
                        : "11+ submissions"
              }
              className="w-3 h-3 rounded-none"
              style={{ backgroundColor: color }}
            />
          ))}
          <span className="text-[11px] text-[#6E7685] ml-1">More</span>
        </div>
      </div>
    </div>
  );
}
