import { describe, expect, it } from "vitest";
import { noise, sine } from "../dsp/test-utils";
import { createWavEncoder, decodeWav, encodeWav, parseWavInfo, wavHeader } from "./wav";

const fourcc = (b: Uint8Array, at: number) => String.fromCharCode(...b.subarray(at, at + 4));

function maxErr(a: Float32Array, b: Float32Array): number {
  let m = 0;
  for (let i = 0; i < a.length; i++) m = Math.max(m, Math.abs(a[i] - b[i]));
  return m;
}

describe("WAV", () => {
  const L = sine(440, 44100, 0.3, 0.7);
  const R = noise(L.length, 0.2, 5);

  for (const bits of [16, 24, 32] as const) {
    for (const chans of [[L], [L, R]]) {
      it(`${bits}-bit ${chans.length}ch round-trips`, () => {
        const wav = encodeWav(chans, 44100, bits);
        expect(fourcc(wav, 0)).toBe("RIFF");
        expect(new DataView(wav.buffer).getUint32(4, true)).toBe(wav.length - 8);
        const info = parseWavInfo(wav);
        expect(info).toEqual({
          sampleRate: 44100,
          channels: chans.length,
          bitsPerSample: bits,
          format: bits === 32 ? "float" : "pcm",
          durationSec: L.length / 44100,
        });
        const pcm = decodeWav(wav);
        expect(pcm.sampleRate).toBe(44100);
        expect(pcm.channels.length).toBe(chans.length);
        const tol = bits === 32 ? 0 : bits === 24 ? 0.51 / 8388608 + 1e-9 : 1.51 / 32768;
        for (let c = 0; c < chans.length; c++) expect(maxErr(pcm.channels[c], chans[c])).toBeLessThanOrEqual(tol);
      });
    }
  }

  it("32-bit float has a fact chunk and a non-PCM fmt", () => {
    const wav = encodeWav([L], 48000, 32);
    expect(fourcc(wav, 12)).toBe("fmt ");
    expect(new DataView(wav.buffer).getUint16(20, true)).toBe(3);
    expect(fourcc(wav, 12 + 8 + 18)).toBe("fact");
    expect(new DataView(wav.buffer).getUint32(12 + 8 + 18 + 8, true)).toBe(L.length);
  });

  it("16-bit without dither is exact for on-grid input; clipping is clamped", () => {
    const x = Float32Array.from([0, 1 / 32768, -1, 0.5, 2, -3, NaN]);
    const pcm = decodeWav(encodeWav([x], 8000, 16, false));
    expect(Array.from(pcm.channels[0])).toEqual([0, 1 / 32768, -1, 0.5, 32767 / 32768, -1, 0]);
  });

  it("uses WAVE_FORMAT_EXTENSIBLE above two channels and decodes it", () => {
    const six = Array.from({ length: 6 }, (_, c) => sine(100 * (c + 1), 48000, 0.05, 0.5));
    const wav = encodeWav(six, 48000, 24);
    expect(new DataView(wav.buffer).getUint16(20, true)).toBe(0xfffe);
    const pcm = decodeWav(wav);
    expect(pcm.channels.length).toBe(6);
    for (let c = 0; c < 6; c++) expect(maxErr(pcm.channels[c], six[c])).toBeLessThan(1e-6);
  });

  it("streaming output equals the one-shot encoder", async () => {
    for (const bits of [16, 24, 32] as const) {
      const enc = createWavEncoder(44100, 2, bits);
      for (let at = 0; at < L.length; at += 1000) await enc.write([L.subarray(at, at + 1000), R.subarray(at, at + 1000)]);
      const blob = await enc.finish();
      expect(blob.type).toBe("audio/wav");
      const streamed = new Uint8Array(await blob.arrayBuffer());
      expect(Buffer.from(streamed).equals(Buffer.from(encodeWav([L, R], 44100, bits)))).toBe(true);
    }
  });

  it("streaming encoder pads odd data sizes and rejects use after finish/abort", async () => {
    const enc = createWavEncoder(8000, 1, 24);
    await enc.write([new Float32Array(3)]);
    const b = new Uint8Array(await (await enc.finish()).arrayBuffer());
    expect(b.length % 2).toBe(0);
    expect(decodeWav(b).channels[0].length).toBe(3);
    await expect(enc.write([new Float32Array(1)])).rejects.toThrow();
    const e2 = createWavEncoder(8000, 1, 16);
    e2.abort();
    await expect(e2.finish()).rejects.toThrow();
    await expect(createWavEncoder(8000, 2, 16).write([new Float32Array(2)])).rejects.toThrow();
  });

  it("refuses files over the 4 GiB RIFF limit with a clear error", () => {
    expect(() => wavHeader(48000, 2, 32, 2 ** 29)).toThrow(/4 GiB/);
    expect(() => wavHeader(48000, 2, 32, 2 ** 28)).not.toThrow();
  });

  /** Hand-built WAV with extra chunks, odd padding, extensible fmt and the given sample bytes. */
  function build(tag: number, bits: number, channels: number, data: Uint8Array, extensible = false): Uint8Array {
    const chunks: Uint8Array[] = [];
    const chunk = (id: string, body: Uint8Array) => {
      const h = new Uint8Array(8 + body.length + (body.length & 1));
      for (let i = 0; i < 4; i++) h[i] = id.charCodeAt(i);
      new DataView(h.buffer).setUint32(4, body.length, true);
      h.set(body, 8);
      chunks.push(h);
    };
    chunk("JUNK", new Uint8Array(5)); // odd size → pad byte
    const fmt = new Uint8Array(extensible ? 40 : 16);
    const v = new DataView(fmt.buffer);
    v.setUint16(0, extensible ? 0xfffe : tag, true);
    v.setUint16(2, channels, true);
    v.setUint32(4, 8000, true);
    v.setUint32(8, (8000 * channels * bits) / 8, true);
    v.setUint16(12, (channels * bits) / 8, true);
    v.setUint16(14, bits, true);
    if (extensible) {
      v.setUint16(16, 22, true);
      v.setUint16(18, bits, true);
      v.setUint16(24, tag, true);
    }
    chunk("fmt ", fmt);
    chunk("LIST", new TextEncoder().encode("INFOISFT\x03\x00\x00\x00ab\x00"));
    chunk("data", data);
    const total = 12 + chunks.reduce((s, c) => s + c.length, 0);
    const out = new Uint8Array(total);
    out.set(new TextEncoder().encode("RIFF"), 0);
    new DataView(out.buffer).setUint32(4, total - 8, true);
    out.set(new TextEncoder().encode("WAVE"), 8);
    let o = 12;
    for (const c of chunks) {
      out.set(c, o);
      o += c.length;
    }
    return out;
  }

  it("decodes 8-bit, 32-bit int, 64-bit float and extensible files with unknown chunks", () => {
    const u8 = decodeWav(build(1, 8, 1, Uint8Array.from([128, 255, 0, 192])));
    expect(Array.from(u8.channels[0])).toEqual([0, 127 / 128, -1, 0.5]);

    const i32 = new Uint8Array(8);
    new DataView(i32.buffer).setInt32(0, -2147483648, true);
    new DataView(i32.buffer).setInt32(4, 1073741824, true);
    expect(Array.from(decodeWav(build(1, 32, 1, i32, true)).channels[0])).toEqual([-1, 0.5]);

    const f64 = new Uint8Array(32);
    const fv = new DataView(f64.buffer);
    [0.25, -0.5, 0.125, 1].forEach((x, i) => fv.setFloat64(i * 8, x, true));
    const st = decodeWav(build(3, 64, 2, f64));
    expect(Array.from(st.channels[0])).toEqual([0.25, 0.125]);
    expect(Array.from(st.channels[1])).toEqual([-0.5, 1]);

    const i16 = new Uint8Array([0x00, 0x80, 0xff, 0x7f, 0x01, 0x00]); // odd byte count → padding
    const p = decodeWav(build(1, 16, 1, i16.subarray(0, 4)));
    expect(Array.from(p.channels[0])).toEqual([-1, 32767 / 32768]);
  });

  it("parses the header of a truncated file and rejects non-WAV / unsupported codecs", () => {
    const wav = encodeWav([sine(100, 8000, 2)], 8000, 16);
    expect(parseWavInfo(wav.subarray(0, 64))?.durationSec).toBe(2);
    expect(decodeWav(wav.subarray(0, 1000)).channels[0].length).toBe((1000 - 44) / 2);
    expect(parseWavInfo(new Uint8Array(100))).toBeNull();
    expect(() => decodeWav(build(2, 4, 1, new Uint8Array(4)))).toThrow(/Not a supported WAV/);
  });
});
