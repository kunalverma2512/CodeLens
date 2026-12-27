// Pure palette definitions and Bayer matrix constants for bespoke canvas plates.
// Kept in a .js module to satisfy react-refresh/only-export-components.

export const BAYER_4X4 = [
  0 / 16, 8 / 16, 2 / 16, 10 / 16,
  12 / 16, 4 / 16, 14 / 16, 6 / 16,
  3 / 16, 11 / 16, 1 / 16, 9 / 16,
  15 / 16, 7 / 16, 13 / 16, 5 / 16,
];

export const DITHER_PALETTES = {
  "terracotta-mist": {
    base: [250, 248, 244], // #FAF8F4 warm paper
    stops: [
      [229, 224, 213], // #E5E0D5 stone
      [217, 107, 67], // #D96B43 rose-terracotta
      [224, 145, 50], // #E09132 warm ochre
      [241, 90, 41], // #F15A29 coral
    ],
    sprinkles: [
      "rgba(241, 90, 41, 0.34)",
      "rgba(224, 145, 50, 0.32)",
      "rgba(217, 107, 67, 0.28)",
      "rgba(17, 19, 23, 0.08)",
      "rgba(229, 224, 213, 0.55)",
    ],
    cssFallback:
      "radial-gradient(ellipse 85% 75% at 22% 28%, rgba(241,90,41,0.16), transparent 62%), radial-gradient(ellipse 70% 80% at 84% 72%, rgba(224,145,50,0.16), transparent 58%), #FAF8F4",
    dark: false,
  },
  "botanical-mist": {
    base: [6, 44, 34], // #062C22 deep pine
    stops: [
      [18, 66, 52], // pine highlight
      [57, 89, 77], // #39594D moss
      [136, 168, 154], // #88A89A mist sage
      [201, 164, 107], // #C9A46B warm ochre-sand
    ],
    sprinkles: [
      "rgba(201, 164, 107, 0.42)",
      "rgba(136, 168, 154, 0.34)",
      "rgba(236, 253, 245, 0.22)",
      "rgba(57, 89, 77, 0.45)",
    ],
    cssFallback:
      "radial-gradient(ellipse 80% 70% at 18% 22%, rgba(201,164,107,0.22), transparent 60%), radial-gradient(ellipse 75% 75% at 82% 78%, rgba(57,89,77,0.55), transparent 62%), #062C22",
    dark: true,
  },
  "cobalt-dawn": {
    base: [248, 250, 252], // #F8FAFC crisp ivory-slate
    stops: [
      [226, 232, 240], // #E2E8F0 warm paper-slate
      [147, 197, 253], // soft mineral sky
      [100, 116, 139], // #64748B slate blue
      [37, 99, 235], // #2563EB mineral cobalt
    ],
    sprinkles: [
      "rgba(37, 99, 235, 0.30)",
      "rgba(100, 116, 139, 0.22)",
      "rgba(59, 130, 246, 0.24)",
      "rgba(17, 19, 23, 0.06)",
    ],
    cssFallback:
      "radial-gradient(ellipse 82% 72% at 25% 20%, rgba(37,99,235,0.14), transparent 60%), radial-gradient(ellipse 75% 70% at 78% 82%, rgba(100,116,139,0.15), transparent 58%), #F8FAFC",
    dark: false,
  },
  "obsidian-ember": {
    base: [13, 14, 18], // #0D0E12 espresso-obsidian
    stops: [
      [34, 30, 28], // warm shadow
      [63, 58, 54], // #3F3A36 warm ash
      [217, 119, 6], // #D97706 burnt amber
      [241, 90, 41], // #F15A29 ember coral
    ],
    sprinkles: [
      "rgba(241, 90, 41, 0.44)",
      "rgba(217, 119, 6, 0.36)",
      "rgba(255, 214, 186, 0.26)",
      "rgba(120, 113, 108, 0.26)",
    ],
    cssFallback:
      "linear-gradient(128deg, rgba(241,90,41,0.22) 0%, rgba(217,119,6,0.10) 34%, rgba(13,14,18,0) 68%), radial-gradient(ellipse 70% 60% at 82% 18%, rgba(241,90,41,0.18), transparent 62%), #0D0E12",
    dark: true,
  },
  "paper-sand": {
    base: [247, 245, 240], // #F7F5F0 whisper cream
    stops: [
      [239, 235, 226], // #EFEBE2 warm paper
      [215, 207, 193], // #D7CFC1 mineral taupe
      [196, 181, 159], // dry sand
      [241, 90, 41], // micro coral-dust accent
    ],
    sprinkles: [
      "rgba(215, 207, 193, 0.55)",
      "rgba(168, 154, 134, 0.28)",
      "rgba(241, 90, 41, 0.16)",
      "rgba(17, 19, 23, 0.05)",
    ],
    cssFallback:
      "radial-gradient(ellipse 80% 70% at 15% 25%, rgba(215,207,193,0.34), transparent 62%), radial-gradient(ellipse 65% 65% at 85% 75%, rgba(241,90,41,0.06), transparent 60%), #F7F5F0",
    dark: false,
  },
};

export const OPTICAL_RAY_THEMES = {
  paper: {
    bg: "#FFFFFF",
    // Pure, full-intensity standard pigment colors (100% solid, zero alpha shading)
    rays: [
      "#E11D48", // Crimson
      "#F15A29", // Signal Coral
      "#F59E0B", // Vivid Amber
      "#10B981", // Emerald
      "#0D9488", // Teal
      "#0284C7", // Sky Blue
      "#2563EB", // Cobalt Blue
      "#4F46E5", // Indigo
      "#7C3AED", // Violet
      "#DB2777", // Magenta
    ],
    originRing: "#111317",
    originCore: "#F15A29",
  },
  obsidian: {
    bg: "#0D0E12",
    rays: [
      "#FF2E5B", // Vivid Crimson
      "#FF5C28", // Vivid Coral
      "#FFB800", // Pure Amber
      "#00E599", // Vivid Emerald
      "#00D4FF", // Pure Cyan
      "#3B82F6", // Bright Blue
      "#818CF8", // Vivid Indigo
      "#C084FC", // Bright Violet
      "#F43F9E", // Vivid Magenta
      "#FFE14D", // Pure Yellow
    ],
    originRing: "#FFFFFF",
    originCore: "#F15A29",
  },
  ember: {
    bg: "#0D0E12",
    rays: [
      "#FF2E5B", // Vivid Crimson
      "#FF5C28", // Vivid Coral
      "#FFB800", // Pure Amber
      "#00E599", // Vivid Emerald
      "#00D4FF", // Pure Cyan
      "#3B82F6", // Bright Blue
      "#818CF8", // Vivid Indigo
      "#C084FC", // Bright Violet
      "#F43F9E", // Vivid Magenta
      "#FFE14D", // Pure Yellow
    ],
    originRing: "#FFFFFF",
    originCore: "#FF5C28",
  },
  cobalt: {
    bg: "#FFFFFF",
    rays: [
      "#E11D48",
      "#F15A29",
      "#F59E0B",
      "#10B981",
      "#0D9488",
      "#0284C7",
      "#2563EB",
      "#4F46E5",
      "#7C3AED",
      "#DB2777",
    ],
    originRing: "#111317",
    originCore: "#2563EB",
  },
};

export function createSeededRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}
