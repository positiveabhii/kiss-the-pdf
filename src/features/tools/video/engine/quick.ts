/**
 * Projects for the one-job video tools (merge, speed, music, subtitles).
 * They build an ordinary editor project, so the focused tools render with
 * exactly the same compositor and encoder as the Video Editor.
 */

import { centreCrop, fitSize, scaledSize } from "./layout";
import type { Captions, CaptionCue, MediaAsset, Project, TransitionType } from "./model";
import { addClip, createProject, IDENTITY_TRANSFORM, MAX_SPEED, MIN_SPEED, packMain, updateClip } from "./model";
import { clamp } from "./time";

/** Even canvas size no larger than `maxShort` on its short side. */
export const evenCanvas = (width: number, height: number, maxShort = Infinity) => scaledSize(width, height, maxShort);

export interface MergeOptions {
  /** Output canvas; default: the first video's size. */
  canvas?: { width: number; height: number; fps?: number };
  /** How clips of another shape fill the frame. */
  fit?: "contain" | "cover";
  transition?: TransitionType | null;
  transitionDuration?: number;
  background?: string;
}

/** Clips one after another on the main track, optionally with transitions. */
export function mergeProject(assets: MediaAsset[], o: MergeOptions = {}): Project {
  const first = assets.find((a) => a.kind === "video") ?? assets[0];
  const size = o.canvas ?? (first ? evenCanvas(first.width || 1920, first.height || 1080) : { width: 1920, height: 1080 });
  const fps = o.canvas?.fps ?? Math.round(clamp(first?.fps ?? 30, 12, 60));
  let p = createProject({ width: size.width, height: size.height, fps, background: o.background ?? "#000000" }, first?.name.replace(/\.[^.]+$/, "") ?? "merged");
  assets.forEach((a, i) => {
    const r = addClip(p, a, { trackId: "t-main", clip: { transform: { ...IDENTITY_TRANSFORM, crop: { ...IDENTITY_TRANSFORM.crop }, fit: o.fit ?? "contain" } } });
    p = r.project;
    if (i > 0 && o.transition) p = updateClip(p, r.clip.id, { transition: { type: o.transition, duration: o.transitionDuration ?? 0.5 } });
  });
  return packMain(p);
}

/** One clip played at `speed` (0.1–8), sound pitch-corrected unless `keepPitch` is false. */
export function speedProject(asset: MediaAsset, speed: number, keepPitch = true, range?: { start: number; end: number }): Project {
  const s = clamp(speed, MIN_SPEED, MAX_SPEED);
  const from = range ? clamp(range.start, 0, asset.duration) : 0;
  const to = range ? clamp(range.end, from, asset.duration) : asset.duration;
  let p = mergeProject([asset]);
  const clip = p.clips[0];
  p = updateClip(p, clip.id, { in: from, duration: Math.max(0.1, (to - from) / s), speed: s, keepPitch });
  return packMain(p);
}

export interface MusicOptions {
  /** 0–2 */
  musicVolume: number;
  /** 0–2; 0 replaces the original sound. */
  originalVolume: number;
  /** Seconds into the video where the music starts. */
  at: number;
  /** Seconds into the music file to start from. */
  musicIn: number;
  loop: boolean;
  fadeIn: number;
  fadeOut: number;
}

export const DEFAULT_MUSIC: MusicOptions = { musicVolume: 0.6, originalVolume: 1, at: 0, musicIn: 0, loop: true, fadeIn: 0.5, fadeOut: 2 };

/** A video with a music track under it, cut to the video's length. */
export function musicProject(video: MediaAsset, music: MediaAsset, o: MusicOptions): Project {
  let p = mergeProject([video]);
  const v = p.clips[0];
  p = updateClip(p, v.id, { volume: clamp(o.originalVolume, 0, 2), muted: o.originalVolume <= 0 });
  const at = clamp(o.at, 0, Math.max(0, video.duration - 0.1));
  const room = video.duration - at;
  const own = Math.max(0.1, music.duration - o.musicIn);
  const duration = o.loop ? room : Math.min(room, own);
  const r = addClip(p, music, {
    trackId: "t-audio",
    at,
    clip: { in: clamp(o.musicIn, 0, Math.max(0, music.duration - 0.1)), duration, loop: o.loop, volume: clamp(o.musicVolume, 0, 2), fadeIn: Math.min(o.fadeIn, duration / 2), fadeOut: Math.min(o.fadeOut, duration / 2) },
  });
  return r.project;
}

/** A video with captions (burnt in when `burnIn`). */
export function captionProject(video: MediaAsset, cues: CaptionCue[], captions: Partial<Captions> = {}): Project {
  const p = mergeProject([video]);
  return { ...p, captions: { ...p.captions, ...captions, cues: [...cues].sort((a, b) => a.start - b.start) } };
}

export interface CropPreset {
  id: string;
  label: string;
  /** Aspect width : height; null keeps the source shape. */
  aspect: [number, number] | null;
  hint: string;
}

export const CROP_PRESETS: CropPreset[] = [
  { id: "free", label: "Original", aspect: null, hint: "Keep the shape, only resize or trim the edges" },
  { id: "9x16", label: "9:16", aspect: [9, 16], hint: "Reels, Shorts, TikTok, Stories" },
  { id: "1x1", label: "1:1", aspect: [1, 1], hint: "Square posts" },
  { id: "4x5", label: "4:5", aspect: [4, 5], hint: "Instagram and Facebook feed" },
  { id: "16x9", label: "16:9", aspect: [16, 9], hint: "YouTube, laptops, TVs" },
  { id: "4x3", label: "4:3", aspect: [4, 3], hint: "Older screens, presentations" },
];

/**
 * Pixel crop rectangle (even numbers, inside the frame) for an aspect,
 * positioned by `cx`/`cy` (0–1, where the window sits along the free axis).
 */
export function cropBox(width: number, height: number, aspect: [number, number] | null, cx = 0.5, cy = 0.5, zoom = 1): { left: number; top: number; width: number; height: number } {
  let w = width;
  let h = height;
  if (aspect) {
    const c = centreCrop(width, height, aspect[0], aspect[1]);
    w = width * (1 - c.left - c.right);
    h = height * (1 - c.top - c.bottom);
  }
  const z = clamp(zoom, 1, 8);
  w = Math.max(2, Math.floor(w / z / 2) * 2);
  h = Math.max(2, Math.floor(h / z / 2) * 2);
  const left = Math.round(clamp(cx, 0, 1) * (width - w));
  const top = Math.round(clamp(cy, 0, 1) * (height - h));
  return { left: clamp(left - (left % 2), 0, width - w), top: clamp(top - (top % 2), 0, height - h), width: w, height: h };
}

/** Output size for a crop box scaled to `maxShort` (never upscaled), even dimensions. */
export function cropOutput(box: { width: number; height: number }, maxShort: number): { width: number; height: number } {
  const s = fitSize(box.width, box.height, box.width, box.height, "contain");
  return evenCanvas(s.w, s.h, maxShort);
}

/** Source spans kept when cutting `cut` out of [0, duration]. */
export function keepSpans(duration: number, cut: { start: number; end: number }): { start: number; end: number }[] {
  const a = clamp(Math.min(cut.start, cut.end), 0, duration);
  const b = clamp(Math.max(cut.start, cut.end), 0, duration);
  return [
    { start: 0, end: a },
    { start: b, end: duration },
  ].filter((s) => s.end - s.start >= 0.05);
}

/** One video with `cut` removed (the two remaining parts joined). */
export function cutOutProject(asset: MediaAsset, cut: { start: number; end: number }): Project {
  let p = createProject({ ...evenCanvas(asset.width || 1920, asset.height || 1080), fps: Math.round(clamp(asset.fps ?? 30, 12, 60)) }, asset.name.replace(/\.[^.]+$/, ""));
  for (const s of keepSpans(asset.duration, cut)) {
    p = addClip(p, asset, { trackId: "t-main", clip: { in: s.start, duration: s.end - s.start } }).project;
  }
  return packMain(p);
}

export type Angle = 0 | 90 | 180 | 270;

/** Turn + mirror as one clockwise rotation and a horizontal flip (a vertical flip is a half turn plus a horizontal one). */
export function orientation(angle: Angle, flipH: boolean, flipV: boolean): { rotate: Angle; flip: boolean } {
  if (!flipV) return { rotate: angle, flip: flipH };
  return { rotate: ((angle + 180) % 360) as Angle, flip: !flipH };
}
