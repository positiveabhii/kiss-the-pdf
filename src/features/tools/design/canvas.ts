import { msg } from "@/i18n/msg";
/**
 * Browser-only image helpers for the design tools: load files/SVG into
 * images, render to canvas, export Blobs. Everything stays on the device.
 */

export type RasterType = "image/png" | "image/jpeg" | "image/webp";

export const RASTER_EXT: Record<RasterType, string> = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp" };

/** Loads a Blob/File (or object URL) into an HTMLImageElement. */
export function loadImage(src: Blob | string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = typeof src === "string" ? src : URL.createObjectURL(src);
    const img = new Image();
    img.decoding = "async";
    img.onload = () => {
      if (typeof src !== "string") setTimeout(() => URL.revokeObjectURL(url), 0);
      resolve(img);
    };
    img.onerror = () => {
      if (typeof src !== "string") URL.revokeObjectURL(url);
      reject(new Error(msg("This file couldn't be read as an image. Try a PNG, JPG, WebP, GIF or SVG.")));
    };
    img.src = url;
  });
}

/**
 * Loads SVG markup as an image. SVG rendered through <img> can't run scripts
 * or load external resources, so this is safe for untrusted files.
 */
export function loadSvg(markup: string): Promise<HTMLImageElement> {
  return loadImage(new Blob([markup], { type: "image/svg+xml" }));
}

export function makeCanvas(w: number, h: number): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(w));
  canvas.height = Math.max(1, Math.round(h));
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error(msg("Your browser couldn't create a drawing canvas."));
  return { canvas, ctx };
}

/** Largest canvas side browsers reliably allow. */
export const MAX_CANVAS_SIDE = 16384;
/** Largest pixel count we draw (about 268 MP is Chrome's limit; stay well below). */
export const MAX_CANVAS_PIXELS = 100_000_000;

export function assertCanvasSize(w: number, h: number) {
  if (!(w >= 1 && h >= 1)) throw new Error(msg("Width and height must be at least 1 px."));
  if (w > MAX_CANVAS_SIDE || h > MAX_CANVAS_SIDE) throw new Error(`Each side must be ${MAX_CANVAS_SIDE.toLocaleString()} px or less (a browser limit).`);
  if (w * h > MAX_CANVAS_PIXELS) throw new Error(msg("That image is too large for the browser to draw. Reduce the size or scale."));
}

export function canvasToBlob(canvas: HTMLCanvasElement, type: RasterType = "image/png", quality = 0.92): Promise<Blob> {
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error(msg("The image couldn't be exported. Try a smaller size.")))), type, quality)
  );
}

/** True if the browser can encode WebP from a canvas (Safari before 17 can't). */
export function supportsWebp(): boolean {
  try {
    return document.createElement("canvas").toDataURL("image/webp").startsWith("data:image/webp");
  } catch {
    return false;
  }
}

/** Reads the natural size of an SVG from width/height or viewBox. */
export function svgSize(markup: string): { width: number; height: number } | null {
  const tag = /<svg\b[^>]*>/i.exec(markup)?.[0];
  if (!tag) return null;
  const attr = (n: string) => new RegExp(`\\s${n}\\s*=\\s*["']([^"']*)["']`, "i").exec(tag)?.[1];
  const vb = attr("viewBox")?.trim().split(/[\s,]+/).map(Number);
  const len = (v?: string) => {
    if (!v || v.endsWith("%")) return NaN;
    const n = parseFloat(v);
    const unit = v.replace(/^[\d.\s+-]+/, "").trim();
    const f: Record<string, number> = { "": 1, px: 1, pt: 4 / 3, pc: 16, in: 96, cm: 96 / 2.54, mm: 96 / 25.4, em: 16, rem: 16 };
    return n * (f[unit] ?? 1);
  };
  let w = len(attr("width"));
  let h = len(attr("height"));
  const vbOk = vb && vb.length === 4 && vb[2] > 0 && vb[3] > 0;
  if (!(w > 0) && !(h > 0) && vbOk) {
    w = vb[2];
    h = vb[3];
  } else if (!(w > 0) && h > 0 && vbOk) w = (h * vb[2]) / vb[3];
  else if (!(h > 0) && w > 0 && vbOk) h = (w * vb[3]) / vb[2];
  if (!(w > 0) || !(h > 0)) return null;
  return { width: w, height: h };
}

/**
 * Makes sure the SVG has explicit width/height so <img> renders it at a known
 * size (an SVG without them draws at 300×150 in some browsers).
 */
export function withSize(markup: string, width: number, height: number): string {
  return markup.replace(/<svg\b([^>]*)>/i, (_m, attrs: string) => {
    let a = attrs.replace(/\s(width|height)\s*=\s*["'][^"']*["']/gi, "");
    if (!/\sviewBox\s*=/i.test(a)) {
      const s = svgSize(markup);
      if (s) a += ` viewBox="0 0 ${s.width} ${s.height}"`;
    }
    if (!/\sxmlns\s*=/i.test(a)) a += ' xmlns="http://www.w3.org/2000/svg"';
    return `<svg${a} width="${width}" height="${height}">`;
  });
}

/** Mulberry32: a small seeded PRNG, so "seed 42" gives the same result every time. */
export function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Safe file name stem from user text. */
export function slugName(s: string, fallback = "image"): string {
  const out = s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
  return out || fallback;
}
