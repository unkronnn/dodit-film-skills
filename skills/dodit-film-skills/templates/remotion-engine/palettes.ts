import { MoodPalette, MoodPaletteId, StylePackGrade, StylePackId } from "./types";

/**
 * 12 Distinct Mood Palettes (DODIT Film Skills v2.0)
 * Replaces the 4 near-identical v1.1 green palettes so every location and genre
 * (coastal storm, hospital ward, sulfur crater, sodium alley, 1940s archive, dawn twist)
 * shifts visually across an episode.
 */
export const MOOD_PALETTES: Record<MoodPaletteId, MoodPalette> = {
  "moonlit-mist": {
    core: "#8ea89d",
    mid: "#2b453c",
    outer: "#0e1b17",
    edge: "#040807",
    mist: "rgba(170, 202, 188, 0.26)",
    dust: "#d4e4dc",
    rim: "rgba(182, 212, 196, 0.16)",
    accent: "#e6b467",
  },
  "corridor-dread": {
    core: "#7d9399",
    mid: "#233036",
    outer: "#0c1215",
    edge: "#040607",
    mist: "rgba(148, 174, 184, 0.25)",
    dust: "#c8d8de",
    rim: "rgba(162, 192, 204, 0.16)",
    accent: "#d99b52",
  },
  "ember-terror": {
    core: "#d4733a",
    mid: "#6b2914",
    outer: "#1c0d09",
    edge: "#060303",
    mist: "rgba(214, 126, 76, 0.24)",
    dust: "#f4c292",
    rim: "rgba(242, 146, 82, 0.22)",
    accent: "#ff8c42",
  },
  "cold-dawn": {
    core: "#cad6dc",
    mid: "#657c87",
    outer: "#1d282e",
    edge: "#070b0d",
    mist: "rgba(214, 228, 235, 0.30)",
    dust: "#e8f1f5",
    rim: "rgba(220, 234, 240, 0.18)",
    accent: "#f0d2a8",
  },
  "sulfur-toxic": {
    core: "#b8bf63",
    mid: "#4c521c",
    outer: "#181a08",
    edge: "#060702",
    mist: "rgba(196, 204, 108, 0.28)",
    dust: "#e2e69c",
    rim: "rgba(208, 216, 118, 0.18)",
    accent: "#d8df66",
  },
  "storm-indigo": {
    core: "#6e88c9",
    mid: "#1e2e5c",
    outer: "#090f24",
    edge: "#03050c",
    mist: "rgba(132, 160, 224, 0.24)",
    dust: "#c8d6f5",
    rim: "rgba(148, 178, 242, 0.20)",
    accent: "#9ec5ff",
  },
  "hospital-fluorescent": {
    core: "#a8d5cc",
    mid: "#335e56",
    outer: "#0e1f1c",
    edge: "#040a09",
    mist: "rgba(176, 222, 214, 0.22)",
    dust: "#d4f0eb",
    rim: "rgba(186, 234, 226, 0.20)",
    accent: "#7fe3d2",
  },
  "sodium-alley": {
    core: "#e09f46",
    mid: "#633d14",
    outer: "#1b1106",
    edge: "#060402",
    mist: "rgba(228, 168, 86, 0.24)",
    dust: "#f6d7a6",
    rim: "rgba(246, 184, 96, 0.22)",
    accent: "#ffb84d",
  },
  "blood-crimson": {
    core: "#b83b42",
    mid: "#521218",
    outer: "#190507",
    edge: "#060102",
    mist: "rgba(192, 68, 76, 0.24)",
    dust: "#e8a0a4",
    rim: "rgba(220, 82, 92, 0.22)",
    accent: "#ff4d5a",
  },
  "candle-gold": {
    core: "#e8be74",
    mid: "#6e5022",
    outer: "#1f1608",
    edge: "#070502",
    mist: "rgba(236, 198, 128, 0.24)",
    dust: "#f7e2b8",
    rim: "rgba(248, 214, 146, 0.22)",
    accent: "#ffd27d",
  },
  "sepia-1940s": {
    core: "#c7ad8a",
    mid: "#5e4c36",
    outer: "#1e170f",
    edge: "#080604",
    mist: "rgba(206, 182, 148, 0.26)",
    dust: "#e6d5bc",
    rim: "rgba(218, 196, 164, 0.16)",
    accent: "#d9b98c",
  },
  "ocean-abyss": {
    core: "#538c9e",
    mid: "#143845",
    outer: "#06151c",
    edge: "#020609",
    mist: "rgba(104, 162, 182, 0.26)",
    dust: "#b6dce8",
    rim: "rgba(118, 182, 204, 0.18)",
    accent: "#6ad1e8",
  },
};

/** Backwards-compatible export alias for v1.1 code */
export const DEFAULT_MOOD_PALETTES = MOOD_PALETTES;

export function resolveMoodPalette(mood: string, custom?: Record<string, MoodPalette>): MoodPalette {
  if (custom && custom[mood]) return custom[mood];
  if (mood in MOOD_PALETTES) return MOOD_PALETTES[mood as MoodPaletteId];
  return MOOD_PALETTES["moonlit-mist"];
}

/**
 * 6 Visual Style Packs controlling optical grade, grain, scanlines, and typography accents.
 */
export const STYLE_PACKS: Record<StylePackId, StylePackGrade> = {
  "kabut-nusantara": {
    id: "kabut-nusantara",
    label: "Kabut Nusantara Painterly",
    cssFilter: "contrast(1.07) saturate(0.92)",
    grainOpacity: 0.08,
    scanlines: false,
    vignetteStrength: 0.9,
    accentColor: "#e6b467",
    subtitleHighlight: "#ffe3a8",
  },
  "noir-ink-rain": {
    id: "noir-ink-rain",
    label: "Noir Ink & Rain",
    cssFilter: "grayscale(0.88) contrast(1.28) brightness(0.95)",
    grainOpacity: 0.14,
    scanlines: false,
    vignetteStrength: 0.95,
    accentColor: "#e5484d",
    subtitleHighlight: "#ffffff",
  },
  "sepia-archive": {
    id: "sepia-archive",
    label: "Sepia Vintage Archive",
    cssFilter: "sepia(0.68) contrast(1.12) saturate(0.82)",
    grainOpacity: 0.16,
    scanlines: false,
    vignetteStrength: 0.92,
    accentColor: "#d9b98c",
    subtitleHighlight: "#f5dec0",
  },
  "vhs-found-footage": {
    id: "vhs-found-footage",
    label: "VHS Found-Footage",
    cssFilter: "contrast(1.18) saturate(0.76) hue-rotate(-6deg)",
    grainOpacity: 0.18,
    scanlines: true,
    vignetteStrength: 0.94,
    accentColor: "#ff5c5c",
    subtitleHighlight: "#a8ffb0",
    showVhsHud: true,
  },
  "graphic-chiaroscuro": {
    id: "graphic-chiaroscuro",
    label: "Graphic Novel Chiaroscuro",
    cssFilter: "contrast(1.24) saturate(1.12)",
    grainOpacity: 0.06,
    scanlines: false,
    vignetteStrength: 0.88,
    accentColor: "#ff8c42",
    subtitleHighlight: "#ffd27d",
  },
  "dusk-folklore": {
    id: "dusk-folklore",
    label: "Dusk Folklore Illustrated",
    cssFilter: "contrast(1.05) saturate(1.08) brightness(1.02)",
    grainOpacity: 0.05,
    scanlines: false,
    vignetteStrength: 0.78,
    accentColor: "#f2b880",
    subtitleHighlight: "#ffe8cc",
  },
};

export function resolveStylePack(id?: StylePackId): StylePackGrade {
  if (id && id in STYLE_PACKS) return STYLE_PACKS[id];
  return STYLE_PACKS["kabut-nusantara"];
}
