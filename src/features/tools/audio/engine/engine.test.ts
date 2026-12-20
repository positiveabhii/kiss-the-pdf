import { describe, expect, it } from "vitest";
import { fadeGain, clipEnvelopeAt } from "./fades";
import { canRedo, canUndo, createHistory, push, redo, seal, undo } from "./history";
import { checkFits, decodedBytes, memoryBudget } from "./memory";
import { computePeaks, levelFor, rangeMinMax } from "./peaks";
import {
  addMarker,
  addTrack,
  autoCrossfade,
  clipEnd,
  deleteRanges,
  duplicateClips,
  emptyProject,
  groupClips,
  insertSilence,
  makeClip,
  moveClips,
  muteRange,
  projectDuration,
  rippleDeleteClips,
  setClipFx,
  snapTime,
  splitAt,
  trimClipEnd,
  trimClipStart,
  addClip,
  audibleTracks,
  updateTrack,
} from "./project";
import { fxKey, humBands, processChain, voiceCleanupFx } from "./fx-chain";
import type { Project, SourceInfo } from "./types";

const src = (id: string, duration: number): SourceInfo => ({ id, name: id, sampleRate: 48000, channelCount: 2, duration });

function twoClips(): Project {
  let p = emptyProject();
  const r = addTrack(p);
  p = r.project;
  p = addClip(p, makeClip(src("a", 10), r.track.id, 0));
  p = addClip(p, makeClip(src("b", 5), r.track.id, 12));
  return p;
}

describe("fades", () => {
  it("are 0 at the start and 1 at the end for every curve", () => {
    for (const c of ["linear", "equal-power", "exponential", "s-curve"] as const) {
      expect(fadeGain(c, 0)).toBe(0);
      expect(fadeGain(c, 1)).toBe(1);
      expect(fadeGain(c, 0.5)).toBeGreaterThan(0);
    }
  });
  it("equal-power crossfade keeps constant power", () => {
    for (let x = 0; x <= 1; x += 0.1) {
      const a = fadeGain("equal-power", x);
      const b = fadeGain("equal-power", 1 - x);
      expect(a * a + b * b).toBeCloseTo(1, 10);
    }
  });
  it("linear crossfade sums to 1 (amplitude)", () => {
    expect(fadeGain("linear", 0.3) + fadeGain("linear", 0.7)).toBeCloseTo(1, 12);
  });
  it("exponential fade is -30 dB half way", () => {
    expect(20 * Math.log10(fadeGain("exponential", 0.5))).toBeCloseTo(-30, 5);
  });
  it("envelope combines fade in and out", () => {
    const fi = { duration: 1, curve: "linear" as const };
    const fo = { duration: 2, curve: "linear" as const };
    expect(clipEnvelopeAt(0.5, 10, fi, fo)).toBeCloseTo(0.5);
    expect(clipEnvelopeAt(5, 10, fi, fo)).toBe(1);
    expect(clipEnvelopeAt(9, 10, fi, fo)).toBeCloseTo(0.5);
  });
});

describe("history", () => {
  it("undoes and redoes", () => {
    let h = createHistory(1);
    h = push(h, 2, "two");
    h = push(h, 3, "three");
    expect(h.present).toBe(3);
    h = undo(h);
    expect(h.present).toBe(2);
    expect(canRedo(h)).toBe(true);
    h = redo(h);
    expect(h.present).toBe(3);
    h = undo(undo(h));
    expect(h.present).toBe(1);
    expect(canUndo(h)).toBe(false);
    h = push(h, 9);
    expect(canRedo(h)).toBe(false);
  });
  it("coalesces a drag into one step until sealed", () => {
    let h = createHistory(0);
    h = push(h, 1, "drag", "drag-1");
    h = push(h, 2, "drag", "drag-1");
    h = push(h, 3, "drag", "drag-1");
    expect(h.past).toEqual([0]);
    h = seal(h);
    h = push(h, 4, "drag", "drag-1");
    expect(h.past).toEqual([0, 3]);
    expect(undo(undo(h)).present).toBe(0);
  });
});

describe("project edits", () => {
  it("splits a clip so both halves play the same audio", () => {
    const p = splitAt(twoClips(), 4);
    expect(p.clips).toHaveLength(3);
    const [l, r] = p.clips.filter((c) => c.sourceId === "a");
    expect(l.duration).toBeCloseTo(4);
    expect(r.start).toBeCloseTo(4);
    expect(r.offset).toBeCloseTo(4);
    expect(r.duration).toBeCloseTo(6);
    expect(splitAt(p, 11).clips).toHaveLength(3); // in the gap: nothing to split
  });

  it("trims edges without moving the audio", () => {
    let p = twoClips();
    const id = p.clips[0].id;
    p = trimClipStart(p, id, 2, 10);
    expect(p.clips[0]).toMatchObject({ start: 2, offset: 2, duration: 8 });
    p = trimClipStart(p, id, -5, 10); // can't reveal before the source
    expect(p.clips[0]).toMatchObject({ start: 0, offset: 0, duration: 10 });
    p = trimClipEnd(p, id, 20, 10); // can't go past the source end
    expect(clipEnd(p.clips[0])).toBe(10);
    p = trimClipEnd(p, id, 7, 10);
    expect(p.clips[0].duration).toBe(7);
  });

  it("ripple delete closes the gap on the track", () => {
    const p = twoClips();
    const q = rippleDeleteClips(p, [p.clips[0].id]);
    expect(q.clips).toHaveLength(1);
    expect(q.clips[0].start).toBeCloseTo(2);
  });

  it("deletes a time range with and without ripple", () => {
    const p = twoClips();
    const r = deleteRanges(p, [{ start: 3, end: 5 }], { ripple: true });
    const a = r.clips.filter((c) => c.sourceId === "a").sort((x, y) => x.start - y.start);
    expect(a.map((c) => [c.start, c.offset, c.duration])).toEqual([
      [0, 0, 3],
      [3, 5, 5],
    ]);
    expect(r.clips.find((c) => c.sourceId === "b")!.start).toBeCloseTo(10);
    expect(projectDuration(r)).toBeCloseTo(15);
    const n = deleteRanges(p, [{ start: 3, end: 5 }], { ripple: false });
    expect(projectDuration(n)).toBeCloseTo(17);
    // Several ranges at once, overlapping ones counted once.
    const m = deleteRanges(p, [{ start: 1, end: 2 }, { start: 1.5, end: 3 }, { start: 13, end: 14 }], { ripple: true });
    expect(projectDuration(m)).toBeCloseTo(17 - 2 - 1);
  });

  it("ripple-deleting a range moves markers after it and drops those inside", () => {
    let p = twoClips();
    p = addMarker(p, 4, "inside").project;
    p = addMarker(p, 12, "after").project;
    const r = deleteRanges(p, [{ start: 3, end: 5 }], { ripple: true });
    expect(r.markers.map((m) => [m.label, m.time])).toEqual([["after", 10]]);
  });

  it("inserts silence and mutes a region", () => {
    const p = twoClips();
    const s = insertSilence(p, 5, 2);
    expect(projectDuration(s)).toBeCloseTo(19);
    expect(s.clips.filter((c) => c.sourceId === "a")).toHaveLength(2);
    const m = muteRange(p, 2, 4);
    const muted = m.clips.filter((c) => c.muted);
    expect(muted).toHaveLength(1);
    expect(muted[0]).toMatchObject({ start: 2, duration: 2, offset: 2 });
  });

  it("moves grouped clips together and never before zero", () => {
    let p = twoClips();
    p = groupClips(p, p.clips.map((c) => c.id));
    const q = moveClips(p, [p.clips[0].id], -3);
    expect(q.clips.map((c) => c.start)).toEqual([0, 12]);
    const r = moveClips(p, [p.clips[1].id], 1);
    expect(r.clips.map((c) => c.start)).toEqual([1, 13]);
  });

  it("duplicates after the selection", () => {
    const p = twoClips();
    const { project, ids } = duplicateClips(p, [p.clips[1].id]);
    expect(ids).toHaveLength(1);
    expect(project.clips.find((c) => c.id === ids[0])!.start).toBe(17);
  });

  it("crossfades overlapping clips", () => {
    let p = twoClips();
    p = moveClips(p, [p.clips[1].id], -4); // b now starts at 8, a ends at 10
    p = autoCrossfade(p);
    expect(p.clips[0].fadeOut.duration).toBeCloseTo(2);
    expect(p.clips[1].fadeIn.duration).toBeCloseTo(2);
  });

  it("keeps the clip on the same audio when speed changes its length", () => {
    let p = twoClips();
    const id = p.clips[0].id;
    p = trimClipStart(p, id, 2, 10); // offset 2, duration 8
    p = setClipFx(p, id, { speed: { tempo: 2, semitones: 0, keepPitch: true } }, 10);
    expect(p.clips[0].offset).toBeCloseTo(1);
    expect(p.clips[0].duration).toBeCloseTo(4);
    p = setClipFx(p, id, { speed: { tempo: 2, semitones: 0, keepPitch: true }, reverse: true }, 10);
    expect(p.clips[0].offset).toBeCloseTo(0); // 5 - 1 - 4
  });

  it("solo wins over mute", () => {
    let p = emptyProject();
    const a = addTrack(p);
    p = a.project;
    const b = addTrack(p);
    p = b.project;
    expect(audibleTracks(p).size).toBe(2);
    p = updateTrack(p, a.track.id, { mute: true });
    expect([...audibleTracks(p)]).toEqual([b.track.id]);
    p = updateTrack(p, a.track.id, { solo: true });
    expect([...audibleTracks(p)]).toEqual([a.track.id]);
  });

  it("snaps to clip edges and markers", () => {
    const p = twoClips();
    expect(snapTime(p, 10.05, 0.1)).toBe(10);
    expect(snapTime(p, 11, 0.1)).toBe(11);
  });
});

describe("peaks", () => {
  it("min/max match the samples at every level", () => {
    const n = 48000;
    const ch = new Float32Array(n);
    for (let i = 0; i < n; i++) ch[i] = Math.sin((2 * Math.PI * 440 * i) / 48000) * (i / n);
    const peaks = computePeaks([ch]);
    expect(peaks.levels.length).toBeGreaterThanOrEqual(2);
    const [lo, hi] = rangeMinMax(peaks, ch, 0, 40000, 48000, 1024);
    expect(hi).toBeGreaterThan(0.95);
    expect(lo).toBeLessThan(-0.95);
    expect(levelFor(peaks, 100)).toBeNull();
    expect(rangeMinMax(peaks, ch, 0, 10, 12, 1)).toEqual([Math.min(ch[10], ch[11]), Math.max(ch[10], ch[11])]);
  });
});

describe("memory", () => {
  it("counts float32 per channel per sample", () => {
    expect(decodedBytes(3600, 48000, 2)).toBe(1_382_400_000);
  });
  it("refuses a file that won't fit, with a reason", () => {
    const r = checkFits({ fileBytes: 50e6, durationSec: 3 * 3600, sampleRate: 48000, channelCount: 2, usedBytes: 0, budgetBytes: memoryBudget({ mobile: false }), name: "long.mp3" });
    expect(r.ok).toBe(false);
    expect(r.message).toMatch(/long\.mp3/);
    expect(checkFits({ fileBytes: 5e6, durationSec: 300, sampleRate: 48000, channelCount: 2, usedBytes: 0, budgetBytes: memoryBudget({ mobile: true }), name: "x" }).ok).toBe(true);
  });
  it("uses a smaller budget on phones", () => {
    expect(memoryBudget({ mobile: true })).toBeLessThan(memoryBudget({ mobile: false }));
    expect(memoryBudget({ mobile: false, deviceMemoryGb: 8 })).toBe(2048 * 1024 * 1024);
  });
});

describe("clip effect chain", () => {
  const sr = 48000;
  const tone = (sec: number, amp: number) => {
    const c = new Float32Array(sec * sr);
    for (let i = 0; i < c.length; i++) c[i] = amp * Math.sin((2 * Math.PI * 220 * i) / sr);
    return c;
  };
  it("is identity with no effects and keys by source alone", () => {
    const x = tone(1, 0.5);
    const { channels } = processChain([x], sr, {});
    expect(channels[0]).toEqual(x);
    expect(channels[0]).not.toBe(x);
    expect(fxKey("s1", {})).toBe("s1");
    expect(fxKey("s1", { reverse: true })).not.toBe("s1");
    expect(fxKey("s1", { reverse: true, eq: undefined })).toBe(fxKey("s1", { reverse: true }));
  });
  it("reverses and normalises to a peak target", () => {
    const x = tone(1, 0.25);
    x[0] = 0.1;
    const { channels, report } = processChain([x], sr, { reverse: true, normalize: { mode: "peak", target: -1, ceilingDb: -1 } });
    let peak = 0;
    for (const v of channels[0]) peak = Math.max(peak, Math.abs(v));
    expect(20 * Math.log10(peak)).toBeCloseTo(-1, 2);
    expect(channels[0][channels[0].length - 1]).toBeCloseTo(0.1 * 10 ** (report.normalizeGainDb! / 20), 5);
  });
  it("changes length with speed", () => {
    const { channels } = processChain([tone(2, 0.5)], sr, { speed: { tempo: 2, semitones: 0, keepPitch: true } });
    expect(channels[0].length).toBeCloseTo(sr, -2);
  });
  it("voice cleanup normalises to -16 LUFS within the true-peak ceiling", () => {
    const x = tone(4, 0.05);
    const { channels } = processChain([x, new Float32Array(x)], sr, voiceCleanupFx());
    expect(channels).toHaveLength(2);
    let peak = 0;
    for (const v of channels[0]) peak = Math.max(peak, Math.abs(v));
    expect(peak).toBeLessThanOrEqual(10 ** (-1 / 20) + 1e-6);
    expect(peak).toBeGreaterThan(0.05);
  });
  it("builds hum notches at the mains frequency and harmonics", () => {
    expect(humBands(50, 3).map((b) => b.frequency)).toEqual([50, 100, 150]);
  });
});
