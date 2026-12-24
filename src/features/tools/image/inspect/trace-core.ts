/**
 * Image to SVG: tracing presets for imagetracerjs and a compact SVG writer
 * for its trace data. Pure (no DOM); tested in trace-core.test.ts, including
 * a real trace of a small synthetic image.
 */

import { msg } from "@/i18n/msg";

export type TracePreset = "logo" | "detailed" | "posterised" | "lineart";

export type TraceSettings = {
  preset: TracePreset;
  /** Palette size (ignored for line art, which is always 2). */
  colors: number;
  /** Blur radius before tracing, 0–5. Smooths noise and JPEG artefacts. */
  smoothing: number;
  /** Ignore specks shorter than this many pixels of outline. */
  speckle: number;
  /** Corner handling: sharp keeps right angles, round favours curves. */
  corners: "sharp" | "round";
  /** Line art only: grey level (0–255) below which a pixel counts as ink. */
  threshold: number;
};

export const PRESET_LABELS: Record<TracePreset, string> = {
  logo: msg("Logo / icon"),
  detailed: msg("Detailed"),
  posterised: msg("Posterised"),
  lineart: msg("Line art (B/W)"),
};

export const PRESET_DEFAULTS: Record<TracePreset, Omit<TraceSettings, "preset">> = {
  logo: { colors: 8, smoothing: 0, speckle: 8, corners: "sharp", threshold: 128 },
  detailed: { colors: 32, smoothing: 0, speckle: 2, corners: "round", threshold: 128 },
  posterised: { colors: 6, smoothing: 3, speckle: 16, corners: "round", threshold: 128 },
  lineart: { colors: 2, smoothing: 0, speckle: 6, corners: "sharp", threshold: 128 },
};

export function presetSettings(preset: TracePreset): TraceSettings {
  return { preset, ...PRESET_DEFAULTS[preset] };
}

export type Rgba = { r: number; g: number; b: number; a: number };

/** The options object imagetracerjs takes, built from our settings. */
export function tracerOptions(s: TraceSettings): Record<string, unknown> {
  const detailed = s.preset === "detailed";
  const opts: Record<string, unknown> = {
    ltres: detailed ? 0.5 : 1,
    qtres: detailed ? 0.5 : 1,
    pathomit: Math.max(0, Math.round(s.speckle)),
    rightangleenhance: s.corners === "sharp",
    colorsampling: 2,
    numberofcolors: Math.max(2, Math.min(64, Math.round(s.colors))),
    mincolorratio: 0,
    colorquantcycles: 3,
    layering: 0,
    strokewidth: 0,
    linefilter: s.speckle > 0,
    scale: 1,
    roundcoords: detailed ? 2 : 1,
    viewbox: true,
    desc: false,
    lcpr: 0,
    qcpr: 0,
    blurradius: Math.max(0, Math.min(5, Math.round(s.smoothing))),
    blurdelta: 20,
  };
  if (s.preset === "lineart") {
    // The image is thresholded first, so a fixed two-colour palette traces it exactly.
    opts.colorsampling = 0;
    opts.numberofcolors = 2;
    opts.colorquantcycles = 1;
    opts.pal = [
      { r: 0, g: 0, b: 0, a: 255 },
      { r: 255, g: 255, b: 255, a: 255 },
    ];
  }
  return opts;
}

/** In place: every pixel becomes black (ink) or white; transparent pixels become white. */
export function thresholdLineArt(data: Uint8ClampedArray, threshold: number): void {
  for (let i = 0; i < data.length; i += 4) {
    const a = data[i + 3] / 255;
    const y = (0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]) * a + 255 * (1 - a);
    const v = y < threshold ? 0 : 255;
    data[i] = data[i + 1] = data[i + 2] = v;
    data[i + 3] = 255;
  }
}

/** Size to trace at: tracing time grows with pixel count, so large images are traced smaller. */
export function traceSize(width: number, height: number, maxSide: number) {
  const k = Math.min(1, maxSide / Math.max(width, height));
  return { width: Math.max(1, Math.round(width * k)), height: Math.max(1, Math.round(height * k)), scaled: k < 1 };
}

// --- SVG writer --------------------------------------------------------------

type Segment = { type: string; x1: number; y1: number; x2: number; y2: number; x3?: number; y3?: number };
type TracePath = { segments: Segment[]; holechildren: number[]; isholepath: boolean };
export type TraceData = { layers: TracePath[][]; palette: Rgba[]; width: number; height: number };

const round = (v: number, places: number) => {
  const k = 10 ** places;
  return Math.round(v * k) / k;
};

const hex = (c: Rgba) => "#" + [c.r, c.g, c.b].map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");

function pathData(layer: TracePath[], p: TracePath, places: number): string {
  const n = (v: number) => round(v, places);
  const s = p.segments;
  if (!s.length) return "";
  let d = `M${n(s[0].x1)} ${n(s[0].y1)}`;
  for (const g of s) {
    d += g.x3 !== undefined && g.y3 !== undefined ? `Q${n(g.x2)} ${n(g.y2)} ${n(g.x3)} ${n(g.y3)}` : `L${n(g.x2)} ${n(g.y2)}`;
  }
  d += "Z";
  // Holes are drawn in reverse so the default (non-zero) fill rule cuts them out.
  for (const h of p.holechildren) {
    const hs = layer[h]?.segments;
    if (!hs?.length) continue;
    const last = hs[hs.length - 1];
    d += last.x3 !== undefined && last.y3 !== undefined ? `M${n(last.x3)} ${n(last.y3)}` : `M${n(last.x2)} ${n(last.y2)}`;
    for (let i = hs.length - 1; i >= 0; i--) {
      const g = hs[i];
      d += g.x3 !== undefined ? `Q${n(g.x2)} ${n(g.y2)} ${n(g.x1)} ${n(g.y1)}` : `L${n(g.x1)} ${n(g.y1)}`;
    }
    d += "Z";
  }
  return d;
}

export type SvgOptions = {
  /** Width and height attributes of the SVG (the original image size); the viewBox is the traced size. */
  width: number;
  height: number;
  /** Decimal places for coordinates. */
  places: number;
  /** Leave out the layer of this colour (e.g. a white background). */
  dropColor?: string | null;
  /** Add a hairline stroke in each fill colour, which hides thin gaps between neighbouring shapes. */
  closeGaps: boolean;
};

export type SvgResult = { svg: string; paths: number; colors: string[] };

/** One <path> per colour layer; fully transparent layers are left out. */
export function traceToSvg(td: TraceData, o: SvgOptions): SvgResult {
  const parts: string[] = [];
  const colors: string[] = [];
  let paths = 0;
  td.layers.forEach((layer, i) => {
    const c = td.palette[i];
    if (!c || c.a < 8) return;
    const fill = hex(c);
    if (o.dropColor && fill === o.dropColor.toLowerCase()) return;
    const d = layer
      .filter((p) => !p.isholepath)
      .map((p) => {
        const s = pathData(layer, p, o.places);
        if (s) paths++;
        return s;
      })
      .join("");
    if (!d) return;
    colors.push(fill);
    const opacity = c.a < 255 ? ` fill-opacity="${round(c.a / 255, 3)}"` : "";
    const stroke = o.closeGaps ? ` stroke="${fill}" stroke-width="0.6"` : "";
    parts.push(`<path fill="${fill}"${opacity}${stroke} d="${d}"/>`);
  });
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(o.width)}" height="${Math.round(o.height)}" viewBox="0 0 ${td.width} ${td.height}">` +
    parts.join("") +
    `</svg>`;
  return { svg, paths, colors };
}

/** The colour of the four corners when they all agree: usually the background. */
export function cornerColor(data: Uint8ClampedArray, width: number, height: number): string | null {
  const at = (x: number, y: number) => {
    const i = (y * width + x) * 4;
    return data[i + 3] < 8 ? null : hex({ r: data[i], g: data[i + 1], b: data[i + 2], a: 255 });
  };
  const c = [at(0, 0), at(width - 1, 0), at(0, height - 1), at(width - 1, height - 1)];
  return c[0] && c.every((x) => x === c[0]) ? c[0] : null;
}

/** Closest palette colour to `target` (hex), so "drop background" removes the right layer after quantisation. */
export function nearestPaletteColor(palette: Rgba[], target: string): string | null {
  const t = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(target);
  if (!t || !palette.length) return null;
  const [r, g, b] = [t[1], t[2], t[3]].map((h) => parseInt(h, 16));
  let best: Rgba | null = null;
  let bestD = Infinity;
  for (const c of palette) {
    if (c.a < 8) continue;
    const d = (c.r - r) ** 2 + (c.g - g) ** 2 + (c.b - b) ** 2;
    if (d < bestD) {
      bestD = d;
      best = c;
    }
  }
  return best && bestD < 48 ** 2 ? hex(best) : null;
}
