import { describe, expect, it } from "vitest";
import {
  abWrap, clampSpeed, EMPTY_TAP, feedTap, formatTime, keyAction, loadResume, nextAb, resolutionLabel, resumeKey, saveResume, stepSpeed, tapZone, type KeyValueStore,
} from "./logic";
import { applyTranslation, batchCues, numberedLines, parseTranslatedLines } from "./translate";

describe("resolutionLabel", () => {
  it("labels by the picture's real size, portrait too", () => {
    expect(resolutionLabel(3840, 2160)).toBe("4K (2160p)");
    expect(resolutionLabel(2560, 1440)).toBe("2K (1440p)");
    expect(resolutionLabel(1920, 1080)).toBe("Full HD (1080p)");
    expect(resolutionLabel(1080, 1920)).toBe("Full HD (1080p)");
    expect(resolutionLabel(1280, 720)).toBe("HD (720p)");
    expect(resolutionLabel(640, 360)).toBe("360p");
    expect(resolutionLabel(0, 0)).toBe("");
  });
});

describe("speed", () => {
  it("clamps to 0.1–16 in 0.05 steps", () => {
    expect(clampSpeed(20)).toBe(16);
    expect(clampSpeed(0)).toBe(0.1);
    expect(clampSpeed(1.234)).toBe(1.25);
    expect(clampSpeed(NaN)).toBe(1);
  });
  it("steps through presets", () => {
    expect(stepSpeed(1, 1)).toBe(1.25);
    expect(stepSpeed(1, -1)).toBe(0.75);
    expect(stepSpeed(16, 1)).toBe(16);
    expect(stepSpeed(1.1, -1)).toBe(1);
  });
});

describe("taps", () => {
  it("splits the width into thirds", () => {
    expect(tapZone(10, 300)).toBe("back");
    expect(tapZone(150, 300)).toBe("center");
    expect(tapZone(290, 300)).toBe("forward");
  });
  it("first tap is pending, second seeks, more taps keep adding", () => {
    let r = feedTap(EMPTY_TAP, "forward", 1000, 10);
    expect(r.kind).toBe("pending");
    r = feedTap(r.state, "forward", 1200, 10);
    expect(r).toMatchObject({ kind: "seek", delta: 10, state: { total: 10 } });
    r = feedTap(r.state, "forward", 1700, 10);
    expect(r).toMatchObject({ kind: "seek", delta: 10, state: { total: 20 } });
    r = feedTap(r.state, "forward", 3000, 10);
    expect(r.kind).toBe("pending");
  });
  it("back zone seeks backwards; centre double tap is full screen", () => {
    const a = feedTap(EMPTY_TAP, "back", 0, 30);
    expect(feedTap(a.state, "back", 100, 30)).toMatchObject({ kind: "seek", delta: -30 });
    const c = feedTap(EMPTY_TAP, "center", 0, 10);
    expect(feedTap(c.state, "center", 100, 10).kind).toBe("fullscreen");
  });
  it("a tap in another zone starts over", () => {
    const a = feedTap(EMPTY_TAP, "back", 0, 10);
    expect(feedTap(a.state, "forward", 100, 10).kind).toBe("pending");
  });
});

describe("A-B loop", () => {
  it("sets A, then B (swapped if earlier), then clears", () => {
    let l = nextAb({ a: null, b: null }, 20);
    expect(l).toEqual({ a: 20, b: null });
    l = nextAb(l, 10);
    expect(l).toEqual({ a: 10, b: 20 });
    expect(abWrap(l, 20.1)).toBe(10);
    expect(abWrap(l, 15)).toBeNull();
    expect(nextAb(l, 30)).toEqual({ a: null, b: null });
  });
});

describe("formatTime", () => {
  it("formats minutes and hours", () => {
    expect(formatTime(75)).toBe("1:15");
    expect(formatTime(3725)).toBe("1:02:05");
    expect(formatTime(-1)).toBe("0:00");
  });
});

describe("keyAction", () => {
  it("maps YouTube-style keys", () => {
    expect(keyAction({ key: "k" })).toEqual({ kind: "toggle-play" });
    expect(keyAction({ key: " " })).toEqual({ kind: "toggle-play" });
    expect(keyAction({ key: "J" })).toEqual({ kind: "seek-skip", dir: -1 });
    expect(keyAction({ key: "ArrowRight" })).toEqual({ kind: "seek", by: 5 });
    expect(keyAction({ key: "7" })).toEqual({ kind: "seek-percent", pct: 70 });
    expect(keyAction({ key: ">", shiftKey: true })).toEqual({ kind: "speed", dir: 1 });
    expect(keyAction({ key: "?", shiftKey: true })).toEqual({ kind: "help" });
    expect(keyAction({ key: "N", shiftKey: true })).toEqual({ kind: "next" });
  });
  it("leaves browser shortcuts alone", () => {
    expect(keyAction({ key: "f", metaKey: true })).toBeNull();
    expect(keyAction({ key: "r", ctrlKey: true })).toBeNull();
    expect(keyAction({ key: "x" })).toBeNull();
  });
});

describe("resume", () => {
  const mem = (): KeyValueStore => {
    const m = new Map<string, string>();
    return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v) };
  };
  it("saves and loads a mid-video position", () => {
    const s = mem();
    const key = resumeKey("a.mp4", 100, 600);
    saveResume(s, key, 125.37, 600);
    expect(loadResume(s, key, 600)).toBe(125.4);
  });
  it("forgets positions at the very start or end", () => {
    const s = mem();
    const key = resumeKey("a.mp4", 100, 600);
    saveResume(s, key, 300, 600);
    saveResume(s, key, 595, 600);
    expect(loadResume(s, key, 600)).toBeNull();
  });
  it("survives corrupt storage", () => {
    const s: KeyValueStore = { getItem: () => "{not json", setItem: () => {} };
    expect(loadResume(s, "x", 100)).toBeNull();
  });
});

describe("translation helpers", () => {
  const cues = Array.from({ length: 5 }, (_, i) => ({ id: String(i), start: i, end: i + 1, text: `Line ${i}\nsecond` }));
  it("batches by count and size", () => {
    expect(batchCues(cues, 2).map((b) => b.length)).toEqual([2, 2, 1]);
    expect(batchCues(cues, 100, 30).length).toBeGreaterThan(1);
  });
  it("numbers lines and parses them back with line breaks", () => {
    expect(numberedLines(cues.slice(0, 1))).toBe("1. Line 0 / second");
    expect(parseTranslatedLines(["1. Linea 0 / segunda"], 1)).toEqual(["Linea 0\nsegunda"]);
    expect(() => parseTranslatedLines(["a"], 2)).toThrow(/can't be matched/);
  });
  it("keeps the original timings", () => {
    const out = applyTranslation(cues.slice(0, 2), ["uno", "dos"]);
    expect(out).toEqual([
      { id: "0-tr", start: 0, end: 1, text: "uno" },
      { id: "1-tr", start: 1, end: 2, text: "dos" },
    ]);
  });
});
