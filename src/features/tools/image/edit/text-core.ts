/**
 * Layers for Add Text to Image: the data model, layout (line positions and
 * the background box) and hit testing for drag-to-place. Pure; measuring is
 * passed in so it works with a real canvas or in tests.
 */

import { msg } from "@/i18n/msg";

export type Align = "left" | "center" | "right";

export type TextLayer = {
  id: number;
  text: string;
  /** Centre of the text block as a fraction of the image (0–1). */
  x: number;
  y: number;
  font: string;
  /** Text height as % of the image's shorter side. */
  size: number;
  bold: boolean;
  italic: boolean;
  uppercase: boolean;
  color: string;
  align: Align;
  /** Line height as a multiple of the text size. */
  lineHeight: number;
  /** Outline thickness as % of the text size (0 = none). */
  outline: number;
  outlineColor: string;
  shadow: boolean;
  shadowColor: string;
  box: boolean;
  boxColor: string;
  /** 0–100 */
  boxOpacity: number;
  /** Padding inside the box, % of the text size. */
  boxPadding: number;
  /** Corner radius of the box, % of the text size. */
  boxRadius: number;
  /** Degrees. */
  rotation: number;
  /** 0–100 */
  opacity: number;
};

export const DEFAULT_LAYER: Omit<TextLayer, "id"> = {
  text: "Your text here",
  x: 0.5,
  y: 0.5,
  font: "inter",
  size: 9,
  bold: true,
  italic: false,
  uppercase: false,
  color: "#ffffff",
  align: "center",
  lineHeight: 1.2,
  outline: 0,
  outlineColor: "#000000",
  shadow: true,
  shadowColor: "#000000",
  box: false,
  boxColor: "#000000",
  boxOpacity: 60,
  boxPadding: 30,
  boxRadius: 20,
  rotation: 0,
  opacity: 100,
};

export type TextStyle = { name: string; style: Partial<Omit<TextLayer, "id" | "text" | "x" | "y">> };

/** Quick looks; every value stays editable afterwards. */
export const TEXT_STYLES: TextStyle[] = [
  { name: msg("Clean white"), style: { font: "inter", bold: true, italic: false, uppercase: false, color: "#ffffff", outline: 0, shadow: true, box: false } },
  { name: msg("Bold outline"), style: { font: "anton", bold: false, italic: false, uppercase: true, color: "#ffffff", outline: 12, outlineColor: "#000000", shadow: false, box: false } },
  { name: msg("Caption box"), style: { font: "dm-sans", bold: true, italic: false, uppercase: false, color: "#ffffff", outline: 0, shadow: false, box: true, boxColor: "#000000", boxOpacity: 65 } },
  { name: msg("Label"), style: { font: "space-grotesk", bold: true, italic: false, uppercase: true, color: "#111111", outline: 0, shadow: false, box: true, boxColor: "#ffd84d", boxOpacity: 100, boxRadius: 10 } },
  { name: msg("Elegant serif"), style: { font: "playfair-display", bold: false, italic: true, uppercase: false, color: "#ffffff", outline: 0, shadow: true, box: false } },
  { name: msg("Handwritten"), style: { font: "caveat", bold: true, italic: false, uppercase: false, color: "#ffffff", outline: 0, shadow: true, box: false } },
  { name: msg("Poster"), style: { font: "bebas-neue", bold: false, italic: false, uppercase: true, color: "#ffffff", outline: 0, shadow: true, box: false, lineHeight: 1 } },
  { name: msg("Dark on light"), style: { font: "inter", bold: true, italic: false, uppercase: false, color: "#111111", outline: 0, shadow: false, box: true, boxColor: "#ffffff", boxOpacity: 85 } },
];

export type LayerLayout = {
  px: number;
  cx: number;
  cy: number;
  rad: number;
  lines: { text: string; x: number; y: number }[];
  /** Background box, relative to (cx, cy) before rotation. */
  box: { x: number; y: number; w: number; h: number; r: number };
  textAlign: CanvasTextAlign;
};

export const displayText = (l: TextLayer) => (l.uppercase ? l.text.toUpperCase() : l.text);

/** Lines, positions and box for a layer on a W × H image. `measure` returns a line's width at the layer's font. */
export function layoutLayer(l: TextLayer, W: number, H: number, measure: (line: string) => number): LayerLayout {
  const px = Math.max(4, (l.size / 100) * Math.min(W, H));
  const raw = displayText(l).split("\n");
  const widths = raw.map((t) => measure(t));
  const maxW = Math.max(px * 0.3, ...widths);
  const lh = px * l.lineHeight;
  const blockH = raw.length * lh;
  const pad = l.box ? (l.boxPadding / 100) * px : 0;
  const lx = l.align === "left" ? -maxW / 2 : l.align === "right" ? maxW / 2 : 0;
  return {
    px,
    cx: l.x * W,
    cy: l.y * H,
    rad: (l.rotation * Math.PI) / 180,
    lines: raw.map((text, i) => ({ text, x: lx, y: -blockH / 2 + lh * (i + 0.5) })),
    box: { x: -maxW / 2 - pad, y: -blockH / 2 - pad, w: maxW + 2 * pad, h: blockH + 2 * pad, r: l.box ? (l.boxRadius / 100) * px : 0 },
    textAlign: l.align === "left" ? "left" : l.align === "right" ? "right" : "center",
  };
}

/** Whether image point (x, y) falls on the layer (its box, plus `slop` px), allowing for rotation. */
export function hitLayer(lay: LayerLayout, x: number, y: number, slop = 0): boolean {
  const dx = x - lay.cx;
  const dy = y - lay.cy;
  const c = Math.cos(-lay.rad);
  const s = Math.sin(-lay.rad);
  const lx = dx * c - dy * s;
  const ly = dx * s + dy * c;
  const b = lay.box;
  return lx >= b.x - slop && lx <= b.x + b.w + slop && ly >= b.y - slop && ly <= b.y + b.h + slop;
}

/** Keeps a dragged centre on the image. */
export const clampUnit = (v: number) => Math.min(1, Math.max(0, v));
