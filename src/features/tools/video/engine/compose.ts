/**
 * What to draw and what to hear at a moment of the timeline. Pure: the
 * preview and the exporter both turn a Project and a time into the same list
 * of layers, so what you see while editing is what gets encoded.
 */

import type { Captions, CaptionCue, ColorAdjust, MediaAsset, MediaClip, Project, TextClip, TextStyle, Transform, TransitionType } from "./model";
import { activeAt, assetById, clipEnd, isMedia, sourceTime, trackById, trackClips } from "./model";
import { EPS, clamp } from "./time";

export interface MediaLayer {
  kind: "media";
  clip: MediaClip;
  asset: MediaAsset;
  /** Source time to show. */
  srcTime: number;
  opacity: number;
  transform: Transform;
  color: ColorAdjust;
  /** Shift of the whole layer, fractions of the canvas (slide transitions). */
  offsetX: number;
  offsetY: number;
  /** Extra scale (zoom transition). */
  zoom: number;
  /** Visible part of the canvas for wipes: [x0, x1] as fractions. */
  clipX?: [number, number];
}

export interface TextLayer {
  kind: "text";
  id: string;
  text: string;
  style: TextStyle;
  x: number;
  y: number;
  opacity: number;
  /** Seconds since the text appeared (drives entry animations). */
  age: number;
  /** Seconds left before it disappears. */
  remaining: number;
}

export interface FillLayer {
  kind: "fill";
  color: string;
  opacity: number;
}

export type Layer = MediaLayer | TextLayer | FillLayer;

/** 0→1 ramp for fade-in, 1→0 for fade-out; 1 in between. */
export function fadeFactor(start: number, end: number, fadeIn: number, fadeOut: number, t: number): number {
  let f = 1;
  if (fadeIn > EPS) f = Math.min(f, (t - start) / fadeIn);
  if (fadeOut > EPS) f = Math.min(f, (end - t) / fadeOut);
  return clamp(f, 0, 1);
}

/** Progress 0–1 of the transition into `clip` at time `t` (1 when there is none or it is over). */
export function transitionProgress(clip: MediaClip, t: number): number {
  const d = clip.transition?.duration ?? 0;
  if (d <= EPS) return 1;
  return clamp((t - clip.start) / d, 0, 1);
}

function mediaLayer(p: Project, clip: MediaClip, t: number, opacity: number): MediaLayer | null {
  const asset = assetById(p, clip.assetId);
  if (!asset || asset.kind === "audio") return null;
  const srcTime = asset.kind === "image" ? 0 : clamp(sourceTime(clip, t, asset), 0, Math.max(0, asset.duration - 1e-3));
  return {
    kind: "media",
    clip,
    asset,
    srcTime,
    opacity: clamp(opacity * clip.transform.opacity, 0, 1),
    transform: clip.transform,
    color: clip.color,
    offsetX: 0,
    offsetY: 0,
    zoom: 1,
  };
}

/** Layers of the main track at `t`, including a transition between two clips. */
function mainLayers(p: Project, trackId: string, t: number): Layer[] {
  const active = trackClips(p, trackId).filter((c) => activeAt(c, t)).filter(isMedia);
  if (!active.length) return [];
  const fade = (c: MediaClip) => fadeFactor(c.start, clipEnd(c), c.fadeIn, c.fadeOut, t);
  if (active.length === 1) {
    const l = mediaLayer(p, active[0], t, fade(active[0]));
    return l ? [l] : [];
  }
  // Two clips overlap only inside a transition: the later one carries it.
  const [a, b] = active.slice(-2);
  const q = transitionProgress(b, t);
  const type: TransitionType = b.transition?.type ?? "crossfade";
  const la = mediaLayer(p, a, t, fade(a));
  const lb = mediaLayer(p, b, t, fade(b));
  const out: Layer[] = [];
  const push = (l: MediaLayer | null) => l && out.push(l);
  switch (type) {
    case "dip-black":
    case "dip-white": {
      const color = type === "dip-black" ? "#000000" : "#ffffff";
      if (q < 0.5) {
        push(la);
        out.push({ kind: "fill", color, opacity: q * 2 });
      } else {
        push(lb);
        out.push({ kind: "fill", color, opacity: (1 - q) * 2 });
      }
      break;
    }
    case "wipe-left":
      push(la);
      if (lb) push({ ...lb, clipX: [1 - q, 1] });
      break;
    case "wipe-right":
      push(la);
      if (lb) push({ ...lb, clipX: [0, q] });
      break;
    case "slide-left":
      if (la) push({ ...la, offsetX: -q });
      if (lb) push({ ...lb, offsetX: 1 - q });
      break;
    case "slide-up":
      push(la);
      if (lb) push({ ...lb, offsetY: 1 - q });
      break;
    case "zoom":
      if (la) push({ ...la, zoom: 1 + q * 0.25, opacity: la.opacity * (1 - q) });
      if (lb) push({ ...lb, opacity: lb.opacity * q });
      break;
    case "crossfade":
    default:
      push(la);
      if (lb) push({ ...lb, opacity: lb.opacity * q });
  }
  return out;
}

function textLayer(clip: TextClip, t: number): TextLayer {
  const end = clipEnd(clip);
  return {
    kind: "text",
    id: clip.id,
    text: clip.text,
    style: clip.style,
    x: clip.x,
    y: clip.y,
    opacity: fadeFactor(clip.start, end, clip.fadeIn, clip.fadeOut, t),
    age: t - clip.start,
    remaining: end - t,
  };
}

/** The caption cue showing at `t`, if any. */
export function cueAt(captions: Captions, t: number): CaptionCue | undefined {
  return captions.cues.find((c) => t >= c.start - EPS && t < c.end - EPS);
}

/**
 * Everything visible at timeline time `t`, bottom first. Pass `captions:
 * false` to leave burnt-in captions out (e.g. when the preview overlays them
 * as editable text).
 */
export function frameLayers(p: Project, t: number, opts: { captions?: boolean } = {}): Layer[] {
  const layers: Layer[] = [];
  for (const track of [...p.tracks].reverse()) {
    if (track.hidden || track.kind === "audio") continue;
    if (track.kind === "video") {
      layers.push(...mainLayers(p, track.id, t));
      continue;
    }
    for (const c of trackClips(p, track.id)) {
      if (!activeAt(c, t)) continue;
      if (c.type === "text") {
        if (track.kind === "text") layers.push(textLayer(c, t));
        continue;
      }
      const l = mediaLayer(p, c, t, fadeFactor(c.start, clipEnd(c), c.fadeIn, c.fadeOut, t));
      if (l) layers.push(l);
    }
  }
  if (opts.captions !== false && p.captions.burnIn) {
    const cue = cueAt(p.captions, t);
    if (cue) {
      layers.push({ kind: "text", id: cue.id, text: cue.text, style: p.captions.style, x: 0.5, y: p.captions.y, opacity: 1, age: t - cue.start, remaining: cue.end - t });
    }
  }
  return layers;
}

// ---------------------------------------------------------------- audio

/** Whether a clip makes sound (its own audio, not muted, on an unmuted track). */
export function audible(p: Project, c: MediaClip): boolean {
  const asset = assetById(p, c.assetId);
  const track = trackById(p, c.trackId);
  if (!asset || !track || track.muted || c.muted || c.volume <= 0 || track.volume <= 0) return false;
  return asset.kind === "audio" || (asset.kind === "video" && asset.hasAudio);
}

/** Linear gain of a clip's sound at timeline time `t` (0 outside the clip). */
export function clipGain(p: Project, c: MediaClip, t: number): number {
  if (!activeAt(c, t) || !audible(p, c)) return 0;
  const track = trackById(p, c.trackId)!;
  let g = c.volume * track.volume * fadeFactor(c.start, clipEnd(c), c.fadeIn, c.fadeOut, t);
  if (track.kind === "video") {
    // Crossfade sound under a picture transition, whatever its type.
    if (c.transition) g *= transitionProgress(c, t);
    const next = trackClips(p, c.trackId).find((x) => isMedia(x) && x.start > c.start + EPS && x.start < clipEnd(c) - EPS) as MediaClip | undefined;
    if (next?.transition) g *= 1 - transitionProgress(next, t);
  }
  return Math.max(0, g);
}

/**
 * Gain automation for a clip as (time, gain) points, piecewise linear, for
 * Web Audio's linearRampToValueAtTime. Ramps are sampled every `step`
 * seconds so products of fades and crossfades stay smooth.
 */
export function gainEnvelope(p: Project, c: MediaClip, step = 0.05): { t: number; g: number }[] {
  const start = c.start;
  const end = clipEnd(c);
  const edges = new Set<number>([start, end]);
  const ramp = (a: number, b: number) => {
    for (let x = a; x < b; x += step) edges.add(clamp(x, start, end));
    edges.add(clamp(b, start, end));
  };
  if (c.fadeIn > EPS) ramp(start, start + c.fadeIn);
  if (c.fadeOut > EPS) ramp(end - c.fadeOut, end);
  if (c.transition) ramp(start, start + c.transition.duration);
  const next = trackClips(p, c.trackId).find((x) => isMedia(x) && x.start > c.start + EPS && x.start < end - EPS) as MediaClip | undefined;
  if (next?.transition) ramp(next.start, next.start + next.transition.duration);
  const times = [...edges].filter((x) => x >= start - EPS && x <= end + EPS).sort((a, b) => a - b);
  // Sample just inside the end so the last point isn't the "outside the clip" zero.
  const points = times.map((x) => ({ t: x, g: clipGain(p, c, Math.min(x, end - 1e-4)) }));
  const out: { t: number; g: number }[] = [];
  for (const pt of points) {
    const prev = out[out.length - 1];
    if (prev && Math.abs(prev.t - pt.t) < 1e-6) prev.g = pt.g;
    else out.push(pt);
  }
  return out;
}
