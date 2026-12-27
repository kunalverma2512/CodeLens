export const COLORS = [
  "#16382E", // Deep Forest
  "#10B981", // Emerald
  "#2563EB", // Cobalt
  "#F15A29", // Coral
  "#D97706", // Amber
  "#4F46E5", // Indigo
  "#64748B", // Slate
];

export const fmt = (n) => (n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n ?? 0));

export const timeAgo = (d) => {
  const s = (Date.now() - new Date(d)) / 1000;
  if (s < 60) return `${Math.max(0, Math.floor(s))}s ago`;
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
};

export const HEATMAP_STEPS = [
  "#F1F5F9", // 0 contributions
  "#A7F3D0", // Level 1
  "#34D399", // Level 2
  "#059669", // Level 3
  "#065F46", // Level 4
];

export const getHeatmapColor = (count, maxCount) => {
  if (!count || count <= 0) return HEATMAP_STEPS[0];
  const ratio = count / Math.max(1, maxCount);
  if (ratio <= 0.25) return HEATMAP_STEPS[1];
  if (ratio <= 0.5) return HEATMAP_STEPS[2];
  if (ratio <= 0.75) return HEATMAP_STEPS[3];
  return HEATMAP_STEPS[4];
};
