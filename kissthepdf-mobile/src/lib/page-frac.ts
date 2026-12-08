import type { VisibleBox } from "@web/features/tools/enhancement/ops/page-draw";

/**
 * PDF user-space point → fractions of the page as displayed (from its
 * top-left), the inverse of visibleBox().toUser. Used to draw search
 * highlights over a rendered page, whatever its /Rotate and CropBox.
 */
export function userToFrac(box: VisibleBox, x: number, y: number): { fx: number; fy: number } {
  const o = box.toUser(0, 0);
  const u = box.toUser(1, 0);
  const v = box.toUser(0, 1);
  const ux = u.x - o.x, uy = u.y - o.y, vx = v.x - o.x, vy = v.y - o.y;
  const det = ux * vy - uy * vx || 1;
  const dx = x - o.x, dy = y - o.y;
  const uu = (dx * vy - dy * vx) / det;
  const vv = (ux * dy - uy * dx) / det;
  return { fx: uu / box.width, fy: 1 - vv / box.height };
}

/** Bounding box of a quad, as fractions { left, top, right, bottom }. */
export function quadToFrac(box: VisibleBox, quad: [number, number][]) {
  const pts = quad.map(([x, y]) => userToFrac(box, x, y));
  const xs = pts.map((p) => p.fx);
  const ys = pts.map((p) => p.fy);
  return { left: Math.min(...xs), top: Math.min(...ys), right: Math.max(...xs), bottom: Math.max(...ys) };
}
