/**
 * Geometry for Add Watermark to Image: where a single mark goes on the 3 × 3
 * position grid, and where the copies of a tiled pattern go. Pure, so it is
 * unit-tested and the preview matches the export exactly.
 */

import { msg } from "@/i18n/msg";

export type Anchor = "tl" | "tc" | "tr" | "ml" | "mc" | "mr" | "bl" | "bc" | "br";
export const ANCHORS: Anchor[] = ["tl", "tc", "tr", "ml", "mc", "mr", "bl", "bc", "br"];
export const ANCHOR_LABEL: Record<Anchor, string> = {
  tl: msg("Top left"),
  tc: msg("Top centre"),
  tr: msg("Top right"),
  ml: msg("Middle left"),
  mc: msg("Centre"),
  mr: msg("Middle right"),
  bl: msg("Bottom left"),
  bc: msg("Bottom centre"),
  br: msg("Bottom right"),
};

export type WatermarkKind = "text" | "logo";
export type WatermarkLayout = "single" | "tiled";

export type WatermarkSettings = {
  kind: WatermarkKind;
  text: string;
  font: string;
  bold: boolean;
  color: string;
  /** Text height as % of the image's shorter side. */
  textSize: number;
  /** Logo width as % of the image width. */
  logoSize: number;
  /** 0–100 */
  opacity: number;
  /** Degrees, -90…90. */
  rotation: number;
  layout: WatermarkLayout;
  anchor: Anchor;
  /** Distance from the edge, % of the shorter side. */
  margin: number;
  /** Space between tiled copies, % of the mark's size. */
  gap: number;
  /** Soft dark shadow so the mark reads on light and dark areas. */
  shadow: boolean;
};

export const DEFAULT_WATERMARK: WatermarkSettings = {
  kind: "text",
  text: "© Your Name",
  font: "inter",
  bold: true,
  color: "#ffffff",
  textSize: 5,
  logoSize: 20,
  opacity: 60,
  rotation: 0,
  layout: "single",
  anchor: "br",
  margin: 3,
  gap: 80,
  shadow: true,
};

/** Bounding box of a w × h rectangle rotated by `deg`. */
export function rotatedBox(w: number, h: number, deg: number): { width: number; height: number } {
  const r = (deg * Math.PI) / 180;
  const c = Math.abs(Math.cos(r));
  const s = Math.abs(Math.sin(r));
  return { width: w * c + h * s, height: w * s + h * c };
}

/** Centre of a mark whose rotated bounding box is bw × bh, placed at `anchor` with `margin` px from the edges. */
export function anchorCentre(W: number, H: number, bw: number, bh: number, anchor: Anchor, margin: number): { x: number; y: number } {
  const col = anchor[1] === "l" ? 0 : anchor[1] === "c" ? 1 : 2;
  const row = anchor[0] === "t" ? 0 : anchor[0] === "m" ? 1 : 2;
  const x = col === 0 ? margin + bw / 2 : col === 1 ? W / 2 : W - margin - bw / 2;
  const y = row === 0 ? margin + bh / 2 : row === 1 ? H / 2 : H - margin - bh / 2;
  return { x, y };
}

/**
 * Centres for a tiled pattern, relative to the image centre, in the rotated
 * frame (rotate the canvas by the mark's angle, then draw each copy upright).
 * Rows are offset by half a step like brickwork, and the grid covers the whole
 * image at any angle.
 */
export function tileCentres(W: number, H: number, ew: number, eh: number, gapPct: number): { x: number; y: number }[] {
  const stepX = Math.max(1, ew * (1 + gapPct / 100));
  const stepY = Math.max(1, eh * (1 + gapPct / 100) * 1.6);
  const R = Math.sqrt(W * W + H * H) / 2 + Math.max(ew, eh);
  const rows = Math.ceil(R / stepY);
  const cols = Math.ceil(R / stepX) + 1;
  const out: { x: number; y: number }[] = [];
  for (let j = -rows; j <= rows; j++) {
    const shift = Math.abs(j) % 2 === 1 ? stepX / 2 : 0;
    for (let i = -cols; i <= cols; i++) out.push({ x: i * stepX + shift, y: j * stepY });
  }
  return out;
}

/** Pixel sizes for an image of W × H. */
export function markMetrics(W: number, H: number, s: WatermarkSettings) {
  const short = Math.min(W, H);
  return {
    fontPx: Math.max(6, (s.textSize / 100) * short),
    logoWidth: Math.max(4, (s.logoSize / 100) * W),
    margin: (s.margin / 100) * short,
  };
}
