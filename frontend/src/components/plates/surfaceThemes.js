// Pure theme definitions for CodeLens living surface plates.
// Kept in a .js module to satisfy react-refresh/only-export-components.

export const TOPO_THEMES = {
  "paper-amber": {
    bg: "#FAF8F4",
    lineBase: [180, 130, 68],
    lineMajor: [17, 19, 23],
    alphaBase: 0.14,
    alphaMajor: 0.2,
    cssFallback:
      "radial-gradient(ellipse 75% 70% at 75% 30%, rgba(217,119,6,0.08), transparent 65%), #FAF8F4",
    dark: false,
  },
  "paper-slate": {
    bg: "#FFFFFF",
    lineBase: [100, 116, 139],
    lineMajor: [17, 19, 23],
    alphaBase: 0.12,
    alphaMajor: 0.16,
    cssFallback:
      "radial-gradient(ellipse 75% 70% at 50% 45%, rgba(100,116,139,0.07), transparent 68%), #FFFFFF",
    dark: false,
  },
  "obsidian-teal": {
    bg: "#0B1014",
    lineBase: [45, 212, 191],
    lineMajor: [226, 232, 240],
    alphaBase: 0.16,
    alphaMajor: 0.14,
    cssFallback:
      "radial-gradient(ellipse 70% 70% at 78% 28%, rgba(45,212,191,0.12), transparent 62%), #0B1014",
    dark: true,
  },
};

export const MATRIX_THEMES = {
  "cobalt-light": {
    bg: "#FFFFFF",
    dotIdle: [148, 163, 184],
    dotActive: [37, 99, 235],
    dotSecondary: [241, 90, 41],
    idleAlpha: 0.34,
    activeAlpha: 0.88,
    glow: "rgba(37, 99, 235, 0.06)",
    spacing: 26,
    dark: false,
  },
  "obsidian-emerald": {
    bg: "#0D0E12",
    dotIdle: [148, 163, 184],
    dotActive: [16, 185, 129],
    dotSecondary: [56, 189, 248],
    idleAlpha: 0.22,
    activeAlpha: 0.92,
    glow: "rgba(16, 185, 129, 0.12)",
    spacing: 26,
    dark: true,
  },
  "paper-coral": {
    bg: "#FAF8F4",
    dotIdle: [168, 162, 158],
    dotActive: [241, 90, 41],
    dotSecondary: [17, 19, 23],
    idleAlpha: 0.32,
    activeAlpha: 0.85,
    glow: "rgba(241, 90, 41, 0.07)",
    spacing: 26,
    dark: false,
  },
};

export const CAUSTIC_THEMES = {
  "editorial-signal": {
    bg: "#0C1018",
    ribbons: [
      { color: "rgba(37, 99, 235, 0.34)", width: 0.42, phase: 0.0, amp: 0.16, freq: 1.5, y: 0.38 },
      { color: "rgba(16, 185, 129, 0.24)", width: 0.36, phase: 1.8, amp: 0.19, freq: 1.25, y: 0.62 },
      { color: "rgba(241, 90, 41, 0.22)", width: 0.28, phase: 3.4, amp: 0.14, freq: 1.8, y: 0.50 },
      { color: "rgba(148, 163, 184, 0.12)", width: 0.16, phase: 4.9, amp: 0.12, freq: 2.2, y: 0.30 },
    ],
    cssFallback:
      "radial-gradient(ellipse 85% 70% at 30% 35%, rgba(37,99,235,0.28), transparent 62%), radial-gradient(ellipse 80% 65% at 75% 68%, rgba(16,185,129,0.22), transparent 60%), radial-gradient(ellipse 60% 50% at 62% 28%, rgba(241,90,41,0.16), transparent 60%), #0C1018",
    dark: true,
  },
  "warm-coral": {
    bg: "#FAF8F4",
    ribbons: [
      { color: "rgba(241, 90, 41, 0.16)", width: 0.44, phase: 0.2, amp: 0.15, freq: 1.35, y: 0.42 },
      { color: "rgba(217, 119, 6, 0.13)", width: 0.38, phase: 2.1, amp: 0.18, freq: 1.15, y: 0.62 },
      { color: "rgba(225, 29, 72, 0.08)", width: 0.30, phase: 3.8, amp: 0.12, freq: 1.7, y: 0.32 },
      { color: "rgba(255, 255, 255, 0.48)", width: 0.22, phase: 5.0, amp: 0.10, freq: 2.0, y: 0.54 },
    ],
    cssFallback:
      "radial-gradient(ellipse 82% 72% at 24% 38%, rgba(241,90,41,0.15), transparent 62%), radial-gradient(ellipse 75% 65% at 78% 64%, rgba(217,119,6,0.13), transparent 60%), #FAF8F4",
    dark: false,
  },
  "obsidian-gold": {
    bg: "#0E0D0C",
    ribbons: [
      { color: "rgba(217, 119, 6, 0.28)", width: 0.40, phase: 0.5, amp: 0.16, freq: 1.4, y: 0.44 },
      { color: "rgba(241, 90, 41, 0.20)", width: 0.34, phase: 2.3, amp: 0.18, freq: 1.2, y: 0.64 },
      { color: "rgba(245, 232, 204, 0.14)", width: 0.20, phase: 4.1, amp: 0.11, freq: 1.9, y: 0.32 },
    ],
    cssFallback:
      "radial-gradient(ellipse 75% 65% at 28% 35%, rgba(217,119,6,0.22), transparent 62%), radial-gradient(ellipse 70% 60% at 78% 72%, rgba(241,90,41,0.18), transparent 60%), #0E0D0C",
    dark: true,
  },
};

export const GLYPH_THEMES = {
  botanical: {
    bg: "#062C22",
    idleColor: "rgba(136, 168, 154, 0.22)",
    activeColor: "rgba(201, 164, 107, 0.88)",
    peakColor: "rgba(236, 253, 245, 0.94)",
    glyphs: ["0", "1", "·", ":", "→", "λ", "Σ", "{", "}", "ƒ", "+"],
    dark: true,
  },
  obsidian: {
    bg: "#0D0E12",
    idleColor: "rgba(148, 163, 184, 0.16)",
    activeColor: "rgba(241, 90, 41, 0.82)",
    peakColor: "rgba(248, 250, 252, 0.92)",
    glyphs: ["0", "1", "·", "::", "=>", "Δ", "O", "/", "]", "[", "*"],
    dark: true,
  },
  paper: {
    bg: "#FAF9F6",
    idleColor: "rgba(100, 116, 139, 0.18)",
    activeColor: "rgba(37, 99, 235, 0.72)",
    peakColor: "rgba(17, 19, 23, 0.85)",
    glyphs: ["·", ":", "-", "+", "=", "0", "1", "→", "Σ", "λ"],
    dark: false,
  },
};

export function hash2D(x, y, seed = 17) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 1442695041);
  n = (n ^ (n >>> 13)) >>> 0;
  n = Math.imul(n, 1274126177) >>> 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

// Reality / Nature / Biomedical Plate Themes (v4 Architectural Family)

export const PULSE_THEMES = {
  "obsidian-vital": {
    bg: "#0B0D11",
    baseline: "rgba(255, 255, 255, 0.08)",
    tick: "rgba(255, 255, 255, 0.14)",
    leadPrimary: "rgba(16, 185, 129, 0.78)",
    leadSecondary: "rgba(241, 90, 41, 0.42)",
    scanHead: "#34D399",
    scanTrail: "rgba(16, 185, 129, 0.14)",
    dark: true,
  },
  "paper-ink": {
    bg: "#FAF9F6",
    baseline: "rgba(17, 19, 23, 0.09)",
    tick: "rgba(17, 19, 23, 0.16)",
    leadPrimary: "rgba(17, 19, 23, 0.62)",
    leadSecondary: "rgba(241, 90, 41, 0.45)",
    scanHead: "#F15A29",
    scanTrail: "rgba(241, 90, 41, 0.10)",
    dark: false,
  },
  "cobalt-trace": {
    bg: "#F8FAFC",
    baseline: "rgba(37, 99, 235, 0.12)",
    tick: "rgba(37, 99, 235, 0.22)",
    leadPrimary: "rgba(37, 99, 235, 0.72)",
    leadSecondary: "rgba(15, 23, 42, 0.24)",
    scanHead: "#2563EB",
    scanTrail: "rgba(37, 99, 235, 0.10)",
    dark: false,
  },
};

export const STREAM_THEMES = {
  "paper-wind": {
    bg: "#FAF8F4",
    lines: [
      "rgba(17, 19, 23, 0.11)",
      "rgba(241, 90, 41, 0.18)",
      "rgba(100, 116, 139, 0.14)",
      "rgba(180, 130, 68, 0.16)",
    ],
    dark: false,
  },
  "botanical-current": {
    bg: "#062C22",
    lines: [
      "rgba(201, 164, 107, 0.24)",
      "rgba(136, 168, 154, 0.20)",
      "rgba(236, 253, 245, 0.12)",
    ],
    dark: true,
  },
  "obsidian-drift": {
    bg: "#0B0D11",
    lines: [
      "rgba(248, 250, 252, 0.14)",
      "rgba(241, 90, 41, 0.22)",
      "rgba(148, 163, 184, 0.12)",
    ],
    dark: true,
  },
};

export const RINGS_THEMES = {
  "paper-timber": {
    bg: "#FAF8F4",
    ring: [120, 96, 70],
    ringAccent: [241, 90, 41],
    medullary: "rgba(120, 96, 70, 0.08)",
    dark: false,
  },
  "obsidian-bark": {
    bg: "#0D0E12",
    ring: [214, 186, 148],
    ringAccent: [241, 90, 41],
    medullary: "rgba(214, 186, 148, 0.07)",
    dark: true,
  },
  "botanical-ring": {
    bg: "#062C22",
    ring: [167, 243, 208],
    ringAccent: [201, 164, 107],
    medullary: "rgba(201, 164, 107, 0.09)",
    dark: true,
  },
};

export const MOIRE_THEMES = {
  "paper-lens": {
    bg: "#FFFFFF",
    latticeA: "rgba(17, 19, 23, 0.085)",
    latticeB: "rgba(241, 90, 41, 0.09)",
    focal: "#111317",
    dark: false,
  },
  "obsidian-prism": {
    bg: "#0B0D11",
    latticeA: "rgba(248, 250, 252, 0.105)",
    latticeB: "rgba(241, 90, 41, 0.15)",
    focal: "#F15A29",
    dark: true,
  },
};
