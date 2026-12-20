/**
 * Xing "Info" + LAME tag frame for CBR MP3, pure. Prepended to the encoder's
 * output it gives players the exact frame count and the encoder delay /
 * padding, so decoders that honour it (ffmpeg, Chrome, Firefox, foobar, iTunes…)
 * play back exactly the input length (gapless) instead of ~50 ms more.
 */

/** LAME's encoder delay in samples (decoders add 529 more). */
export const LAME_ENCODER_DELAY = 576;

const KBPS_V1 = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320];
const KBPS_V2 = [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160];
const RATES: Record<number, number[]> = { 3: [44100, 48000, 32000], 2: [22050, 24000, 16000], 0: [11025, 12000, 8000] };

interface Header {
  v: number; // 3 = MPEG-1, 2 = MPEG-2, 0 = MPEG-2.5
  bitrateIndex: number;
  rate: number;
  padding: number;
  mono: boolean;
}

function header(b: Uint8Array, o: number): Header | null {
  if (o + 4 > b.length || b[o] !== 0xff || (b[o + 1] & 0xe0) !== 0xe0) return null;
  const v = (b[o + 1] >> 3) & 3;
  const layer = (b[o + 1] >> 1) & 3;
  const bi = b[o + 2] >> 4;
  const si = (b[o + 2] >> 2) & 3;
  if (v === 1 || layer !== 1 || bi === 0 || bi === 15 || si === 3) return null;
  return { v, bitrateIndex: bi, rate: RATES[v][si], padding: (b[o + 2] >> 1) & 1, mono: b[o + 3] >> 6 === 3 };
}

function frameBytes(h: Header, bitrateIndex = h.bitrateIndex, padding = h.padding): number {
  const kbps = (h.v === 3 ? KBPS_V1 : KBPS_V2)[bitrateIndex];
  return Math.floor(((h.v === 3 ? 144000 : 72000) * kbps) / h.rate) + padding;
}

const samplesPerFrame = (h: Header) => (h.v === 3 ? 1152 : 576);

/** Counts Layer III frames in a CBR/VBR stream (stops at the first non-frame). */
export function countMp3Frames(b: Uint8Array): { frames: number; first: Header | null; samplesPerFrame: number } {
  let o = 0;
  let frames = 0;
  const first = header(b, 0);
  while (o < b.length) {
    const h = header(b, o);
    if (!h) break;
    frames++;
    o += frameBytes(h);
  }
  return { frames, first, samplesPerFrame: first ? samplesPerFrame(first) : 1152 };
}

/** CRC-16/ARC (reflected 0x8005, init 0), as the LAME tag uses. */
function crc16arc(b: Uint8Array, end: number): number {
  let c = 0;
  for (let i = 0; i < end; i++) {
    c ^= b[i];
    for (let k = 0; k < 8; k++) c = c & 1 ? (c >>> 1) ^ 0xa001 : c >>> 1;
  }
  return c;
}

/**
 * Builds the Info frame for `audio` (LAME output without a tag) made from
 * `inputSamples` samples per channel at `inputRate` Hz. LAME lowers the
 * output rate on its own at low bitrates (e.g. 64 kbps stereo → 24 kHz), so
 * the length is converted to the stream's rate. Returns null without frames.
 */
export function mp3InfoFrame(audio: Uint8Array, inputSamples: number, kbps: number, inputRate?: number): Uint8Array | null {
  const { frames, first, samplesPerFrame: spf } = countMp3Frames(audio);
  if (!first || !frames) return null;
  const outSamples = inputRate && inputRate !== first.rate ? Math.round((inputSamples * first.rate) / inputRate) : inputSamples;
  const side = first.v === 3 ? (first.mono ? 17 : 32) : first.mono ? 9 : 17;
  const tagAt = 4 + side;
  const need = tagAt + 156;
  // Smallest bitrate whose frame can hold the tag (LAME does the same).
  let bi = first.bitrateIndex;
  while (bi < 14 && frameBytes(first, bi, 0) < need) bi++;
  const size = frameBytes(first, bi, 0);
  if (size < need) return null;
  const f = new Uint8Array(size);
  f.set(audio.subarray(0, 4));
  f[2] = (bi << 4) | (audio[2] & 0x0c) | (audio[2] & 0x01); // bitrate, same rate, no padding, private bit kept
  const v = new DataView(f.buffer);
  const totalBytes = size + audio.length;
  f.set([0x49, 0x6e, 0x66, 0x6f], tagAt); // "Info" (CBR)
  v.setUint32(tagAt + 4, 0x0f); // frames, bytes, TOC, quality
  v.setUint32(tagAt + 8, frames);
  v.setUint32(tagAt + 12, totalBytes);
  for (let i = 0; i < 100; i++) f[tagAt + 16 + i] = Math.floor((i * 256) / 100);
  v.setUint32(tagAt + 116, 0);
  const lame = tagAt + 120;
  f.set(Array.from("LAME3.100", (c) => c.charCodeAt(0)), lame);
  f[lame + 9] = 0x01; // tag revision 0, CBR
  f[lame + 20] = Math.min(255, kbps);
  const delay = LAME_ENCODER_DELAY;
  const padding = Math.max(0, Math.min(4095, frames * spf - delay - outSamples));
  f[lame + 21] = delay >> 4;
  f[lame + 22] = ((delay & 0xf) << 4) | (padding >> 8);
  f[lame + 23] = padding & 0xff;
  v.setUint32(lame + 28, totalBytes);
  v.setUint16(lame + 34, crc16arc(f, lame + 34));
  return f;
}
