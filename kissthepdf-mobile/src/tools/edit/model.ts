import type { DesignField } from "@web/features/tools/forms/ops/add-fields";
import {
  boundsOf,
  boxCorners,
  center,
  distToPolyline,
  distToSegment,
  insideBox,
  pointInPolygon,
  rotateAbout,
  type Box,
  type Corner,
  type Pt,
} from "./geometry";

/**
 * The editor's object model. Everything is in **visual page points** of its
 * own page (see geometry.ts), so the same model works on rotated pages and on
 * documents that mix page sizes. Pure: no React Native.
 *
 * Mirrors the website's edit/model.ts object kinds, plus three the phone
 * tools need on the same canvas: redaction boxes, form fields and placed
 * signature/initials images (which are plain image objects).
 */

export type Family = "sans" | "serif" | "mono";
export type TextAlign = "left" | "center" | "right";

type Base = { id: string; page: number; opacity: number };

/** Text: `w`/`h` are the laid-out size (kept in step by the editor); `size` is the font size in points. */
export type TextObj = Base & Box & { type: "text"; text: string; family: Family; bold: boolean; italic: boolean; size: number; color: string; align: TextAlign };
export type ImageObj = Base & Box & { type: "image"; assetId: string; lockAspect: boolean };
export type ShapeObj = Base & Box & { type: "rect" | "ellipse"; stroke: string | null; fill: string | null; strokeWidth: number };
export type WhiteoutObj = Base & Box & { type: "whiteout"; fill: string };
export type HighlightObj = Base & Box & { type: "highlight"; color: string };
/** True redaction area (Redact PDF only): burned into a rasterised page on export. */
export type RedactObj = Base & Box & { type: "redact" };
export type FieldSpec = Omit<DesignField, "id" | "pageIndex" | "rect">;
/** A real AcroForm field (form tools). Never turned: viewers draw fields upright. */
export type FieldObj = Base & Box & { type: "field"; spec: FieldSpec };
export type LineObj = Base & { type: "line" | "arrow" | "underline" | "strikeout"; a: Pt; b: Pt; stroke: string; strokeWidth: number };
export type PolygonObj = Base & { type: "polygon"; points: Pt[]; stroke: string | null; fill: string | null; strokeWidth: number };
export type InkObj = Base & { type: "ink"; points: Pt[]; smooth: boolean; stroke: string; strokeWidth: number };
/** A real PDF /Text annotation (sticky note or comment). `x`/`y`: visual top-left of the icon. */
export type NoteObj = Base & { type: "note"; kind: "sticky" | "comment"; x: number; y: number; contents: string; author: string; color: string; createdAt: string };

export type EditObject = TextObj | ImageObj | ShapeObj | WhiteoutObj | HighlightObj | RedactObj | FieldObj | LineObj | PolygonObj | InkObj | NoteObj;
export type BoxObject = TextObj | ImageObj | ShapeObj | WhiteoutObj | HighlightObj | RedactObj | FieldObj;
export type LineLike = LineObj;
export type PointsObject = PolygonObj | InkObj;

/** Size of a note's icon (points). Viewers draw it this size whatever the zoom. */
export const NOTE_ICON = 20;

export function isBoxObject(o: EditObject): o is BoxObject {
  return o.type === "text" || o.type === "image" || o.type === "rect" || o.type === "ellipse" || o.type === "whiteout" || o.type === "highlight" || o.type === "redact" || o.type === "field";
}
export const isLineObject = (o: EditObject): o is LineObj => o.type === "line" || o.type === "arrow" || o.type === "underline" || o.type === "strikeout";
export const isPointsObject = (o: EditObject): o is PointsObject => o.type === "polygon" || o.type === "ink";

/** Whether the person can turn this object with the rotate handle. */
export function canRotate(o: EditObject): boolean {
  return o.type !== "redact" && o.type !== "field" && o.type !== "note" && !isLineObject(o);
}

let counter = 0;
export function newId(prefix = "o"): string {
  counter += 1;
  return `${prefix}${Date.now().toString(36)}${counter.toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

// ------------------------------------------------------------ geometry of objects

/** The outline used for selection: a turned box's corners, or the points' bounds. */
export function outlineOf(o: EditObject): Pt[] {
  if (isBoxObject(o)) return boxCorners(o);
  if (o.type === "note") return boxCorners({ x: o.x, y: o.y, w: NOTE_ICON, h: NOTE_ICON });
  const b = boundsOf(isLineObject(o) ? [o.a, o.b] : o.points);
  return boxCorners(b);
}

/** Axis-aligned bounds (visual points). */
export function boundsOfObject(o: EditObject) {
  return boundsOf(outlineOf(o));
}

/** Does a touch at `p` (visual points) hit the object, within `tol` points? */
export function hitTest(o: EditObject, p: Pt, tol: number): boolean {
  switch (o.type) {
    case "text":
    case "image":
    case "whiteout":
    case "highlight":
    case "redact":
    case "field":
      return insideBox(o, p, tol);
    case "rect":
    case "ellipse":
      // Filled shapes are hit anywhere inside; outlines only near the edge (so things under them stay reachable).
      if (o.fill) return insideBox(o, p, tol);
      if (o.type === "rect") return distToPolyline(p, boxCorners(o), true) <= tol + o.strokeWidth / 2;
      return ellipseEdgeHit(o, p, tol + o.strokeWidth / 2);
    case "line":
    case "arrow":
    case "underline":
    case "strikeout":
      return distToSegment(p, o.a, o.b) <= tol + o.strokeWidth / 2;
    case "ink":
      return distToPolyline(p, o.points) <= tol + o.strokeWidth / 2;
    case "polygon":
      if (o.fill && pointInPolygon(p, o.points)) return true;
      return distToPolyline(p, o.points, true) <= tol + o.strokeWidth / 2;
    case "note":
      return insideBox({ x: o.x, y: o.y, w: NOTE_ICON, h: NOTE_ICON }, p, tol);
  }
}

function ellipseEdgeHit(b: Box, p: Pt, tol: number): boolean {
  const q = rotateAbout(p, center(b), -(b.angle ?? 0));
  const c = center(b);
  const rx = b.w / 2;
  const ry = b.h / 2;
  if (rx <= 0 || ry <= 0) return false;
  const outer = ((q.x - c.x) / (rx + tol)) ** 2 + ((q.y - c.y) / (ry + tol)) ** 2 <= 1;
  const innerRx = Math.max(0, rx - tol);
  const innerRy = Math.max(0, ry - tol);
  const inner = innerRx > 0 && innerRy > 0 && ((q.x - c.x) / innerRx) ** 2 + ((q.y - c.y) / innerRy) ** 2 < 1;
  return outer && !inner;
}

/** Topmost object on `page` under `p` (later objects are drawn on top). */
export function topHit(objects: EditObject[], page: number, p: Pt, tol: number): EditObject | null {
  for (let i = objects.length - 1; i >= 0; i--) {
    const o = objects[i];
    if (o.page === page && hitTest(o, p, tol)) return o;
  }
  return null;
}

/** Objects on `page` that an eraser path passes over. */
export function erasedBy(objects: EditObject[], page: number, path: Pt[], tol: number): Set<string> {
  const hit = new Set<string>();
  if (!path.length) return hit;
  // Sample the path densely enough that a quick swipe can't jump over a thin line.
  const samples: Pt[] = [path[0]];
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1];
    const b = path[i];
    const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / Math.max(1, tol / 2)));
    for (let k = 1; k <= n; k++) samples.push({ x: a.x + ((b.x - a.x) * k) / n, y: a.y + ((b.y - a.y) * k) / n });
  }
  for (const o of objects) {
    if (o.page !== page) continue;
    if (samples.some((s) => hitTest(o, s, tol))) hit.add(o.id);
  }
  return hit;
}

// ------------------------------------------------------------ edits (all return new objects)

export function translateObject<T extends EditObject>(o: T, dx: number, dy: number): T {
  const mv = (p: Pt): Pt => ({ x: p.x + dx, y: p.y + dy });
  if (isBoxObject(o) || o.type === "note") return { ...o, x: o.x + dx, y: o.y + dy };
  if (isLineObject(o)) return { ...o, a: mv(o.a), b: mv(o.b) };
  return { ...o, points: (o as PointsObject).points.map(mv) } as T;
}

/** Move so the object's bounds stay on the page (at least partly reachable). */
export function keepOnPage<T extends EditObject>(o: T, page: { width: number; height: number }, margin = 8): T {
  const b = boundsOfObject(o);
  let dx = 0;
  let dy = 0;
  if (b.x + b.w < margin) dx = margin - (b.x + b.w);
  else if (b.x > page.width - margin) dx = page.width - margin - b.x;
  if (b.y + b.h < margin) dy = margin - (b.y + b.h);
  else if (b.y > page.height - margin) dy = page.height - margin - b.y;
  return dx || dy ? translateObject(o, dx, dy) : o;
}

/** Map points from one axis-aligned box to another (resizing drawings, polygons and lines). */
export function remapPoints(points: Pt[], from: { x: number; y: number; w: number; h: number }, to: { x: number; y: number; w: number; h: number }): Pt[] {
  const sx = from.w ? to.w / from.w : 1;
  const sy = from.h ? to.h / from.h : 1;
  return points.map((p) => ({ x: to.x + (p.x - from.x) * sx, y: to.y + (p.y - from.y) * sy }));
}

/** Turn a points-based object by `deg` (clockwise) about the centre of its bounds. Baked into the points. */
export function rotatePoints<T extends LineObj | PointsObject>(o: T, deg: number, about?: Pt): T {
  const c = about ?? center(boundsOfObject(o));
  if (isLineObject(o)) return { ...o, a: rotateAbout(o.a, c, deg), b: rotateAbout(o.b, c, deg) };
  return { ...o, points: (o as PointsObject).points.map((p) => rotateAbout(p, c, deg)) };
}

/** Same object on other pages at the same place (clamped onto pages of other sizes). New ids. */
export function copyToPages(o: EditObject, pages: number[], sizes: { width: number; height: number }[]): EditObject[] {
  return pages
    .filter((p) => p !== o.page && sizes[p])
    .map((p) => keepOnPage({ ...o, id: newId(), page: p } as EditObject, sizes[p]));
}

/** Short label for lists and screen readers. */
export function objectLabel(o: EditObject): string {
  switch (o.type) {
    case "text":
      return `Text “${o.text.length > 24 ? `${o.text.slice(0, 24)}…` : o.text}”`;
    case "image":
      return "Image";
    case "rect":
      return "Rectangle";
    case "ellipse":
      return "Circle";
    case "whiteout":
      return "Whiteout";
    case "highlight":
      return "Highlight";
    case "redact":
      return "Redaction box";
    case "field":
      return `${FIELD_LABEL[o.spec.type]} field “${o.spec.type === "radio" ? `${o.spec.groupName}: ${o.spec.optionValue}` : o.spec.name}”`;
    case "line":
      return "Line";
    case "arrow":
      return "Arrow";
    case "underline":
      return "Underline";
    case "strikeout":
      return "Strikethrough";
    case "polygon":
      return "Polygon";
    case "ink":
      return o.smooth ? "Pen stroke" : "Drawing";
    case "note":
      return `${o.kind === "sticky" ? "Sticky note" : "Comment"}${o.contents ? ` “${o.contents.slice(0, 24)}”` : ""}`;
  }
}

export const FIELD_LABEL: Record<FieldSpec["type"], string> = {
  text: "Text",
  checkbox: "Checkbox",
  radio: "Radio button",
  dropdown: "Dropdown",
  date: "Date",
  signature: "Signature",
};

/** Default size (points) of a new field of each type. */
export const FIELD_SIZE: Record<FieldSpec["type"], { w: number; h: number }> = {
  text: { w: 180, h: 22 },
  date: { w: 110, h: 22 },
  checkbox: { w: 16, h: 16 },
  radio: { w: 16, h: 16 },
  dropdown: { w: 150, h: 22 },
  signature: { w: 180, h: 50 },
};

/** A unique field name like "Text 3" that isn't in `taken`. */
export function nextFieldName(base: string, taken: Iterable<string>): string {
  const set = new Set(taken);
  for (let i = 1; ; i++) {
    const name = `${base} ${i}`;
    if (!set.has(name)) return name;
  }
}

export function fieldSpec(type: FieldSpec["type"], name: string): FieldSpec {
  return {
    type,
    name,
    required: false,
    fontSize: 0,
    defaultValue: "",
    multiline: false,
    checked: false,
    options: type === "dropdown" ? ["Option 1", "Option 2"] : [],
    groupName: type === "radio" ? name : "",
    optionValue: type === "radio" ? "Choice 1" : "",
    dateFormat: "dd/mm/yyyy",
  };
}

/** "#rrggbb" → 0..1 components. */
export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  const n = m ? parseInt(m[1], 16) : 0;
  return { r: ((n >> 16) & 255) / 255, g: ((n >> 8) & 255) / 255, b: (n & 255) / 255 };
}

// ------------------------------------------------------------ selection handles

export type Handle =
  | { kind: "corner"; corner: Corner; at: Pt }
  | { kind: "rotate"; at: Pt; base: Pt }
  | { kind: "end"; which: "a" | "b"; at: Pt };

const CORNERS: Corner[] = ["tl", "tr", "br", "bl"];

/** Handles of a selected object; `off` (points) is how far the rotate knob sits above the top edge. */
export function handlesOf(o: EditObject, off: number): Handle[] {
  if (o.type === "note") return [];
  if (isLineObject(o)) return [{ kind: "end", which: "a", at: o.a }, { kind: "end", which: "b", at: o.b }];
  const box: Box = isBoxObject(o) ? o : boundsOf(o.points);
  const out: Handle[] = boxCorners(box).map((at, i) => ({ kind: "corner", corner: CORNERS[i], at }));
  if (canRotate(o)) {
    const c = center(box);
    const a = box.angle ?? 0;
    out.push({ kind: "rotate", at: rotateAbout({ x: c.x, y: box.y - off }, c, a), base: rotateAbout({ x: c.x, y: box.y }, c, a) });
  }
  return out;
}

/** The handle under `p` (within `tol` points), rotate knob first. */
export function handleAt(o: EditObject, p: Pt, tol: number, off: number): Handle | null {
  const hs = handlesOf(o, off).sort((a, b) => (a.kind === "rotate" ? -1 : b.kind === "rotate" ? 1 : 0));
  let best: Handle | null = null;
  let bestD = tol;
  for (const h of hs) {
    const d = Math.hypot(p.x - h.at.x, p.y - h.at.y);
    if (d <= bestD) {
      best = h;
      bestD = d;
    }
  }
  return best;
}
