import { afterEach, describe, expect, it } from "vitest";
import { sine } from "../dsp/test-utils";
import { createEncoder, estimateSize, fileExtension, getFormatSupport, mimeType, resetFormatSupportCache } from "./encode";
import { decodeFlac } from "./flac-decoder.test-util";
import { decodeWav } from "./wav";

afterEach(() => resetFormatSupportCache());

describe("estimateSize", () => {
  it("WAV is exact", () => {
    expect(estimateSize("wav", 10, 44100, 2, { bitDepth: 16 })).toEqual({ bytes: 44 + 441000 * 4, approximate: false });
    expect(estimateSize("wav", 1, 48000, 1, { bitDepth: 32 }).bytes).toBe(58 + 48000 * 4);
    expect(estimateSize("wav", 1, 48000, 6, { bitDepth: 24 }).bytes).toBe(68 + 48000 * 18);
  });
  it("lossy sizes follow the bitrate and are flagged approximate", () => {
    const mp3 = estimateSize("mp3", 60, 44100, 2, { bitrateKbps: 128 });
    expect(mp3.approximate).toBe(true);
    expect(mp3.bytes).toBeGreaterThan(960000);
    expect(mp3.bytes).toBeLessThan(970000);
    const opus = estimateSize("opus", 60, 48000, 2, { bitrateKbps: 64 });
    expect(opus.bytes).toBeGreaterThan(480000);
    expect(opus.bytes).toBeLessThan(490000);
    const aac = estimateSize("aac", 60, 44100, 2, { bitrateKbps: 160 });
    expect(aac.bytes).toBeGreaterThan(1200000);
    expect(aac.bytes).toBeLessThan(1215000);
  });
  it("FLAC is ≈55 % of 16-bit PCM", () => {
    const f = estimateSize("flac", 100, 44100, 2);
    expect(f.approximate).toBe(true);
    expect(f.bytes / (100 * 44100 * 4)).toBeCloseTo(0.55, 2);
    expect(estimateSize("flac", 0, 44100, 2).bytes).toBeGreaterThan(0);
  });
});

describe("format metadata", () => {
  it("extensions and MIME types", () => {
    expect(fileExtension("aac")).toBe("m4a");
    expect(fileExtension("opus")).toBe("opus");
    expect(mimeType("opus")).toBe("audio/ogg; codecs=opus");
    expect(mimeType("mp3")).toBe("audio/mpeg");
    expect(mimeType("flac")).toBe("audio/flac");
  });
});

describe("createEncoder / getFormatSupport (no browser APIs)", () => {
  it("reports WAV and FLAC supported, others unsupported with reasons, in a stable order", async () => {
    const list = await getFormatSupport();
    expect(list.map((f) => f.format)).toEqual(["mp3", "wav", "flac", "aac", "opus"]);
    const by = Object.fromEntries(list.map((f) => [f.format, f]));
    expect(by.wav.supported).toBe(true);
    expect(by.flac.supported).toBe(true);
    expect(by.mp3.supported).toBe(typeof Worker !== "undefined");
    expect(by.opus.supported).toBe(false);
    expect(by.opus.reason).toMatch(/WebCodecs/);
    expect(by.aac.reason).toMatch(/WebCodecs/);
    expect(by.mp3.defaultBitrate).toBe(192);
    expect(by.opus.bitrates).toContain(32);
    expect(by.aac.label).toBe("M4A (AAC)");
  });

  it("dispatches WAV (bit depth) and FLAC to working encoders", async () => {
    const x = sine(440, 32000, 0.5, 0.5);
    const wav = await createEncoder({ format: "wav", sampleRate: 32000, channelCount: 1, bitDepth: 24 });
    await wav.write([x.subarray(0, 7000)]);
    await wav.write([x.subarray(7000)]);
    const wb = await wav.finish();
    expect(wb.type).toBe("audio/wav");
    const pcm = decodeWav(new Uint8Array(await wb.arrayBuffer()));
    expect(pcm.channels[0].length).toBe(x.length);

    const flac = await createEncoder({ format: "flac", sampleRate: 32000, channelCount: 2, bitDepth: 24 });
    for (let at = 0; at < x.length; at += 5000) await flac.write([x.subarray(at, at + 5000), x.subarray(at, at + 5000)]);
    const fb = await flac.finish();
    expect(fb.type).toBe("audio/flac");
    const dec = decodeFlac(new Uint8Array(await fb.arrayBuffer()));
    expect(dec.totalSamples).toBe(x.length);
    expect(dec.bitsPerSample).toBe(24);
  });

  it("refuses MP3/Opus/AAC honestly when the browser APIs are missing", async () => {
    if (typeof Worker === "undefined") await expect(createEncoder({ format: "mp3", sampleRate: 44100, channelCount: 2 })).rejects.toThrow(/Worker/);
    await expect(createEncoder({ format: "opus", sampleRate: 48000, channelCount: 2 })).rejects.toThrow(/WebCodecs/);
    await expect(createEncoder({ format: "aac", sampleRate: 48000, channelCount: 2 })).rejects.toThrow(/WebCodecs/);
  });

  it("validates options", async () => {
    await expect(createEncoder({ format: "wav", sampleRate: 0, channelCount: 1 })).rejects.toThrow();
    await expect(createEncoder({ format: "wav", sampleRate: 44100, channelCount: 1.5 })).rejects.toThrow();
  });
});
