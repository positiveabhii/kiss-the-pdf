import { describe, expect, it } from "vitest";
import { defaultAccents } from "@web/features/tools/everyday/audio-core";
import { beatAt, encodeWav, loopBars, renderAlarm, renderClick, renderMetronomeLoop, renderNoiseLoop, renderSweep, renderToneLoop, SAMPLE_RATE, sweepFrequency } from "./synth";

/** Upward zero crossings → average frequency of a periodic signal. */
function measuredFrequency(x: Float32Array, sr: number): number {
  const ups: number[] = [];
  for (let i = 1; i < x.length; i++) if (x[i - 1] < 0 && x[i] >= 0) ups.push(i - 1 + -x[i - 1] / (x[i] - x[i - 1]));
  return ((ups.length - 1) * sr) / (ups[ups.length - 1] - ups[0]);
}

describe("encodeWav", () => {
  it("writes a valid 16-bit PCM header for mono and stereo", () => {
    for (const ch of [1, 2]) {
      const chans = Array.from({ length: ch }, () => new Float32Array([0, 0.5, -1, 1, 2]));
      const wav = encodeWav(chans, 48000);
      const v = new DataView(wav.buffer);
      const s = (o: number, n: number) => String.fromCharCode(...wav.slice(o, o + n));
      expect(s(0, 4)).toBe("RIFF");
      expect(s(8, 8)).toBe("WAVEfmt ");
      expect(v.getUint32(4, true)).toBe(wav.length - 8);
      expect(v.getUint16(20, true)).toBe(1);
      expect(v.getUint16(22, true)).toBe(ch);
      expect(v.getUint32(24, true)).toBe(48000);
      expect(v.getUint32(28, true)).toBe(48000 * ch * 2);
      expect(v.getUint16(32, true)).toBe(ch * 2);
      expect(v.getUint16(34, true)).toBe(16);
      expect(s(36, 4)).toBe("data");
      expect(v.getUint32(40, true)).toBe(5 * ch * 2);
      // Samples are interleaved and clamped.
      expect(v.getInt16(44 + 1 * ch * 2, true)).toBe(16384);
      expect(v.getInt16(44 + 2 * ch * 2, true)).toBe(-32768);
      expect(v.getInt16(44 + 4 * ch * 2, true)).toBe(32767);
    }
  });
});

describe("metronome loop", () => {
  it("places every click within half a sample of its ideal time, with no drift across the loop", () => {
    for (const bpm of [20, 60, 97, 100, 133, 177, 240, 300]) {
      for (const sub of [1, 2, 3, 4]) {
        const cfg = { bpm, beats: 7, sub, accents: defaultAccents(7, 8), sound: "click" as const };
        const loop = renderMetronomeLoop(cfg);
        const step = (60 * SAMPLE_RATE) / bpm / sub;
        loop.steps.forEach((at, k) => expect(Math.abs(at - k * step)).toBeLessThanOrEqual(0.5));
        expect(loop.steps.length).toBe(loop.bars * 7 * sub);
        // Loop length within half a sample of whole bars: tempo error under 0.5 / samples.
        expect(Math.abs(loop.seconds - loop.idealSeconds) * SAMPLE_RATE).toBeLessThanOrEqual(0.5);
        expect(loop.seconds).toBeGreaterThanOrEqual(16 - 1e-9);
        // Drift if the player looped perfectly: at most half a sample per 16 s loop, under 3 ms an hour.
        expect((Math.abs(loop.seconds - loop.idealSeconds) / loop.seconds) * 3600 * 1000).toBeLessThan(3);
      }
    }
  });

  it("puts sound only on non-muted beats, louder on accents", () => {
    const cfg = { bpm: 120, beats: 4, sub: 1, accents: [2, 1, 0, 1] as (0 | 1 | 2)[], sound: "beep" as const };
    const loop = renderMetronomeLoop(cfg, SAMPLE_RATE, 1);
    expect(loop.bars).toBe(1);
    const peakAt = (at: number) => {
      let m = 0;
      for (let i = at; i < at + 2000; i++) m = Math.max(m, Math.abs(loop.samples[i]));
      return m;
    };
    const [a, b, c, d] = loop.steps.map(peakAt);
    expect(a).toBeGreaterThan(b);
    expect(c).toBe(0);
    expect(b).toBeCloseTo(d, 5);
    // Silence between clicks.
    expect(Math.abs(loop.samples[loop.steps[1] - 100])).toBe(0);
  });

  it("wraps a click that rings past the end back to the start", () => {
    // 300 BPM with 4 subdivisions: 50 ms steps, beeps last 80 ms.
    const loop = renderMetronomeLoop({ bpm: 300, beats: 1, sub: 4, accents: [1], sound: "beep" }, SAMPLE_RATE, 0.1);
    const lastStart = loop.steps[loop.steps.length - 1];
    const ring = Math.ceil(0.08 * SAMPLE_RATE) - (loop.samples.length - lastStart);
    expect(ring).toBeGreaterThan(0);
    let tail = 0;
    for (let i = 0; i < ring; i++) tail = Math.max(tail, Math.abs(loop.samples[i]));
    expect(tail).toBeGreaterThan(0);
    for (const s of loop.samples) expect(Math.abs(s)).toBeLessThanOrEqual(0.98 + 1e-6);
  });

  it("maps playback time to the beat", () => {
    const cfg = { bpm: 120, beats: 3 };
    const len = 3 * 0.5 * loopBars(cfg, 16);
    expect(beatAt(0, cfg, len)).toBe(0);
    expect(beatAt(0.49, cfg, len)).toBe(0);
    expect(beatAt(0.5, cfg, len)).toBe(1);
    expect(beatAt(1.2, cfg, len)).toBe(2);
    expect(beatAt(1.5, cfg, len)).toBe(0);
    expect(beatAt(len + 0.6, cfg, len)).toBe(1);
  });

  it("renders each click with the website's pitch and length", () => {
    expect(renderClick("beep", "beat").length).toBe(Math.ceil(0.08 * SAMPLE_RATE));
    expect(renderClick("click", "accent").length).toBe(Math.ceil(0.035 * SAMPLE_RATE));
    expect(measuredFrequency(renderClick("beep", "beat").slice(200, 3000), SAMPLE_RATE)).toBeCloseTo(880, -1);
  });
});

describe("tone loop", () => {
  it("holds a whole number of cycles so the loop is seamless, at very nearly the asked frequency", () => {
    for (const f of [20, 50, 261.63, 440, 1000, 4000, 10000, 15000, 23000]) {
      for (const wave of ["sine", "square", "sawtooth", "triangle"] as const) {
        const t = renderToneLoop(wave, f, "both");
        expect(Math.abs(t.frequency - f) / f).toBeLessThan(1e-4);
        const x = t.channels[0];
        expect(t.channels.length).toBe(1);
        // Seamless: the sample after the last equals the first (phase continues).
        if (wave === "sine") {
          const step = x[1] - x[0];
          expect(Math.abs(x[0] - x[x.length - 1] - step)).toBeLessThan(0.05 + Math.abs(step));
        }
      }
    }
    const sine = renderToneLoop("sine", 440, "both");
    expect(measuredFrequency(sine.channels[0], SAMPLE_RATE)).toBeCloseTo(440, 2);
  });

  it("routes left, right and alternating channels", () => {
    const l = renderToneLoop("sine", 440, "left");
    expect(l.channels.length).toBe(2);
    expect(l.channels[1].every((s) => s === 0)).toBe(true);
    const r = renderToneLoop("sine", 440, "right");
    expect(r.channels[0].every((s) => s === 0)).toBe(true);
    const alt = renderToneLoop("sine", 440.1, "alternate");
    expect(alt.seconds).toBe(2);
    expect(Math.abs(alt.frequency - 440.1)).toBeLessThanOrEqual(0.25);
    const energy = (x: Float32Array, a: number, b: number) => x.slice(a, b).reduce((s, v) => s + v * v, 0);
    const sr = SAMPLE_RATE;
    expect(energy(alt.channels[1], sr * 0.1, sr * 0.9)).toBeLessThan(1e-6);
    expect(energy(alt.channels[0], sr * 1.1, sr * 1.9)).toBeLessThan(1e-6);
    expect(energy(alt.channels[0], sr * 0.1, sr * 0.9)).toBeGreaterThan(1);
  });

  it("keeps band-limited square and sawtooth waves inside full scale", () => {
    for (const wave of ["square", "sawtooth"] as const) {
      const x = renderToneLoop(wave, 3000, "both").channels[0];
      for (const s of x) expect(Math.abs(s)).toBeLessThanOrEqual(1);
    }
  });
});

describe("sweep", () => {
  it("rises exponentially, spending equal time per octave", () => {
    expect(sweepFrequency(20, 20000, 30, 0)).toBe(20);
    expect(sweepFrequency(20, 20000, 30, 10)).toBeCloseTo(200, 6);
    expect(sweepFrequency(20, 20000, 30, 30)).toBeCloseTo(20000, 6);
    const [x] = renderSweep("sine", 100, 400, 2, "both");
    expect(x.length).toBe(2 * SAMPLE_RATE);
    expect(x[0]).toBe(0);
    // First half (100→200 Hz) averages about 144 Hz; second half (200→400 Hz) about 289 Hz.
    expect(measuredFrequency(x.slice(0, SAMPLE_RATE), SAMPLE_RATE)).toBeCloseTo(100 / Math.LN2, -1);
    expect(measuredFrequency(x.slice(SAMPLE_RATE), SAMPLE_RATE)).toBeCloseTo(200 / Math.LN2, -1);
  });
});

describe("noise loop", () => {
  it("makes independent stereo channels with a cross-faded seam", () => {
    const [l, r] = renderNoiseLoop("pink", 2);
    expect(l.length).toBe(2 * SAMPLE_RATE);
    expect(l.some((v, i) => v !== r[i])).toBe(true);
    for (const s of l) expect(Number.isFinite(s)).toBe(true);
  });
});

describe("alarm", () => {
  it("is count pairs of beeps then a pause", () => {
    const x = renderAlarm(4, 0.5);
    expect(x.length).toBe(4.5 * SAMPLE_RATE);
    const loud = (t: number) => {
      const at = Math.round(t * SAMPLE_RATE);
      let m = 0;
      for (let i = at; i < at + 200; i++) m = Math.max(m, Math.abs(x[i]));
      return m > 0.1;
    };
    expect(loud(0.05)).toBe(true);
    expect(loud(0.19)).toBe(false);
    expect(loud(0.27)).toBe(true);
    expect(loud(1.05)).toBe(true);
    expect(loud(4.2)).toBe(false);
  });
});
