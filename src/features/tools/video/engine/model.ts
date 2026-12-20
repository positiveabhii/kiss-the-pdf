/**
 * The video project: a non-destructive edit list. Nothing here touches media
 * bytes; clips point at assets by id and describe which part of the source to
 * show, where on the timeline, how fast, how loud and how it looks. Every edit
 * is a pure function `(project, …) => project`, so undo/redo is a stack of
 * snapshots and every operation is unit-tested in Node.
 *
 * Tracks
 * - "video": the main track. It is magnetic: clips sit end to end in order,
 *   with no gaps; a transition on a clip overlaps it with the clip before.
 * - "overlay": free-positioned pictures and video on top (logos, B-roll,
 *   picture-in-picture).
 * - "text": titles and lower thirds.
 * - "audio": music, voice-over and sound effects.
 * Tracks are listed top to bottom as the timeline shows them; drawing goes
 * bottom-up, so the last visual track is drawn first.
 */

import { EPS, clamp } from "./time";

export type AssetKind = "video" | "image" | "audio";

export interface MediaAsset {
  id: string;
  kind: AssetKind;
  name: string;
  /** Seconds; images have no length of their own (0). */
  duration: number;
  width: number;
  height: number;
  hasAudio: boolean;
  /** Bytes of the original file. */
  size: number;
  /** Frames per second reported by the file, when known. */
  fps?: number;
}

export type TrackKind = "video" | "overlay" | "text" | "audio";

export interface Track {
  id: string;
  kind: TrackKind;
  name: string;
  muted: boolean;
  hidden: boolean;
  /** Track gain, 0–2 (1 = unchanged). */
  volume: number;
}

export type Fit = "contain" | "cover" | "fill";

export interface Crop {
  /** Fractions of the source cut from each edge, 0–0.9. */
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export interface Transform {
  /** Centre of the layer as a fraction of the canvas (0.5, 0.5 = centred). */
  x: number;
  y: number;
  /** 1 = the size given by `fit`. */
  scale: number;
  /** Degrees, clockwise. */
  rotation: number;
  fit: Fit;
  flipH: boolean;
  flipV: boolean;
  /** 0–1. */
  opacity: number;
  crop: Crop;
}

export const FILTERS = ["none", "mono", "sepia", "vintage", "warm", "cool", "vivid", "fade", "noir"] as const;
export type FilterId = (typeof FILTERS)[number];

export interface ColorAdjust {
  /** −1…1, 0 = unchanged. */
  brightness: number;
  contrast: number;
  saturation: number;
  /** Colour temperature shift, −1 (cool) … 1 (warm). */
  temperature: number;
  filter: FilterId;
  /** Strength of the filter, 0–1. */
  filterAmount: number;
}

export const TRANSITIONS = ["crossfade", "dip-black", "dip-white", "wipe-left", "wipe-right", "slide-left", "slide-up", "zoom"] as const;
export type TransitionType = (typeof TRANSITIONS)[number];

export interface Transition {
  type: TransitionType;
  /** Seconds of overlap with the previous clip on the main track. */
  duration: number;
}

export type TextAnimation = "none" | "fade" | "pop" | "slide-up" | "typewriter";
export type TextAlign = "left" | "center" | "right";

export interface TextStyle {
  /** Key from video/media/fonts.ts. */
  font: string;
  weight: number;
  italic: boolean;
  /** Font size as a fraction of the canvas height. */
  size: number;
  color: string;
  align: TextAlign;
  /** Outline width as a fraction of the font size (0 = none). */
  stroke: number;
  strokeColor: string;
  /** Box behind the text; `boxOpacity` 0 = no box. */
  boxColor: string;
  boxOpacity: number;
  shadow: boolean;
  /** Line height multiple. */
  lineHeight: number;
  /** Maximum line width as a fraction of the canvas width. */
  maxWidth: number;
  uppercase: boolean;
  animation: TextAnimation;
}

interface ClipBase {
  id: string;
  trackId: string;
  /** Timeline position of the first frame, seconds. */
  start: number;
  /** Timeline length, seconds. */
  duration: number;
  /** Seconds of fade at each end (picture to black / transparent, sound to silence). */
  fadeIn: number;
  fadeOut: number;
}

export interface MediaClip extends ClipBase {
  type: "media";
  assetId: string;
  /** Source time of the first frame, seconds. */
  in: number;
  /** Playback rate, 0.1–8. Source span = duration × speed. */
  speed: number;
  /** Clip gain 0–2. */
  volume: number;
  muted: boolean;
  /** Keep the pitch when the speed changes (audio is time-stretched). */
  keepPitch: boolean;
  transform: Transform;
  color: ColorAdjust;
  /** Transition from the previous clip (main track only). */
  transition?: Transition;
  /** Audio clips: repeat the source to fill the duration. */
  loop?: boolean;
}

export interface TextClip extends ClipBase {
  type: "text";
  text: string;
  style: TextStyle;
  /** Centre of the text block (fractions of the canvas). */
  x: number;
  y: number;
}

export type Clip = MediaClip | TextClip;

export interface CaptionCue {
  id: string;
  start: number;
  end: number;
  text: string;
}

export interface Captions {
  cues: CaptionCue[];
  style: TextStyle;
  /** Vertical centre of the caption block, fraction of canvas height. */
  y: number;
  /** Draw captions into the exported video. */
  burnIn: boolean;
  language?: string;
}

export interface CanvasSettings {
  width: number;
  height: number;
  fps: number;
  background: string;
}

export interface Marker {
  id: string;
  time: number;
  label: string;
}

export interface Project {
  version: 1;
  name: string;
  canvas: CanvasSettings;
  tracks: Track[];
  clips: Clip[];
  assets: MediaAsset[];
  captions: Captions;
  markers: Marker[];
}

// ---------------------------------------------------------------- defaults

export const MIN_CLIP = 0.1;
export const MIN_SPEED = 0.1;
export const MAX_SPEED = 8;
/** Default length of a picture or title when it is added. */
export const STILL_DURATION = 5;

export const IDENTITY_TRANSFORM: Transform = {
  x: 0.5,
  y: 0.5,
  scale: 1,
  rotation: 0,
  fit: "contain",
  flipH: false,
  flipV: false,
  opacity: 1,
  crop: { left: 0, top: 0, right: 0, bottom: 0 },
};

export const NEUTRAL_COLOR: ColorAdjust = { brightness: 0, contrast: 0, saturation: 0, temperature: 0, filter: "none", filterAmount: 1 };

export const DEFAULT_TEXT_STYLE: TextStyle = {
  font: "lib:inter",
  weight: 800,
  italic: false,
  size: 0.085,
  color: "#ffffff",
  align: "center",
  stroke: 0,
  strokeColor: "#000000",
  boxColor: "#000000",
  boxOpacity: 0,
  shadow: true,
  lineHeight: 1.15,
  maxWidth: 0.86,
  uppercase: false,
  animation: "fade",
};

export const DEFAULT_CAPTION_STYLE: TextStyle = {
  ...DEFAULT_TEXT_STYLE,
  weight: 700,
  size: 0.05,
  boxOpacity: 0.55,
  shadow: false,
  maxWidth: 0.8,
  animation: "none",
};

let counter = 0;
/** Short unique id (unique within a session; ids only need to be unique inside one project). */
export function uid(prefix = "c"): string {
  counter = (counter + 1) % 1_000_000;
  return `${prefix}${Date.now().toString(36)}${counter.toString(36)}${Math.floor(Math.random() * 1296).toString(36)}`;
}

export function createProject(canvas: Partial<CanvasSettings> = {}, name = "Untitled video"): Project {
  return {
    version: 1,
    name,
    canvas: { width: 1920, height: 1080, fps: 30, background: "#000000", ...canvas },
    tracks: [
      { id: "t-text", kind: "text", name: "Text", muted: false, hidden: false, volume: 1 },
      { id: "t-overlay", kind: "overlay", name: "Overlay", muted: false, hidden: false, volume: 1 },
      { id: "t-main", kind: "video", name: "Video", muted: false, hidden: false, volume: 1 },
      { id: "t-audio", kind: "audio", name: "Audio", muted: false, hidden: false, volume: 1 },
    ],
    clips: [],
    assets: [],
    captions: { cues: [], style: DEFAULT_CAPTION_STYLE, y: 0.86, burnIn: true },
    markers: [],
  };
}

// ---------------------------------------------------------------- queries

export const clipEnd = (c: Clip) => c.start + c.duration;
export const isMedia = (c: Clip): c is MediaClip => c.type === "media";
export const trackById = (p: Project, id: string) => p.tracks.find((t) => t.id === id);
export const assetById = (p: Project, id: string) => p.assets.find((a) => a.id === id);
export const clipById = (p: Project, id: string) => p.clips.find((c) => c.id === id);
export const mainTrack = (p: Project) => p.tracks.find((t) => t.kind === "video")!;

/** Clips of a track in timeline order. */
export function trackClips(p: Project, trackId: string): Clip[] {
  return p.clips.filter((c) => c.trackId === trackId).sort((a, b) => a.start - b.start || a.id.localeCompare(b.id));
}

/** Length of the whole edit: the end of the last clip on any track. */
export function projectDuration(p: Project): number {
  return p.clips.reduce((m, c) => Math.max(m, clipEnd(c)), 0);
}

/** Source time shown by a media clip at timeline time `t` (looping audio wraps). */
export function sourceTime(c: MediaClip, t: number, asset?: MediaAsset): number {
  const raw = c.in + (t - c.start) * c.speed;
  if (c.loop && asset && asset.duration > 0) {
    const span = asset.duration - c.in;
    if (span > 0) return c.in + ((raw - c.in) % span);
  }
  return raw;
}

/** The longest timeline duration the clip can have from its current in point. */
export function maxDuration(c: MediaClip, asset: MediaAsset | undefined): number {
  if (!asset || asset.kind === "image" || c.loop) return Infinity;
  return Math.max(MIN_CLIP, (asset.duration - c.in) / c.speed);
}

/** Whether the clip is on screen / audible at time `t` (start inclusive, end exclusive). */
export const activeAt = (c: Clip, t: number) => t >= c.start - EPS && t < clipEnd(c) - EPS;

/** Clips active at `t` on any track. */
export function clipsAt(p: Project, t: number): Clip[] {
  return p.clips.filter((c) => activeAt(c, t));
}

// ---------------------------------------------------------------- helpers

function replaceClip(p: Project, id: string, next: Clip | null): Project {
  return { ...p, clips: next ? p.clips.map((c) => (c.id === id ? next : c)) : p.clips.filter((c) => c.id !== id) };
}

/**
 * Lays the main track out end to end in its current order, honouring each
 * clip's transition overlap (clamped so it never exceeds half of either clip).
 * Called after every edit that touches the main track.
 */
export function packMain(p: Project): Project {
  const main = mainTrack(p);
  if (!main) return p;
  const ordered = trackClips(p, main.id);
  let cursor = 0;
  const placed = new Map<string, Clip>();
  ordered.forEach((c, i) => {
    let next: Clip = c;
    if (isMedia(c) && c.transition) {
      const prev = i > 0 ? placed.get(ordered[i - 1].id) : undefined;
      const limit = prev ? Math.min(prev.duration, c.duration) / 2 : 0;
      const d = clamp(c.transition.duration, 0, limit);
      next = d > EPS ? { ...c, transition: { ...c.transition, duration: d } } : { ...c, transition: undefined };
      cursor -= d > EPS ? d : 0;
    }
    next = { ...next, start: Math.max(0, cursor) };
    cursor = next.start + next.duration;
    placed.set(c.id, next);
  });
  return { ...p, clips: p.clips.map((c) => placed.get(c.id) ?? c) };
}

/** Normalises a clip's duration against its source and the global minimum. */
function fitDuration(c: Clip, p: Project): Clip {
  if (!isMedia(c)) return { ...c, duration: Math.max(MIN_CLIP, c.duration) };
  const max = maxDuration(c, assetById(p, c.assetId));
  return { ...c, duration: clamp(c.duration, MIN_CLIP, max) };
}

// ---------------------------------------------------------------- edits

export function addAsset(p: Project, asset: MediaAsset): Project {
  return { ...p, assets: [...p.assets.filter((a) => a.id !== asset.id), asset] };
}

/** Removes an asset and every clip that uses it. */
export function removeAsset(p: Project, assetId: string): Project {
  const next = { ...p, assets: p.assets.filter((a) => a.id !== assetId), clips: p.clips.filter((c) => !(isMedia(c) && c.assetId === assetId)) };
  return packMain(next);
}

/** The track a new clip of this asset kind goes to by default. */
export function defaultTrackFor(p: Project, kind: AssetKind, prefer?: string): Track {
  const wanted: TrackKind[] = kind === "audio" ? ["audio"] : ["video", "overlay"];
  const preferred = prefer ? trackById(p, prefer) : undefined;
  if (preferred && wanted.includes(preferred.kind)) return preferred;
  return p.tracks.find((t) => t.kind === wanted[0])!;
}

export function newMediaClip(asset: MediaAsset, trackId: string, start: number, opts: Partial<MediaClip> = {}): MediaClip {
  const duration = asset.kind === "image" ? STILL_DURATION : asset.duration;
  return {
    id: uid("m"),
    type: "media",
    trackId,
    assetId: asset.id,
    start,
    duration: Math.max(MIN_CLIP, duration),
    in: 0,
    speed: 1,
    volume: 1,
    muted: false,
    keepPitch: true,
    fadeIn: 0,
    fadeOut: 0,
    transform: { ...IDENTITY_TRANSFORM, crop: { ...IDENTITY_TRANSFORM.crop } },
    color: { ...NEUTRAL_COLOR },
    ...opts,
  };
}

/**
 * Adds a clip for `asset`. On the main track it is appended (or inserted at
 * `index`); on other tracks it starts at `at` (default 0).
 */
export function addClip(p: Project, asset: MediaAsset, opts: { trackId?: string; at?: number; index?: number; clip?: Partial<MediaClip> } = {}): { project: Project; clip: MediaClip } {
  const track = defaultTrackFor(p, asset.kind, opts.trackId);
  let base = assetById(p, asset.id) ? p : addAsset(p, asset);
  if (track.kind === "video") {
    const order = trackClips(base, track.id);
    const index = clamp(opts.index ?? order.length, 0, order.length);
    // Give the new clip a start just before the clip it should precede, then pack.
    const start = index < order.length ? order[index].start - EPS * 10 : projectEndOf(base, track.id) + 1;
    const clip = newMediaClip(asset, track.id, start, opts.clip);
    base = packMain({ ...base, clips: [...base.clips, clip] });
    return { project: base, clip: clipById(base, clip.id) as MediaClip };
  }
  const clip = newMediaClip(asset, track.id, Math.max(0, opts.at ?? 0), opts.clip);
  return { project: { ...base, clips: [...base.clips, clip] }, clip };
}

const projectEndOf = (p: Project, trackId: string) => trackClips(p, trackId).reduce((m, c) => Math.max(m, clipEnd(c)), 0);

export function addTextClip(p: Project, text: string, at: number, opts: Partial<TextClip> = {}): { project: Project; clip: TextClip } {
  const track = p.tracks.find((t) => t.kind === "text")!;
  const clip: TextClip = {
    id: uid("t"),
    type: "text",
    trackId: track.id,
    start: Math.max(0, at),
    duration: STILL_DURATION,
    fadeIn: 0,
    fadeOut: 0,
    text,
    style: { ...DEFAULT_TEXT_STYLE },
    x: 0.5,
    y: 0.5,
    ...opts,
  };
  return { project: { ...p, clips: [...p.clips, clip] }, clip };
}

export function updateClip(p: Project, id: string, patch: Partial<MediaClip> | Partial<TextClip>): Project {
  const c = clipById(p, id);
  if (!c) return p;
  const next = fitDuration({ ...c, ...patch } as Clip, p);
  const out = replaceClip(p, id, next);
  return trackById(p, next.trackId)?.kind === "video" ? packMain(out) : out;
}

/** Splits the clip at timeline time `t`. Returns the ids of the two halves, or null when `t` is not inside it. */
export function splitClip(p: Project, id: string, t: number): { project: Project; left: string; right: string } | null {
  const c = clipById(p, id);
  if (!c || t <= c.start + MIN_CLIP / 2 || t >= clipEnd(c) - MIN_CLIP / 2) return null;
  const leftDur = t - c.start;
  const left: Clip = { ...c, duration: leftDur, fadeOut: 0 };
  const rightId = uid(c.type === "text" ? "t" : "m");
  let right: Clip;
  if (isMedia(c)) {
    right = { ...c, id: rightId, start: t, duration: c.duration - leftDur, in: c.in + leftDur * c.speed, fadeIn: 0, transition: undefined };
  } else {
    right = { ...c, id: rightId, start: t, duration: c.duration - leftDur, fadeIn: 0 };
  }
  const out = { ...p, clips: p.clips.flatMap((x) => (x.id === id ? [left, right] : [x])) };
  return { project: trackById(p, c.trackId)?.kind === "video" ? packMain(out) : out, left: c.id, right: rightId };
}

/** Splits every clip that spans `t` (on unhidden tracks). */
export function splitAllAt(p: Project, t: number): Project {
  let out = p;
  for (const c of p.clips) {
    if (!activeAt(c, t)) continue;
    const r = splitClip(out, c.id, t);
    if (r) out = r.project;
  }
  return out;
}

/**
 * Deletes a clip. On the main track the rest closes up (always magnetic);
 * with `ripple`, clips on other tracks that start after it move left too.
 * On other tracks `ripple` closes the gap on that track only.
 */
export function deleteClip(p: Project, id: string, ripple = false): Project {
  const c = clipById(p, id);
  if (!c) return p;
  const track = trackById(p, c.trackId);
  let out = replaceClip(p, id, null);
  if (track?.kind === "video") {
    out = packMain(out);
    if (ripple) out = shiftAfter(out, clipEnd(c) - EPS, -c.duration + (isMedia(c) && c.transition ? c.transition.duration : 0), (x) => x.trackId !== c.trackId);
    return out;
  }
  if (ripple) out = shiftAfter(out, clipEnd(c) - EPS, -c.duration, (x) => x.trackId === c.trackId);
  return out;
}

/** Moves clips (matching `filter`) that start at or after `t` by `delta` seconds. */
export function shiftAfter(p: Project, t: number, delta: number, filter: (c: Clip) => boolean = () => true): Project {
  return { ...p, clips: p.clips.map((c) => (filter(c) && c.start >= t ? { ...c, start: Math.max(0, c.start + delta) } : c)), markers: p.markers };
}

/**
 * Removes the timeline range [a, b) from the main track (split at both ends,
 * delete the middle). With `ripple`, everything after closes the gap; other
 * tracks are cut and shifted too so they stay in sync with the picture.
 */
export function removeRange(p: Project, a: number, b: number, ripple = true): Project {
  const lo = Math.max(0, Math.min(a, b));
  const hi = Math.max(a, b);
  if (hi - lo < MIN_CLIP / 2) return p;
  let out = splitAllAt(splitAllAt(p, lo), hi);
  const inside = out.clips.filter((c) => c.start >= lo - EPS && clipEnd(c) <= hi + EPS);
  out = { ...out, clips: out.clips.filter((c) => !inside.includes(c)) };
  out = packMain(out);
  if (ripple) out = shiftAfter(out, hi - EPS, -(hi - lo), (c) => trackById(out, c.trackId)?.kind !== "video");
  return out;
}

/** Copies a clip right after itself (main track) or at its end (other tracks). */
export function duplicateClip(p: Project, id: string): { project: Project; clip: Clip } | null {
  const c = clipById(p, id);
  if (!c) return null;
  const copy: Clip = { ...c, id: uid(c.type === "text" ? "t" : "m"), start: clipEnd(c) - EPS * 5 };
  if (isMedia(copy)) copy.transition = undefined;
  const out = { ...p, clips: [...p.clips, copy] };
  const packed = trackById(p, c.trackId)?.kind === "video" ? packMain(out) : out;
  return { project: packed, clip: clipById(packed, copy.id)! };
}

/** Moves a main-track clip to position `index` in the sequence. */
export function reorderMain(p: Project, id: string, index: number): Project {
  const main = mainTrack(p);
  const order = trackClips(p, main.id).filter((c) => c.id !== id);
  const c = clipById(p, id);
  if (!c || c.trackId !== main.id) return p;
  const i = clamp(Math.round(index), 0, order.length);
  order.splice(i, 0, c);
  // Assign increasing provisional starts in the new order, then pack.
  const starts = new Map(order.map((x, k) => [x.id, k]));
  return packMain({ ...p, clips: p.clips.map((x) => (starts.has(x.id) ? { ...x, start: starts.get(x.id)! } : x)) });
}

/**
 * Moves a clip on a free track to `start`, optionally onto another track of a
 * compatible kind. Main-track clips are reordered instead (by start time).
 */
export function moveClip(p: Project, id: string, start: number, trackId?: string): Project {
  const c = clipById(p, id);
  if (!c) return p;
  const target = trackId ? trackById(p, trackId) : trackById(p, c.trackId);
  if (!target || !compatible(c, target, p)) return p;
  if (target.kind === "video") {
    const order = trackClips(p, target.id).filter((x) => x.id !== id);
    const index = order.filter((x) => x.start + x.duration / 2 < start + EPS).length;
    const onMain = c.trackId === target.id ? p : packMain(replaceClip(p, id, { ...c, trackId: target.id }));
    return reorderMain(onMain, id, index);
  }
  const moved = replaceClip(p, id, { ...c, trackId: target.id, start: Math.max(0, start), ...(isMedia(c) ? { transition: undefined } : {}) } as Clip);
  return c.trackId !== target.id && trackById(p, c.trackId)?.kind === "video" ? packMain(moved) : moved;
}

/** Whether a clip may live on a track. */
export function compatible(c: Clip, t: Track, p: Project): boolean {
  if (c.type === "text") return t.kind === "text";
  const asset = assetById(p, c.assetId);
  if (!asset) return false;
  if (asset.kind === "audio") return t.kind === "audio";
  return t.kind === "video" || t.kind === "overlay";
}

/** Moves the left edge: changes start and in point together, end stays put. */
export function trimStart(p: Project, id: string, newStart: number): Project {
  const c = clipById(p, id);
  if (!c) return p;
  const end = clipEnd(c);
  let start = Math.min(newStart, end - MIN_CLIP);
  if (isMedia(c)) {
    const asset = assetById(p, c.assetId);
    const earliest = asset && asset.kind !== "image" && !c.loop ? c.start - c.in / c.speed : -Infinity;
    start = Math.max(start, earliest, trackById(p, c.trackId)?.kind === "video" ? -Infinity : 0);
    const delta = start - c.start;
    const next: MediaClip = { ...c, start, duration: end - start, in: Math.max(0, c.in + delta * c.speed) };
    if (trackById(p, c.trackId)?.kind === "video") return packMain(replaceClip(p, id, { ...next, start: c.start }));
    return replaceClip(p, id, next);
  }
  start = Math.max(0, start);
  return replaceClip(p, id, { ...c, start, duration: end - start });
}

/** Moves the right edge (changes duration). */
export function trimEnd(p: Project, id: string, newEnd: number): Project {
  const c = clipById(p, id);
  if (!c) return p;
  return updateClip(p, id, { duration: newEnd - c.start });
}

/** Changes speed keeping the same source span (the clip gets shorter or longer on the timeline). */
export function setSpeed(p: Project, id: string, speed: number): Project {
  const c = clipById(p, id);
  if (!c || !isMedia(c)) return p;
  const s = clamp(speed, MIN_SPEED, MAX_SPEED);
  const span = c.duration * c.speed;
  return updateClip(p, id, { speed: s, duration: span / s });
}

/** Sets a transition on a main-track clip (null removes it). */
export function setTransition(p: Project, id: string, transition: Transition | null): Project {
  const c = clipById(p, id);
  if (!c || !isMedia(c) || trackById(p, c.trackId)?.kind !== "video") return p;
  return packMain(replaceClip(p, id, { ...c, transition: transition ?? undefined }));
}

export function updateTrack(p: Project, id: string, patch: Partial<Track>): Project {
  return { ...p, tracks: p.tracks.map((t) => (t.id === id ? { ...t, ...patch, id: t.id, kind: t.kind } : t)) };
}

/** Adds another free track of a kind (overlay, text or audio) above the first track of that kind. */
export function addTrack(p: Project, kind: Exclude<TrackKind, "video">): { project: Project; track: Track } {
  const count = p.tracks.filter((t) => t.kind === kind).length;
  const label = kind === "overlay" ? "Overlay" : kind === "text" ? "Text" : "Audio";
  const track: Track = { id: uid("k"), kind, name: `${label} ${count + 1}`, muted: false, hidden: false, volume: 1 };
  const first = p.tracks.findIndex((t) => t.kind === kind);
  const tracks = [...p.tracks];
  if (kind === "audio") tracks.push(track);
  else tracks.splice(first < 0 ? 0 : first, 0, track);
  return { project: { ...p, tracks }, track };
}

/** Removes an empty free track (the first track of each kind is kept). */
export function removeTrack(p: Project, id: string): Project {
  const t = trackById(p, id);
  if (!t || t.kind === "video") return p;
  if (p.tracks.filter((x) => x.kind === t.kind).length < 2) return p;
  return { ...p, tracks: p.tracks.filter((x) => x.id !== id), clips: p.clips.filter((c) => c.trackId !== id) };
}

export function setCanvas(p: Project, canvas: Partial<CanvasSettings>): Project {
  const next = { ...p.canvas, ...canvas };
  next.width = Math.max(16, Math.round(next.width / 2) * 2);
  next.height = Math.max(16, Math.round(next.height / 2) * 2);
  next.fps = clamp(Math.round(next.fps), 1, 120);
  return { ...p, canvas: next };
}

export function addMarker(p: Project, time: number, label = ""): Project {
  const m: Marker = { id: uid("k"), time: Math.max(0, time), label: label || `Marker ${p.markers.length + 1}` };
  return { ...p, markers: [...p.markers, m].sort((a, b) => a.time - b.time) };
}

/** Next clip edge or marker after `t` (or before, with dir −1); for jump-to-edit shortcuts. */
export function nextEdit(p: Project, t: number, dir: 1 | -1): number | null {
  const points = new Set<number>([0, projectDuration(p)]);
  for (const c of p.clips) {
    points.add(c.start);
    points.add(clipEnd(c));
  }
  for (const m of p.markers) points.add(m.time);
  const sorted = [...points].sort((a, b) => a - b);
  if (dir === 1) return sorted.find((x) => x > t + 1e-3) ?? null;
  return [...sorted].reverse().find((x) => x < t - 1e-3) ?? null;
}

/** Sanity check of a project read back from storage. */
export function isProject(v: unknown): v is Project {
  if (!v || typeof v !== "object") return false;
  const o = v as Partial<Project>;
  return o.version === 1 && !!o.canvas && Array.isArray(o.tracks) && Array.isArray(o.clips) && Array.isArray(o.assets) && !!o.captions && Array.isArray(o.markers);
}
