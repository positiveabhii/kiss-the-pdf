/**
 * Container sniffing from the first bytes of a file (≈64 KB is plenty), pure.
 * Reads cheap header facts when present: WAV fmt, FLAC STREAMINFO, MP3 frame
 * header (+ Xing/Info/VBRI frame count), Ogg OpusHead / Vorbis / FLAC id,
 * ADTS, AIFF COMM, MP4 track handlers, WebM track types.
 */
import { parseWavInfo } from "./wav";

export type Container = "wav" | "mp3" | "flac" | "ogg" | "webm" | "mp4" | "aac" | "aiff" | "caf" | "unknown";

export interface SniffResult {
  container: Container;
  /** For mp4/mov/webm: true when a video track is found, false when only audio tracks are, undefined when unknown. */
  isVideo?: boolean;
  /** Codec hint when cheaply known ("opus", "vorbis", "flac", "pcm", "mp3", "aac"). */
  codec?: string;
  sampleRate?: number;
  channels?: number;
  durationSec?: number;
}

const tag = (b: Uint8Array, at: number) => (at + 4 <= b.length ? String.fromCharCode(b[at], b[at + 1], b[at + 2], b[at + 3]) : "");
const u32be = (b: Uint8Array, at: number) => ((b[at] << 24) | (b[at + 1] << 16) | (b[at + 2] << 8) | b[at + 3]) >>> 0;
const u32le = (b: Uint8Array, at: number) => (b[at] | (b[at + 1] << 8) | (b[at + 2] << 16) | (b[at + 3] << 24)) >>> 0;

// ---------------------------------------------------------------- MP3

const MP3_BITRATES: Record<string, number[]> = {
  // [version-layer] kbps, index 0 = free, 15 = bad
  "1-3": [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320],
  "1-2": [0, 32, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320, 384],
  "1-1": [0, 32, 64, 96, 128, 160, 192, 224, 256, 288, 320, 352, 384, 416, 448],
  "2-3": [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160],
  "2-2": [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160],
  "2-1": [0, 32, 48, 56, 64, 80, 96, 112, 128, 144, 160, 176, 192, 224, 256],
};
const MP3_RATES = [44100, 48000, 32000];

interface Mp3Frame {
  version: 1 | 2 | 25;
  layer: 1 | 2 | 3;
  bitrate: number;
  sampleRate: number;
  channels: number;
  length: number;
  samples: number;
}

function mp3Frame(b: Uint8Array, o: number): Mp3Frame | null {
  if (o + 4 > b.length || b[o] !== 0xff || (b[o + 1] & 0xe0) !== 0xe0) return null;
  const ver = (b[o + 1] >> 3) & 3; // 0 = 2.5, 2 = 2, 3 = 1
  const lay = (b[o + 1] >> 1) & 3; // 1 = III, 2 = II, 3 = I
  const bri = b[o + 2] >> 4;
  const sri = (b[o + 2] >> 2) & 3;
  if (ver === 1 || lay === 0 || bri === 0 || bri === 15 || sri === 3) return null;
  const version = ver === 3 ? 1 : ver === 2 ? 2 : 25;
  const layer = (4 - lay) as 1 | 2 | 3;
  const bitrate = MP3_BITRATES[`${version === 1 ? 1 : 2}-${layer}`][bri] * 1000;
  const sampleRate = MP3_RATES[sri] / (version === 1 ? 1 : version === 2 ? 2 : 4);
  const pad = (b[o + 2] >> 1) & 1;
  const channels = b[o + 3] >> 6 === 3 ? 1 : 2;
  const samples = layer === 1 ? 384 : layer === 2 || version === 1 ? 1152 : 576;
  const length = layer === 1 ? (Math.floor((12 * bitrate) / sampleRate) + pad) * 4 : Math.floor((samples / 8) * bitrate / sampleRate) + pad;
  return { version, layer, bitrate, sampleRate, channels, length, samples };
}

function sniffMp3(b: Uint8Array, start: number, fileSize?: number): SniffResult | null {
  // Find two consecutive valid frames (avoids false syncs in random data).
  const end = Math.min(b.length - 4, start + 16384);
  for (let o = start; o < end; o++) {
    const f = mp3Frame(b, o);
    if (!f) continue;
    const next = o + f.length;
    if (next + 4 <= b.length) {
      const g = mp3Frame(b, next);
      if (!g || g.sampleRate !== f.sampleRate || g.layer !== f.layer) continue;
    } else if (o !== start) continue;
    const res: SniffResult = { container: "mp3", codec: "mp3", sampleRate: f.sampleRate, channels: f.channels };
    // Xing/Info after the side info, or VBRI at offset 32.
    const side = f.version === 1 ? (f.channels === 1 ? 17 : 32) : f.channels === 1 ? 9 : 17;
    const x = o + 4 + side;
    const id = tag(b, x);
    if ((id === "Xing" || id === "Info") && x + 12 <= b.length && b[x + 7] & 1) {
      res.durationSec = (u32be(b, x + 8) * f.samples) / f.sampleRate;
    } else if (tag(b, o + 36) === "VBRI" && o + 54 <= b.length) {
      res.durationSec = (u32be(b, o + 36 + 14) * f.samples) / f.sampleRate;
    } else if (fileSize && f.bitrate) {
      res.durationSec = ((fileSize - o) * 8) / f.bitrate; // CBR estimate
    }
    return res;
  }
  return null;
}

// ---------------------------------------------------------------- others

function sniffFlac(b: Uint8Array): SniffResult {
  const r: SniffResult = { container: "flac", codec: "flac" };
  if (b.length >= 4 + 4 + 18 && (b[4] & 0x7f) === 0) {
    const s = 8;
    const sr = (b[s + 10] << 12) | (b[s + 11] << 4) | (b[s + 12] >> 4);
    const ch = ((b[s + 12] >> 1) & 7) + 1;
    const total = (b[s + 13] & 0x0f) * 2 ** 32 + u32be(b, s + 14);
    if (sr) {
      r.sampleRate = sr;
      r.channels = ch;
      if (total) r.durationSec = total / sr;
    }
  }
  return r;
}

function sniffOgg(b: Uint8Array): SniffResult {
  const r: SniffResult = { container: "ogg" };
  const nseg = b[26] ?? 0;
  const p = 27 + nseg;
  if (tag(b, p) === "Opus" && tag(b, p + 4) === "Head") {
    r.codec = "opus";
    r.channels = b[p + 9];
    r.sampleRate = 48000; // Opus always decodes at 48 kHz; b[p+12..] holds the original rate
  } else if (b[p] === 1 && tag(b, p + 1) === "vorb") {
    r.codec = "vorbis";
    r.channels = b[p + 11];
    r.sampleRate = u32le(b, p + 12);
  } else if (b[p] === 0x7f && tag(b, p + 1) === "FLAC") {
    r.codec = "flac";
    const s = p + 9 + 4 + 4; // 0x7f "FLAC", version (2), header count (2), "fLaC", block header
    if (s + 13 <= b.length) {
      r.sampleRate = (b[s + 10] << 12) | (b[s + 11] << 4) | (b[s + 12] >> 4);
      r.channels = ((b[s + 12] >> 1) & 7) + 1;
    }
  }
  return r;
}

const ADTS_RATES = [96000, 88200, 64000, 48000, 44100, 32000, 24000, 22050, 16000, 12000, 11025, 8000, 7350];

function sniffAdts(b: Uint8Array, o: number): SniffResult | null {
  if (o + 7 > b.length || b[o] !== 0xff || (b[o + 1] & 0xf6) !== 0xf0) return null;
  const sri = (b[o + 2] >> 2) & 0xf;
  if (sri > 12) return null;
  const len = ((b[o + 3] & 3) << 11) | (b[o + 4] << 3) | (b[o + 5] >> 5);
  if (len < 7) return null;
  if (o + len + 2 <= b.length && !(b[o + len] === 0xff && (b[o + len + 1] & 0xf6) === 0xf0)) return null;
  const ch = ((b[o + 2] & 1) << 2) | (b[o + 3] >> 6);
  return { container: "aac", codec: "aac", sampleRate: ADTS_RATES[sri], channels: ch === 7 ? 8 : ch || undefined };
}

/** 80-bit IEEE extended (AIFF sample rate). */
function ext80(b: Uint8Array, o: number): number {
  const exp = ((b[o] & 0x7f) << 8) | b[o + 1];
  const hi = u32be(b, o + 2);
  const lo = u32be(b, o + 6);
  if (!exp && !hi && !lo) return 0;
  return (hi * 2 ** 32 + lo) * 2 ** (exp - 16383 - 63);
}

function sniffAiff(b: Uint8Array): SniffResult {
  const r: SniffResult = { container: "aiff" };
  let o = 12;
  while (o + 8 <= b.length) {
    const id = tag(b, o);
    const size = u32be(b, o + 4);
    if (id === "COMM" && o + 26 <= b.length) {
      r.channels = (b[o + 8] << 8) | b[o + 9];
      const frames = u32be(b, o + 10);
      r.sampleRate = Math.round(ext80(b, o + 16));
      if (r.sampleRate) r.durationSec = frames / r.sampleRate;
      break;
    }
    o += 8 + size + (size & 1);
  }
  return r;
}

/** Looks through moov/trak/mdia/hdlr for 'vide' / 'soun' handlers (only if moov is within the bytes given). */
function sniffMp4(b: Uint8Array): SniffResult {
  const r: SniffResult = { container: "mp4" };
  let video = false;
  let audio = false;
  let sawMoov = false;
  const walk = (start: number, end: number, depth: number) => {
    let o = start;
    while (o + 8 <= end && depth < 8) {
      let size = u32be(b, o);
      const type = tag(b, o + 4);
      let head = 8;
      if (size === 1) {
        size = u32be(b, o + 8) * 2 ** 32 + u32be(b, o + 12);
        head = 16;
      } else if (size === 0) size = end - o;
      if (size < head) return;
      const boxEnd = Math.min(end, o + size);
      if (type === "moov") sawMoov = true;
      if (type === "moov" || type === "trak" || type === "mdia") walk(o + head, boxEnd, depth + 1);
      else if (type === "hdlr" && o + head + 12 <= b.length) {
        const h = tag(b, o + head + 8);
        if (h === "vide") video = true;
        if (h === "soun") audio = true;
      } else if (type === "mvhd" && o + head + 20 <= b.length) {
        const v1 = b[o + head] === 1;
        const ts = v1 ? u32be(b, o + head + 20) : u32be(b, o + head + 12);
        const dur = v1 ? u32be(b, o + head + 24) * 2 ** 32 + u32be(b, o + head + 28) : u32be(b, o + head + 16);
        if (ts) r.durationSec = dur / ts;
      }
      o += size;
    }
  };
  walk(0, b.length, 0);
  if (video) r.isVideo = true;
  else if (sawMoov && audio) r.isVideo = false;
  return r;
}

/** WebM/Matroska: scans for TrackType elements (0x83) inside TrackEntry; 1 = video, 2 = audio. */
function sniffWebm(b: Uint8Array): SniffResult {
  const r: SniffResult = { container: "webm" };
  let video = false;
  let audio = false;
  for (let i = 0; i + 2 < b.length; i++) {
    // TrackEntry (0xAE) ... TrackType 0x83 0x81 <value>
    if (b[i] === 0x83 && b[i + 1] === 0x81 && (b[i + 2] === 1 || b[i + 2] === 2)) {
      // Require a nearby TrackEntry or TrackNumber (0xD7) to cut false positives.
      let near = false;
      for (let j = Math.max(0, i - 40); j < i; j++) if (b[j] === 0xae || b[j] === 0xd7) near = true;
      if (!near) continue;
      if (b[i + 2] === 1) video = true;
      else audio = true;
    }
  }
  if (video) r.isVideo = true;
  else if (audio) r.isVideo = false;
  return r;
}

/** Skips an ID3v2 tag, returning the offset after it. */
function id3End(b: Uint8Array): number {
  if (tag(b, 0).startsWith("ID3") && b.length >= 10) {
    const size = ((b[6] & 0x7f) << 21) | ((b[7] & 0x7f) << 14) | ((b[8] & 0x7f) << 7) | (b[9] & 0x7f);
    return 10 + size + (b[5] & 0x10 ? 10 : 0);
  }
  return 0;
}

/**
 * Identifies the container from the first bytes of a file. `fileSize` (the
 * whole file's length) improves the CBR MP3 duration estimate.
 */
export function sniffFormat(bytes: Uint8Array, fileSize?: number): SniffResult {
  const b = bytes;
  const t0 = tag(b, 0);
  if ((t0 === "RIFF" || t0 === "RF64") && tag(b, 8) === "WAVE") {
    const info = parseWavInfo(b);
    return info
      ? { container: "wav", codec: "pcm", sampleRate: info.sampleRate, channels: info.channels, durationSec: info.durationSec }
      : { container: "wav" };
  }
  if (t0 === "fLaC") return sniffFlac(b);
  if (t0 === "OggS") return sniffOgg(b);
  if (t0 === "FORM" && (tag(b, 8) === "AIFF" || tag(b, 8) === "AIFC")) return sniffAiff(b);
  if (t0 === "caff") return { container: "caf" };
  if (u32be(b, 0) === 0x1a45dfa3) return sniffWebm(b);
  if (tag(b, 4) === "ftyp" || tag(b, 4) === "moov" || tag(b, 4) === "mdat" || tag(b, 4) === "free" || tag(b, 4) === "wide") {
    return sniffMp4(b);
  }
  const start = id3End(b);
  if (start > 0 && start >= b.length) return { container: "mp3" }; // tag longer than the sniff window
  if (tag(b, start) === "fLaC") return sniffFlac(b.subarray(start));
  const adts = sniffAdts(b, start);
  if (adts) return adts;
  const mp3 = sniffMp3(b, start, fileSize);
  if (mp3) return mp3;
  return { container: "unknown" };
}
