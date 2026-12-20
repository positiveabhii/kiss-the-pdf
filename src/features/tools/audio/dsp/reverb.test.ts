import { describe, expect, it } from "vitest";
import { generateImpulseResponse, REVERB_PRESETS } from "./reverb";

const SR = 48000;
const energy = (x: Float32Array, a: number, b: number) => {
  let s = 0;
  for (let i = a; i < b; i++) s += x[i] * x[i];
  return s;
};

describe("generateImpulseResponse", () => {
  it("is deterministic for a seed and differs across seeds", () => {
    const a = generateImpulseResponse(SR, { seed: 7 });
    const b = generateImpulseResponse(SR, { seed: 7 });
    const c = generateImpulseResponse(SR, { seed: 8 });
    expect(a[0]).toEqual(b[0]);
    expect(a[1]).toEqual(b[1]);
    expect(a[0]).not.toEqual(c[0]);
  });

  it("has the right length, pre-delay, energy and decay", () => {
    const [l, r] = generateImpulseResponse(SR, { seconds: 1, preDelayMs: 10 });
    expect(l.length).toBe(SR + 480);
    for (let i = 0; i < 480; i++) expect(l[i]).toBe(0);
    expect((energy(l, 0, l.length) + energy(r, 0, r.length)) / 2).toBeCloseTo(1, 3);
    const n = l.length;
    const first = energy(l, 480, 480 + n / 10);
    const last = energy(l, n - n / 10, n);
    expect(last / first).toBeLessThan(1e-4);
  });

  it("width 0 gives identical channels, width 1 decorrelated ones", () => {
    const [l0, r0] = generateImpulseResponse(SR, { stereoWidth: 0 });
    expect(l0).toEqual(r0);
    const [l, r] = generateImpulseResponse(SR, { stereoWidth: 1 });
    let c = 0;
    for (let i = 0; i < l.length; i++) c += l[i] * r[i];
    expect(Math.abs(c)).toBeLessThan(0.3);
  });

  it("presets produce valid IRs", () => {
    expect(REVERB_PRESETS.map((p) => p.id)).toEqual(["room", "studio", "hall", "plate"]);
    for (const p of REVERB_PRESETS) {
      const ir = generateImpulseResponse(SR, p.params);
      expect(ir).toHaveLength(2);
      expect(ir[0].every(Number.isFinite)).toBe(true);
    }
  });
});
