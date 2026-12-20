import { existsSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { LIBRARY_SOUNDS, SOUND_CATEGORIES, formatSoundDuration, getSound, searchSounds } from "./manifest";

const publicDir = join(process.cwd(), "public");

describe("sound library manifest", () => {
  it("has a reasonable number of sounds of both kinds", () => {
    const sfx = LIBRARY_SOUNDS.filter((s) => s.kind === "sfx");
    const music = LIBRARY_SOUNDS.filter((s) => s.kind === "music");
    expect(sfx.length).toBeGreaterThanOrEqual(50);
    expect(music.length).toBeGreaterThanOrEqual(12);
  });

  it("has unique ids", () => {
    const ids = LIBRARY_SOUNDS.map((s) => s.id);
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
    for (const id of ids) expect(id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it("points every entry at a committed MP3 of the stated size", () => {
    for (const s of LIBRARY_SOUNDS) {
      expect(s.file).toBe(`/audio/library/${s.kind === "music" ? "music" : "sfx"}/${s.id}.mp3`);
      const path = join(publicDir, s.file);
      expect(existsSync(path), s.file).toBe(true);
      expect(statSync(path).size, s.file).toBe(s.bytes);
      const head = readFileSync(path).subarray(0, 3);
      // ID3 tag or an MPEG frame sync
      expect(head.toString("latin1") === "ID3" || (head[0] === 0xff && (head[1] & 0xe0) === 0xe0), s.file).toBe(true);
    }
  });

  it("marks every sound as original and CC0, with the licence file next to them", () => {
    for (const s of LIBRARY_SOUNDS) {
      expect(s.license).toBe("CC0-1.0");
      expect(s.origin).toBe("original");
    }
    const licence = readFileSync(join(publicDir, "audio/library/LICENSE.txt"), "utf8");
    expect(licence).toContain("CC0 1.0");
  });

  it("uses known categories that match the kind, and sensible metadata", () => {
    for (const s of LIBRARY_SOUNDS) {
      const cat = SOUND_CATEGORIES.find((c) => c.id === s.category);
      expect(cat, s.id).toBeDefined();
      expect(cat!.kind, s.id).toBe(s.kind);
      expect(s.name.trim().length).toBeGreaterThan(2);
      expect(s.tags.length, s.id).toBeGreaterThanOrEqual(3);
      expect(s.durationSec).toBeGreaterThan(0);
      if (s.kind === "music") expect(s.bpm, s.id).toBeGreaterThan(0);
      if (s.kind === "sfx" && !s.loop) expect(s.durationSec, s.id).toBeLessThanOrEqual(8.1);
      if (s.loop) expect(s.durationSec, s.id).toBeGreaterThanOrEqual(20);
    }
    for (const c of SOUND_CATEGORIES) expect(LIBRARY_SOUNDS.some((s) => s.category === c.id), c.id).toBe(true);
  });

  it("keeps the library small enough to host", () => {
    const total = LIBRARY_SOUNDS.reduce((a, s) => a + s.bytes, 0);
    expect(total).toBeLessThan(10 * 1024 * 1024);
  });
});

describe("searchSounds", () => {
  it("returns everything for an empty query, filtered by kind and category", () => {
    expect(searchSounds("")).toHaveLength(LIBRARY_SOUNDS.length);
    expect(searchSounds("  ", { kind: "music" }).every((s) => s.kind === "music")).toBe(true);
    const game = searchSounds("", { category: "game" });
    expect(game.length).toBeGreaterThan(0);
    expect(game.every((s) => s.category === "game")).toBe(true);
    expect(searchSounds("", { category: "all", kind: "sfx" }).every((s) => s.kind === "sfx")).toBe(true);
  });

  it("finds sounds by tag, name and prefix", () => {
    const whoosh = searchSounds("whoosh");
    expect(whoosh.length).toBeGreaterThanOrEqual(3);
    expect(whoosh.every((s) => s.tags.includes("whoosh") || s.name.toLowerCase().includes("whoosh"))).toBe(true);
    expect(searchSounds("coin")[0].id).toBe("coin");
    expect(searchSounds("lof").some((s) => s.id === "lofi-sunday-morning")).toBe(true);
    expect(searchSounds("Ukulele")[0].id).toBe("happy-ukulele");
  });

  it("requires every word to match and ignores a plural s", () => {
    const r = searchSounds("rain loop");
    expect(r.map((s) => s.id)).toContain("rain-loop");
    expect(r.every((s) => s.loop)).toBe(true);
    expect(searchSounds("risers").some((s) => s.id === "riser-4s")).toBe(true);
    expect(searchSounds("zzzz-nothing")).toEqual([]);
    expect(searchSounds("whoosh", { kind: "music" })).toEqual([]);
  });

  it("looks up by id and formats durations", () => {
    expect(getSound("coin")?.kind).toBe("sfx");
    expect(getSound("missing")).toBeUndefined();
    expect(formatSoundDuration(0.04)).toBe("0.04 s");
    expect(formatSoundDuration(0.25)).toBe("0.3 s");
    expect(formatSoundDuration(24.6)).toBe("0:25");
    expect(formatSoundDuration(65)).toBe("1:05");
  });
});
