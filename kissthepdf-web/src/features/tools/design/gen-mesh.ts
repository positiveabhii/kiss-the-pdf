/** Soft mesh gradients (pure). Colours blend in OKLab with Gaussian weights. */
import { oklabToRgb, parseColor, rgbToHex, rgbToOklab, oklchToRgb } from "./color";
import { seeded } from "./canvas";

export type MeshPoint = { x: number; y: number; color: string };

const r1 = (v: number) => Math.round(v * 10) / 10;

/**
 * Renders the mesh into an RGBA buffer of w×h. `softness` 0.1–1 sets the
 * blend radius relative to the image diagonal.
 */
export function meshPixels(points: MeshPoint[], w: number, h: number, softness: number): Uint8ClampedArray {
  const out = new Uint8ClampedArray(w * h * 4);
  if (!points.length) return out;
  const labs = points.map((p) => rgbToOklab(parseColor(p.color) ?? { r: 0, g: 0, b: 0 }));
  const sigma = Math.max(0.05, Math.min(1.5, softness)) * 0.45;
  const inv = 1 / (2 * sigma * sigma);
  // Work in a normalised square-ish space so wide images don't stretch blobs.
  const aspect = w / h;
  const sx = aspect >= 1 ? aspect : 1;
  const sy = aspect >= 1 ? 1 : 1 / aspect;
  const n = points.length;
  const weights = new Float64Array(n);
  for (let y = 0; y < h; y++) {
    const ny = ((y + 0.5) / h) * sy;
    for (let x = 0; x < w; x++) {
      const nx = ((x + 0.5) / w) * sx;
      let sum = 0;
      for (let i = 0; i < n; i++) {
        const dx = nx - points[i].x * sx;
        const dy = ny - points[i].y * sy;
        const wt = Math.exp(-(dx * dx + dy * dy) * inv) + 1e-9;
        weights[i] = wt;
        sum += wt;
      }
      let L = 0;
      let A = 0;
      let B = 0;
      for (let i = 0; i < n; i++) {
        const f = weights[i] / sum;
        L += labs[i].l * f;
        A += labs[i].a * f;
        B += labs[i].b * f;
      }
      const c = oklabToRgb({ l: L, a: A, b: B });
      const k = (y * w + x) * 4;
      out[k] = c.r;
      out[k + 1] = c.g;
      out[k + 2] = c.b;
      out[k + 3] = 255;
    }
  }
  return out;
}

/** Layered radial-gradient CSS that approximates the mesh. */
export function meshCss(points: MeshPoint[], softness: number): string {
  if (!points.length) return "";
  const reach = Math.round(Math.max(30, Math.min(90, softness * 80)));
  const layers = points.map((p) => `  radial-gradient(at ${r1(p.x * 100)}% ${r1(p.y * 100)}%, ${p.color} 0px, transparent ${reach}%)`);
  return `background-color: ${averageColor(points)};\nbackground-image:\n${layers.join(",\n")};`;
}

/** OKLab average of the point colours (a good fallback/base colour). */
export function averageColor(points: MeshPoint[]): string {
  if (!points.length) return "#000000";
  const labs = points.map((p) => rgbToOklab(parseColor(p.color) ?? { r: 0, g: 0, b: 0 }));
  const m = labs.reduce((s, l) => ({ l: s.l + l.l / labs.length, a: s.a + l.a / labs.length, b: s.b + l.b / labs.length }), { l: 0, a: 0, b: 0 });
  return rgbToHex(oklabToRgb(m), false);
}

/** A pleasant random mesh: hues spread around a seeded base hue. */
export function randomMesh(seed: number, count: number): MeshPoint[] {
  const rand = seeded(seed);
  const base = rand() * 360;
  const spread = 40 + rand() * 120;
  const n = Math.max(2, Math.min(8, Math.round(count)));
  return Array.from({ length: n }, (_, i) => {
    const hue = (base + (i / n) * spread * 2 + rand() * 20) % 360;
    const l = 0.62 + rand() * 0.28;
    const c = 0.08 + rand() * 0.12;
    return { x: Math.round(rand() * 100) / 100, y: Math.round(rand() * 100) / 100, color: rgbToHex(oklchToRgb({ l, c, h: hue }), false) };
  });
}
