/**
 * Screenshot Beautifier: background and frame styles, output sizes and the
 * layout maths (pure, tested). Every style here is original to KissThePDF.
 */

import type { TemplateMeta } from "@/features/tools/kit/templates/TemplateGallery";
import { clamp, type Rect } from "./geometry";
import { msg } from "@/i18n/msg";

export type Background =
  | { kind: "solid"; color: string }
  | { kind: "linear"; colors: string[]; angle: number }
  | { kind: "radial"; colors: string[] }
  | { kind: "transparent" };

export type Pattern = "none" | "dots" | "grid" | "diagonal";
export type Frame = "none" | "browser-light" | "browser-dark" | "window-light" | "window-dark" | "outline";

export type ShotStyle = {
  bg: Background;
  pattern: Pattern;
  frame: Frame;
  /** Space around the screenshot, % of the canvas's shorter side (or of the screenshot in Auto size). */
  padding: number;
  /** Corner radius, % of the framed screenshot's width. */
  radius: number;
  /** Shadow strength 0–1. */
  shadow: number;
};

export type ShotTemplate = TemplateMeta & { style: ShotStyle };

const lin = (angle: number, ...colors: string[]): Background => ({ kind: "linear", colors, angle });
const rad = (...colors: string[]): Background => ({ kind: "radial", colors });
const solid = (color: string): Background => ({ kind: "solid", color });

const t = (meta: { id: string; name: string; group: string; description: string }, style: Partial<ShotStyle> & { bg: Background }): ShotTemplate => ({
  ...meta,
  style: { pattern: "none", frame: "none", padding: 8, radius: 1.2, shadow: 0.6, ...style },
});

export const SHOT_TEMPLATES: ShotTemplate[] = [
  // Gradients
  t({ id: "dusk", name: "Dusk", group: msg("Gradient"), description: "Violet into coral, a warm launch-post look." }, { bg: lin(135, "#5b3df5", "#f0607a") }),
  t({ id: "lagoon", name: "Lagoon", group: msg("Gradient"), description: "Teal into deep blue for product updates." }, { bg: lin(160, "#14b8a6", "#1e3a8a") }),
  t({ id: "citrus", name: "Citrus", group: msg("Gradient"), description: "Butter yellow into orange, bright and friendly." }, { bg: lin(120, "#ffd45c", "#fb923c") }),
  t({ id: "meadow", name: "Meadow", group: msg("Gradient"), description: "Mint into lime for calm, fresh posts." }, { bg: lin(140, "#9bebc2", "#bef264") }),
  t({ id: "plum", name: "Plum", group: msg("Gradient"), description: "Three-stop berry gradient with a dark window." }, { bg: lin(150, "#4c1d95", "#9d174d", "#f97316"), frame: "window-dark" }),
  t({ id: "glacier", name: "Glacier", group: msg("Gradient"), description: "Pale sky into lilac, soft behind light UIs." }, { bg: lin(180, "#e0f2fe", "#ede9fe"), shadow: 0.35 }),
  t({ id: "ember", name: "Ember", group: msg("Gradient"), description: "Deep red into amber, high contrast." }, { bg: lin(45, "#7f1d1d", "#f59e0b"), frame: "browser-dark" }),
  t({ id: "orchard", name: "Orchard", group: msg("Gradient"), description: "Peach into pink with a light browser bar." }, { bg: lin(110, "#fed7aa", "#f9a8d4"), frame: "browser-light" }),

  // Radial glows
  t({ id: "spotlight", name: "Spotlight", group: msg("Glow"), description: "A bright centre fading to navy, so the shot stands out." }, { bg: rad("#6366f1", "#0f172a"), frame: "window-dark", shadow: 0.8 }),
  t({ id: "sunrise", name: "Sunrise", group: msg("Glow"), description: "Butter centre into coral edges." }, { bg: rad("#fff3c4", "#f87171") }),
  t({ id: "aurora", name: "Aurora", group: msg("Glow"), description: "Teal glow on near-black for dark-mode apps." }, { bg: rad("#2dd4bf", "#020617"), frame: "browser-dark", shadow: 0.85 }),
  t({ id: "halo", name: "Halo", group: msg("Glow"), description: "White centre into pale violet, subtle and clean." }, { bg: rad("#ffffff", "#c4b5fd"), frame: "browser-light", shadow: 0.4 }),

  // Solid and paper
  t({ id: "paper", name: "Paper", group: msg("Solid"), description: "Warm cream with a thin outline, like a printed page." }, { bg: solid("#fffaf0"), frame: "outline", shadow: 0.25, radius: 0.8 }),
  t({ id: "ink", name: "Ink", group: msg("Solid"), description: "Plain near-black for code and dark interfaces." }, { bg: solid("#111827"), frame: "window-dark", shadow: 0.7 }),
  t({ id: "chalk", name: "Chalk", group: msg("Solid"), description: "Light grey with a light window and dot grid." }, { bg: solid("#f1f5f9"), pattern: "dots", frame: "window-light", shadow: 0.35 }),
  t({ id: "cobalt", name: "Cobalt", group: msg("Solid"), description: "Strong blue with a white browser bar." }, { bg: solid("#1d4ed8"), frame: "browser-light", shadow: 0.7 }),
  t({ id: "brutal", name: "Bold outline", group: msg("Solid"), description: "Butter yellow, thick outline and hard edges." }, { bg: solid("#ffd45c"), frame: "outline", radius: 0, shadow: 0 }),

  // Patterns
  t({ id: "blueprint", name: "Blueprint", group: msg("Pattern"), description: "Navy with a fine grid, for technical write-ups." }, { bg: solid("#1e3a8a"), pattern: "grid", frame: "window-dark" }),
  t({ id: "notebook", name: "Notebook", group: msg("Pattern"), description: "Off-white with a light grid and a light window." }, { bg: solid("#fefce8"), pattern: "grid", frame: "window-light", shadow: 0.3 }),
  t({ id: "candy", name: "Candy stripes", group: msg("Pattern"), description: "Pink gradient with soft diagonal stripes." }, { bg: lin(135, "#f472b6", "#c084fc"), pattern: "diagonal" }),
  t({ id: "confetti", name: "Dotted mint", group: msg("Pattern"), description: "Mint gradient with a dot grid and a browser bar." }, { bg: lin(160, "#6ee7b7", "#38bdf8"), pattern: "dots", frame: "browser-light" }),

  // Minimal
  t({ id: "tight", name: "Tight crop", group: msg("Minimal"), description: "Thin padding and small corners, for docs and threads." }, { bg: solid("#e5e7eb"), padding: 3, radius: 0.6, shadow: 0.3 }),
  t({ id: "clear", name: "Transparent", group: msg("Minimal"), description: "No background: rounded corners and shadow only (PNG)." }, { bg: { kind: "transparent" }, padding: 5, shadow: 0.5 }),
  t({ id: "floating", name: "Floating", group: msg("Minimal"), description: "Lots of space and a long soft shadow." }, { bg: solid("#f8fafc"), padding: 14, radius: 1.6, shadow: 1 }),
];

export const SHOT_TEMPLATE_BY_ID = new Map(SHOT_TEMPLATES.map((x) => [x.id, x]));

export type ShotSize = { id: string; label: string; width: number; height: number };

/** Output sizes; "auto" fits the canvas to the screenshot plus padding. */
export const SHOT_SIZES: ShotSize[] = [
  { id: "auto", label: msg("Fit to screenshot"), width: 0, height: 0 },
  { id: "16x9", label: msg("16:9 (1920 × 1080)"), width: 1920, height: 1080 },
  { id: "1x1", label: msg("Square 1:1 (1080 × 1080)"), width: 1080, height: 1080 },
  { id: "4x5", label: msg("Portrait 4:5 (1080 × 1350)"), width: 1080, height: 1350 },
  { id: "x-post", label: msg("X post 16:9 (1600 × 900)"), width: 1600, height: 900 },
  { id: "linkedin", label: msg("LinkedIn landscape (1200 × 627)"), width: 1200, height: 627 },
  { id: "9x16", label: msg("Story 9:16 (1080 × 1920)"), width: 1080, height: 1920 },
];

export const SHOT_SIZE_BY_ID = new Map(SHOT_SIZES.map((s) => [s.id, s]));

export const hasBar = (f: Frame) => f !== "none" && f !== "outline";

/** Height of the title bar for a screenshot `width` px wide. */
export const barHeight = (width: number) => Math.round(clamp(width * 0.042, 22, 84));
/** Width of the outline frame. */
export const outlineWidth = (width: number) => Math.max(2, Math.round(width * 0.005));

export type ShotLayout = {
  width: number;
  height: number;
  /** The framed window (bar + screenshot). */
  card: Rect;
  /** The screenshot inside it. */
  shot: Rect;
  /** Bar height, px (0 without a bar). */
  bar: number;
  radius: number;
};

/**
 * Places a `shotW × shotH` screenshot with its frame on the canvas. With no
 * target size the canvas is the framed screenshot plus padding, at full
 * resolution; with a target size the framed screenshot is scaled to fit inside
 * the padding and centred. `scale` multiplies the target size (2 for retina).
 */
export function shotLayout(shotW: number, shotH: number, style: Pick<ShotStyle, "frame" | "padding" | "radius">, target?: { width: number; height: number }, scale = 1): ShotLayout {
  const bar0 = hasBar(style.frame) ? barHeight(shotW) : 0;
  const cardW0 = shotW;
  const cardH0 = shotH + bar0;
  let width: number;
  let height: number;
  let k: number;
  let cx: number;
  let cy: number;
  if (!target || !target.width || !target.height) {
    const pad = Math.round((Math.max(cardW0, cardH0) * clamp(style.padding, 0, 40)) / 100);
    width = cardW0 + 2 * pad;
    height = cardH0 + 2 * pad;
    k = 1;
    cx = pad;
    cy = pad;
  } else {
    width = Math.round(target.width * scale);
    height = Math.round(target.height * scale);
    const pad = (Math.min(width, height) * clamp(style.padding, 0, 40)) / 100;
    k = Math.min((width - 2 * pad) / cardW0, (height - 2 * pad) / cardH0);
    if (!(k > 0)) k = Math.min(width / cardW0, height / cardH0);
    cx = (width - cardW0 * k) / 2;
    cy = (height - cardH0 * k) / 2;
  }
  const card = { x: cx, y: cy, w: cardW0 * k, h: cardH0 * k };
  const bar = bar0 * k;
  const shot = { x: card.x, y: card.y + bar, w: card.w, h: card.h - bar };
  return { width, height, card, shot, bar, radius: (card.w * clamp(style.radius, 0, 10)) / 100 };
}
