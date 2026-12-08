/**
 * Brand tokens, taken from kissthepdf-web/src/app/globals.css (light :root set
 * and the dark set) so the app looks like the website: cream paper, ink text,
 * chunky 2px ink borders with hard offset shadows, one pastel per category.
 */

export type Palette = {
  scheme: "light" | "dark";
  bg: string;
  bgAlt: string;
  surface: string;
  ink: string;
  inkSoft: string;
  inkMuted: string;
  border: string;
  borderSubtle: string;
  shadow: string;
  accent: string;
  accentDeep: string;
  accentSoft: string;
  onAccent: string;
  highlight: string;
  danger: string;
  dangerSoft: string;
  success: string;
  successSoft: string;
  warn: string;
  warnSoft: string;
  /** Text on a saturated pastel (pastels stay light in both themes). */
  onPastel: string;
};

export const LIGHT: Palette = {
  scheme: "light",
  bg: "#FFFBF2",
  bgAlt: "#FFF4DC",
  surface: "#FFFFFF",
  ink: "#15112E",
  inkSoft: "#3B3660",
  inkMuted: "#6B6790",
  border: "#15112E",
  borderSubtle: "#E9E3D3",
  shadow: "#15112E",
  accent: "#5B3DF5",
  accentDeep: "#3E22D6",
  accentSoft: "#F1EEFF",
  onAccent: "#FFFFFF",
  highlight: "#FFD45C",
  danger: "#B42318",
  dangerSoft: "#FDE7E4",
  success: "#0F7A4A",
  successSoft: "#DDF8EA",
  warn: "#8A5A00",
  warnSoft: "#FFF1C2",
  onPastel: "#15112E",
};

export const DARK: Palette = {
  scheme: "dark",
  bg: "#110E26",
  bgAlt: "#1A1637",
  surface: "#1C1839",
  ink: "#F1EDFF",
  inkSoft: "#CDC7EA",
  inkMuted: "#A39DC9",
  border: "#F1EDFF",
  borderSubtle: "#37316A",
  shadow: "#F1EDFF",
  accent: "#A999FF",
  accentDeep: "#C0B3FF",
  accentSoft: "#241D52",
  onAccent: "#110E26",
  highlight: "#5B3DF5",
  danger: "#FF9A8A",
  dangerSoft: "#45211A",
  success: "#7FE0B0",
  successSoft: "#143427",
  warn: "#FFD45C",
  warnSoft: "#3A3012",
  onPastel: "#15112E",
};

/** Saturated pastels (bg-*) and their soft tints, light theme. Pastels are "light islands" in dark mode too. */
export const PASTEL = {
  butter: "#FFD45C",
  sky: "#A9C8FF",
  mint: "#9BEBC2",
  coral: "#FF8A6B",
  lilac: "#C8BCFF",
  peach: "#FFBF7A",
  pink: "#FF9CCF",
  teal: "#7FDBE0",
  lime: "#C6F07E",
  stone: "#D9D2C5",
  rose: "#FF8FA3",
  cobalt: "#8FA8FF",
  sand: "#EAD3A8",
  plum: "#E3A5F0",
  fern: "#B5E3A1",
  tangerine: "#FFAD6B",
  mist: "#B7C3E6",
  clay: "#F2B49A",
  violet: "#5B3DF5",
} as const;

/** Web class names used as `tone` in calculator results ("bg-violet") → colour. */
export function toneColor(tone: string | undefined, fallback: string = PASTEL.butter): string {
  if (!tone) return fallback;
  const key = tone.replace(/^bg-/, "").replace(/-soft$/, "") as keyof typeof PASTEL;
  return PASTEL[key] ?? fallback;
}

export const FONT = {
  display: "BricolageGrotesque-ExtraBold",
  displayBold: "BricolageGrotesque-Bold",
  body: "PlusJakartaSans-Regular",
  bodyBold: "PlusJakartaSans-Bold",
  bodyExtra: "PlusJakartaSans-ExtraBold",
} as const;

export const RADIUS = { sm: 8, md: 12, lg: 16 } as const;
export const SPACE = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;
