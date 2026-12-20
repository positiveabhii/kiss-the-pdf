import { describe, expect, it } from "vitest";
import { createLimiter, limit } from "./limiter";
import { measureLoudness } from "./loudness";
import { noise, peak, sine } from "./test-utils";

const SR = 48000;
const ceil = (d: number) => Math.pow(10, d / 20);

describe("limit", () => {
  it("never exceeds the ceiling on loud random noise", () => {
    const x = [noise(SR * 2, 1.5, 1), noise(SR * 2, 0.8, 2)];
    limit(x, SR, { ceilingDb: -1, truePeak: false });
    expect(Math.max(peak(x[0]), peak(x[1]))).toBeLessThanOrEqual(ceil(-1));
  });

  it("never exceeds the ceiling on a full-scale square", () => {
    const x = new Float32Array(SR);
    for (let i = 0; i < x.length; i++) x[i] = Math.floor(i / 100) % 2 ? 1 : -1;
    const y = x.slice();
    limit([x], SR, { ceilingDb: -3, truePeak: false });
    expect(peak(x)).toBeLessThanOrEqual(ceil(-3));
    expect(peak(x, SR / 2)).toBeGreaterThan(ceil(-3.1));
    // true-peak mode also reacts to the square's inter-sample overshoot
    limit([y], SR, { ceilingDb: -3, truePeak: true });
    expect(peak(y)).toBeLessThanOrEqual(ceil(-3));
    expect(measureLoudness([y], SR).truePeakDb).toBeLessThan(-2.8);
  });

  it("keeps the true peak close to the ceiling", () => {
    const x = [sine(11025, SR, 1, 2, 0.3), sine(9000, SR, 1, 1.5)];
    limit(x, SR, { ceilingDb: -1, truePeak: true });
    const r = measureLoudness(x, SR);
    expect(r.truePeakDb).toBeLessThan(-0.8);
    const y = noise(SR * 2, 1, 5);
    limit([y], SR, { ceilingDb: -1, truePeak: true });
    expect(measureLoudness([y], SR).truePeakDb).toBeLessThan(-0.8);
  });

  it("does not shift the signal (impulse stays put) and leaves quiet audio untouched", () => {
    const x = new Float32Array(4000);
    x[1234] = 0.5;
    x[3000] = 0.25;
    const ref = x.slice();
    limit([x], SR);
    for (let i = 0; i < x.length; i++) expect(x[i]).toBeCloseTo(ref[i], 7);
  });

  it("limits an impulse in place without moving it", () => {
    const x = new Float32Array(4000);
    x[1500] = 1;
    limit([x], SR, { ceilingDb: -6, truePeak: false });
    expect(x[1500]).toBeCloseTo(ceil(-6), 6);
    let maxIdx = 0;
    for (let i = 0; i < x.length; i++) if (Math.abs(x[i]) > Math.abs(x[maxIdx])) maxIdx = i;
    expect(maxIdx).toBe(1500);
  });
});

describe("createLimiter", () => {
  it("streams in chunks with the same result as the whole-buffer form", () => {
    const n = SR + 77;
    const src = [noise(n, 1, 9), noise(n, 0.7, 10)];
    const whole = src.map((c) => c.slice());
    limit(whole, SR);
    const lim = createLimiter(SR, 2);
    const outs: Float32Array[][] = [];
    for (let s = 0, size = 13; s < n; s += size, size = (size * 5 + 11) % 7000) {
      outs.push(lim.process(src.map((c) => c.subarray(s, Math.min(n, s + size)))));
    }
    outs.push(lim.flush());
    for (let c = 0; c < 2; c++) {
      const joined = new Float32Array(outs.reduce((s, o) => s + o[c].length, 0));
      let o = 0;
      for (const part of outs) {
        joined.set(part[c], o);
        o += part[c].length;
      }
      expect(joined.length).toBe(n);
      for (let i = 0; i < n; i++) if (joined[i] !== whole[c][i]) throw new Error(`mismatch at ${c}:${i}`);
    }
  });

  it("handles input shorter than the latency", () => {
    const lim = createLimiter(SR, 1);
    const a = lim.process([new Float32Array([0.1, 0.2, 0.3])]);
    expect(a[0].length).toBe(0);
    const b = lim.flush();
    expect(Array.from(b[0])).toEqual([0.1, 0.2, 0.3].map((v) => expect.closeTo(v, 6)));
  });
});
