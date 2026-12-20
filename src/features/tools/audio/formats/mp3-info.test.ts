import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { runInNewContext } from "node:vm";
import { describe, expect, it } from "vitest";
import { mp3Bitrates, mp3OutputRate, MP3_SAMPLE_RATES } from "./mp3";
import { countMp3Frames, LAME_ENCODER_DELAY, mp3InfoFrame } from "./mp3-info";
import { sniffFormat } from "./sniff";

interface Lame {
  Mp3Encoder: new (ch: number, rate: number, kbps: number) => {
    encodeBuffer(l: Int16Array, r?: Int16Array): Int8Array;
    flush(): Int8Array;
  };
}

/** Loads the same lame.min.js the MP3 worker uses, in a sandbox. */
function loadLame(): Lame {
  const require = createRequire(import.meta.url);
  const src = readFileSync(require.resolve("lamejs/lame.min.js"), "utf8");
  const ctx: Record<string, unknown> = {};
  runInNewContext(src, ctx);
  return ctx.lamejs as Lame;
}

function encode(lame: Lame, channels: number, rate: number, kbps: number, n: number): Uint8Array {
  const enc = new lame.Mp3Encoder(channels, rate, kbps);
  const L = Int16Array.from({ length: n }, (_, i) => Math.round(Math.sin((i * 2 * Math.PI * 440) / rate) * 12000));
  const out: Int8Array[] = [];
  for (let i = 0; i < n; i += 1152 * 8) out.push(enc.encodeBuffer(L.subarray(i, i + 1152 * 8), L.subarray(i, i + 1152 * 8)));
  out.push(enc.flush());
  const bytes = new Uint8Array(out.reduce((s, p) => s + p.length, 0));
  let o = 0;
  for (const p of out) {
    bytes.set(new Uint8Array(p.buffer, p.byteOffset, p.length), o);
    o += p.length;
  }
  return bytes;
}

describe("MP3 Info/LAME tag", () => {
  const lame = loadLame();

  for (const [channels, rate, kbps] of [
    [2, 44100, 192],
    [1, 48000, 32],
    [2, 22050, 64],
    [1, 8000, 8],
  ] as const) {
    it(`${channels}ch ${rate} Hz ${kbps} kbps: frame count, delay and padding`, () => {
      const n = Math.round(rate * 1.7);
      const audio = encode(lame, channels, rate, kbps, n);
      const { frames, samplesPerFrame } = countMp3Frames(audio);
      expect(frames).toBeGreaterThan(0);
      const info = mp3InfoFrame(audio, n, kbps, rate);
      expect(info).not.toBeNull();
      const file = new Uint8Array((info as Uint8Array).length + audio.length);
      file.set(info as Uint8Array);
      file.set(audio, (info as Uint8Array).length);
      // Info frame is a valid frame: the file still parses as one frame more.
      expect(countMp3Frames(file).frames).toBe(frames + 1);
      const sniff = sniffFormat(file.subarray(0, 65536));
      // LAME may lower the rate at low bitrates (48 kHz mono 32 kbps → 22.05 kHz).
      const outRate = countMp3Frames(audio).first?.rate ?? 0;
      expect(sniff).toMatchObject({ container: "mp3", sampleRate: outRate, channels });
      expect(sniff.durationSec).toBeCloseTo((frames * samplesPerFrame) / outRate, 6);
      const tag = String.fromCharCode(...file.subarray(0, 400)); // one char per byte
      expect(tag).toContain("Info");
      expect(tag).toContain("LAME3.100");
      const at = tag.indexOf("LAME3.100");
      const delay = (file[at + 21] << 4) | (file[at + 22] >> 4);
      const pad = ((file[at + 22] & 0xf) << 8) | file[at + 23];
      expect(delay).toBe(LAME_ENCODER_DELAY);
      expect(frames * samplesPerFrame - delay - pad).toBe(Math.round((n * outRate) / rate));
    });
  }

  it("mp3OutputRate predicts LAME's own rate choice, and LAME keeps that rate", () => {
    for (const ch of [1, 2]) {
      for (const rate of MP3_SAMPLE_RATES) {
        for (const kbps of mp3Bitrates(rate)) {
          const out = mp3OutputRate(rate, ch, kbps);
          expect(countMp3Frames(encode(lame, ch, rate, kbps, 2304)).first?.rate).toBe(out);
          if (out !== rate) expect(countMp3Frames(encode(lame, ch, out, kbps, 2304)).first?.rate).toBe(out);
        }
      }
    }
  }, 60000);

  it("returns null without frames", () => {
    expect(mp3InfoFrame(new Uint8Array(10), 0, 128)).toBeNull();
  });
});
