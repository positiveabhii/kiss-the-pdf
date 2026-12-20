import { describe, expect, it } from "vitest";
import type { MediaAsset, MediaClip } from "./model";
import { projectDuration } from "./model";
import { orientation, cropBox, cutOutProject, evenCanvas, keepSpans, mergeProject, musicProject, speedProject } from "./quick";

const vid = (id: string, duration: number, width = 1280, height = 720, fps = 30): MediaAsset => ({ id, kind: "video", name: `${id}.mp4`, duration, width, height, hasAudio: true, size: 1000, fps });
const music: MediaAsset = { id: "m", kind: "audio", name: "m.mp3", duration: 8, width: 0, height: 0, hasAudio: true, size: 10 };

describe("quick projects", () => {
  it("evenCanvas keeps even sizes and limits the short side", () => {
    expect(evenCanvas(1281, 721)).toEqual({ width: 1282, height: 722 });
    expect(evenCanvas(3840, 2160, 1080)).toEqual({ width: 1920, height: 1080 });
    expect(evenCanvas(1080, 1920, 720)).toEqual({ width: 720, height: 1280 });
  });

  it("merges clips back to back, with transitions overlapping", () => {
    const p = mergeProject([vid("a", 4), vid("b", 6, 1920, 1080)]);
    expect(p.canvas).toMatchObject({ width: 1280, height: 720, fps: 30 });
    expect(projectDuration(p)).toBeCloseTo(10);
    const t = mergeProject([vid("a", 4), vid("b", 6)], { transition: "crossfade", transitionDuration: 1 });
    expect(projectDuration(t)).toBeCloseTo(9);
  });

  it("speeds a clip up and keeps the source span", () => {
    const p = speedProject(vid("a", 10), 2);
    const c = p.clips[0] as MediaClip;
    expect(c.duration).toBeCloseTo(5);
    expect(c.speed).toBe(2);
    const r = speedProject(vid("a", 10), 0.5, true, { start: 2, end: 4 });
    expect((r.clips[0] as MediaClip).in).toBe(2);
    expect(projectDuration(r)).toBeCloseTo(4);
  });

  it("puts music under the whole video", () => {
    const p = musicProject(vid("a", 20), music, { musicVolume: 0.5, originalVolume: 0, at: 2, musicIn: 1, loop: true, fadeIn: 1, fadeOut: 2 });
    const m = p.clips.find((c) => c.trackId === "t-audio") as MediaClip;
    expect(m.start).toBe(2);
    expect(m.duration).toBeCloseTo(18);
    expect(m.loop).toBe(true);
    expect((p.clips.find((c) => c.trackId === "t-main") as MediaClip).muted).toBe(true);
    const once = musicProject(vid("a", 20), music, { musicVolume: 0.5, originalVolume: 1, at: 0, musicIn: 0, loop: false, fadeIn: 0, fadeOut: 0 });
    expect(once.clips.find((c) => c.trackId === "t-audio")!.duration).toBeCloseTo(8);
    expect(projectDuration(once)).toBeCloseTo(20);
  });

  it("crop boxes are even and inside the frame", () => {
    const b = cropBox(1920, 1080, [9, 16]);
    expect(b.height).toBe(1080);
    expect(b.width % 2).toBe(0);
    expect(b.width).toBeLessThanOrEqual(608);
    expect(b.left + b.width).toBeLessThanOrEqual(1920);
    expect(cropBox(1920, 1080, [9, 16], 0).left).toBe(0);
    expect(cropBox(1920, 1080, [9, 16], 1).left + b.width).toBe(1920);
    expect(cropBox(1920, 1080, null)).toEqual({ left: 0, top: 0, width: 1920, height: 1080 });
    const z = cropBox(1920, 1080, [1, 1], 0.5, 0.5, 2);
    expect(z).toEqual({ left: 690, top: 270, width: 540, height: 540 });
  });

  it("cutting out the middle keeps both sides", () => {
    expect(keepSpans(10, { start: 3, end: 5 })).toEqual([
      { start: 0, end: 3 },
      { start: 5, end: 10 },
    ]);
    expect(keepSpans(10, { start: 0, end: 5 })).toEqual([{ start: 5, end: 10 }]);
    const p = cutOutProject(vid("a", 10), { start: 3, end: 5 });
    expect(projectDuration(p)).toBeCloseTo(8);
    expect((p.clips[1] as MediaClip).in).toBe(5);
  });

  it("folds a vertical flip into a half turn and a mirror", () => {
    expect(orientation(90, false, false)).toEqual({ rotate: 90, flip: false });
    expect(orientation(0, false, true)).toEqual({ rotate: 180, flip: true });
    expect(orientation(270, true, true)).toEqual({ rotate: 90, flip: false });
  });
});
