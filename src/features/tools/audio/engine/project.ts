import { newId } from "./ids";
import type { Clip, ClipFx, Fade, Marker, Project, SourceInfo, Track, TrackColor } from "./types";

/**
 * Pure edit operations on a Project: each returns a new project and never
 * mutates its input, so undo/redo is a stack of snapshots. Times in seconds.
 */

const EPS = 1e-9;
/** Clips shorter than this after an edit are dropped (about one sample at 48 kHz × 10). */
export const MIN_CLIP = 0.0002;

const COLORS: TrackColor[] = ["violet", "mint", "coral", "sky", "butter", "pink", "teal", "peach"];
export const NO_FADE: Fade = { duration: 0, curve: "equal-power" };

export function emptyProject(sampleRate = 48000, name = "Untitled project"): Project {
  return { version: 1, name, sampleRate, tracks: [], clips: [], markers: [], master: { gainDb: 0 } };
}

export const clipEnd = (c: Clip) => c.start + c.duration;

export function projectDuration(p: Project): number {
  let end = 0;
  for (const c of p.clips) end = Math.max(end, clipEnd(c));
  return end;
}

export function makeTrack(p: Project, name?: string): Track {
  const n = p.tracks.length;
  return { id: newId("trk"), name: name ?? `Track ${n + 1}`, gainDb: 0, pan: 0, mute: false, solo: false, fx: {}, color: COLORS[n % COLORS.length] };
}

export function addTrack(p: Project, name?: string): { project: Project; track: Track } {
  const track = makeTrack(p, name);
  return { project: { ...p, tracks: [...p.tracks, track] }, track };
}

export function removeTrack(p: Project, trackId: string): Project {
  return { ...p, tracks: p.tracks.filter((t) => t.id !== trackId), clips: p.clips.filter((c) => c.trackId !== trackId) };
}

export function updateTrack(p: Project, trackId: string, patch: Partial<Omit<Track, "id">>): Project {
  return { ...p, tracks: p.tracks.map((t) => (t.id === trackId ? { ...t, ...patch } : t)) };
}

export function moveTrack(p: Project, trackId: string, delta: number): Project {
  const i = p.tracks.findIndex((t) => t.id === trackId);
  const j = i + delta;
  if (i < 0 || j < 0 || j >= p.tracks.length) return p;
  const tracks = [...p.tracks];
  [tracks[i], tracks[j]] = [tracks[j], tracks[i]];
  return { ...p, tracks };
}

export function makeClip(source: SourceInfo, trackId: string, start: number): Clip {
  return {
    id: newId("clp"),
    trackId,
    sourceId: source.id,
    name: source.name,
    start: Math.max(0, start),
    offset: 0,
    duration: source.duration,
    gainDb: 0,
    fadeIn: { ...NO_FADE },
    fadeOut: { ...NO_FADE },
    muted: false,
    fx: {},
  };
}

export function addClip(p: Project, clip: Clip): Project {
  return { ...p, clips: [...p.clips, clip] };
}

export function updateClip(p: Project, clipId: string, patch: Partial<Omit<Clip, "id">>): Project {
  return { ...p, clips: p.clips.map((c) => (c.id === clipId ? clampFades({ ...c, ...patch }) : c)) };
}

export function updateClips(p: Project, ids: Iterable<string>, patch: (c: Clip) => Partial<Omit<Clip, "id">>): Project {
  const set = new Set(ids);
  return { ...p, clips: p.clips.map((c) => (set.has(c.id) ? clampFades({ ...c, ...patch(c) }) : c)) };
}

/** Fades can't be longer than the clip, and together they fit in it. */
function clampFades(c: Clip): Clip {
  let fi = Math.max(0, Math.min(c.fadeIn.duration, c.duration));
  let fo = Math.max(0, Math.min(c.fadeOut.duration, c.duration));
  if (fi + fo > c.duration) {
    const k = c.duration / (fi + fo);
    fi *= k;
    fo *= k;
  }
  if (fi === c.fadeIn.duration && fo === c.fadeOut.duration) return c;
  return { ...c, fadeIn: { ...c.fadeIn, duration: fi }, fadeOut: { ...c.fadeOut, duration: fo } };
}

/** Every clip that shares a group with any of `ids` (and the clips themselves). */
export function withGroups(p: Project, ids: Iterable<string>): Set<string> {
  const out = new Set(ids);
  const groups = new Set(p.clips.filter((c) => out.has(c.id) && c.groupId).map((c) => c.groupId));
  for (const c of p.clips) if (c.groupId && groups.has(c.groupId)) out.add(c.id);
  return out;
}

/**
 * Moves clips by `delta` seconds (never before 0: the whole set stops at 0)
 * and optionally shifts them `trackDelta` tracks down (clamped to existing tracks).
 */
export function moveClips(p: Project, ids: Iterable<string>, delta: number, trackDelta = 0): Project {
  const set = withGroups(p, ids);
  const moving = p.clips.filter((c) => set.has(c.id));
  if (moving.length === 0) return p;
  const minStart = Math.min(...moving.map((c) => c.start));
  const d = Math.max(delta, -minStart);
  const order = p.tracks.map((t) => t.id);
  return {
    ...p,
    clips: p.clips.map((c) => {
      if (!set.has(c.id)) return c;
      let trackId = c.trackId;
      if (trackDelta) {
        const i = order.indexOf(c.trackId);
        trackId = order[Math.max(0, Math.min(order.length - 1, i + trackDelta))] ?? c.trackId;
      }
      return { ...c, start: c.start + d, trackId };
    }),
  };
}

/** Moves the clip's left edge to timeline time `t`, keeping the audio where it is (reveals or hides the start). */
export function trimClipStart(p: Project, clipId: string, t: number, sourceDuration: number): Project {
  return {
    ...p,
    clips: p.clips.map((c) => {
      if (c.id !== clipId) return c;
      const end = clipEnd(c);
      // Can't reveal before the source starts or before 0, nor pass the right edge.
      const minT = Math.max(0, c.start - c.offset);
      const nt = Math.min(Math.max(t, minT), end - MIN_CLIP);
      const shift = nt - c.start;
      return clampFades({ ...c, start: nt, offset: Math.min(sourceDuration, c.offset + shift), duration: end - nt });
    }),
  };
}

/** Moves the clip's right edge to timeline time `t`. */
export function trimClipEnd(p: Project, clipId: string, t: number, sourceDuration: number): Project {
  return {
    ...p,
    clips: p.clips.map((c) => {
      if (c.id !== clipId) return c;
      const maxEnd = c.start + (sourceDuration - c.offset);
      const nt = Math.max(Math.min(t, maxEnd), c.start + MIN_CLIP);
      return clampFades({ ...c, duration: nt - c.start });
    }),
  };
}

/** Splits one clip at timeline time t. Returns the two halves' ids, or null when t isn't inside the clip. */
function splitClip(c: Clip, t: number): [Clip, Clip] | null {
  if (t <= c.start + MIN_CLIP || t >= clipEnd(c) - MIN_CLIP) return null;
  const leftDur = t - c.start;
  const left: Clip = clampFades({ ...c, duration: leftDur, fadeOut: { ...NO_FADE } });
  const right: Clip = clampFades({ ...c, id: newId("clp"), start: t, offset: c.offset + leftDur, duration: c.duration - leftDur, fadeIn: { ...NO_FADE } });
  return [left, right];
}

/**
 * Splits at time t every clip that spans it, optionally only the given clips
 * or tracks. Fades stay on the outer edges.
 */
export function splitAt(p: Project, t: number, opts: { clipIds?: Iterable<string>; trackIds?: Iterable<string> } = {}): Project {
  const only = opts.clipIds ? new Set(opts.clipIds) : null;
  const tracks = opts.trackIds ? new Set(opts.trackIds) : null;
  const clips: Clip[] = [];
  for (const c of p.clips) {
    const eligible = (!only || only.has(c.id)) && (!tracks || tracks.has(c.trackId));
    const parts = eligible ? splitClip(c, t) : null;
    if (parts) clips.push(...parts);
    else clips.push(c);
  }
  return { ...p, clips };
}

export function deleteClips(p: Project, ids: Iterable<string>): Project {
  const set = withGroups(p, ids);
  return { ...p, clips: p.clips.filter((c) => !set.has(c.id)) };
}

/**
 * Deletes clips and closes the gap on their tracks: each later clip on the same
 * track moves left by the length of deleted material before it (overlaps of
 * deleted clips are counted once).
 */
export function rippleDeleteClips(p: Project, ids: Iterable<string>): Project {
  const set = withGroups(p, ids);
  const removed = p.clips.filter((c) => set.has(c.id));
  if (removed.length === 0) return p;
  const byTrack = new Map<string, { start: number; end: number }[]>();
  for (const c of removed) {
    const list = byTrack.get(c.trackId) ?? [];
    list.push({ start: c.start, end: clipEnd(c) });
    byTrack.set(c.trackId, list);
  }
  const merged = new Map([...byTrack].map(([k, v]) => [k, mergeRanges(v)]));
  return {
    ...p,
    clips: p.clips
      .filter((c) => !set.has(c.id))
      .map((c) => {
        const ranges = merged.get(c.trackId);
        if (!ranges) return c;
        let shift = 0;
        for (const r of ranges) if (r.end <= c.start + EPS) shift += r.end - r.start;
        return shift ? { ...c, start: c.start - shift } : c;
      }),
  };
}

export function mergeRanges(ranges: { start: number; end: number }[]): { start: number; end: number }[] {
  const sorted = ranges.filter((r) => r.end > r.start).sort((a, b) => a.start - b.start);
  const out: { start: number; end: number }[] = [];
  for (const r of sorted) {
    const last = out[out.length - 1];
    if (last && r.start <= last.end + EPS) last.end = Math.max(last.end, r.end);
    else out.push({ ...r });
  }
  return out;
}

/**
 * Removes the timeline range [start, end) from the given tracks (default all):
 * clips are cut at the edges and the part inside is dropped. With `ripple`,
 * everything after the range moves left to close the gap, markers too.
 * Several ranges are removed at once (e.g. silences or words), as one edit.
 */
export function deleteRanges(p: Project, rangesIn: { start: number; end: number }[], opts: { ripple: boolean; trackIds?: Iterable<string> }): Project {
  const ranges = mergeRanges(rangesIn);
  if (ranges.length === 0) return p;
  const tracks = opts.trackIds ? new Set(opts.trackIds) : null;
  const shiftAt = (t: number) => {
    if (!opts.ripple) return 0;
    let s = 0;
    for (const r of ranges) {
      if (r.end <= t + EPS) s += r.end - r.start;
      else if (r.start < t) s += t - r.start;
    }
    return s;
  };
  const clips: Clip[] = [];
  for (const c of p.clips) {
    if (tracks && !tracks.has(c.trackId)) {
      clips.push(c);
      continue;
    }
    // Pieces of the clip that survive, in timeline time.
    let pieces: { start: number; end: number }[] = [{ start: c.start, end: clipEnd(c) }];
    for (const r of ranges) {
      const next: { start: number; end: number }[] = [];
      for (const q of pieces) {
        if (r.end <= q.start || r.start >= q.end) next.push(q);
        else {
          if (r.start > q.start) next.push({ start: q.start, end: r.start });
          if (r.end < q.end) next.push({ start: r.end, end: q.end });
        }
      }
      pieces = next;
    }
    pieces = pieces.filter((q) => q.end - q.start >= MIN_CLIP);
    pieces.forEach((q, i) => {
      const keepFadeIn = q.start <= c.start + EPS;
      const keepFadeOut = q.end >= clipEnd(c) - EPS;
      clips.push(
        clampFades({
          ...c,
          id: i === 0 ? c.id : newId("clp"),
          start: q.start - shiftAt(q.start),
          offset: c.offset + (q.start - c.start),
          duration: q.end - q.start,
          fadeIn: keepFadeIn ? c.fadeIn : { ...NO_FADE },
          fadeOut: keepFadeOut ? c.fadeOut : { ...NO_FADE },
        }),
      );
    });
  }
  const markers = opts.ripple && !tracks
    ? p.markers.filter((m) => !ranges.some((r) => m.time > r.start + EPS && m.time < r.end - EPS)).map((m) => ({ ...m, time: m.time - shiftAt(m.time) }))
    : p.markers;
  return { ...p, clips, markers };
}

/** Inserts `duration` seconds of silence at time t on the given tracks (default all): later material moves right. */
export function insertSilence(p: Project, t: number, duration: number, trackIds?: Iterable<string>): Project {
  if (duration <= 0) return p;
  const tracks = trackIds ? new Set(trackIds) : null;
  const split = splitAt(p, t, { trackIds: tracks ?? undefined });
  return {
    ...split,
    clips: split.clips.map((c) => ((!tracks || tracks.has(c.trackId)) && c.start >= t - EPS ? { ...c, start: c.start + duration } : c)),
    markers: tracks ? split.markers : split.markers.map((m) => (m.time >= t ? { ...m, time: m.time + duration } : m)),
  };
}

/** Silences [start, end) without moving anything: clips are cut at the edges and the inner parts muted. */
export function muteRange(p: Project, start: number, end: number, trackIds?: Iterable<string>): Project {
  const tracks = trackIds ? [...trackIds] : undefined;
  let q = splitAt(p, start, { trackIds: tracks });
  q = splitAt(q, end, { trackIds: tracks });
  const set = tracks ? new Set(tracks) : null;
  return {
    ...q,
    clips: q.clips.map((c) => ((!set || set.has(c.trackId)) && c.start >= start - EPS && clipEnd(c) <= end + EPS ? { ...c, muted: true } : c)),
  };
}

/** Copies clips (with their groups) and places the copies right after the last of them, on the same tracks. */
export function duplicateClips(p: Project, ids: Iterable<string>): { project: Project; ids: string[] } {
  const set = withGroups(p, ids);
  const src = p.clips.filter((c) => set.has(c.id));
  if (src.length === 0) return { project: p, ids: [] };
  const from = Math.min(...src.map((c) => c.start));
  const to = Math.max(...src.map(clipEnd));
  const shift = to - from;
  const groupMap = new Map<string, string>();
  const copies = src.map((c) => {
    let groupId = c.groupId;
    if (groupId) {
      if (!groupMap.has(groupId)) groupMap.set(groupId, newId("grp"));
      groupId = groupMap.get(groupId);
    }
    return { ...c, id: newId("clp"), start: c.start + shift, groupId };
  });
  return { project: { ...p, clips: [...p.clips, ...copies] }, ids: copies.map((c) => c.id) };
}

export function groupClips(p: Project, ids: Iterable<string>): Project {
  const set = new Set(ids);
  if (set.size < 2) return p;
  const groupId = newId("grp");
  return { ...p, clips: p.clips.map((c) => (set.has(c.id) ? { ...c, groupId } : c)) };
}

export function ungroupClips(p: Project, ids: Iterable<string>): Project {
  const set = withGroups(p, ids);
  return { ...p, clips: p.clips.map((c) => (set.has(c.id) ? { ...c, groupId: undefined } : c)) };
}

/**
 * Where clips overlap on the same track, sets matching fades over the overlap
 * (the earlier clip fades out while the later one fades in) so the join is a
 * crossfade. Existing longer fades are kept.
 */
export function autoCrossfade(p: Project, curve: Fade["curve"] = "equal-power"): Project {
  const clips = p.clips.map((c) => ({ ...c }));
  const byTrack = new Map<string, Clip[]>();
  for (const c of clips) if (!c.muted) byTrack.set(c.trackId, [...(byTrack.get(c.trackId) ?? []), c]);
  for (const list of byTrack.values()) {
    list.sort((a, b) => a.start - b.start);
    for (let i = 0; i + 1 < list.length; i++) {
      const a = list[i];
      const b = list[i + 1];
      const overlap = Math.min(clipEnd(a), clipEnd(b)) - b.start;
      if (overlap > MIN_CLIP && clipEnd(b) > clipEnd(a)) {
        if (a.fadeOut.duration < overlap - EPS) a.fadeOut = { duration: overlap, curve };
        if (b.fadeIn.duration < overlap - EPS) b.fadeIn = { duration: overlap, curve };
      }
    }
  }
  return { ...p, clips: clips.map(clampFades) };
}

/**
 * Applies new clip effects, keeping the clip's place in its audio when the
 * effect changes the source's timing (speed changes length, reverse mirrors it).
 * `sourceDuration` is the original source length in seconds.
 */
export function setClipFx(p: Project, clipId: string, fx: ClipFx, sourceDuration: number): Project {
  return {
    ...p,
    clips: p.clips.map((c) => {
      if (c.id !== clipId) return c;
      const oldLen = processedDuration(sourceDuration, c.fx);
      const newLen = processedDuration(sourceDuration, fx);
      let offset = c.offset;
      let duration = c.duration;
      const k = newLen / oldLen;
      if (Math.abs(k - 1) > 1e-9) {
        offset *= k;
        duration *= k;
      }
      if (!!c.fx.reverse !== !!fx.reverse) offset = newLen - offset - duration;
      offset = Math.max(0, Math.min(offset, newLen - MIN_CLIP));
      duration = Math.min(duration, newLen - offset);
      return clampFades({ ...c, fx, offset, duration });
    }),
  };
}

/** Length in seconds of a source after its clip effects (only speed changes it). */
export function processedDuration(sourceDuration: number, fx: ClipFx): number {
  const tempo = fx.speed ? (fx.speed.keepPitch ? fx.speed.tempo : fx.speed.tempo) : 1;
  return sourceDuration / (tempo > 0 ? tempo : 1);
}

export function hasProcessing(fx: ClipFx): boolean {
  return Object.values(fx).some((v) => v !== undefined && v !== false);
}

// ---- markers

export function addMarker(p: Project, time: number, label?: string): { project: Project; marker: Marker } {
  const marker = { id: newId("mrk"), time: Math.max(0, time), label: label ?? `Marker ${p.markers.length + 1}` };
  return { project: { ...p, markers: [...p.markers, marker].sort((a, b) => a.time - b.time) }, marker };
}

export function updateMarker(p: Project, id: string, patch: Partial<Omit<Marker, "id">>): Project {
  return { ...p, markers: p.markers.map((m) => (m.id === id ? { ...m, ...patch } : m)).sort((a, b) => a.time - b.time) };
}

export function removeMarker(p: Project, id: string): Project {
  return { ...p, markers: p.markers.filter((m) => m.id !== id) };
}

// ---- queries

export function clipsAt(p: Project, t: number): Clip[] {
  return p.clips.filter((c) => t > c.start && t < clipEnd(c));
}

/** Tracks that are heard: solo wins over mute. */
export function audibleTracks(p: Project): Set<string> {
  const solo = p.tracks.filter((t) => t.solo);
  const list = solo.length ? solo : p.tracks.filter((t) => !t.mute);
  return new Set(list.map((t) => t.id));
}

/**
 * Snap a time to the nearest of: clip edges (other than `ignore`), markers,
 * the playhead, 0. Returns t unchanged when nothing is within `tolerance`.
 */
export function snapTime(p: Project, t: number, tolerance: number, extra: number[] = [], ignore?: Set<string>): number {
  let best = t;
  let bestD = tolerance;
  const consider = (x: number) => {
    const d = Math.abs(x - t);
    if (d < bestD) {
      bestD = d;
      best = x;
    }
  };
  consider(0);
  for (const c of p.clips) {
    if (ignore?.has(c.id)) continue;
    consider(c.start);
    consider(clipEnd(c));
  }
  for (const m of p.markers) consider(m.time);
  for (const x of extra) consider(x);
  return best;
}
