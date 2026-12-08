// Copied from kissthepdf-web/src/features/tools/everyday/audio-core.test.ts by scripts/sync-from-web.mjs (source sha256 71f4547c3958).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
import { describe, expect, it } from "vitest";
import { defaultAccents, fillNoise, nearestNote, newNoiseState, noteFrequency, rms, secondsPerBeat, tapTempo, tempoName } from "./audio-core";
import { countdownLabel, hmsToMs, nextPhase } from "./timer-core";

function seeded(seed: number) {
  let a = seed;
  return () => {
    a = (a * 1664525 + 1013904223) >>> 0;
    return a / 2 ** 32;
  };
}

/** Energy of the first difference: high for bright (white) noise, low for dark (brown) noise. */
function brightness(buf: Float32Array): number {
  let s = 0;
  for (let i = 1; i < buf.length; i++) s += (buf[i] - buf[i - 1]) ** 2;
  return s / (buf.length - 1) / rms(buf) ** 2;
}

describe("noise", () => {
  it("produces bounded noise that gets darker from white to pink to brown", () => {
    const b = { white: 0, pink: 0, brown: 0 } as Record<"white" | "pink" | "brown", number>;
    for (const c of ["white", "pink", "brown"] as const) {
      const out = new Float32Array(44100);
      fillNoise(c, out, newNoiseState(), seeded(42));
      expect(Math.max(...out.map(Math.abs))).toBeLessThan(1);
      expect(rms(out)).toBeGreaterThan(0.05);
      b[c] = brightness(out);
    }
    expect(b.white).toBeGreaterThan(b.pink);
    expect(b.pink).toBeGreaterThan(b.brown);
  });
});

describe("metronome maths", () => {
  it("taps a tempo", () => {
    expect(tapTempo([0, 500, 1000, 1500])).toBe(120);
    expect(tapTempo([0, 500, 5000, 5600, 6200])).toBe(100);
    expect(tapTempo([0])).toBeNull();
  });
  it("converts tempo", () => {
    expect(secondsPerBeat(120)).toBe(0.5);
    expect(secondsPerBeat(120, 8)).toBe(0.25);
    expect(tempoName(120)).toBe("Allegro");
  });
  it("accents compound metres", () => {
    expect(defaultAccents(4, 4)).toEqual([2, 1, 1, 1]);
    expect(defaultAccents(6, 8)).toEqual([2, 1, 1, 2, 1, 1]);
  });
  it("knows notes", () => {
    expect(noteFrequency("A4")).toBe(440);
    expect(noteFrequency("C4")).toBeCloseTo(261.63, 2);
    expect(nearestNote(445)).toEqual({ name: "A4", cents: 20 });
  });
});

describe("timers", () => {
  it("cycles pomodoro phases", () => {
    const s = { focus: 25, short: 5, long: 15, longEvery: 4 };
    expect(nextPhase("focus", 1, s)).toBe("short");
    expect(nextPhase("focus", 4, s)).toBe("long");
    expect(nextPhase("short", 1, s)).toBe("focus");
  });
  it("formats countdowns", () => {
    expect(countdownLabel(200)).toBe("00:01");
    expect(countdownLabel(3_723_000)).toBe("1:02:03");
    expect(hmsToMs(0, 1, 30)).toBe(90_000);
  });
});
