/**
 * Accessibility colour maths: WCAG contrast levels, nearest passing colour,
 * colour-vision-deficiency simulation and dominant-colour extraction.
 * Pure, no DOM, so it is unit-tested and also used on raw ImageData.
 */
import { contrastRatio, deltaE, fromLinear, oklchToRgb, rgbToOklab, rgbToOklch, toLinear, type RGB } from "./color";
import { msg } from "@/i18n/msg";

/* ------------------------------------------------------------- contrast */

export type WcagCheck = { id: string; label: string; detail: string; min: number; pass: boolean };

/** The WCAG 2.2 checks that depend on contrast (SC 1.4.3, 1.4.6, 1.4.11). */
export function wcagChecks(ratio: number): WcagCheck[] {
  const r = Math.floor(ratio * 100) / 100; // WCAG ratios aren't rounded up: 4.499 fails 4.5.
  return [
    { id: "aa-normal", label: msg("AA · normal text"), detail: msg("SC 1.4.3, at least 4.5:1"), min: 4.5, pass: r >= 4.5 },
    { id: "aa-large", label: msg("AA · large text"), detail: msg("SC 1.4.3, at least 3:1 (24px, or 18.66px bold)"), min: 3, pass: r >= 3 },
    { id: "aaa-normal", label: msg("AAA · normal text"), detail: msg("SC 1.4.6, at least 7:1"), min: 7, pass: r >= 7 },
    { id: "aaa-large", label: msg("AAA · large text"), detail: msg("SC 1.4.6, at least 4.5:1"), min: 4.5, pass: r >= 4.5 },
    { id: "ui", label: msg("AA · UI and graphics"), detail: msg("SC 1.4.11, at least 3:1 for icons, borders, focus rings"), min: 3, pass: r >= 3 },
  ];
}

/**
 * The colour closest to `color` (same hue and chroma, only lightness moved in
 * OKLCH) that reaches `target` contrast against `against`. Tries lighter and
 * darker and returns the smaller change, or null if neither can reach it.
 */
export function nearestPassing(color: RGB, against: RGB, target: number): RGB | null {
  if (contrastRatio(color, against) >= target) return color;
  const o = rgbToOklch(color);
  const search = (toward: 0 | 1): RGB | null => {
    const end = oklchToRgb({ ...o, l: toward });
    if (contrastRatio(end, against) < target) return null;
    // Contrast changes monotonically as lightness moves away from the other colour.
    let lo = o.l;
    let hi: number = toward;
    for (let i = 0; i < 32; i++) {
      const mid = (lo + hi) / 2;
      if (contrastRatio(oklchToRgb({ ...o, l: mid }), against) >= target) hi = mid;
      else lo = mid;
    }
    // Round to whole channels, then make sure rounding didn't drop below target.
    let out = roundRgb(oklchToRgb({ ...o, l: hi }));
    let guard = 0;
    while (contrastRatio(out, against) < target && guard++ < 20) {
      hi = toward === 1 ? Math.min(1, hi + 0.002) : Math.max(0, hi - 0.002);
      out = roundRgb(oklchToRgb({ ...o, l: hi }));
    }
    return contrastRatio(out, against) >= target ? out : null;
  };
  const options = [search(0), search(1)].filter((c): c is RGB => c !== null);
  if (!options.length) return null;
  return options.sort((a, b) => deltaE(a, color) - deltaE(b, color))[0];
}

const roundRgb = (c: RGB): RGB => ({ r: Math.round(c.r), g: Math.round(c.g), b: Math.round(c.b) });

/* ---------------------------------------------------------- simulation */

export type Deficiency =
  | "protanopia"
  | "deuteranopia"
  | "tritanopia"
  | "protanomaly"
  | "deuteranomaly"
  | "tritanomaly"
  | "achromatopsia"
  | "achromatomaly";

export const DEFICIENCIES: { value: Deficiency; label: string; short: string; about: string }[] = [
  { value: "protanopia", label: msg("Protanopia"), short: msg("No red cones"), about: msg("Red-blind. About 1% of men. Reds look dark and brownish.") },
  { value: "deuteranopia", label: msg("Deuteranopia"), short: msg("No green cones"), about: msg("Green-blind. About 1% of men. Reds and greens look alike.") },
  { value: "tritanopia", label: msg("Tritanopia"), short: msg("No blue cones"), about: msg("Blue-blind. Rare (under 0.01%). Blues and greens, yellows and pinks get confused.") },
  { value: "protanomaly", label: msg("Protanomaly"), short: msg("Weak red"), about: msg("Red-weak. About 1% of men.") },
  { value: "deuteranomaly", label: msg("Deuteranomaly"), short: msg("Weak green"), about: msg("Green-weak. The most common type, about 5% of men.") },
  { value: "tritanomaly", label: msg("Tritanomaly"), short: msg("Weak blue"), about: msg("Blue-weak. Rare.") },
  { value: "achromatopsia", label: msg("Achromatopsia"), short: msg("No colour"), about: msg("Complete colour blindness: only lightness is seen. Very rare.") },
  { value: "achromatomaly", label: msg("Achromatomaly"), short: msg("Weak colour"), about: msg("Blue cone monochromacy approximated as strongly reduced colour. Very rare.") },
];

type M3 = [number, number, number, number, number, number, number, number, number];
const IDENTITY: M3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];

// Machado, Oliveira & Fernandes (2009), severity 1.0, applied to linear RGB.
const MACHADO: Record<"protan" | "deutan" | "tritan", M3> = {
  protan: [0.152286, 1.052583, -0.204868, 0.114503, 0.786281, 0.099216, -0.003882, -0.048116, 1.051998],
  deutan: [0.367322, 0.860646, -0.227968, 0.280085, 0.672501, 0.047413, -0.01182, 0.04294, 0.968881],
  tritan: [1.255528, -0.076749, -0.178779, -0.078411, 0.930809, 0.147602, 0.004733, 0.691367, 0.3039],
};

const lerpM = (a: M3, b: M3, t: number) => a.map((v, i) => v + (b[i] - v) * t) as M3;

/**
 * Linear-RGB matrix for a deficiency. Anomalous types blend towards the full
 * deficiency by `severity` (0–1, default 0.6).
 */
export function deficiencyMatrix(type: Deficiency, severity = 0.6): M3 {
  const s = Math.min(1, Math.max(0, severity));
  const gray: M3 = [0.2126, 0.7152, 0.0722, 0.2126, 0.7152, 0.0722, 0.2126, 0.7152, 0.0722];
  switch (type) {
    case "protanopia":
      return MACHADO.protan;
    case "deuteranopia":
      return MACHADO.deutan;
    case "tritanopia":
      return MACHADO.tritan;
    case "protanomaly":
      return lerpM(IDENTITY, MACHADO.protan, s);
    case "deuteranomaly":
      return lerpM(IDENTITY, MACHADO.deutan, s);
    case "tritanomaly":
      return lerpM(IDENTITY, MACHADO.tritan, s);
    case "achromatopsia":
      return gray;
    case "achromatomaly":
      return lerpM(IDENTITY, gray, Math.max(s, 0.75));
  }
}

// sRGB ⇄ linear lookup for fast image processing.
const TO_LIN = Array.from({ length: 256 }, (_, i) => toLinear(i));
const FROM_LIN = (v: number) => {
  const c = fromLinear(Math.min(1, Math.max(0, v)));
  return c < 0 ? 0 : c > 255 ? 255 : Math.round(c);
};

export function simulate(c: RGB, type: Deficiency, severity?: number): RGB {
  const m = deficiencyMatrix(type, severity);
  const r = TO_LIN[Math.round(c.r)];
  const g = TO_LIN[Math.round(c.g)];
  const b = TO_LIN[Math.round(c.b)];
  return { r: FROM_LIN(m[0] * r + m[1] * g + m[2] * b), g: FROM_LIN(m[3] * r + m[4] * g + m[5] * b), b: FROM_LIN(m[6] * r + m[7] * g + m[8] * b) };
}

/** Simulates RGBA pixel data in place-safe fashion (returns a new array). */
export function simulatePixels(data: Uint8ClampedArray, type: Deficiency, severity?: number): Uint8ClampedArray {
  const m = deficiencyMatrix(type, severity);
  const out = new Uint8ClampedArray(data.length);
  // 15-bit cache: images repeat colours a lot.
  const cache = new Map<number, number>();
  for (let i = 0; i < data.length; i += 4) {
    const key = (data[i] << 16) | (data[i + 1] << 8) | data[i + 2];
    let v = cache.get(key);
    if (v === undefined) {
      const r = TO_LIN[data[i]];
      const g = TO_LIN[data[i + 1]];
      const b = TO_LIN[data[i + 2]];
      v = (FROM_LIN(m[0] * r + m[1] * g + m[2] * b) << 16) | (FROM_LIN(m[3] * r + m[4] * g + m[5] * b) << 8) | FROM_LIN(m[6] * r + m[7] * g + m[8] * b);
      if (cache.size < 200000) cache.set(key, v);
    }
    out[i] = (v >> 16) & 255;
    out[i + 1] = (v >> 8) & 255;
    out[i + 2] = v & 255;
    out[i + 3] = data[i + 3];
  }
  return out;
}

/**
 * Pairs of palette colours that are distinct normally but hard to tell apart
 * under `type` (OKLab distance below `threshold`, ~0.06 is "easily confused").
 */
export function confusedPairs(colors: RGB[], type: Deficiency, threshold = 0.06, severity?: number): [number, number][] {
  const sim = colors.map((c) => simulate(c, type, severity));
  const out: [number, number][] = [];
  for (let i = 0; i < colors.length; i++)
    for (let j = i + 1; j < colors.length; j++) {
      if (deltaE(colors[i], colors[j]) >= threshold * 1.5 && deltaE(sim[i], sim[j]) < threshold) out.push([i, j]);
    }
  return out;
}

/* ----------------------------------------------------------- extraction */

export type Cluster = { color: RGB; share: number };

/**
 * Dominant colours by k-means in OKLab (perceptual), seeded with k-means++
 * from a deterministic PRNG so the same image gives the same palette.
 * Pixels with alpha below 128 are ignored. `step` samples every n-th pixel.
 */
export function dominantColors(data: Uint8ClampedArray, k: number, opts: { step?: number; iterations?: number; seed?: number } = {}): Cluster[] {
  const step = Math.max(1, opts.step ?? 1);
  const pts: [number, number, number][] = [];
  const rgbs: RGB[] = [];
  for (let i = 0; i < data.length; i += 4 * step) {
    if (data[i + 3] < 128) continue;
    const c = { r: data[i], g: data[i + 1], b: data[i + 2] };
    const lab = rgbToOklab(c);
    pts.push([lab.l, lab.a, lab.b]);
    rgbs.push(c);
  }
  if (!pts.length) return [];
  const kk = Math.max(1, Math.min(k, pts.length));
  let seed = opts.seed ?? 1;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const d2 = (a: number[], b: number[]) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;

  // k-means++ seeding.
  const centers: number[][] = [pts[Math.floor(rand() * pts.length)].slice()];
  const dist = pts.map((p) => d2(p, centers[0]));
  while (centers.length < kk) {
    const total = dist.reduce((s, v) => s + v, 0);
    if (total === 0) break; // fewer distinct colours than k
    let t = rand() * total;
    let idx = 0;
    for (; idx < dist.length - 1; idx++) {
      t -= dist[idx];
      if (t <= 0) break;
    }
    centers.push(pts[idx].slice());
    for (let i = 0; i < pts.length; i++) dist[i] = Math.min(dist[i], d2(pts[i], centers[centers.length - 1]));
  }

  const assign = new Int32Array(pts.length);
  for (let it = 0; it < (opts.iterations ?? 12); it++) {
    let moved = false;
    for (let i = 0; i < pts.length; i++) {
      let best = 0;
      let bd = Infinity;
      for (let c = 0; c < centers.length; c++) {
        const d = d2(pts[i], centers[c]);
        if (d < bd) {
          bd = d;
          best = c;
        }
      }
      if (assign[i] !== best) moved = true;
      assign[i] = best;
    }
    const sums = centers.map(() => [0, 0, 0, 0]);
    for (let i = 0; i < pts.length; i++) {
      const s = sums[assign[i]];
      s[0] += pts[i][0];
      s[1] += pts[i][1];
      s[2] += pts[i][2];
      s[3]++;
    }
    sums.forEach((s, c) => {
      if (s[3]) centers[c] = [s[0] / s[3], s[1] / s[3], s[2] / s[3]];
    });
    if (!moved && it > 0) break;
  }

  // Report the average sRGB of each cluster's real pixels (not the OKLab centre), so colours are ones in the image.
  const acc = centers.map(() => ({ r: 0, g: 0, b: 0, n: 0 }));
  for (let i = 0; i < pts.length; i++) {
    const a = acc[assign[i]];
    a.r += rgbs[i].r;
    a.g += rgbs[i].g;
    a.b += rgbs[i].b;
    a.n++;
  }
  return acc
    .filter((a) => a.n > 0)
    .map((a) => ({ color: { r: Math.round(a.r / a.n), g: Math.round(a.g / a.n), b: Math.round(a.b / a.n) }, share: a.n / pts.length }))
    .sort((x, y) => y.share - x.share);
}
