import { describe, expect, it } from "vitest";
import { FFT, RealFFT, hann } from "./fft";
import { rng } from "./test-utils";

function naiveDft(re: Float64Array, im: Float64Array, inverse = false) {
  const n = re.length;
  const or = new Float64Array(n);
  const oi = new Float64Array(n);
  const sign = inverse ? 1 : -1;
  for (let k = 0; k < n; k++) {
    for (let t = 0; t < n; t++) {
      const a = (sign * 2 * Math.PI * k * t) / n;
      or[k] += re[t] * Math.cos(a) - im[t] * Math.sin(a);
      oi[k] += re[t] * Math.sin(a) + im[t] * Math.cos(a);
    }
  }
  return [or, oi];
}

describe("FFT", () => {
  it.each([1, 2, 8, 64, 256])("matches a naive DFT at size %i", (n) => {
    const r = rng(n);
    const re = Float64Array.from({ length: n }, () => r() - 0.5);
    const im = Float64Array.from({ length: n }, () => r() - 0.5);
    const [er, ei] = naiveDft(re, im);
    new FFT(n).transform(re, im);
    for (let k = 0; k < n; k++) {
      expect(re[k]).toBeCloseTo(er[k], 9);
      expect(im[k]).toBeCloseTo(ei[k], 9);
    }
  });

  it("inverse undoes forward up to size scaling", () => {
    const n = 128;
    const r = rng(3);
    const re = Float64Array.from({ length: n }, () => r());
    const im = new Float64Array(n);
    const orig = re.slice();
    const f = new FFT(n);
    f.transform(re, im);
    f.transform(re, im, true);
    for (let i = 0; i < n; i++) expect(re[i] / n).toBeCloseTo(orig[i], 12);
  });

  it("rejects non power-of-two sizes", () => {
    expect(() => new FFT(12)).toThrow(RangeError);
  });
});

describe("RealFFT", () => {
  it.each([2, 4, 16, 512])("matches a naive DFT and round-trips at size %i", (n) => {
    const r = rng(n + 7);
    const x = Float32Array.from({ length: n }, () => r() - 0.5);
    const [er, ei] = naiveDft(Float64Array.from(x), new Float64Array(n));
    const f = new RealFFT(n);
    const re = new Float64Array(f.bins);
    const im = new Float64Array(f.bins);
    f.forward(x, re, im);
    for (let k = 0; k < f.bins; k++) {
      expect(re[k]).toBeCloseTo(er[k], 5);
      expect(im[k]).toBeCloseTo(ei[k], 5);
    }
    const back = new Float64Array(n);
    f.inverse(re, im, back);
    for (let i = 0; i < n; i++) expect(back[i]).toBeCloseTo(x[i], 6);
  });
});

describe("hann", () => {
  it("periodic and symmetric forms", () => {
    const p = hann(4);
    expect(Array.from(p)).toEqual([0, 0.5, 1, 0.5].map((v) => expect.closeTo(v, 12)));
    const s = hann(5, false);
    expect(s[0]).toBeCloseTo(0, 12);
    expect(s[2]).toBeCloseTo(1, 12);
    expect(s[4]).toBeCloseTo(0, 12);
  });

  it("periodic Hann at 75 % overlap sums w² to 1.5", () => {
    const n = 64;
    const w = hann(n);
    for (let t = 0; t < n / 4; t++) {
      let s = 0;
      for (let k = 0; k < 4; k++) s += w[t + (k * n) / 4] ** 2;
      expect(s).toBeCloseTo(1.5, 12);
    }
  });
});
