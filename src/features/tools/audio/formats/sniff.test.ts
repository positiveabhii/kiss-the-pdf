import { describe, expect, it } from "vitest";
import { sine } from "../dsp/test-utils";
import { createFlacEncoder } from "./flac";
import { aacAudioSpecificConfig, createM4aMuxer } from "./mp4";
import { createOggOpusMuxer } from "./ogg";
import { sniffFormat } from "./sniff";
import { encodeWav } from "./wav";

const join = (parts: Uint8Array[]) => {
  const out = new Uint8Array(parts.reduce((s, p) => s + p.length, 0));
  let o = 0;
  for (const p of parts) {
    out.set(p, o);
    o += p.length;
  }
  return out;
};
const ascii = (s: string) => Uint8Array.from(s, (c) => c.charCodeAt(0));
const be32 = (v: number) => Uint8Array.of(v >>> 24, (v >> 16) & 0xff, (v >> 8) & 0xff, v & 0xff);
const box = (type: string, ...body: Uint8Array[]) => {
  const b = join(body);
  return join([be32(8 + b.length), ascii(type), b]);
};

/** MPEG-1 Layer III, 128 kbps, 44.1 kHz, joint stereo frame header + zeroed payload (417 bytes). */
function mp3Frame(xingFrames?: number): Uint8Array {
  const f = new Uint8Array(417);
  f.set([0xff, 0xfb, 0x90, 0x40]);
  if (xingFrames !== undefined) {
    f.set(ascii("Info"), 4 + 32);
    f.set(be32(1), 4 + 32 + 4);
    f.set(be32(xingFrames), 4 + 32 + 8);
  }
  return f;
}

describe("sniffFormat", () => {
  it("WAV", () => {
    const r = sniffFormat(encodeWav([sine(100, 22050, 1.5), sine(100, 22050, 1.5)], 22050, 16).subarray(0, 100));
    expect(r).toMatchObject({ container: "wav", sampleRate: 22050, channels: 2, durationSec: 1.5 });
  });

  it("FLAC STREAMINFO (and after an ID3 tag)", () => {
    const enc = createFlacEncoder(48000, 2, 24);
    enc.encode([sine(100, 48000, 0.5), sine(200, 48000, 0.5)]);
    const flac = join(enc.finish());
    expect(sniffFormat(flac)).toMatchObject({ container: "flac", sampleRate: 48000, channels: 2, durationSec: 0.5 });
    const id3 = join([ascii("ID3"), Uint8Array.of(4, 0, 0, 0, 0, 0, 10), new Uint8Array(10), flac]);
    expect(sniffFormat(id3).container).toBe("flac");
  });

  it("MP3 with Info frame count, ID3 skip, and CBR estimate", () => {
    const withInfo = join([mp3Frame(100), mp3Frame(), mp3Frame()]);
    const r = sniffFormat(withInfo);
    expect(r).toMatchObject({ container: "mp3", sampleRate: 44100, channels: 2 });
    expect(r.durationSec).toBeCloseTo((100 * 1152) / 44100, 6);
    const id3 = join([ascii("ID3"), Uint8Array.of(3, 0, 0, 0, 0, 1, 0), new Uint8Array(128), mp3Frame(), mp3Frame()]);
    const c = sniffFormat(id3, 138 + 417 * 1000);
    expect(c.container).toBe("mp3");
    expect(c.durationSec).toBeCloseTo((417 * 1000 * 8) / 128000, 3);
  });

  it("Ogg Opus and Ogg Vorbis", () => {
    const mux = createOggOpusMuxer({ channelCount: 1, preSkip: 312, inputSampleRate: 44100 });
    expect(sniffFormat(join(mux.finish()))).toMatchObject({ container: "ogg", codec: "opus", channels: 1, sampleRate: 48000 });
    const page = new Uint8Array(27 + 1 + 30);
    page.set(ascii("OggS"));
    page[26] = 1;
    page[27] = 30;
    page[28] = 1;
    page.set(ascii("vorbis"), 29);
    page[28 + 11] = 2;
    page.set([0x44, 0xac, 0, 0], 28 + 12);
    expect(sniffFormat(page)).toMatchObject({ container: "ogg", codec: "vorbis", channels: 2, sampleRate: 44100 });
  });

  it("ADTS AAC", () => {
    const frame = (len: number) => {
      const f = new Uint8Array(len);
      // MPEG-4, layer 0, no CRC; LC, 44.1 kHz (index 4), 2 channels
      f.set([0xff, 0xf1, (1 << 6) | (4 << 2), (2 << 6) | ((len >> 11) & 3), (len >> 3) & 0xff, ((len & 7) << 5) | 0x1f, 0xfc]);
      return f;
    };
    expect(sniffFormat(join([frame(300), frame(280)]))).toMatchObject({ container: "aac", sampleRate: 44100, channels: 2 });
  });

  it("MP4 audio-only vs video", () => {
    const mux = createM4aMuxer({ sampleRate: 44100, channelCount: 2, audioSpecificConfig: aacAudioSpecificConfig(44100, 2) });
    for (let i = 0; i < 43; i++) mux.addSample(new Uint8Array(100), 1024);
    const m4a = sniffFormat(join(mux.finish()));
    expect(m4a).toMatchObject({ container: "mp4", isVideo: false });
    expect(m4a.durationSec).toBeCloseTo((43 * 1024) / 44100, 6);
    const hdlr = (h: string) => box("hdlr", new Uint8Array(8), ascii(h), new Uint8Array(12));
    const mov = join([
      box("ftyp", ascii("qt  "), new Uint8Array(4)),
      box("moov", box("trak", box("mdia", hdlr("soun"))), box("trak", box("mdia", hdlr("vide")))),
    ]);
    expect(sniffFormat(mov)).toMatchObject({ container: "mp4", isVideo: true });
    // moov at the end (not in the window): unknown.
    expect(sniffFormat(join([box("ftyp", ascii("isom"), new Uint8Array(4)), box("mdat", new Uint8Array(100))])).isVideo).toBeUndefined();
  });

  it("WebM with a video track", () => {
    const ebml = Uint8Array.of(0x1a, 0x45, 0xdf, 0xa3, 0x80);
    const track = (type: number) => Uint8Array.of(0xae, 0x86, 0xd7, 0x81, 0x01, 0x83, 0x81, type);
    expect(sniffFormat(join([ebml, track(2), track(1)])).isVideo).toBe(true);
    expect(sniffFormat(join([ebml, track(2)])).isVideo).toBe(false);
    expect(sniffFormat(ebml).isVideo).toBeUndefined();
  });

  it("AIFF COMM, CAF and unknown", () => {
    const aiff = new Uint8Array(38);
    aiff.set(ascii("FORM"));
    aiff.set(be32(30), 4);
    aiff.set(ascii("AIFF"), 8);
    aiff.set(ascii("COMM"), 12);
    aiff.set(be32(18), 16);
    // 2 channels, 44100 frames, 16-bit, rate 44100 as 80-bit extended
    aiff.set([0, 2, 0, 0, 0xac, 0x44, 0, 16, 0x40, 0x0e, 0xac, 0x44], 20);
    expect(sniffFormat(aiff)).toMatchObject({ container: "aiff", channels: 2, sampleRate: 44100, durationSec: 1 });
    expect(sniffFormat(join([ascii("caff"), new Uint8Array(8)])).container).toBe("caf");
    expect(sniffFormat(new Uint8Array(2000).map((_, i) => (i * 7) & 0x7f)).container).toBe("unknown");
    expect(sniffFormat(new Uint8Array(0)).container).toBe("unknown");
  });
});
