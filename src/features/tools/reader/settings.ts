/** Reader themes and the settings remembered on this device. */
import type { LayoutChoice } from "./spreads";
import { msg } from "@/i18n/msg";

export type ThemeId = "paper" | "sepia" | "night";

export interface Theme {
  label: string;
  /** Around the book. */
  desk: string;
  page: string;
  fg: string;
  muted: string;
  link: string;
  /** Reader bars. */
  barBg: string;
  barFg: string;
  barBorder: string;
  dark: boolean;
}

export const THEMES: Record<ThemeId, Theme> = {
  paper: {
    label: msg("Paper"),
    desk: "#e9e3d4",
    page: "#fcfaf4",
    fg: "#1d1a16",
    muted: "#6b6458",
    link: "#4b34c4",
    barBg: "rgba(252,250,244,0.95)",
    barFg: "#15112e",
    barBorder: "#15112e",
    dark: false,
  },
  sepia: {
    label: msg("Sepia"),
    desk: "#d8caa9",
    page: "#f4e9d0",
    fg: "#47382a",
    muted: "#7a6650",
    link: "#7a3f12",
    barBg: "rgba(244,233,208,0.95)",
    barFg: "#3a2c1f",
    barBorder: "#3a2c1f",
    dark: false,
  },
  night: {
    label: msg("Night"),
    desk: "#0e0d12",
    page: "#1c1b22",
    fg: "#d9d3c4",
    muted: "#8f897c",
    link: "#b9a8ff",
    barBg: "rgba(24,23,30,0.95)",
    barFg: "#ece7da",
    barBorder: "rgba(236,231,218,0.35)",
    dark: true,
  },
};

export const THEME_ORDER: ThemeId[] = ["paper", "sepia", "night"];

export type AnimMode = "flip" | "slide" | "none";
export type FontChoice = "publisher" | "serif" | "sans";
export type MarginChoice = "narrow" | "normal" | "wide";

export interface ReaderSettings {
  theme: ThemeId;
  /** Warm (low blue) tint over the page. */
  warm: boolean;
  /** Invert PDF pages in the Night theme. */
  darkPages: boolean;
  anim: AnimMode;
  layout: LayoutChoice;
  fontSize: number;
  lineHeight: number;
  font: FontChoice;
  margin: MarginChoice;
  justify: boolean;
  /** Last chosen focus sound; music itself always starts off. */
  sound: string;
  volume: number;
}

export const DEFAULT_SETTINGS: ReaderSettings = {
  theme: "paper",
  warm: false,
  darkPages: true,
  anim: "flip",
  layout: "auto",
  fontSize: 19,
  lineHeight: 1.6,
  font: "serif",
  margin: "normal",
  justify: true,
  sound: "lofi-rainy-window",
  volume: 0.5,
};

export const MARGIN_PX: Record<MarginChoice, number> = { narrow: 20, normal: 40, wide: 64 };

const KEY = "ktp-book-reader:settings";

function clamp(n: unknown, lo: number, hi: number, d: number): number {
  return typeof n === "number" && Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : d;
}

function oneOf<T extends string>(v: unknown, list: readonly T[], d: T): T {
  return typeof v === "string" && (list as readonly string[]).includes(v) ? (v as T) : d;
}

export function normalizeSettings(raw: unknown): ReaderSettings {
  const o = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const d = DEFAULT_SETTINGS;
  return {
    theme: oneOf(o.theme, THEME_ORDER, d.theme),
    warm: typeof o.warm === "boolean" ? o.warm : d.warm,
    darkPages: typeof o.darkPages === "boolean" ? o.darkPages : d.darkPages,
    anim: oneOf(o.anim, ["flip", "slide", "none"] as const, d.anim),
    layout: oneOf(o.layout, ["auto", "single", "double"] as const, d.layout),
    fontSize: clamp(o.fontSize, 13, 32, d.fontSize),
    lineHeight: clamp(o.lineHeight, 1.2, 2.2, d.lineHeight),
    font: oneOf(o.font, ["publisher", "serif", "sans"] as const, d.font),
    margin: oneOf(o.margin, ["narrow", "normal", "wide"] as const, d.margin),
    justify: typeof o.justify === "boolean" ? o.justify : d.justify,
    sound: typeof o.sound === "string" && o.sound.length < 64 ? o.sound : d.sound,
    volume: clamp(o.volume, 0, 1, d.volume),
  };
}

export function loadSettings(): ReaderSettings {
  try {
    return normalizeSettings(JSON.parse(window.localStorage.getItem(KEY) ?? "null"));
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function storeSettings(s: ReaderSettings): void {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* blocked storage: settings last for this visit */
  }
}
