/**
 * Remove White Background: turn one solid background colour transparent.
 *
 * Colour distance is plain RGB distance scaled to 0–100 (100 = black vs white).
 * Pixels within `tolerance` of the target become fully transparent; pixels
 * within `tolerance + feather` fade out, which keeps anti-aliased edges smooth.
 * "edges" mode only removes background connected to the image border (a flood
 * fill), so white inside a logo or the whites of someone's eyes stay; "all"
 * removes the colour everywhere (letter holes, gaps in a signature).
 *
 * This is colour keying, not subject detection: it works for logos, signatures,
 * scans and product shots on a plain background, not for busy photos.
 */

import type { Pixels } from "./edit-core";

export type RemoveMode = "edges" | "all";

export type RemoveOptions = {
  color: [number, number, number];
  /** 0–100 */
  tolerance: number;
  /** 0–100, soft band beyond the tolerance. */
  feather: number;
  mode: RemoveMode;
  /** Take the background colour out of semi-transparent edge pixels (removes the light halo). */
  cleanEdges: boolean;
};

const MAX_DIST = Math.sqrt(3 * 255 * 255);

export function colourDistance(r: number, g: number, b: number, t: [number, number, number]): number {
  const dr = r - t[0];
  const dg = g - t[1];
  const db = b - t[2];
  return (Math.sqrt(dr * dr + dg * dg + db * db) / MAX_DIST) * 100;
}

/** Alpha multiplier (0–1) for a pixel at distance d. */
export function keepFactor(d: number, tolerance: number, feather: number): number {
  if (d <= tolerance) return 0;
  if (feather <= 0 || d >= tolerance + feather) return 1;
  return (d - tolerance) / feather;
}

/** Changes alpha (and, with cleanEdges, colour) in place. Returns how many pixels became fully transparent. */
export function removeBackground(p: Pixels, o: RemoveOptions): number {
  const { data, width: w, height: h } = p;
  const n = w * h;
  const limit = o.tolerance + Math.max(0, o.feather);
  const factor = new Float32Array(n).fill(1);
  const dist = (i: number) => (data[i * 4 + 3] === 0 ? 0 : colourDistance(data[i * 4], data[i * 4 + 1], data[i * 4 + 2], o.color));

  if (o.mode === "all") {
    for (let i = 0; i < n; i++) factor[i] = keepFactor(dist(i), o.tolerance, o.feather);
  } else {
    // Flood fill from the border. Only fully removed pixels spread the fill;
    // pixels in the feather band fade where they touch it but stop it.
    const seen = new Uint8Array(n);
    const queue = new Int32Array(n);
    let head = 0;
    let tail = 0;
    const visit = (i: number) => {
      if (seen[i]) return;
      seen[i] = 1;
      const d = dist(i);
      if (d >= limit) return;
      factor[i] = keepFactor(d, o.tolerance, o.feather);
      if (d <= o.tolerance) queue[tail++] = i;
    };
    for (let x = 0; x < w; x++) {
      visit(x);
      visit((h - 1) * w + x);
    }
    for (let y = 0; y < h; y++) {
      visit(y * w);
      visit(y * w + w - 1);
    }
    while (head < tail) {
      const i = queue[head++];
      const x = i % w;
      if (x > 0) visit(i - 1);
      if (x < w - 1) visit(i + 1);
      if (i >= w) visit(i - w);
      if (i < n - w) visit(i + w);
    }
  }

  let cleared = 0;
  const [br, bg, bb] = o.color;
  for (let i = 0; i < n; i++) {
    const f = factor[i];
    if (f >= 1) continue;
    const a = i * 4 + 3;
    if (f <= 0) {
      data[a] = 0;
      cleared++;
      continue;
    }
    if (o.cleanEdges) {
      // The pixel is f × subject + (1 − f) × background; solve for the subject colour.
      data[i * 4] = (data[i * 4] - (1 - f) * br) / f;
      data[i * 4 + 1] = (data[i * 4 + 1] - (1 - f) * bg) / f;
      data[i * 4 + 2] = (data[i * 4 + 2] - (1 - f) * bb) / f;
    }
    data[a] = data[a] * f;
  }
  return cleared;
}

/** The most common colour along the image border (5-bit buckets, averaged), as the likely background. */
export function edgeColour(p: Pixels): [number, number, number] {
  const { data, width: w, height: h } = p;
  const buckets = new Map<number, { n: number; r: number; g: number; b: number }>();
  const add = (x: number, y: number) => {
    const i = (y * w + x) * 4;
    if (data[i + 3] < 128) return;
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const key = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
    const e = buckets.get(key) ?? { n: 0, r: 0, g: 0, b: 0 };
    e.n++;
    e.r += r;
    e.g += g;
    e.b += b;
    buckets.set(key, e);
  };
  for (let x = 0; x < w; x++) {
    add(x, 0);
    add(x, h - 1);
  }
  for (let y = 1; y < h - 1; y++) {
    add(0, y);
    add(w - 1, y);
  }
  let best: { n: number; r: number; g: number; b: number } | undefined;
  for (const e of buckets.values()) if (!best || e.n > best.n) best = e;
  if (!best) return [255, 255, 255];
  return [Math.round(best.r / best.n), Math.round(best.g / best.n), Math.round(best.b / best.n)];
}

/** Smallest box holding every pixel with alpha above `threshold`, or null when nothing is left. */
export function opaqueBounds(p: Pixels, threshold = 8): { x: number; y: number; w: number; h: number } | null {
  const { data, width: w, height: h } = p;
  let x0 = w;
  let y0 = h;
  let x1 = -1;
  let y1 = -1;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (data[(y * w + x) * 4 + 3] > threshold) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    }
  }
  return x1 < 0 ? null : { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
}
