/**
 * Pure helpers for Image to Text: preprocessing pixels before OCR, deciding
 * how much to enlarge small images, and tidying the result. Tested in
 * ocr-core.test.ts.
 */

import { msg } from "@/i18n/msg";
import { interpolate } from "@/i18n/format";

/** Languages with Tesseract data (the same list OCR PDF offers). The first chosen is the main one. */
export const OCR_LANGS = [
  { code: "eng", label: msg("English") },
  { code: "hin", label: msg("Hindi") },
  { code: "spa", label: msg("Spanish") },
  { code: "fra", label: msg("French") },
  { code: "deu", label: msg("German") },
  { code: "por", label: msg("Portuguese") },
  { code: "ind", label: msg("Indonesian") },
  { code: "ita", label: msg("Italian") },
] as const;

/** Below this mean confidence (0–100) the text is worth a careful check. */
export const LOW_CONFIDENCE = 60;

/** Rec. 601 luma, in place: every pixel becomes grey. Transparent pixels become white first. */
export function toGrayscale(data: Uint8ClampedArray): void {
  for (let i = 0; i < data.length; i += 4) {
    const a = data[i + 3] / 255;
    const r = data[i] * a + 255 * (1 - a);
    const g = data[i + 1] * a + 255 * (1 - a);
    const b = data[i + 2] * a + 255 * (1 - a);
    const y = Math.round(0.299 * r + 0.587 * g + 0.114 * b);
    data[i] = data[i + 1] = data[i + 2] = y;
    data[i + 3] = 255;
  }
}

/** Otsu's threshold over the red channel of a greyscale buffer. */
export function otsuThreshold(data: Uint8ClampedArray): number {
  const hist = new Array<number>(256).fill(0);
  let n = 0;
  for (let i = 0; i < data.length; i += 4) {
    hist[data[i]]++;
    n++;
  }
  if (!n) return 128;
  let sum = 0;
  for (let t = 0; t < 256; t++) sum += t * hist[t];
  let sumB = 0;
  let wB = 0;
  let best = 0;
  let threshold = 128;
  for (let t = 0; t < 256; t++) {
    wB += hist[t];
    if (!wB) continue;
    const wF = n - wB;
    if (!wF) break;
    sumB += t * hist[t];
    const mB = sumB / wB;
    const mF = (sum - sumB) / wF;
    const between = wB * wF * (mB - mF) ** 2;
    if (between > best) {
      best = between;
      threshold = t;
    }
  }
  return threshold;
}

/**
 * Greyscale and black-and-white in place. Light text on a dark background
 * (common in screenshots of dark mode) is flipped so the text ends up dark,
 * which is what the OCR engine reads best.
 */
export function binarize(data: Uint8ClampedArray): void {
  toGrayscale(data);
  const t = otsuThreshold(data);
  let dark = 0;
  let count = 0;
  for (let i = 0; i < data.length; i += 4) {
    if (data[i] <= t) dark++;
    count++;
  }
  const invert = dark > count / 2;
  for (let i = 0; i < data.length; i += 4) {
    let v = data[i] <= t ? 0 : 255;
    if (invert) v = 255 - v;
    data[i] = data[i + 1] = data[i + 2] = v;
  }
}

/**
 * How much to enlarge an image before OCR. Small images (screenshots, crops)
 * have letters only a few pixels tall, which the engine misreads; doubling or
 * tripling helps. The result is capped at `maxSide` pixels.
 */
export function upscaleFactor(width: number, height: number, maxSide = 4000): number {
  const side = Math.max(width, height);
  if (side <= 0) return 1;
  const want = side < 700 ? 3 : side < 1400 ? 2 : 1;
  return Math.max(1, Math.min(want, Math.floor(maxSide / side)));
}

/** Trim trailing spaces, collapse runs of blank lines and strip form feeds. */
export function tidyOcrText(text: string): string {
  return text
    .replace(/\f/g, "")
    .replace(/[ \t]+$/gm, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export type OcrItem = { name: string; text: string };

/** One text for copy/download: a header line per image when there are several. */
export function joinResults(items: OcrItem[]): string {
  const filled = items.filter((i) => i.text.trim());
  if (filled.length <= 1) return filled[0]?.text ?? "";
  return filled.map((i) => `----- ${i.name} -----\n${i.text}`).join("\n\n");
}

/** A short reading of Tesseract's mean confidence. */
export function confidenceLabel(confidence: number): { label: string; low: boolean } {
  const { source, vars, low } = confidenceMessage(confidence);
  return { label: interpolate(source, vars), low };
}

/** The same reading, still to be translated. */
export function confidenceMessage(confidence: number): { source: string; vars: { percent: string }; low: boolean } {
  const c = Math.round(confidence);
  const vars = { percent: String(c) };
  if (c >= 85) return { source: msg("{percent}% confidence: clear text"), vars, low: false };
  if (c >= LOW_CONFIDENCE) return { source: msg("{percent}% confidence: mostly clear, check names and numbers"), vars, low: false };
  return { source: msg("{percent}% confidence: hard to read, expect mistakes"), vars, low: true };
}

/** The .txt file name for a set of images. */
export function txtName(names: string[]): string {
  if (names.length !== 1) return "image-text.txt";
  const base = names[0].replace(/\.[^.]+$/, "").replace(/[^\w.-]+/g, "-").replace(/^-+|-+$/g, "");
  return `${base || "image"}-text.txt`;
}
