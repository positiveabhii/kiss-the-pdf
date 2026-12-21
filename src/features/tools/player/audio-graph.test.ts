import { describe, expect, it } from "vitest";
import { DEFAULT_FX, needsGraph, orbit, stereoMatrix } from "./audio-graph";

describe("stereoMatrix", () => {
  it("is the identity by default", () => {
    expect(stereoMatrix(1, 0, false)).toEqual([1, 0, 0, 1]);
  });
  it("mono mixes both channels equally", () => {
    expect(stereoMatrix(1, 0, true)).toEqual([0.5, 0.5, 0.5, 0.5]);
  });
  it("balance turns one side down, never up", () => {
    const [ll, , , rr] = stereoMatrix(1, 0.5, false);
    expect(ll).toBeCloseTo(0.5);
    expect(rr).toBe(1);
  });
  it("width 2 adds negative crossfeed (wider)", () => {
    const [ll, rl] = stereoMatrix(2, 0, false);
    expect(ll).toBe(1.5);
    expect(rl).toBe(-0.5);
  });
});

describe("orbit and needsGraph", () => {
  it("circles the listener", () => {
    const a = orbit(0, 8, 2);
    expect(a.x).toBeCloseTo(0);
    expect(a.z).toBeCloseTo(-2);
    const b = orbit(2, 8, 2);
    expect(b.x).toBeCloseTo(2);
  });
  it("only builds the chain when something is changed", () => {
    expect(needsGraph(DEFAULT_FX)).toBe(false);
    expect(needsGraph({ ...DEFAULT_FX, gain: 1.5 })).toBe(true);
    expect(needsGraph({ ...DEFAULT_FX, eightD: true })).toBe(true);
  });
});
