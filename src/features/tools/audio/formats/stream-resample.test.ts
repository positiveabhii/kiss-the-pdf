import { describe, expect, it } from "vitest";
import { resample } from "../dsp";
import { noise, sine } from "../dsp/test-utils";
import { createStreamResampler } from "./stream-resample";

function run(from: number, to: number, x: Float32Array[], chunk: number) {
  const r = createStreamResampler(from, to, x.length);
  const parts: Float32Array[][] = [];
  for (let at = 0; at < x[0].length; at += chunk) parts.push(r.push(x.map((c) => c.subarray(at, at + chunk))));
  parts.push(r.flush());
  return x.map((_, c) => {
    const y = new Float32Array(parts.reduce((s, p) => s + p[c].length, 0));
    let o = 0;
    for (const p of parts) {
      y.set(p[c], o);
      o += p[c].length;
    }
    return y;
  });
}

describe("stream resampler", () => {
  const cases: [number, number, number][] = [
    [44100, 48000, 4410],
    [48000, 44100, 777],
    [22050, 48000, 100000],
    [8000, 48000, 1],
    [96000, 48000, 9999],
    [44056, 48000, 3000],
    [48000, 48000, 1000],
  ];
  for (const [from, to, chunk] of cases) {
    it(`${from} → ${to} in chunks of ${chunk} equals one-shot resampling`, () => {
      const secs = chunk === 1 ? 0.05 : 1.3;
      const x = [sine(997, from, secs, 0.7), noise(Math.round(from * secs), 0.2, 3)];
      const want = resample(x, from, to);
      const got = run(from, to, x, chunk);
      for (let c = 0; c < 2; c++) {
        expect(got[c].length).toBe(want[c].length);
        let m = 0;
        for (let i = 0; i < want[c].length; i++) m = Math.max(m, Math.abs(got[c][i] - want[c][i]));
        expect(m).toBeLessThan(1e-5);
      }
    });
  }
  it("rejects use after flush", () => {
    const r = createStreamResampler(44100, 48000, 1);
    r.flush();
    expect(() => r.push([new Float32Array(1)])).toThrow();
  });
});
