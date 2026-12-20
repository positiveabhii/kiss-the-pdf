import { describe, expect, it } from "vitest";
import { rng, sine } from "../dsp/test-utils";
import { createFlacEncoder, type FlacBitDepth } from "./flac";
import { decodeFlac } from "./flac-decoder.test-util";
import { Md5 } from "./md5";
import { musicLike, speechLike } from "./test-signals.test-util";

function join(parts: Uint8Array[]): Uint8Array {
  const out = new Uint8Array(parts.reduce((s, p) => s + p.length, 0));
  let o = 0;
  for (const p of parts) {
    out.set(p, o);
    o += p.length;
  }
  return out;
}

function toInt(x: Float32Array, bits: number): Int32Array {
  const s = 2 ** (bits - 1);
  return Int32Array.from(x, (v) => Math.max(-s, Math.min(s - 1, Math.round(v * s))));
}

/** Encodes in uneven chunks (to exercise block assembly), drains midway, decodes and compares. */
function roundTrip(chans: Int32Array[], bits: FlacBitDepth, rate = 44100, blockSize = 4096) {
  const enc = createFlacEncoder(rate, chans.length, bits, blockSize);
  const n = chans[0].length;
  const drained: Uint8Array[] = [];
  let at = 0;
  const steps = [1000, 4096, 7, 9000, 333];
  for (let k = 0; at < n; k++) {
    const len = Math.min(steps[k % steps.length], n - at);
    enc.encodeInt(chans.map((c) => c.subarray(at, at + len)));
    at += len;
    if (k === 2) drained.push(...enc.drain());
  }
  const [header, ...rest] = enc.finish();
  const file = join([header, ...drained, ...rest]);
  const dec = decodeFlac(file);
  expect(dec.totalSamples).toBe(n);
  expect(dec.channels).toBe(chans.length);
  expect(dec.bitsPerSample).toBe(bits);
  expect(dec.sampleRate).toBe(rate);
  expect(dec.vendor).toBe("KissThePDF");
  for (let c = 0; c < chans.length; c++) {
    const a = dec.samples[c];
    const b = chans[c];
    let firstDiff = -1;
    for (let i = 0; i < n; i++)
      if (a[i] !== b[i]) {
        firstDiff = i;
        break;
      }
    expect(firstDiff).toBe(-1);
  }
  // MD5 of interleaved LE samples
  const md5 = new Md5();
  const bytes = new Uint8Array(n * chans.length * (bits / 8));
  let o = 0;
  for (let i = 0; i < n; i++)
    for (const c of chans) {
      bytes[o++] = c[i] & 0xff;
      bytes[o++] = (c[i] >> 8) & 0xff;
      if (bits === 24) bytes[o++] = (c[i] >> 16) & 0xff;
    }
  md5.update(bytes);
  expect(Array.from(dec.md5)).toEqual(Array.from(md5.digest()));
  return { file, dec, pcmBytes: bytes.length };
}

describe("md5", () => {
  it("matches RFC 1321 vectors", () => {
    const hex = (s: string) => {
      const m = new Md5();
      const b = new TextEncoder().encode(s);
      m.update(b.subarray(0, 3));
      m.update(b.subarray(3));
      return Array.from(m.digest(), (x) => x.toString(16).padStart(2, "0")).join("");
    };
    expect(hex("")).toBe("d41d8cd98f00b204e9800998ecf8427e");
    expect(hex("abc")).toBe("900150983cd24fb0d6963f7d28e17f72");
    expect(hex("12345678901234567890123456789012345678901234567890123456789012345678901234567890")).toBe(
      "57edf4a22be3c955ac49da2e2107b67a",
    );
  });
});

describe("FLAC encoder", () => {
  const r = rng(11);
  const n = 4096 * 3 + 1234; // ends with a short block

  for (const bits of [16, 24] as const) {
    const full = 2 ** (bits - 1);
    it(`${bits}-bit mono sine round-trips bit-exactly`, () => {
      const { dec } = roundTrip([toInt(sine(441, 44100, n / 44100, 0.8), bits)], bits);
      // A pure full-level sine at 24-bit is cheaper with FIXED (coefficient precision limits LPC).
      if (bits === 16) expect(dec.subframeKinds.lpc ?? 0).toBeGreaterThan(0);
    });
    it(`${bits}-bit stereo music round-trips and uses stereo decorrelation`, () => {
      const L = toInt(musicLike(44100, n / 44100, 1), bits);
      const R = toInt(musicLike(44100, n / 44100, 1).map((v, i) => v * 0.9 + 0.01 * Math.sin(i / 50)), bits);
      const { dec } = roundTrip([L, R], bits);
      expect(Object.keys(dec.assignments).some((a) => Number(a) >= 8)).toBe(true);
      expect(dec.subframeKinds.lpc ?? 0).toBeGreaterThan(0);
    });
    it(`${bits}-bit silence compresses to CONSTANT subframes`, () => {
      const z = new Int32Array(n);
      const { file, dec } = roundTrip([z, z], bits);
      expect(dec.subframeKinds.constant).toBe(8);
      expect(file.length).toBeLessThan(1200 + 8 * 40);
    });
    it(`${bits}-bit full-scale noise falls back to VERBATIM-size and round-trips`, () => {
      const L = Int32Array.from({ length: n }, () => Math.floor(r() * 2 * full) - full);
      const R = Int32Array.from({ length: n }, () => (r() < 0.5 ? -full : full - 1));
      const { file, pcmBytes } = roundTrip([L, R], bits);
      expect(file.length).toBeLessThan(pcmBytes * 1.01 + 1200);
    });
    it(`${bits}-bit extremes, DC and wasted bits`, () => {
      const a = Int32Array.from({ length: n }, (_, i) => (i % 7 < 3 ? full - 1 : -full));
      const b = Int32Array.from({ length: n }, (_, i) => Math.round(Math.sin(i / 30) * 100) * (bits === 16 ? 8 : 256));
      roundTrip([a, b], bits);
      roundTrip([b], bits, 48000);
    });
  }

  it("handles tiny streams, odd block sizes, odd sample rates and many channels", () => {
    roundTrip([toInt(sine(1000, 22050, 0.001), 16)], 16, 22050);
    roundTrip([Int32Array.from([5]), Int32Array.from([-3])], 16);
    roundTrip([toInt(sine(300, 37800, 0.2), 16)], 16, 37800, 1152);
    roundTrip([toInt(sine(300, 11025, 0.3), 16)], 16, 11025, 192);
    roundTrip([toInt(sine(300, 44100, 0.1), 16)], 16, 44100, 1000);
    const six = Array.from({ length: 6 }, (_, c) => toInt(sine(200 + 100 * c, 48000, 0.2, 0.5), 24));
    roundTrip(six, 24, 48000);
  });

  it("float input is quantised (dithered at 16-bit) and decodes close to the input", () => {
    const x = sine(1000, 48000, 0.25, 0.5);
    const enc = createFlacEncoder(48000, 1, 16);
    enc.encode([x]);
    const dec = decodeFlac(join(enc.finish()));
    let maxErr = 0;
    for (let i = 0; i < x.length; i++) maxErr = Math.max(maxErr, Math.abs(dec.samples[0][i] / 32768 - x[i]));
    expect(maxErr).toBeLessThanOrEqual(1.5 / 32768);
    const enc24 = createFlacEncoder(48000, 1, 24);
    const exact = Float32Array.from({ length: 1000 }, (_, i) => ((i * 977) % 2001 - 1000) / 8388608);
    enc24.encode([exact]);
    const d24 = decodeFlac(join(enc24.finish()));
    expect(Array.from(d24.samples[0])).toEqual(Array.from(exact, (v) => Math.round(v * 8388608)));
  });

  it("STREAMINFO block and frame sizes are consistent", () => {
    const { file, dec } = roundTrip([toInt(speechLike(16000, 1), 16)], 16, 16000);
    expect(dec.minBlock).toBe(4096);
    expect(dec.maxBlock).toBe(4096);
    expect(dec.minFrame).toBeGreaterThan(0);
    expect(dec.maxFrame).toBeGreaterThanOrEqual(dec.minFrame);
    expect(dec.maxFrame).toBeLessThan(file.length);
  });

  it("empty stream is a valid header", () => {
    const enc = createFlacEncoder(44100, 2, 16);
    const dec = decodeFlac(join(enc.finish()));
    expect(dec.totalSamples).toBe(0);
  });

  it("compresses music-like and speech-like material", () => {
    const sr = 44100;
    const music = [toInt(musicLike(sr, 3, 1), 16), toInt(musicLike(sr, 3, 2), 16)];
    const speech = [toInt(speechLike(sr, 3), 16)];
    const m = roundTrip(music, 16, sr);
    const s = roundTrip(speech, 16, sr);
    const mr = m.file.length / m.pcmBytes;
    const sr2 = s.file.length / s.pcmBytes;
    console.log(`FLAC ratio (size / 16-bit PCM): music-like stereo ${(mr * 100).toFixed(1)} %, speech-like mono ${(sr2 * 100).toFixed(1)} %`);
    expect(mr).toBeLessThan(0.75);
    expect(sr2).toBeLessThan(0.6);
  });

  it("rejects bad input", () => {
    expect(() => createFlacEncoder(44100, 9, 16)).toThrow();
    const enc = createFlacEncoder(44100, 2, 16);
    expect(() => enc.encodeInt([new Int32Array(3)])).toThrow();
    expect(() => enc.encodeInt([new Int32Array([40000]), new Int32Array(1)])).toThrow();
    enc.finish();
    expect(() => enc.finish()).toThrow();
  });
});
