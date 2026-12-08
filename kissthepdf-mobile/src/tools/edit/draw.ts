import type { Pt } from "./geometry";

/**
 * Path helpers shared by the on-screen canvas and the exporter, so a stroke
 * looks the same in both. Adapted from kissthepdf-web/src/features/tools/edit/model.ts
 * (arrowHead, inkPathData), here working in visual page points.
 */

/** Arrowhead triangle for a line a→b of the given stroke width. */
export function arrowHead(a: Pt, b: Pt, strokeWidth: number): { tip: Pt; left: Pt; right: Pt; base: Pt } {
  const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
  const ux = (b.x - a.x) / len;
  const uy = (b.y - a.y) / len;
  const headLen = Math.min(len * 0.6, Math.max(9, strokeWidth * 4));
  const halfW = Math.max(4, strokeWidth * 2.2);
  const base = { x: b.x - ux * headLen, y: b.y - uy * headLen };
  return {
    tip: b,
    base,
    left: { x: base.x - uy * halfW, y: base.y + ux * halfW },
    right: { x: base.x + uy * halfW, y: base.y - ux * halfW },
  };
}

const fmt = (n: number) => (Math.round(n * 1000) / 1000).toString();

/**
 * SVG path data through `points`. `smooth` (the pen tool) uses uniform
 * Catmull-Rom converted to cubic Béziers; otherwise straight segments. A single
 * point becomes a dot (zero-length segment drawn with a round cap).
 */
export function inkPathData(points: Pt[], smooth: boolean): string {
  if (points.length === 0) return "";
  if (points.length === 1) {
    const p = points[0];
    return `M${fmt(p.x)} ${fmt(p.y)} L${fmt(p.x + 0.01)} ${fmt(p.y)}`;
  }
  let d = `M${fmt(points[0].x)} ${fmt(points[0].y)}`;
  if (!smooth || points.length < 3) {
    for (let i = 1; i < points.length; i++) d += ` L${fmt(points[i].x)} ${fmt(points[i].y)}`;
    return d;
  }
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    const c1 = { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 };
    const c2 = { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 };
    d += ` C${fmt(c1.x)} ${fmt(c1.y)} ${fmt(c2.x)} ${fmt(c2.y)} ${fmt(p2.x)} ${fmt(p2.y)}`;
  }
  return d;
}
