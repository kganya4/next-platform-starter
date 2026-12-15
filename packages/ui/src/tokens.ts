/**
 * Design tokens: the single source of truth. `pnpm --filter @twinlease/ui build:tokens` writes
 * tokens.css from this file, and a test fails if the two drift or if any colour pair misses WCAG AA.
 */

/** 8-pt spacing scale (px). Index n = n × 8, with 4 as the one half-step. */
export const space = {
  "0": 0,
  "0.5": 4,
  "1": 8,
  "2": 16,
  "3": 24,
  "4": 32,
  "5": 40,
  "6": 48,
  "8": 64,
  "10": 80,
  "12": 96,
} as const;

export const radius = { sm: 6, md: 10, lg: 16, xl: 24, full: 9999 } as const;

/** One family (Inter), a modest type scale. [size px, line-height px] */
export const type = {
  xs: [12, 16],
  sm: [14, 20],
  md: [16, 24],
  lg: [18, 28],
  xl: [24, 32],
  "2xl": [32, 40],
  "3xl": [48, 56],
} as const;

export const motion = {
  /** Brief: camera and UI motion stays under 800 ms. */
  fast: 120,
  base: 200,
  slow: 400,
  camera: 700,
  easing: "cubic-bezier(0.2, 0, 0, 1)",
} as const;

type Theme = {
  bg: string;
  surface: string;
  surfaceRaised: string;
  border: string;
  text: string;
  textMuted: string;
  accent: string;
  accentText: string;
  focus: string;
  success: string;
  warning: string;
  danger: string;
  sample: string;
  sampleText: string;
};

export const themes: { light: Theme; dark: Theme } = {
  light: {
    bg: "#f7f6f3",
    surface: "#ffffff",
    surfaceRaised: "#ffffff",
    border: "#dedad3",
    text: "#1b1a18",
    textMuted: "#5c5850",
    accent: "#0c5a5b",
    accentText: "#ffffff",
    focus: "#1d6fd6",
    success: "#1d6b3a",
    warning: "#8a5300",
    danger: "#b42318",
    sample: "#fff1c2",
    sampleText: "#5b3c00",
  },
  dark: {
    bg: "#0f0f0e",
    surface: "#1a1917",
    surfaceRaised: "#24231f",
    border: "#3a3833",
    text: "#f3f1ec",
    textMuted: "#b3aea4",
    accent: "#6fd0c9",
    accentText: "#0b2424",
    focus: "#7cb4ff",
    success: "#6fd394",
    warning: "#f2b75b",
    danger: "#ff8a80",
    sample: "#4a3a10",
    sampleText: "#ffe3a1",
  },
};

/**
 * Unit-type colours for the 3D model, stacking plan and legends. Each has a fill and an on-fill text
 * colour per theme. Fills must reach 3:1 against the surface (non-text UI, WCAG 1.4.11) and labels
 * 4.5:1 against their fill.
 */
export const unitTypeColors = {
  studio: { light: { fill: "#4058c8", on: "#ffffff" }, dark: { fill: "#8ea2ff", on: "#0f1433" } },
  oneBed: { light: { fill: "#0b7a70", on: "#ffffff" }, dark: { fill: "#5fd1c2", on: "#06241f" } },
  oneBedDen: { light: { fill: "#8a5a0a", on: "#ffffff" }, dark: { fill: "#e9b45a", on: "#2a1a00" } },
  twoBed: { light: { fill: "#b13a12", on: "#ffffff" }, dark: { fill: "#ff9b73", on: "#2e0c00" } },
  threeBed: { light: { fill: "#7034d6", on: "#ffffff" }, dark: { fill: "#c3a2ff", on: "#1f0b40" } },
} as const;
export type UnitTypeColorKey = keyof typeof unitTypeColors;

/** Picks a colour by bedroom count; dens get their own colour. */
export function unitTypeColorKey(beds: number, hasDen = false): UnitTypeColorKey {
  if (beds <= 0) return "studio";
  if (beds === 1) return hasDen ? "oneBedDen" : "oneBed";
  if (beds === 2) return "twoBed";
  return "threeBed";
}

// --- WCAG contrast -----------------------------------------------------------------------------

function channel(c: number): number {
  const s = c / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

export function luminance(hex: string): number {
  const m = /^#([0-9a-f]{6})$/i.exec(hex);
  if (!m) throw new Error(`Not a #rrggbb colour: ${hex}`);
  const n = parseInt(m[1]!, 16);
  return 0.2126 * channel((n >> 16) & 255) + 0.7152 * channel((n >> 8) & 255) + 0.0722 * channel(n & 255);
}

export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}
