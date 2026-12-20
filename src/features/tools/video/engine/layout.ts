/**
 * Geometry for drawing: canvas presets, fitting a source into the frame,
 * cropping and text wrapping. Pure.
 */

import type { Crop, Fit } from "./model";
import { clamp } from "./time";

export interface CanvasPreset {
  id: string;
  label: string;
  hint: string;
  width: number;
  height: number;
}

/** Output shapes people ask for. 1080p-class sizes; the exporter can scale down. */
export const CANVAS_PRESETS: CanvasPreset[] = [
  { id: "16x9", label: "16:9", hint: "YouTube, landscape", width: 1920, height: 1080 },
  { id: "9x16", label: "9:16", hint: "Reels, Shorts, TikTok", width: 1080, height: 1920 },
  { id: "1x1", label: "1:1", hint: "Square post", width: 1080, height: 1080 },
  { id: "4x5", label: "4:5", hint: "Instagram portrait", width: 1080, height: 1350 },
  { id: "4x3", label: "4:3", hint: "Classic", width: 1440, height: 1080 },
  { id: "21x9", label: "21:9", hint: "Cinema wide", width: 2560, height: 1080 },
];

export function presetFor(width: number, height: number): CanvasPreset | undefined {
  return CANVAS_PRESETS.find((p) => Math.abs(p.width / p.height - width / height) < 0.01);
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Size of a `sw`×`sh` source fitted into a `bw`×`bh` box. */
export function fitSize(sw: number, sh: number, bw: number, bh: number, fit: Fit): { w: number; h: number } {
  if (sw <= 0 || sh <= 0) return { w: bw, h: bh };
  if (fit === "fill") return { w: bw, h: bh };
  const k = fit === "cover" ? Math.max(bw / sw, bh / sh) : Math.min(bw / sw, bh / sh);
  return { w: sw * k, h: sh * k };
}

/** Source rectangle after cropping (fractions trimmed from each edge, never below 5% left). */
export function cropRect(sw: number, sh: number, crop: Crop): Rect {
  const l = clamp(crop.left, 0, 0.95);
  const r = clamp(crop.right, 0, 0.95 - l);
  const t = clamp(crop.top, 0, 0.95);
  const b = clamp(crop.bottom, 0, 0.95 - t);
  return { x: sw * l, y: sh * t, w: sw * (1 - l - r), h: sh * (1 - t - b) };
}

/** Largest centred crop of a `sw`×`sh` source with aspect `aw`:`ah` (for reframing to a preset). */
export function centreCrop(sw: number, sh: number, aw: number, ah: number): Crop {
  const target = aw / ah;
  const src = sw / sh;
  if (Math.abs(target - src) < 1e-3) return { left: 0, top: 0, right: 0, bottom: 0 };
  if (src > target) {
    const keep = target / src;
    const side = (1 - keep) / 2;
    return { left: side, right: side, top: 0, bottom: 0 };
  }
  const keep = src / target;
  const side = (1 - keep) / 2;
  return { left: 0, right: 0, top: side, bottom: side };
}

/** Even pixel size that keeps the aspect ratio, with the long side (or height) limited. */
export function scaledSize(w: number, h: number, maxHeight: number): { width: number; height: number } {
  const short = Math.min(w, h);
  const k = short > maxHeight ? maxHeight / short : 1;
  const even = (v: number) => Math.max(2, Math.round((v * k) / 2) * 2);
  return { width: even(w), height: even(h) };
}

/**
 * Greedy word wrap with an injected text measurer. Explicit newlines are
 * kept; a word wider than the line is broken by characters.
 */
export function wrapText(text: string, maxWidth: number, measure: (s: string) => number): string[] {
  const lines: string[] = [];
  for (const para of text.split(/\r?\n/)) {
    const words = para.split(/\s+/).filter(Boolean);
    if (!words.length) {
      lines.push("");
      continue;
    }
    let line = "";
    for (const word of words) {
      const candidate = line ? `${line} ${word}` : word;
      if (measure(candidate) <= maxWidth || !line) {
        if (!line && measure(word) > maxWidth) {
          // Break a single long word.
          let chunk = "";
          for (const ch of word) {
            if (measure(chunk + ch) > maxWidth && chunk) {
              lines.push(chunk);
              chunk = ch;
            } else chunk += ch;
          }
          line = chunk;
        } else line = candidate;
      } else {
        lines.push(line);
        line = word;
        if (measure(word) > maxWidth) {
          let chunk = "";
          for (const ch of word) {
            if (measure(chunk + ch) > maxWidth && chunk) {
              lines.push(chunk);
              chunk = ch;
            } else chunk += ch;
          }
          line = chunk;
        }
      }
    }
    lines.push(line);
  }
  return lines;
}

function easeOutBack(k: number): number {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2);
}

/** Entry animation state for text: opacity, scale and vertical shift (fraction of font size), visible characters. */
export function textAnimation(kind: string, age: number, remaining: number, length: number): { alpha: number; scale: number; shift: number; chars: number } {
  const inT = 0.35;
  const k = clamp(age / inT, 0, 1);
  const ease = 1 - Math.pow(1 - k, 3);
  const outK = clamp(remaining / 0.25, 0, 1);
  switch (kind) {
    case "fade":
      return { alpha: Math.min(ease, outK), scale: 1, shift: 0, chars: length };
    case "pop":
      return { alpha: Math.min(k * 2, 1, outK), scale: 0.6 + 0.4 * easeOutBack(k), shift: 0, chars: length };
    case "slide-up":
      return { alpha: Math.min(ease, outK), scale: 1, shift: (1 - ease) * 0.8, chars: length };
    case "typewriter":
      return { alpha: outK, scale: 1, shift: 0, chars: Math.min(length, Math.floor(age * 28)) };
    default:
      return { alpha: 1, scale: 1, shift: 0, chars: length };
  }
}
