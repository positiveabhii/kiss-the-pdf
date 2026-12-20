import { describe, expect, it } from "vitest";
import { addClip, addTextClip, createProject, mainTrack, setTransition, trackClips, updateTrack, type MediaAsset, type MediaClip, type Project } from "./model";
import { clipGain, cueAt, fadeFactor, frameLayers, gainEnvelope, type MediaLayer } from "./compose";

const video = (id: string, duration: number): MediaAsset => ({ id, kind: "video", name: id, duration, width: 1280, height: 720, hasAudio: true, size: 1 });

function two(type: "crossfade" | "dip-black" | "wipe-left" | "slide-left" = "crossfade"): { p: Project; a: MediaClip; b: MediaClip } {
  let p = createProject();
  p = addClip(p, video("a", 10)).project;
  p = addClip(p, video("b", 10)).project;
  const [, b0] = trackClips(p, mainTrack(p).id);
  p = setTransition(p, b0.id, { type, duration: 2 });
  const [a, b] = trackClips(p, mainTrack(p).id) as MediaClip[];
  return { p, a, b };
}

describe("frame layers", () => {
  it("fades", () => {
    expect(fadeFactor(0, 10, 2, 2, 1)).toBe(0.5);
    expect(fadeFactor(0, 10, 2, 2, 9.5)).toBe(0.25);
    expect(fadeFactor(0, 10, 0, 0, 5)).toBe(1);
  });

  it("shows one clip with the right source time", () => {
    const { p } = two();
    const l = frameLayers(p, 3) as MediaLayer[];
    expect(l).toHaveLength(1);
    expect(l[0].srcTime).toBe(3);
  });

  it("crossfades two clips", () => {
    const { p, b } = two();
    expect(b.start).toBe(8);
    const l = frameLayers(p, 9) as MediaLayer[];
    expect(l.map((x) => x.asset.id)).toEqual(["a", "b"]);
    expect(l[1].opacity).toBeCloseTo(0.5);
    expect(l[1].srcTime).toBeCloseTo(1);
  });

  it("dips to black", () => {
    const { p } = two("dip-black");
    const early = frameLayers(p, 8.5);
    expect(early[0].kind).toBe("media");
    expect(early[1]).toEqual({ kind: "fill", color: "#000000", opacity: 0.5 });
    const late = frameLayers(p, 9.5);
    expect((late[0] as MediaLayer).asset.id).toBe("b");
    expect((late[1] as { opacity: number }).opacity).toBeCloseTo(0.5);
  });

  it("wipes and slides", () => {
    const w = frameLayers(two("wipe-left").p, 9) as MediaLayer[];
    expect(w[1].clipX).toEqual([0.5, 1]);
    const s = frameLayers(two("slide-left").p, 9) as MediaLayer[];
    expect(s[0].offsetX).toBeCloseTo(-0.5);
    expect(s[1].offsetX).toBeCloseTo(0.5);
  });

  it("stacks tracks bottom-up with captions on top", () => {
    let { p } = two();
    p = addTextClip(p, "Title", 0).project;
    p = { ...p, captions: { ...p.captions, cues: [{ id: "q", start: 0, end: 2, text: "Hi" }] } };
    const l = frameLayers(p, 1);
    expect(l.map((x) => x.kind)).toEqual(["media", "text", "text"]);
    expect(frameLayers(p, 1, { captions: false })).toHaveLength(2);
    expect(cueAt(p.captions, 2)).toBeUndefined();
    const hidden = updateTrack(p, "t-text", { hidden: true });
    expect(frameLayers(hidden, 1).filter((x) => x.kind === "text")).toHaveLength(1);
  });
});

describe("audio gain", () => {
  it("crossfades sound under a transition", () => {
    const { p, a, b } = two("dip-black");
    expect(clipGain(p, a, 5)).toBe(1);
    expect(clipGain(p, a, 9)).toBeCloseTo(0.5);
    expect(clipGain(p, b, 9)).toBeCloseTo(0.5);
    expect(clipGain(p, b, 11)).toBe(1);
  });

  it("respects mute, volume and track volume", () => {
    const { p, a } = two();
    expect(clipGain(p, { ...a, muted: true }, 5)).toBe(0);
    expect(clipGain(p, { ...a, volume: 0.5 }, 5)).toBe(0.5);
    expect(clipGain(updateTrack(p, "t-main", { volume: 0.5 }), { ...a, volume: 2 }, 5)).toBe(1);
    expect(clipGain(updateTrack(p, "t-main", { muted: true }), a, 5)).toBe(0);
    const silent = { ...p, assets: p.assets.map((x) => ({ ...x, hasAudio: false })) };
    expect(clipGain(silent, a, 5)).toBe(0);
  });

  it("builds an envelope with ramps", () => {
    const { p, a } = two();
    const env = gainEnvelope(p, { ...a, fadeIn: 1 }, 0.25);
    expect(env[0]).toEqual({ t: 0, g: 0 });
    expect(env.find((x) => x.t === 0.5)!.g).toBeCloseTo(0.5);
    expect(env.find((x) => x.t === 9)!.g).toBeCloseTo(0.5);
    expect(env[env.length - 1].t).toBe(10);
    expect(env[env.length - 1].g).toBeLessThan(0.01);
  });
});
