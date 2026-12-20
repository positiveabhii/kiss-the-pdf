import { describe, expect, it } from "vitest";
import { createLoudnessMeter } from "../dsp/loudness";
import { noise, sine } from "../dsp/test-utils";
import { estimateSize, MP3_BITRATES, OPUS_BITRATES } from "../formats/encode";
import {
  bitrateForSize,
  createTimeline,
  dstToSrc,
  keepSegments,
  matchGains,
  MB,
  mixMerge,
  planMerge,
  platformGain,
  PLATFORM_TARGETS,
  savedPct,
  segmentsLength,
  spliceSegments,
  srcToDst,
  tapeSemitones,
  uniqueNames,
} from "./tools-logic";

describe("bitrateForSize", () => {
  it("picks the highest MP3 bitrate that fits: 10 MB for 20 minutes → 64 kbps (≈66 allowed)", () => {
    const p = bitrateForSize("mp3", 1200, 10 * MB, MP3_BITRATES, 44100, 2);
    expect(p.idealKbps).toBeGreaterThan(64);
    expect(p.idealKbps).toBeLessThan(70);
    expect(p.bitrateKbps).toBe(64);
    expect(p.fits).toBe(true);
    expect(p.bytes).toBeLessThanOrEqual(10 * MB);
  });

  it("uses the top bitrate when there is plenty of room", () => {
    const p = bitrateForSize("mp3", 60, 50 * MB, MP3_BITRATES, 44100, 2);
    expect(p.bitrateKbps).toBe(320);
  });

  it("reports the smallest reachable size when the target is too small", () => {
    const p = bitrateForSize("mp3", 3600, 5 * MB, MP3_BITRATES, 44100, 2);
    expect(p.fits).toBe(false);
    expect(p.bitrateKbps).toBe(64);
    expect(p.smallestBytes).toBe(estimateSize("mp3", 3600, 44100, 2, { bitrateKbps: 64 }).bytes);
    expect(p.smallestBytes / MB).toBeGreaterThan(27);
  });

  it("accounts for Opus container overhead", () => {
    const d = 600;
    const p = bitrateForSize("opus", d, 3 * MB, OPUS_BITRATES, 48000, 1);
    expect(p.bitrateKbps).toBe(32);
    expect(estimateSize("opus", d, 48000, 1, { bitrateKbps: 48 }).bytes).toBeGreaterThan(3 * MB * 0.98);
  });

  it("savedPct", () => {
    expect(savedPct(1000, 250)).toBe(75);
    expect(savedPct(0, 10)).toBe(0);
  });
});

describe("keepSegments / spliceSegments", () => {
  it("shortens each range to the kept pause, half from each side", () => {
    const segs = keepSegments(1000, [{ start: 100, end: 500 }], 40);
    expect(segs).toEqual([
      { srcStart: 0, srcEnd: 120, dstStart: 0 },
      { srcStart: 480, srcEnd: 1000, dstStart: 120 },
    ]);
    expect(segmentsLength(segs)).toBe(1000 - 360);
  });

  it("removes ranges entirely with keep = 0, merges overlaps and ignores short ranges", () => {
    expect(keepSegments(100, [{ start: 10, end: 20 }, { start: 15, end: 30 }, { start: 90, end: 100 }])).toEqual([
      { srcStart: 0, srcEnd: 10, dstStart: 0 },
      { srcStart: 30, srcEnd: 90, dstStart: 10 },
    ]);
    expect(keepSegments(100, [{ start: 10, end: 20 }], 30)).toEqual([{ srcStart: 0, srcEnd: 100, dstStart: 0 }]);
    expect(keepSegments(100, [])).toEqual([{ srcStart: 0, srcEnd: 100, dstStart: 0 }]);
  });

  it("splices with a crossfade and keeps the expected length", () => {
    const x = new Float32Array(100).map((_, i) => (i < 50 ? 1 : -1));
    const segs = keepSegments(100, [{ start: 40, end: 60 }]);
    const [y] = spliceSegments([x], segs, 4);
    expect(y.length).toBe(80);
    expect(y[0]).toBe(1);
    expect(y[79]).toBe(-1);
    // the 4 samples before the join blend smoothly from the old into the new audio
    expect(y[36]).toBeGreaterThan(0);
    expect(y[39]).toBeLessThan(0);
    expect(y[40]).toBe(-1);
  });

  it("maps times both ways", () => {
    const segs = keepSegments(48000 * 10, [{ start: 48000 * 2, end: 48000 * 6 }], 0);
    expect(srcToDst(segs, 48000, 1)).toBeCloseTo(1);
    expect(srcToDst(segs, 48000, 4)).toBeCloseTo(2); // inside the cut → the join
    expect(srcToDst(segs, 48000, 7)).toBeCloseTo(3);
    expect(dstToSrc(segs, 48000, 3)).toBeCloseTo(7);
    expect(dstToSrc(segs, 48000, 99)).toBeCloseTo(10);
  });
});

describe("planMerge / mixMerge", () => {
  it("sum minus crossfades", () => {
    const p = planMerge([1000, 800, 600], 100, 50);
    expect(p.offsets).toEqual([0, 900, 1600]);
    expect(p.total).toBe(2200);
    expect(p.gaps).toEqual([0, 0]);
  });

  it("gaps add silence when there is no crossfade", () => {
    const p = planMerge([1000, 800], 0, 50);
    expect(p.offsets).toEqual([0, 1050]);
    expect(p.total).toBe(1850);
  });

  it("caps a crossfade at half of the shorter neighbour", () => {
    const p = planMerge([1000, 100], 400, 0);
    expect(p.fades).toEqual([50]);
    expect(p.total).toBe(1050);
  });

  it("keeps constant power through an equal-power crossfade and copies mono to stereo", () => {
    const sr = 1000;
    const a = { channels: [new Float32Array(sr).fill(0.5)] };
    const b = { channels: [new Float32Array(sr).fill(0.5), new Float32Array(sr).fill(-0.5)] };
    const plan = planMerge([sr, sr], 200, 0);
    const [l, r] = mixMerge([a, b], plan, 2);
    expect(l.length).toBe(1800);
    expect(l[100]).toBeCloseTo(0.5);
    expect(r[100]).toBeCloseTo(0.5);
    // middle of the crossfade: sin(π/4)·0.5 from each = 0.707
    expect(l[900]).toBeCloseTo(0.5 * Math.SQRT2, 2);
    expect(r[900]).toBeCloseTo(0, 2);
    expect(l[1700]).toBeCloseTo(0.5);
  });

  it("applies per-file gain", () => {
    const plan = planMerge([10], 0, 0);
    const [y] = mixMerge([{ channels: [new Float32Array(10).fill(0.5)], gainDb: -6.0206 }], plan, 1);
    expect(y[5]).toBeCloseTo(0.25, 3);
  });

  it("matchGains brings files to the median", () => {
    expect(matchGains([-20, -14, -16])).toEqual([4, -2, 0]);
    expect(matchGains([-20, null, -10])).toEqual([5, 0, -5]);
    expect(matchGains([-20])).toEqual([0]);
    expect(matchGains([-20, -Infinity, -18])).toEqual([1, 0, -1]);
  });
});

describe("createTimeline", () => {
  it("matches the BS.1770 meter's short-term loudness each second", () => {
    const sr = 48000;
    const x = new Float32Array(sr * 8);
    x.set(sine(1000, sr, 4, 0.5), 0);
    x.set(noise(sr * 4, 0.05, 3), sr * 4);
    const ch = [x, x.slice()];
    const tl = createTimeline(sr, 2, 1);
    const meter = createLoudnessMeter(sr, 2);
    const expected: number[] = [];
    for (let s = 0; s < 8; s++) {
      const chunk = ch.map((c) => c.subarray(s * sr, (s + 1) * sr));
      tl.push(chunk);
      meter.push(chunk);
      expected.push(meter.shortTerm());
    }
    const got = tl.values();
    expect(got.length).toBe(8);
    got.forEach((v, i) => expect(v).toBeCloseTo(expected[i], 6));
  });

  it("gives the same values whatever the chunk size", () => {
    const sr = 44100;
    const x = sine(440, sr, 5, 0.3);
    const a = createTimeline(sr, 1, 1);
    a.push([x]);
    const b = createTimeline(sr, 1, 1);
    for (let i = 0; i < x.length; i += 777) b.push([x.subarray(i, i + 777)]);
    expect(b.values()).toEqual(a.values());
    expect(a.values().length).toBe(5);
  });

  it("reports silence as −Infinity", () => {
    const t = createTimeline(48000, 1, 1);
    t.push([new Float32Array(48000)]);
    expect(t.values()).toEqual([-Infinity]);
  });
});

describe("platformGain", () => {
  const spotify = PLATFORM_TARGETS.find((p) => p.name === "Spotify")!;
  const youtube = PLATFORM_TARGETS.find((p) => p.name === "YouTube")!;
  const ebu = PLATFORM_TARGETS.find((p) => p.name.startsWith("Broadcast"))!;

  it("turns a loud master down everywhere", () => {
    expect(platformGain(spotify, -9, -0.2).gainDb).toBeCloseTo(-5);
    expect(platformGain(youtube, -9, -0.2).gainDb).toBeCloseTo(-5);
  });

  it("YouTube never turns a quiet file up", () => {
    expect(platformGain(youtube, -20, -6).gainDb).toBe(0);
  });

  it("Spotify raises a quiet file only as far as the peak allows", () => {
    expect(platformGain(spotify, -20, -10)).toEqual({ gainDb: 6, limitedByPeak: false, needsLimiter: false });
    const g = platformGain(spotify, -20, -3);
    expect(g.gainDb).toBeCloseTo(2);
    expect(g.limitedByPeak).toBe(true);
  });

  it("delivery specs apply the full gain and flag a needed limiter", () => {
    expect(platformGain(ebu, -18, -2)).toEqual({ gainDb: -5, limitedByPeak: false, needsLimiter: false });
    expect(platformGain(ebu, -30, -4).needsLimiter).toBe(true);
    expect(platformGain(ebu, -Infinity, -Infinity).gainDb).toBe(0);
  });
});

describe("misc", () => {
  it("uniqueNames", () => {
    expect(uniqueNames(["a.mp3", "b.mp3", "A.mp3", "a.mp3"])).toEqual(["a.mp3", "b.mp3", "A (2).mp3", "a (3).mp3"]);
  });
  it("tapeSemitones", () => {
    expect(tapeSemitones(2)).toBeCloseTo(12);
    expect(tapeSemitones(0.5)).toBeCloseTo(-12);
  });
});
