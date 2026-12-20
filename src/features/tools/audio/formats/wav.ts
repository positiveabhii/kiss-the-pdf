/**
 * WAV (RIFF/WAVE) encode and decode, pure.
 *
 * Writes 16/24-bit integer PCM (TPDF dither on 16-bit) or 32-bit IEEE float
 * (with the `fact` chunk the spec asks for on non-PCM data). More than two
 * channels use WAVE_FORMAT_EXTENSIBLE with the default speaker mask.
 *
 * Reads PCM 8/16/24/32-bit, float 32/64-bit, WAVE_FORMAT_EXTENSIBLE, odd-sized
 * chunks (padded to even) and skips any chunk it does not need.
 */
import type { Channels, Pcm } from "../dsp/types";
import { createQuantizer, type Quantizer } from "./quantize";
import type { StreamingEncoder } from "./types";

export type WavBitDepth = 16 | 24 | 32;

const FORMAT_PCM = 1;
const FORMAT_FLOAT = 3;
const FORMAT_EXTENSIBLE = 0xfffe;
/** RIFF sizes are 32-bit; the whole file must stay below 4 GiB. */
export const WAV_MAX_BYTES = 0xffffffff;

/** Default speaker masks for 1…8 channels: mono, stereo, 3.0, quad, 5.0, 5.1, 6.1, 7.1. */
const CHANNEL_MASKS = [0x4, 0x3, 0x7, 0x33, 0x37, 0x3f, 0x13f, 0x63f];

function ascii(view: DataView, at: number, s: string): void {
  for (let i = 0; i < s.length; i++) view.setUint8(at + i, s.charCodeAt(i));
}

/** Header (everything up to the first data byte) for `dataBytes` of audio. */
export function wavHeader(sampleRate: number, channelCount: number, bitDepth: WavBitDepth, frames: number): Uint8Array {
  const float = bitDepth === 32;
  const bytesPerSample = bitDepth / 8;
  const blockAlign = bytesPerSample * channelCount;
  const dataBytes = frames * blockAlign;
  const extensible = channelCount > 2;
  const fmtSize = extensible ? 40 : float ? 18 : 16;
  const factSize = float ? 12 : 0;
  const headerSize = 12 + 8 + fmtSize + factSize + 8;
  const pad = dataBytes & 1;
  const total = headerSize + dataBytes + pad;
  if (total > WAV_MAX_BYTES) {
    throw new RangeError(
      `This WAV would be ${(total / 2 ** 30).toFixed(2)} GiB; the WAV format stops at 4 GiB. Export a shorter range, fewer channels or a lower bit depth, or choose FLAC.`,
    );
  }
  const out = new Uint8Array(headerSize);
  const v = new DataView(out.buffer);
  ascii(v, 0, "RIFF");
  v.setUint32(4, total - 8, true);
  ascii(v, 8, "WAVE");
  ascii(v, 12, "fmt ");
  v.setUint32(16, fmtSize, true);
  const tag = float ? FORMAT_FLOAT : FORMAT_PCM;
  v.setUint16(20, extensible ? FORMAT_EXTENSIBLE : tag, true);
  v.setUint16(22, channelCount, true);
  v.setUint32(24, sampleRate, true);
  v.setUint32(28, sampleRate * blockAlign, true);
  v.setUint16(32, blockAlign, true);
  v.setUint16(34, bitDepth, true);
  let o = 36;
  if (extensible) {
    v.setUint16(o, 22, true);
    v.setUint16(o + 2, bitDepth, true); // valid bits
    v.setUint32(o + 4, CHANNEL_MASKS[channelCount - 1] ?? 0, true);
    // SubFormat GUID: {0000xxxx-0000-0010-8000-00aa00389b71}
    v.setUint16(o + 8, tag, true);
    const tail = [0x00, 0x00, 0x00, 0x00, 0x10, 0x00, 0x80, 0x00, 0x00, 0xaa, 0x00, 0x38, 0x9b, 0x71];
    for (let i = 0; i < tail.length; i++) v.setUint8(o + 10 + i, tail[i]);
    o += 24;
  } else if (float) {
    v.setUint16(o, 0, true); // cbSize
    o += 2;
  }
  if (float) {
    ascii(v, o, "fact");
    v.setUint32(o + 4, 4, true);
    v.setUint32(o + 8, frames >>> 0, true);
    o += 12;
  }
  ascii(v, o, "data");
  v.setUint32(o + 4, dataBytes, true);
  return out;
}

/** Interleaves and converts one chunk to little-endian sample bytes. */
function packFrames(
  channels: Channels,
  bitDepth: WavBitDepth,
  quantize: Quantizer[] | null,
  scratch: { ints: Int32Array[] },
): Uint8Array {
  const nc = channels.length;
  const n = channels[0]?.length ?? 0;
  const bps = bitDepth / 8;
  const out = new Uint8Array(n * nc * bps);
  if (bitDepth === 32) {
    const v = new DataView(out.buffer);
    for (let c = 0; c < nc; c++) {
      const x = channels[c];
      for (let i = 0, o = c * 4; i < n; i++, o += nc * 4) v.setFloat32(o, x[i], true);
    }
    return out;
  }
  if (!quantize) throw new Error("internal: quantizer missing");
  for (let c = 0; c < nc; c++) {
    let ints = scratch.ints[c];
    if (!ints || ints.length < n) ints = scratch.ints[c] = new Int32Array(n);
    quantize[c](channels[c].subarray(0, n), ints);
    const step = nc * bps;
    if (bps === 2) {
      for (let i = 0, o = c * 2; i < n; i++, o += step) {
        const s = ints[i];
        out[o] = s & 0xff;
        out[o + 1] = (s >> 8) & 0xff;
      }
    } else {
      for (let i = 0, o = c * 3; i < n; i++, o += step) {
        const s = ints[i];
        out[o] = s & 0xff;
        out[o + 1] = (s >> 8) & 0xff;
        out[o + 2] = (s >> 16) & 0xff;
      }
    }
  }
  return out;
}

/** One quantiser per channel, so chunked and one-shot output match exactly. */
function quantizers(count: number, bitDepth: WavBitDepth, dither: boolean): Quantizer[] | null {
  if (bitDepth === 32) return null;
  return Array.from({ length: count }, (_, c) => createQuantizer(bitDepth, bitDepth === 16 && dither, 0x57415645 + c));
}

function checkChannels(channels: Channels, expected?: number): number {
  if (!channels.length) throw new RangeError("No channels");
  if (expected !== undefined && channels.length !== expected) {
    throw new RangeError(`Expected ${expected} channel(s), got ${channels.length}`);
  }
  const n = channels[0].length;
  for (const c of channels) if (c.length !== n) throw new RangeError("Channels differ in length");
  return n;
}

/** Whole-buffer WAV encode. `dither` applies to 16-bit only. */
export function encodeWav(channels: Channels, sampleRate: number, bitDepth: WavBitDepth = 16, dither = true): Uint8Array {
  const n = checkChannels(channels);
  const header = wavHeader(sampleRate, channels.length, bitDepth, n);
  const q = quantizers(channels.length, bitDepth, dither);
  const body = packFrames(channels, bitDepth, q, { ints: [] });
  const pad = body.length & 1;
  const out = new Uint8Array(header.length + body.length + pad);
  out.set(header);
  out.set(body, header.length);
  return out;
}

/**
 * Streaming WAV encoder. Encoded chunks are kept as Blob parts (the browser
 * can page them out of the JS heap) and the header, which needs the final
 * length, is prepended in `finish()`. Throws a clear error once the file
 * would pass the 4 GiB RIFF limit.
 */
export function createWavEncoder(sampleRate: number, channelCount: number, bitDepth: WavBitDepth = 16): StreamingEncoder {
  const parts: BlobPart[] = [];
  const q = quantizers(channelCount, bitDepth, true);
  const scratch = { ints: [] as Int32Array[] };
  let frames = 0;
  let state: "open" | "done" | "aborted" = "open";
  const live = () => {
    if (state === "aborted") throw new Error("Encoder was aborted");
    if (state === "done") throw new Error("Encoder already finished");
  };
  return {
    async write(chunk) {
      live();
      const n = checkChannels(chunk, channelCount);
      if (!n) return;
      wavHeader(sampleRate, channelCount, bitDepth, frames + n); // throws past 4 GiB
      parts.push(new Blob([packFrames(chunk, bitDepth, q, scratch) as Uint8Array<ArrayBuffer>]));
      frames += n;
    },
    async finish() {
      live();
      state = "done";
      const header = wavHeader(sampleRate, channelCount, bitDepth, frames);
      const tail: BlobPart[] = (frames * channelCount * (bitDepth / 8)) & 1 ? [new Uint8Array(1)] : [];
      return new Blob([header as Uint8Array<ArrayBuffer>, ...parts, ...tail], { type: "audio/wav" });
    },
    abort() {
      state = "aborted";
      parts.length = 0;
    },
  };
}

// ---------------------------------------------------------------- decoding

export interface WavInfo {
  sampleRate: number;
  channels: number;
  bitsPerSample: number;
  format: "pcm" | "float";
  durationSec: number;
}

interface ParsedWav extends WavInfo {
  blockAlign: number;
  dataOffset: number;
  /** Bytes of sample data (clamped to what is present when the file is truncated). */
  dataBytes: number;
  /** Declared data size, which may exceed the buffer (header-only parse). */
  declaredDataBytes: number;
}

function fourcc(b: Uint8Array, at: number): string {
  return String.fromCharCode(b[at], b[at + 1], b[at + 2], b[at + 3]);
}

function parse(bytes: Uint8Array): ParsedWav | null {
  if (bytes.length < 12) return null;
  const head = fourcc(bytes, 0);
  if ((head !== "RIFF" && head !== "RF64") || fourcc(bytes, 8) !== "WAVE") return null;
  const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let o = 12;
  let fmt: { tag: number; channels: number; sampleRate: number; blockAlign: number; bits: number } | null = null;
  let ds64Data = -1;
  while (o + 8 <= bytes.length) {
    const id = fourcc(bytes, o);
    const size = v.getUint32(o + 4, true);
    const body = o + 8;
    if (id === "ds64" && body + 16 <= bytes.length) {
      ds64Data = v.getUint32(body + 8, true) + v.getUint32(body + 12, true) * 2 ** 32;
    } else if (id === "fmt " && body + 16 <= bytes.length) {
      let tag = v.getUint16(body, true);
      const bits = v.getUint16(body + 14, true);
      if (tag === FORMAT_EXTENSIBLE && size >= 40 && body + 26 <= bytes.length) tag = v.getUint16(body + 24, true);
      fmt = {
        tag,
        channels: v.getUint16(body + 2, true),
        sampleRate: v.getUint32(body + 4, true),
        blockAlign: v.getUint16(body + 12, true),
        bits,
      };
    } else if (id === "data") {
      if (!fmt) return null;
      const isFloat = fmt.tag === FORMAT_FLOAT;
      if (fmt.tag !== FORMAT_PCM && !isFloat) return null;
      if (isFloat ? fmt.bits !== 32 && fmt.bits !== 64 : ![8, 16, 24, 32].includes(fmt.bits)) return null;
      if (!fmt.channels || !fmt.sampleRate) return null;
      const blockAlign = fmt.blockAlign || (fmt.bits / 8) * fmt.channels;
      const declared = size === 0xffffffff && ds64Data >= 0 ? ds64Data : size;
      const present = Math.min(declared, bytes.length - body);
      const dataBytes = present - (present % blockAlign);
      return {
        sampleRate: fmt.sampleRate,
        channels: fmt.channels,
        bitsPerSample: fmt.bits,
        format: isFloat ? "float" : "pcm",
        durationSec: Math.floor(declared / blockAlign) / fmt.sampleRate,
        blockAlign,
        dataOffset: body,
        dataBytes,
        declaredDataBytes: declared,
      };
    }
    o = body + size + (size & 1);
  }
  return null;
}

/** Format and duration from the header alone (a truncated file is fine as long as the `data` chunk header is present). */
export function parseWavInfo(bytes: Uint8Array): WavInfo | null {
  const p = parse(bytes);
  if (!p) return null;
  return { sampleRate: p.sampleRate, channels: p.channels, bitsPerSample: p.bitsPerSample, format: p.format, durationSec: p.durationSec };
}

/** Decodes a WAV file to planar float32. Throws on formats it does not support (e.g. ADPCM, A-law). */
export function decodeWav(bytes: Uint8Array): Pcm {
  const p = parse(bytes);
  if (!p) throw new Error("Not a supported WAV file (PCM 8/16/24/32-bit or float 32/64-bit)");
  const nc = p.channels;
  const frames = Math.floor(p.dataBytes / p.blockAlign);
  const bps = p.bitsPerSample / 8;
  const channels: Channels = [];
  for (let c = 0; c < nc; c++) channels.push(new Float32Array(frames));
  const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const b = bytes;
  for (let c = 0; c < nc; c++) {
    const y = channels[c];
    let o = p.dataOffset + c * bps;
    const step = p.blockAlign;
    if (p.format === "float") {
      if (bps === 4) for (let i = 0; i < frames; i++, o += step) y[i] = v.getFloat32(o, true);
      else for (let i = 0; i < frames; i++, o += step) y[i] = v.getFloat64(o, true);
    } else if (bps === 1) {
      for (let i = 0; i < frames; i++, o += step) y[i] = (b[o] - 128) / 128;
    } else if (bps === 2) {
      for (let i = 0; i < frames; i++, o += step) y[i] = ((b[o] | (b[o + 1] << 8)) << 16 >> 16) / 32768;
    } else if (bps === 3) {
      for (let i = 0; i < frames; i++, o += step) y[i] = ((b[o] | (b[o + 1] << 8) | (b[o + 2] << 16)) << 8 >> 8) / 8388608;
    } else {
      for (let i = 0; i < frames; i++, o += step) y[i] = v.getInt32(o, true) / 2147483648;
    }
  }
  return { sampleRate: p.sampleRate, channels };
}
