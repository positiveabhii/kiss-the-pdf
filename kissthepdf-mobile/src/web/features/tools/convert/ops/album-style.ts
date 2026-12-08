// Copied from kissthepdf-web/src/features/tools/convert/ops/album-style.ts by scripts/sync-from-web.mjs (source sha256 7ee4bbab4d1c).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
import { placeImage, type AlbumCell, type FitMode, type Rect } from "./layout";

/**
 * Optional finishing for album pages: a mat (passe-partout) around each
 * photo, a deeper bottom mat for instant-print looks, a hairline border, a
 * soft drop shadow, caption typography and a cover page. Pure geometry, PDF
 * points, origin bottom-left. With every value at zero it reproduces
 * `albumPlacement` exactly.
 */

/** Standard PDF fonts only (no download, no embedding): captions are Western European text. */
export type CaptionFont = "sans" | "sans-bold" | "serif" | "serif-italic" | "mono";

export interface AlbumStyle {
  /** Mat around each photo, points. */
  matPt: number;
  /** Extra mat under the photo, points (instant-print look). */
  matBottomPt: number;
  matColor: string;
  /** Hairline around the photo (or its mat), points. 0 = none. */
  borderPt: number;
  borderColor: string;
  /** Soft offset shadow behind each framed photo. */
  shadow: boolean;
  captionFont: CaptionFont;
  /** "#rrggbb", or null to pick dark/light from the background. */
  captionColor: string | null;
  captionSize: number;
  captionUpper: boolean;
  /** Write the caption inside the bottom mat instead of under the frame. */
  captionInMat: boolean;
  /** Add a title page before the photos. */
  cover: boolean;
  coverFont: CaptionFont;
  /** Accent rule colour on the cover. */
  coverAccent: string;
}

export const PLAIN_STYLE: AlbumStyle = {
  matPt: 0,
  matBottomPt: 0,
  matColor: "#ffffff",
  borderPt: 0,
  borderColor: "#cbd5e1",
  shadow: false,
  captionFont: "sans",
  captionColor: null,
  captionSize: 9,
  captionUpper: false,
  captionInMat: false,
  cover: false,
  coverFont: "serif",
  coverAccent: "#334155",
};

export interface FramedPlacement {
  /** Mat + border rectangle (equals `photo` when there is no mat or border). */
  frame: Rect;
  /** Where the photo is visible (clip box). */
  photo: Rect;
  caption: Rect | null;
}

/** True when the caption goes in the bottom mat (so the layout needs no caption strip). */
export function captionsInMat(s: Pick<AlbumStyle, "captionInMat" | "matBottomPt" | "captionSize">): boolean {
  return s.captionInMat && s.matBottomPt >= s.captionSize * 1.6;
}

/** Where a w×h photo, its frame and caption go inside an album cell. */
export function framedPlacement(c: AlbumCell, w: number, h: number, fit: FitMode, s: AlbumStyle): FramedPlacement {
  const side = Math.max(0, s.matPt) + Math.max(0, s.borderPt);
  const padB = side + Math.max(0, s.matBottomPt);
  const inMat = captionsInMat(s);
  const inner = {
    x: c.image.x + side,
    y: c.image.y + padB,
    width: Math.max(1, c.image.width - 2 * side),
    height: Math.max(1, c.image.height - side - padB),
  };
  let photo: Rect;
  let frame: Rect;
  let caption: Rect | null;
  if (fit === "fill") {
    photo = inner;
    frame = c.image;
    caption = c.caption;
  } else {
    const r = placeImage(w, h, inner, "fit");
    const fw = r.width + 2 * side;
    const fh = r.height + side + padB;
    const capH = c.caption?.height ?? 0;
    const group = fh + capH;
    const fy = c.cell.y + (c.cell.height - group) / 2 + capH;
    const fx = c.cell.x + (c.cell.width - fw) / 2;
    frame = { x: fx, y: fy, width: fw, height: fh };
    photo = { x: fx + side, y: fy + padB, width: r.width, height: r.height };
    caption = c.caption ? { x: c.cell.x, y: fy - capH, width: c.cell.width, height: capH } : null;
  }
  if (inMat) {
    caption = { x: frame.x + side, y: frame.y + Math.max(0, s.borderPt), width: Math.max(1, frame.width - 2 * side), height: Math.max(1, padB - side) };
  }
  return { frame, photo, caption };
}

export function luminance(hex: string): number {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  const n = m ? parseInt(m[1], 16) : 0xffffff;
  return (0.2126 * ((n >> 16) & 255) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255;
}

/** Caption colour for a given surface: dark on light, light on dark. */
export function autoTextColor(surface: string): string {
  return luminance(surface) > 0.5 ? "#334155" : "#ebedf2";
}

/** The surface a caption sits on: the mat when it is inside the mat, else the page. */
export function captionColorFor(s: AlbumStyle, background: string): string {
  if (s.captionColor) return s.captionColor;
  return autoTextColor(captionsInMat(s) ? s.matColor : background);
}

/** CSS font for previews of a CaptionFont. */
export function captionCssFont(f: CaptionFont): { fontFamily: string; fontWeight: number; fontStyle: string } {
  switch (f) {
    case "sans":
      return { fontFamily: "Helvetica, Arial, sans-serif", fontWeight: 400, fontStyle: "normal" };
    case "sans-bold":
      return { fontFamily: "Helvetica, Arial, sans-serif", fontWeight: 700, fontStyle: "normal" };
    case "serif":
      return { fontFamily: "'Times New Roman', Times, serif", fontWeight: 400, fontStyle: "normal" };
    case "serif-italic":
      return { fontFamily: "'Times New Roman', Times, serif", fontWeight: 400, fontStyle: "italic" };
    case "mono":
      return { fontFamily: "'Courier New', Courier, monospace", fontWeight: 400, fontStyle: "normal" };
  }
}
