/**
 * Ogg Opus muxer (RFC 3533 pages, RFC 7845 Opus mapping), pure.
 *
 * Page 0: OpusHead (BOS). Page 1: OpusTags. Then audio pages of about one
 * second each (never more than 255 lacing segments). Granule positions are in
 * 48 kHz samples and count the decoder's output from the very first sample,
 * pre-skip included, so playable length = last granule − pre-skip. The last
 * page carries EOS and, when the true input length is known, a granule that
 * trims the encoder's padding off the end.
 */
import { crc32 } from "./bits";

export interface OggOpusMuxerOptions {
  /** 1 or 2 for mapping family 0. More channels need `opusHead` from the encoder. */
  channelCount: number;
  /** Samples (48 kHz) the decoder must drop at the start (encoder lookahead). */
  preSkip: number;
  /** Original sample rate, informational only (players may resample to it). */
  inputSampleRate: number;
  /** Logical stream serial number (random when omitted). */
  serial?: number;
  /** An encoder-provided OpusHead (e.g. WebCodecs `decoderConfig.description`); its pre-skip is replaced by `preSkip`. */
  opusHead?: Uint8Array;
  /** Vendor string in OpusTags. */
  vendor?: string;
  /** Target page duration in 48 kHz samples (default 48000 = 1 s). */
  pageSamples?: number;
}

export interface OggOpusMuxer {
  /** One Opus packet and its duration in 48 kHz samples (see `opusPacketSamples`). */
  addPacket(data: Uint8Array, samples48k: number): void;
  /** Pages completed so far (they will not be returned again). */
  drain(): Uint8Array[];
  /**
   * Flushes the last page (EOS) and returns the pages not yet drained.
   * `totalSamples48k` = real input length at 48 kHz; the final granule becomes
   * `preSkip + totalSamples48k` (if that is shorter than what was encoded).
   */
  finish(totalSamples48k?: number): Uint8Array[];
}

const FLAG_CONTINUED = 1;
const FLAG_BOS = 2;
const FLAG_EOS = 4;

function writeU64(v: DataView, at: number, x: number): void {
  v.setUint32(at, x >>> 0, true);
  v.setUint32(at + 4, Math.floor(x / 2 ** 32) >>> 0, true);
}

/** Builds one Ogg page from whole packets. */
export function oggPage(packets: Uint8Array[], flags: number, granule: number, serial: number, sequence: number): Uint8Array {
  const lacing: number[] = [];
  let body = 0;
  for (const p of packets) {
    let len = p.length;
    while (len >= 255) {
      lacing.push(255);
      len -= 255;
    }
    lacing.push(len);
    body += p.length;
  }
  if (lacing.length > 255) throw new RangeError("Too many lacing segments for one Ogg page");
  const page = new Uint8Array(27 + lacing.length + body);
  const v = new DataView(page.buffer);
  page.set([0x4f, 0x67, 0x67, 0x53], 0); // "OggS"
  page[4] = 0;
  page[5] = flags;
  writeU64(v, 6, granule);
  v.setUint32(14, serial >>> 0, true);
  v.setUint32(18, sequence >>> 0, true);
  page[26] = lacing.length;
  page.set(lacing, 27);
  let o = 27 + lacing.length;
  for (const p of packets) {
    page.set(p, o);
    o += p.length;
  }
  v.setUint32(22, crc32(page), true);
  return page;
}

export function opusHead(channelCount: number, preSkip: number, inputSampleRate: number): Uint8Array {
  if (channelCount < 1 || channelCount > 2) throw new RangeError("Ogg Opus without an encoder header supports 1 or 2 channels");
  const h = new Uint8Array(19);
  const v = new DataView(h.buffer);
  h.set(new TextEncoder().encode("OpusHead"), 0);
  h[8] = 1;
  h[9] = channelCount;
  v.setUint16(10, preSkip, true);
  v.setUint32(12, inputSampleRate, true);
  v.setInt16(16, 0, true);
  h[18] = 0; // mapping family 0
  return h;
}

export function opusTags(vendor: string, comments: string[] = []): Uint8Array {
  const enc = new TextEncoder();
  const vb = enc.encode(vendor);
  const cs = comments.map((c) => enc.encode(c));
  const out = new Uint8Array(8 + 4 + vb.length + 4 + cs.reduce((s, c) => s + 4 + c.length, 0));
  const v = new DataView(out.buffer);
  out.set(enc.encode("OpusTags"), 0);
  v.setUint32(8, vb.length, true);
  out.set(vb, 12);
  let o = 12 + vb.length;
  v.setUint32(o, cs.length, true);
  o += 4;
  for (const c of cs) {
    v.setUint32(o, c.length, true);
    out.set(c, o + 4);
    o += 4 + c.length;
  }
  return out;
}

/** Frame duration in 48 kHz samples for TOC config 0…31 (RFC 6716 §3.1). */
function frameSamples(config: number): number {
  if (config < 12) return [480, 960, 1920, 2880][config & 3];
  if (config < 16) return [480, 960][config & 1];
  return [120, 240, 480, 960][config & 3];
}

/** Duration of an Opus packet in 48 kHz samples, from its TOC byte (0 for an empty/invalid packet). */
export function opusPacketSamples(packet: Uint8Array): number {
  if (!packet.length) return 0;
  const toc = packet[0];
  const code = toc & 3;
  const frames = code === 0 ? 1 : code === 3 ? (packet.length > 1 ? packet[1] & 0x3f : 0) : 2;
  return frames * frameSamples(toc >> 3);
}

export function createOggOpusMuxer(opts: OggOpusMuxerOptions): OggOpusMuxer {
  const serial = (opts.serial ?? Math.floor(Math.random() * 2 ** 32)) >>> 0;
  const preSkip = Math.max(0, Math.min(65535, Math.round(opts.preSkip)));
  const pageTarget = opts.pageSamples ?? 48000;
  let head: Uint8Array;
  if (opts.opusHead && opts.opusHead.length >= 19 && String.fromCharCode(...opts.opusHead.subarray(0, 8)) === "OpusHead") {
    head = opts.opusHead.slice();
    new DataView(head.buffer).setUint16(10, preSkip, true);
  } else {
    head = opusHead(opts.channelCount, preSkip, opts.inputSampleRate);
  }
  let seq = 0;
  let pages: Uint8Array[] = [
    oggPage([head], FLAG_BOS, 0, serial, seq++),
    oggPage([opusTags(opts.vendor ?? "KissThePDF", ["ENCODER=KissThePDF"])], 0, 0, serial, seq++),
  ];
  let cur: Uint8Array[] = [];
  let curSegments = 0;
  let curSamples = 0;
  let granule = 0;
  let finished = false;

  const flush = (flags: number, finalGranule = granule) => {
    pages.push(oggPage(cur, flags, finalGranule, serial, seq++));
    cur = [];
    curSegments = 0;
    curSamples = 0;
  };

  return {
    addPacket(data, samples48k) {
      if (finished) throw new Error("Ogg muxer already finished");
      const segs = Math.floor(data.length / 255) + 1;
      if (segs > 255) throw new RangeError("Opus packet too large for one Ogg page");
      if (cur.length && (curSegments + segs > 255 || curSamples >= pageTarget)) flush(0);
      cur.push(data);
      curSegments += segs;
      curSamples += samples48k;
      granule += samples48k;
    },
    drain() {
      const out = pages;
      pages = [];
      return out;
    },
    finish(totalSamples48k) {
      if (finished) throw new Error("Ogg muxer already finished");
      finished = true;
      let last = granule;
      if (totalSamples48k !== undefined) last = Math.min(granule, preSkip + Math.max(0, Math.round(totalSamples48k)));
      // An end-trimmed granule must not fall before the previous page's granule.
      flush(FLAG_EOS, Math.max(last, granule - curSamples));
      const out = pages;
      pages = [];
      return out;
    },
  };
}

export const OGG_FLAGS = { CONTINUED: FLAG_CONTINUED, BOS: FLAG_BOS, EOS: FLAG_EOS };
