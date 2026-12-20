import { describe, expect, it } from "vitest";
import { checkJob, chooseCodecs, estimateSize, outputName, planForTargetSize, videoBitrate } from "./plan";

const all = { webcodecs: true, video: ["avc", "vp9", "vp8", "av1"] as const, audio: ["aac", "opus"] as const };
const support = (v: string[], a: string[], webcodecs = true) => ({ webcodecs, video: v, audio: a }) as Parameters<typeof chooseCodecs>[1];

describe("codec choice", () => {
  it("prefers H.264 + AAC for MP4 and VP9 + Opus for WebM", () => {
    expect(chooseCodecs("mp4", { ...all, video: [...all.video], audio: [...all.audio] }, true)).toEqual({ video: "avc", audio: "aac", notes: [] });
    expect(chooseCodecs("webm", { ...all, video: [...all.video], audio: [...all.audio] }, true)).toEqual({ video: "vp9", audio: "opus", notes: [] });
  });

  it("explains fallbacks", () => {
    const noAac = chooseCodecs("mp4", support(["avc"], ["opus"]), true);
    expect(noAac.audio).toBe("opus");
    expect(noAac.notes[0]).toMatch(/AAC audio isn't available/);
    const noAvc = chooseCodecs("mp4", support(["vp9"], ["opus"]), true);
    expect(noAvc.video).toBe("vp9");
    expect(chooseCodecs("webm", support(["avc"], ["aac"]), true).video).toBeNull();
    expect(chooseCodecs("mp4", support([], [], false), true).notes[0]).toMatch(/WebCodecs/);
    expect(chooseCodecs("mp4", support(["avc"], []), false)).toEqual({ video: "avc", audio: null, notes: [] });
  });
});

describe("bitrates and size", () => {
  it("scales with pixels and codec", () => {
    const hd = videoBitrate(1920, 1080, 30, "medium");
    expect(hd).toBeGreaterThan(4_000_000);
    expect(hd).toBeLessThan(6_000_000);
    expect(videoBitrate(1920, 1080, 30, "medium", "av1")).toBeLessThan(hd);
    expect(videoBitrate(1280, 720, 30, "high")).toBeLessThan(videoBitrate(1920, 1080, 30, "high"));
  });

  it("estimates size", () => {
    expect(estimateSize(60, 1_000_000, 128_000)).toBe(Math.round((1_128_000 * 60 * 1.02) / 8));
  });

  it("plans for a target size", () => {
    const p = planForTargetSize(25 * 1024 * 1024, 120, 1920, 1080, 30);
    const total = estimateSize(120, p.videoBitrate, p.audioBitrate);
    expect(total).toBeLessThanOrEqual(25 * 1024 * 1024);
    expect(total).toBeGreaterThan(22 * 1024 * 1024);
    expect(p.shortSide).toBeLessThanOrEqual(1080);
    expect(p.feasible).toBe(true);
    const tiny = planForTargetSize(100 * 1024, 600, 1920, 1080, 30);
    expect(tiny.feasible).toBe(false);
    expect(tiny.note).toMatch(/can't be made that small/);
  });
});

describe("job checks", () => {
  it("refuses beyond 4K and warns on memory", () => {
    expect(checkJob({ width: 7680, height: 4320, fps: 30, duration: 10, outputBytes: 1e6, hasAudio: false }).error).toMatch(/4K/);
    const big = checkJob({ width: 1920, height: 1080, fps: 30, duration: 3600, outputBytes: 5e9, hasAudio: true, deviceMemory: 8 });
    expect(big.error).toMatch(/GB of memory/);
    const ok = checkJob({ width: 1280, height: 720, fps: 30, duration: 60, outputBytes: 3e7, hasAudio: true });
    expect(ok.error).toBeUndefined();
    expect(ok.warnings).toEqual([]);
    expect(checkJob({ width: 3840, height: 2160, fps: 30, duration: 30, outputBytes: 1e8, hasAudio: true, mobile: true }).warnings.join(" ")).toMatch(/Phones/);
  });

  it("names outputs", () => {
    expect(outputName("my clip.mov", "trimmed", "mp4")).toBe("my clip-trimmed.mp4");
    expect(outputName("a/b.mp4", "", "webm")).toBe("a-b.webm");
  });
});
