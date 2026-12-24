/**
 * Passport Photo Maker logic: photo sizes, millimetres to pixels at a print
 * resolution, packing copies onto a print sheet, brightness and the JPG DPI
 * field. Pure, tested.
 *
 * Only the printed photo size is encoded here. Head size, background,
 * expression and glasses rules differ by country and change over time, so the
 * page tells people to check their issuing authority's current rules.
 */

import { clamp } from "./geometry";
import { msg } from "@/i18n/msg";

export type PhotoSpec = { id: string; label: string; widthMm: number; heightMm: number };

export const MM_PER_INCH = 25.4;

export const PHOTO_SPECS: PhotoSpec[] = [
  { id: "india", label: msg("India passport, 35 × 45 mm"), widthMm: 35, heightMm: 45 },
  { id: "us", label: msg("US passport and visa, 2 × 2 in (51 × 51 mm)"), widthMm: 2 * MM_PER_INCH, heightMm: 2 * MM_PER_INCH },
  { id: "uk", label: msg("UK passport, 35 × 45 mm"), widthMm: 35, heightMm: 45 },
  { id: "schengen", label: msg("EU and Schengen visa, 35 × 45 mm"), widthMm: 35, heightMm: 45 },
  { id: "canada", label: msg("Canada passport, 50 × 70 mm"), widthMm: 50, heightMm: 70 },
  { id: "australia", label: msg("Australia passport, 35 × 45 mm"), widthMm: 35, heightMm: 45 },
  { id: "china", label: msg("China visa, 33 × 48 mm"), widthMm: 33, heightMm: 48 },
];

export const SPEC_BY_ID = new Map(PHOTO_SPECS.map((s) => [s.id, s]));

export const mmToPx = (mm: number, dpi: number) => Math.max(1, Math.round((mm / MM_PER_INCH) * dpi));
export const pxToMm = (px: number, dpi: number) => (px / dpi) * MM_PER_INCH;

export type SheetSpec = { id: string; label: string; widthMm: number; heightMm: number };

export const SHEETS: SheetSpec[] = [
  { id: "4x6", label: msg("4 × 6 in photo paper"), widthMm: 4 * MM_PER_INCH, heightMm: 6 * MM_PER_INCH },
  { id: "a4", label: msg("A4 paper (210 × 297 mm)"), widthMm: 210, heightMm: 297 },
];

export type SheetLayout = {
  /** Sheet size in pixels, in the orientation that holds the most copies. */
  width: number;
  height: number;
  landscape: boolean;
  /** Most copies that fit. */
  capacity: number;
  /** Top-left corner of each copy placed (at most the requested count). */
  slots: { x: number; y: number }[];
};

/**
 * Packs `count` copies of a `photoW × photoH` px photo on a sheet of
 * `sheetW × sheetH` px, keeping `margin` px clear at the edges and `gap` px
 * between copies. Tries the sheet both ways round and keeps the one that holds
 * more; the block of copies is centred.
 */
export function packSheet(sheetW: number, sheetH: number, photoW: number, photoH: number, margin: number, gap: number, count: number): SheetLayout {
  const fit = (W: number, H: number) => {
    const cols = Math.max(0, Math.floor((W - 2 * margin + gap) / (photoW + gap)));
    const rows = Math.max(0, Math.floor((H - 2 * margin + gap) / (photoH + gap)));
    return { cols, rows, n: cols * rows };
  };
  const portrait = fit(sheetW, sheetH);
  const land = fit(sheetH, sheetW);
  const landscape = land.n > portrait.n;
  const { cols, n } = landscape ? land : portrait;
  const W = landscape ? sheetH : sheetW;
  const H = landscape ? sheetW : sheetH;
  const placed = clamp(Math.round(count), 0, n);
  // Centre the block of rows actually used.
  const usedRows = cols ? Math.ceil(placed / cols) : 0;
  const usedCols = Math.min(cols, placed);
  const blockW = usedCols * photoW + Math.max(0, usedCols - 1) * gap;
  const blockH = usedRows * photoH + Math.max(0, usedRows - 1) * gap;
  const x0 = Math.round((W - blockW) / 2);
  const y0 = Math.round((H - blockH) / 2);
  const slots = Array.from({ length: placed }, (_, i) => ({ x: x0 + (i % cols) * (photoW + gap), y: y0 + Math.floor(i / cols) * (photoH + gap) }));
  return { width: W, height: H, landscape, capacity: n, slots };
}

/**
 * Brightens (amount > 0) or darkens (< 0) RGBA pixels in place. `amount` is
 * −50…50 (percent); alpha is left alone.
 */
export function applyBrightness(data: Uint8ClampedArray, amount: number) {
  const k = 1 + clamp(amount, -50, 50) / 100;
  if (k === 1) return;
  for (let i = 0; i < data.length; i += 4) {
    data[i] = data[i] * k;
    data[i + 1] = data[i + 1] * k;
    data[i + 2] = data[i + 2] * k;
  }
}

/**
 * Writes `dpi` into a JPG's JFIF header so print software sizes the photo
 * correctly (browsers save canvas JPGs without a resolution). Adds a JFIF
 * segment when the file has none. Returns the input unchanged if it isn't a JPG.
 */
export function setJpegDpi(bytes: Uint8Array, dpi: number): Uint8Array {
  if (bytes.length < 4 || bytes[0] !== 0xff || bytes[1] !== 0xd8) return bytes;
  const d = clamp(Math.round(dpi), 1, 65535);
  const hi = d >> 8;
  const lo = d & 0xff;
  const isJfif =
    bytes[2] === 0xff && bytes[3] === 0xe0 && bytes.length > 18 && bytes[6] === 0x4a && bytes[7] === 0x46 && bytes[8] === 0x49 && bytes[9] === 0x46 && bytes[10] === 0;
  if (isJfif) {
    const out = bytes.slice();
    out[13] = 1; // units: dots per inch
    out[14] = hi;
    out[15] = lo;
    out[16] = hi;
    out[17] = lo;
    return out;
  }
  const app0 = [0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01, 0x01, 0x01, hi, lo, hi, lo, 0x00, 0x00];
  const out = new Uint8Array(bytes.length + app0.length);
  out.set(bytes.subarray(0, 2), 0);
  out.set(app0, 2);
  out.set(bytes.subarray(2), 2 + app0.length);
  return out;
}

/**
 * The face guide drawn over the crop: a rough oval for the head and a line
 * for the eyes, as fractions of the photo. It helps centre the face; it is
 * not an official template.
 */
export const FACE_GUIDE = { cx: 0.5, top: 0.1, height: 0.64, width: 0.5, eyes: 0.44 } as const;
