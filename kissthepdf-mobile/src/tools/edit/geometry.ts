import { visualToUser, type PageFrame } from "@web/features/tools/forms/ops/geometry";

/**
 * Pure geometry for the touch page editor. No React Native here, so it is
 * unit-tested in Node.
 *
 * Three coordinate spaces:
 *  - **visual page points**: what the person sees. Origin at the top-left of
 *    the page as displayed (after /Rotate, inside the crop box), x right,
 *    y down, 1 unit = 1 PDF point. Every editor object is stored in this
 *    space, per page, so zooming never drifts anything.
 *  - **PDF user space**: the page's own coordinates (origin bottom-left, y up,
 *    before /Rotate). Only the exporter uses it, through `frameMatrix`, which
 *    is the website's `visualToUser` (tested against pdf.js) as a matrix.
 *  - **view (screen) pixels**: the editor canvas. A page is drawn `fit` px per
 *    point, then scaled by `s` and moved by (tx, ty) for pinch-zoom and pan.
 */

export type Pt = { x: number; y: number };
/** Affine matrix as in PDF `cm`: x' = a·x + c·y + e, y' = b·x + d·y + f. */
export type Mat = [number, number, number, number, number, number];

export const IDENTITY: Mat = [1, 0, 0, 1, 0, 0];

export function apply(m: Mat, p: Pt): Pt {
  return { x: m[0] * p.x + m[2] * p.y + m[4], y: m[1] * p.x + m[3] * p.y + m[5] };
}

/** `outer ∘ inner`: first `inner`, then `outer`. */
export function compose(outer: Mat, inner: Mat): Mat {
  const [a, b, c, d, e, f] = outer;
  const [A, B, C, D, E, F] = inner;
  return [a * A + c * B, b * A + d * B, a * C + c * D, b * C + d * D, a * E + c * F + e, b * E + d * F + f];
}

export function invert(m: Mat): Mat {
  const [a, b, c, d, e, f] = m;
  const det = a * d - b * c;
  if (!det) throw new Error("Matrix can't be inverted.");
  return [d / det, -b / det, -c / det, a / det, (c * f - d * e) / det, (b * e - a * f) / det];
}

/** The affine map that sends (0,0), (1,0), (0,1) to the given points. */
export function matFromBasis(o: Pt, ex: Pt, ey: Pt): Mat {
  return [ex.x - o.x, ex.y - o.y, ey.x - o.x, ey.y - o.y, o.x, o.y];
}

/** Rounds away float noise (1e-12) so matrices written into a PDF stay tidy. */
export function tidy(m: Mat): Mat {
  return m.map((v) => {
    const r = Math.round(v * 1e6) / 1e6;
    return Object.is(r, -0) ? 0 : r;
  }) as Mat;
}

// ------------------------------------------------------------ visual ↔ PDF

/** Visual page points → PDF user space, for one page. */
export function frameMatrix(f: PageFrame): Mat {
  const o = visualToUser(f, 0, 0);
  return matFromBasis(o, visualToUser(f, 1, 0), visualToUser(f, 0, 1));
}

/** Visual point → PDF user space. */
export function toUser(f: PageFrame, p: Pt): Pt {
  return apply(frameMatrix(f), p);
}

// ------------------------------------------------------------ boxes

/** A box in visual points: top-left, size, and a clockwise turn (degrees) about its centre, as seen. */
export type Box = { x: number; y: number; w: number; h: number; angle?: number };

export const center = (b: Box): Pt => ({ x: b.x + b.w / 2, y: b.y + b.h / 2 });

/** Rotate `p` clockwise (as seen on screen, y down) by `deg` about `c`. */
export function rotateAbout(p: Pt, c: Pt, deg: number): Pt {
  if (!deg) return p;
  const r = (deg * Math.PI) / 180;
  const cos = Math.cos(r);
  const sin = Math.sin(r);
  const dx = p.x - c.x;
  const dy = p.y - c.y;
  return { x: c.x + dx * cos - dy * sin, y: c.y + dx * sin + dy * cos };
}

/** The four corners of a (possibly turned) box in visual points: top-left, top-right, bottom-right, bottom-left. */
export function boxCorners(b: Box): Pt[] {
  const c = center(b);
  return [
    { x: b.x, y: b.y },
    { x: b.x + b.w, y: b.y },
    { x: b.x + b.w, y: b.y + b.h },
    { x: b.x, y: b.y + b.h },
  ].map((p) => rotateAbout(p, c, b.angle ?? 0));
}

/**
 * Box-local drawing space → visual points. Local space is "as the object
 * reads": origin at the box's bottom-left, x right, y UP, before the turn.
 * Drawing text, images and shapes in this space with pdf-lib (which expects
 * y up) and the matrix below as `cm` puts them exactly where they were on screen.
 */
export function boxLocalToVisual(b: Box): Mat {
  const c = center(b);
  const map = (lx: number, ly: number) => rotateAbout({ x: b.x + lx, y: b.y + b.h - ly }, c, b.angle ?? 0);
  return matFromBasis(map(0, 0), map(1, 0), map(0, 1));
}

/** Box-local space → PDF user space: the `cm` the exporter writes for a box object. */
export function boxLocalToUser(f: PageFrame, b: Box): Mat {
  return tidy(compose(frameMatrix(f), boxLocalToVisual(b)));
}

/** Point in visual space → the box's unturned frame (for hit tests and resizing). */
export function toBoxFrame(b: Box, p: Pt): Pt {
  return rotateAbout(p, center(b), -(b.angle ?? 0));
}

export function insideBox(b: Box, p: Pt, tol = 0): boolean {
  const q = toBoxFrame(b, p);
  return q.x >= b.x - tol && q.x <= b.x + b.w + tol && q.y >= b.y - tol && q.y <= b.y + b.h + tol;
}

/** Axis-aligned bounds of points. */
export function boundsOf(points: Pt[]): { x: number; y: number; w: number; h: number } {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const p of points) {
    x0 = Math.min(x0, p.x);
    y0 = Math.min(y0, p.y);
    x1 = Math.max(x1, p.x);
    y1 = Math.max(y1, p.y);
  }
  if (!Number.isFinite(x0)) return { x: 0, y: 0, w: 0, h: 0 };
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}

/** Normalised box from two drag points (any direction). */
export function boxFromDrag(a: Pt, b: Pt): Box {
  return { x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), w: Math.abs(b.x - a.x), h: Math.abs(b.y - a.y) };
}

export type Corner = "tl" | "tr" | "br" | "bl";
const CORNER_INDEX: Record<Corner, number> = { tl: 0, tr: 1, br: 2, bl: 3 };
const OPPOSITE: Record<Corner, Corner> = { tl: "br", tr: "bl", br: "tl", bl: "tr" };

/**
 * Resize a (possibly turned) box by dragging one corner to `p`; the opposite
 * corner stays put on screen. `aspect` keeps width/height in that ratio.
 */
export function resizeBox(b: Box, corner: Corner, p: Pt, opts: { aspect?: number; min?: number } = {}): Box {
  const min = opts.min ?? 4;
  const angle = b.angle ?? 0;
  const anchor = boxCorners(b)[CORNER_INDEX[OPPOSITE[corner]]];
  // Drag vector in the box's own (unturned) axes.
  const d = rotateAbout(p, anchor, -angle);
  let dx = d.x - anchor.x;
  let dy = d.y - anchor.y;
  const sx = corner === "tr" || corner === "br" ? 1 : -1;
  const sy = corner === "bl" || corner === "br" ? 1 : -1;
  let w = Math.max(min, dx * sx);
  let h = Math.max(min, dy * sy);
  if (opts.aspect && opts.aspect > 0) {
    // Follow whichever side the finger moved further along, keep the ratio.
    if (w / h > opts.aspect) h = w / opts.aspect;
    else w = h * opts.aspect;
    if (h < min) {
      h = min;
      w = min * opts.aspect;
    }
  }
  dx = w * sx;
  dy = h * sy;
  // New centre: halfway along the (turned) diagonal from the anchor.
  const c = rotateAbout({ x: anchor.x + dx / 2, y: anchor.y + dy / 2 }, anchor, angle);
  return { ...b, x: c.x - w / 2, y: c.y - h / 2, w, h };
}

/** Clockwise angle (degrees, 0 = straight up) from `c` to `p`, snapped to right angles within `snap` degrees. */
export function angleFromCenter(c: Pt, p: Pt, snap = 4): number {
  let a = (Math.atan2(p.x - c.x, -(p.y - c.y)) * 180) / Math.PI;
  a = ((a % 360) + 360) % 360;
  for (const s of [0, 90, 180, 270, 360]) if (Math.abs(a - s) <= snap) return s % 360;
  return Math.round(a * 10) / 10;
}

// ------------------------------------------------------------ segments

export function distToSegment(p: Pt, a: Pt, b: Pt): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len2 = dx * dx + dy * dy;
  let t = len2 ? ((p.x - a.x) * dx + (p.y - a.y) * dy) / len2 : 0;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
}

export function distToPolyline(p: Pt, pts: Pt[], closed = false): number {
  if (pts.length === 0) return Infinity;
  if (pts.length === 1) return Math.hypot(p.x - pts[0].x, p.y - pts[0].y);
  let d = Infinity;
  for (let i = 0; i < pts.length - 1; i++) d = Math.min(d, distToSegment(p, pts[i], pts[i + 1]));
  if (closed) d = Math.min(d, distToSegment(p, pts[pts.length - 1], pts[0]));
  return d;
}

export function pointInPolygon(p: Pt, poly: Pt[]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i];
    const b = poly[j];
    if (a.y > p.y !== b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) inside = !inside;
  }
  return inside;
}

/** Drop points closer than `minDist` to the previous kept one (keeps the last). */
export function simplifyPoints(points: Pt[], minDist: number): Pt[] {
  if (points.length <= 2) return points.slice();
  const out = [points[0]];
  for (let i = 1; i < points.length - 1; i++) {
    const q = out[out.length - 1];
    if (Math.hypot(points[i].x - q.x, points[i].y - q.y) >= minDist) out.push(points[i]);
  }
  out.push(points[points.length - 1]);
  return out;
}

/** Snap b so a→b is horizontal or vertical when it is within `deg` of it (underline, strikethrough). */
export function snapStraight(a: Pt, b: Pt, deg = 12): Pt {
  const ang = Math.abs((Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI);
  if (ang <= deg || ang >= 180 - deg) return { x: b.x, y: a.y };
  if (Math.abs(ang - 90) <= deg) return { x: a.x, y: b.y };
  return b;
}

// ------------------------------------------------------------ view (zoom / pan)

/** Page on screen: `fit` px per point at zoom 1, then zoom `s` about the top-left and move by (tx, ty) px. */
export type View = { fit: number; s: number; tx: number; ty: number };
export type Size = { width: number; height: number };

export const MIN_ZOOM = 1;
export const MAX_ZOOM = 6;

/** Fit a page (points) inside a container (px) with a margin, centred, at zoom 1. */
export function fitView(container: Size, page: Size, margin = 12): View {
  const fit = Math.max(0.01, Math.min((container.width - 2 * margin) / page.width, (container.height - 2 * margin) / page.height));
  return { fit, s: 1, tx: (container.width - page.width * fit) / 2, ty: (container.height - page.height * fit) / 2 };
}

/** Screen px → visual page points. */
export function viewToPage(v: View, p: Pt): Pt {
  return { x: (p.x - v.tx) / (v.s * v.fit), y: (p.y - v.ty) / (v.s * v.fit) };
}

/** Visual page points → screen px. */
export function pageToView(v: View, p: Pt): Pt {
  return { x: v.tx + p.x * v.s * v.fit, y: v.ty + p.y * v.s * v.fit };
}

/** Keep the page reachable: centred when smaller than the container, otherwise no gap past its edges. */
export function clampView(v: View, container: Size, page: Size): View {
  const s = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, v.s));
  const w = page.width * v.fit * s;
  const h = page.height * v.fit * s;
  const axis = (t: number, content: number, box: number) => (content <= box ? (box - content) / 2 : Math.min(0, Math.max(box - content, t)));
  return { fit: v.fit, s, tx: axis(v.tx, w, container.width), ty: axis(v.ty, h, container.height) };
}

/**
 * Pinch: zoom from `start` by `scale` about the starting focal point, which
 * follows the fingers to `focal` (so two fingers also pan).
 */
export function pinchView(start: View, scale: number, focal0: Pt, focal: Pt): View {
  const s = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM * 0.8, start.s * scale));
  const k = s / start.s;
  return { fit: start.fit, s, tx: focal.x - (focal0.x - start.tx) * k, ty: focal.y - (focal0.y - start.ty) * k };
}

/** Points per screen pixel at the current zoom: turns a finger-sized tolerance into page units. */
export const ptPerPx = (v: View) => 1 / (v.s * v.fit);
