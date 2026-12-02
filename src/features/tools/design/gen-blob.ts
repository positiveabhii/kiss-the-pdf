/** Organic blob shapes (pure, seeded). */
import { seeded } from "./canvas";

export type BlobOptions = {
  seed: number;
  /** Number of anchor points, 3–20. */
  points: number;
  /** 0–1: how far points may move in from the circle. */
  contrast: number;
  /** viewBox size. */
  size?: number;
};

type Pt = [number, number];

const r2 = (v: number) => Math.round(v * 100) / 100;

/** Anchor points on a wobbly circle. */
export function blobPoints({ seed, points, contrast, size = 400 }: BlobOptions): Pt[] {
  const n = Math.max(3, Math.min(20, Math.round(points)));
  const rand = seeded(seed);
  const c = size / 2;
  const outer = size * 0.45;
  const k = Math.max(0, Math.min(1, contrast));
  const out: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const angle = (i / n) * Math.PI * 2 - Math.PI / 2;
    const r = outer * (1 - k * 0.6 * rand());
    out.push([c + Math.cos(angle) * r, c + Math.sin(angle) * r]);
  }
  return out;
}

/** Closed, smooth path through the points (Catmull-Rom converted to cubic Béziers). */
export function smoothClosedPath(pts: Pt[], tension = 1): string {
  const n = pts.length;
  if (n < 3) return "";
  const p = (i: number) => pts[(i + n) % n];
  let d = `M${r2(p(0)[0])},${r2(p(0)[1])}`;
  for (let i = 0; i < n; i++) {
    const [p0, p1, p2, p3] = [p(i - 1), p(i), p(i + 1), p(i + 2)];
    const c1: Pt = [p1[0] + ((p2[0] - p0[0]) / 6) * tension, p1[1] + ((p2[1] - p0[1]) / 6) * tension];
    const c2: Pt = [p2[0] - ((p3[0] - p1[0]) / 6) * tension, p2[1] - ((p3[1] - p1[1]) / 6) * tension];
    d += `C${r2(c1[0])},${r2(c1[1])} ${r2(c2[0])},${r2(c2[1])} ${r2(p2[0])},${r2(p2[1])}`;
  }
  return `${d}Z`;
}

export function blobPath(o: BlobOptions): string {
  return smoothClosedPath(blobPoints(o));
}

export type BlobFill = { kind: "solid"; color: string } | { kind: "gradient"; from: string; to: string; angle: number };

/** Complete standalone SVG for the blob. */
export function blobSvg(o: BlobOptions, fill: BlobFill, opts: { stroke?: string; strokeWidth?: number } = {}): string {
  const size = o.size ?? 400;
  const d = blobPath({ ...o, size });
  let defs = "";
  let paint = fill.kind === "solid" ? fill.color : "url(#blob-gradient)";
  if (fill.kind === "gradient") {
    const a = ((fill.angle - 90) * Math.PI) / 180;
    const x = r2(50 - Math.cos(a) * 50);
    const y = r2(50 - Math.sin(a) * 50);
    defs = `<defs><linearGradient id="blob-gradient" x1="${x}%" y1="${y}%" x2="${r2(100 - x)}%" y2="${r2(100 - y)}%"><stop offset="0%" stop-color="${fill.from}"/><stop offset="100%" stop-color="${fill.to}"/></linearGradient></defs>`;
  }
  if (!paint) paint = "#000";
  const stroke = opts.stroke && (opts.strokeWidth ?? 0) > 0 ? ` stroke="${opts.stroke}" stroke-width="${opts.strokeWidth}"` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">${defs}<path d="${d}" fill="${paint}"${stroke}/></svg>`;
}

/**
 * An eight-value border-radius that gives a blob-like box in pure CSS
 * ("30% 70% 70% 30% / 30% 30% 70% 70%"). Same seed → same shape.
 */
export function blobBorderRadius(seed: number, contrast: number): string {
  const rand = seeded(seed ^ 0x9e3779b9);
  const k = Math.max(0, Math.min(1, contrast));
  const v = () => Math.round(50 + (rand() * 2 - 1) * 45 * Math.max(0.15, k));
  const [a, b, c, d] = [v(), v(), v(), v()];
  return `${a}% ${100 - a}% ${100 - b}% ${b}% / ${c}% ${d}% ${100 - d}% ${100 - c}%`;
}
