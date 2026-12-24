/**
 * Small pure helpers shared by the edit image tools (photo editor, watermark,
 * text, border, background remover, colour picker).
 */

import { FORMAT_EXT, type OutputFormat } from "../compress/compress-core";
import { MAX_CANVAS_PIXELS, MAX_CANVAS_SIDE, canvasFits } from "../shared/image-io";
import { msg } from "@/i18n/msg";
import { UserError } from "../shared/user-error";

export type { OutputFormat };

/** Size that fits inside maxW × maxH without scaling up. */
export function fitInside(w: number, h: number, maxW: number, maxH: number): { width: number; height: number; scale: number } {
  const scale = Math.min(1, maxW / w, maxH / h);
  return { width: Math.max(1, Math.round(w * scale)), height: Math.max(1, Math.round(h * scale)), scale };
}

/**
 * "holiday.jpg" + "edited" + PNG → "holiday-edited.png". With `taken`, adds -2,
 * -3… so files in one ZIP never overwrite each other (and records the name).
 */
export function editedName(inputName: string, suffix: string, format: OutputFormat, taken?: Set<string>): string {
  const base = (inputName.replace(/\.[^./\\]+$/, "") || "image").replace(/[\\/:*?"<>|]+/g, "-");
  const ext = FORMAT_EXT[format];
  let name = `${base}-${suffix}.${ext}`;
  if (taken) {
    for (let i = 2; taken.has(name.toLowerCase()); i++) name = `${base}-${suffix}-${i}.${ext}`;
    taken.add(name.toLowerCase());
  }
  return name;
}

/** Why an output of w × h can't be drawn, or "" when it can. */
export function sizeProblem(w: number, h: number): string {
  return sizeError(w, h)?.message ?? "";
}

/** The same as an error to show translated, or null. `subject` says whether the size is that of the result or of the opened image. */
export function sizeError(w: number, h: number, subject: "result" | "image" = "result"): UserError | null {
  if (canvasFits(w, h)) return null;
  const mp = Math.round((w * h) / 1e6);
  if (Math.max(w, h) > MAX_CANVAS_SIDE) {
    const source =
      subject === "image"
        ? msg("This image is {width} × {height} px, larger than the {max} px per side a browser can draw. Resize the image first with Resize Image, or use smaller settings.")
        : msg("The result would be {width} × {height} px, larger than the {max} px per side a browser can draw. Resize the image first with Resize Image, or use smaller settings.");
    return new UserError(source, { width: String(Math.round(w)), height: String(Math.round(h)), max: String(MAX_CANVAS_SIDE) });
  }
  const source =
    subject === "image"
      ? msg("This image is about {mp} megapixels, more than the {max} MP a browser can draw safely. Resize the image first with Resize Image.")
      : msg("The result would be about {mp} megapixels, more than the {max} MP a browser can draw safely. Resize the image first with Resize Image.");
  return new UserError(source, { mp: String(mp), max: String(Math.round(MAX_CANVAS_PIXELS / 1e6)) });
}

export const clamp = (v: number, lo: number, hi: number) => (v < lo ? lo : v > hi ? hi : v);

/** "#ff8800" → [255, 136, 0]. Accepts 3- or 6-digit hex; anything else is black. */
export function hexToRgb(hex: string): [number, number, number] {
  let h = hex.trim().replace(/^#/, "");
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  if (!/^[0-9a-f]{6}$/i.test(h)) return [0, 0, 0];
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export const rgbToHexString = (r: number, g: number, b: number) =>
  `#${[r, g, b].map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("")}`;

/** CSS rgba() from a hex colour and a 0–1 opacity. */
export function rgba(hex: string, alpha: number): string {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${clamp(alpha, 0, 1)})`;
}

/** Plain pixel buffer (ImageData without the DOM, so logic runs in tests). */
export type Pixels = { data: Uint8ClampedArray; width: number; height: number };
