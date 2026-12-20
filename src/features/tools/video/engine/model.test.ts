import { describe, expect, it } from "vitest";
import {
  addClip,
  addTextClip,
  clipById,
  createProject,
  deleteClip,
  duplicateClip,
  mainTrack,
  moveClip,
  nextEdit,
  projectDuration,
  removeRange,
  reorderMain,
  setSpeed,
  setTransition,
  sourceTime,
  splitClip,
  trackClips,
  trimEnd,
  trimStart,
  isProject,
  type MediaAsset,
  type MediaClip,
  type Project,
} from "./model";

const video = (id: string, duration: number): MediaAsset => ({ id, kind: "video", name: `${id}.mp4`, duration, width: 1920, height: 1080, hasAudio: true, size: 1 });
const music: MediaAsset = { id: "m", kind: "audio", name: "m.mp3", duration: 30, width: 0, height: 0, hasAudio: true, size: 1 };
const logo: MediaAsset = { id: "l", kind: "image", name: "logo.png", duration: 0, width: 200, height: 200, hasAudio: false, size: 1 };

function three(): { p: Project; ids: string[] } {
  let p = createProject();
  const ids: string[] = [];
  for (const [id, d] of [["a", 10], ["b", 5], ["c", 8]] as const) {
    const r = addClip(p, video(id, d));
    p = r.project;
    ids.push(r.clip.id);
  }
  return { p, ids };
}

const starts = (p: Project) => trackClips(p, mainTrack(p).id).map((c) => [c.start, c.duration]);

describe("project model", () => {
  it("lays the main track end to end", () => {
    const { p } = three();
    expect(starts(p)).toEqual([[0, 10], [10, 5], [15, 8]]);
    expect(projectDuration(p)).toBe(23);
    expect(isProject(p)).toBe(true);
    expect(isProject({})).toBe(false);
  });

  it("inserts at an index", () => {
    const { p } = three();
    const r = addClip(p, video("d", 2), { index: 1 });
    expect(trackClips(r.project, mainTrack(p).id).map((c) => (c as MediaClip).assetId)).toEqual(["a", "d", "b", "c"]);
    expect(starts(r.project)).toEqual([[0, 10], [10, 2], [12, 5], [17, 8]]);
  });

  it("splits a clip and keeps the source continuous", () => {
    const { p, ids } = three();
    const r = splitClip(p, ids[0], 4)!;
    const left = clipById(r.project, r.left) as MediaClip;
    const right = clipById(r.project, r.right) as MediaClip;
    expect([left.start, left.duration, left.in]).toEqual([0, 4, 0]);
    expect([right.start, right.duration, right.in]).toEqual([4, 6, 4]);
    expect(projectDuration(r.project)).toBe(23);
    expect(splitClip(p, ids[0], 0)).toBeNull();
    expect(splitClip(p, ids[0], 10)).toBeNull();
  });

  it("splits with speed applied", () => {
    const { p, ids } = three();
    const fast = setSpeed(p, ids[0], 2);
    expect((clipById(fast, ids[0]) as MediaClip).duration).toBe(5);
    expect(starts(fast)[1]).toEqual([5, 5]);
    const r = splitClip(fast, ids[0], 2)!;
    expect((clipById(r.project, r.right) as MediaClip).in).toBe(4);
    expect(sourceTime(clipById(r.project, r.right) as MediaClip, 3)).toBe(6);
  });

  it("closes gaps on the main track and ripples other tracks on request", () => {
    const t = three();
    const ids = t.ids;
    let p = t.p;
    p = addTextClip(p, "Hello", 16).project;
    p = addClip(p, music, { at: 12 }).project;
    const plain = deleteClip(p, ids[1]);
    expect(starts(plain)).toEqual([[0, 10], [10, 8]]);
    expect(plain.clips.find((c) => c.type === "text")!.start).toBe(16);
    const rippled = deleteClip(p, ids[1], true);
    expect(rippled.clips.find((c) => c.type === "text")!.start).toBe(11);
    // The music started inside the deleted clip, so it stays put.
    expect(rippled.clips.find((c) => c.type === "media" && c.assetId === "m")!.start).toBe(12);
  });

  it("ripple deletes on a free track", () => {
    let p = createProject();
    p = addClip(p, music, { at: 0, clip: { duration: 5 } }).project;
    const b = addClip(p, music, { at: 8, clip: { duration: 5 } });
    p = b.project;
    const first = p.clips[0].id;
    expect(deleteClip(p, first, true).clips.find((c) => c.id === b.clip.id)!.start).toBe(3);
    expect(deleteClip(p, first, false).clips.find((c) => c.id === b.clip.id)!.start).toBe(8);
  });

  it("removes a range across tracks", () => {
    let { p } = three();
    p = addTextClip(p, "Title", 0, { duration: 23 }).project;
    const out = removeRange(p, 8, 12);
    expect(projectDuration(out)).toBe(19);
    expect(starts(out)).toEqual([[0, 8], [8, 3], [11, 8]]);
    const texts = out.clips.filter((c) => c.type === "text").map((c) => [c.start, c.duration]);
    expect(texts).toEqual([[0, 8], [8, 11]]);
  });

  it("reorders and duplicates", () => {
    const { p, ids } = three();
    const r = reorderMain(p, ids[2], 0);
    expect(trackClips(r, mainTrack(r).id).map((c) => (c as MediaClip).assetId)).toEqual(["c", "a", "b"]);
    const d = duplicateClip(p, ids[0])!;
    expect(trackClips(d.project, mainTrack(p).id).map((c) => (c as MediaClip).assetId)).toEqual(["a", "a", "b", "c"]);
    expect(projectDuration(d.project)).toBe(33);
  });

  it("moves main clips by position and free clips by time", () => {
    const { p, ids } = three();
    const moved = moveClip(p, ids[0], 14);
    expect(trackClips(moved, mainTrack(moved).id).map((c) => (c as MediaClip).assetId)).toEqual(["b", "a", "c"]);
    let q = addClip(p, logo, { trackId: "t-overlay", at: 2 }).project;
    const logoId = q.clips.find((c) => c.type === "media" && c.assetId === "l")!.id;
    q = moveClip(q, logoId, 7.5);
    expect(clipById(q, logoId)!.start).toBe(7.5);
    // An audio file can't go onto a picture track.
    const m = addClip(q, music, { at: 0 });
    expect(moveClip(m.project, m.clip.id, 0, "t-overlay")).toBe(m.project);
  });

  it("trims within the source", () => {
    const { p, ids } = three();
    const t = trimStart(p, ids[1], 12);
    const b = clipById(t, ids[1]) as MediaClip;
    expect([b.start, b.duration, b.in]).toEqual([10, 3, 2]);
    // Can't extend before the source start or past its end.
    const back = trimStart(t, ids[1], 0);
    expect((clipById(back, ids[1]) as MediaClip).in).toBe(0);
    expect((clipById(back, ids[1]) as MediaClip).duration).toBe(5);
    const long = trimEnd(p, ids[1], 100);
    expect((clipById(long, ids[1]) as MediaClip).duration).toBe(5);
    // Pictures can be stretched freely.
    const q = addClip(p, logo, { trackId: "t-overlay", at: 0 });
    expect(clipById(trimEnd(q.project, q.clip.id, 60), q.clip.id)!.duration).toBe(60);
  });

  it("overlaps clips for a transition and clamps its length", () => {
    const { p, ids } = three();
    const t = setTransition(p, ids[1], { type: "crossfade", duration: 1 });
    expect(starts(t)).toEqual([[0, 10], [9, 5], [14, 8]]);
    const big = setTransition(p, ids[1], { type: "crossfade", duration: 10 });
    expect((clipById(big, ids[1]) as MediaClip).transition!.duration).toBe(2.5);
    const none = setTransition(t, ids[1], null);
    expect(starts(none)[1]).toEqual([10, 5]);
    // The first clip can't have one.
    expect((clipById(setTransition(p, ids[0], { type: "crossfade", duration: 1 }), ids[0]) as MediaClip).transition).toBeUndefined();
  });

  it("loops audio and finds edit points", () => {
    let p = createProject();
    const r = addClip(p, music, { at: 0, clip: { loop: true, duration: 75 } });
    p = r.project;
    expect(sourceTime(r.clip, 31, music)).toBeCloseTo(1);
    const { p: q } = three();
    expect(nextEdit(q, 0, 1)).toBe(10);
    expect(nextEdit(q, 12, -1)).toBe(10);
    expect(nextEdit(q, 23, 1)).toBeNull();
  });
});
