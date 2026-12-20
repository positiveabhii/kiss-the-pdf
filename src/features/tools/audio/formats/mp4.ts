/**
 * M4A (MP4/ISO BMFF) muxer for a single AAC-LC audio track, pure.
 *
 * Layout: ftyp (M4A, isom, mp42), moov (before mdat, so players can start
 * before the whole file is read), mdat. The sample table uses stts runs,
 * one chunk per ~second (stsc), stsz, and stco (co64 past 4 GiB). With
 * `encoderDelay`, an edts/elst entry hides the encoder's priming samples and,
 * when the input length is passed to `finish()`, the padding at the end.
 */
import { BitWriter } from "./bits";

export interface M4aMuxerOptions {
  sampleRate: number;
  channelCount: number;
  /**
   * AudioSpecificConfig, e.g. WebCodecs `decoderConfig.description` (an ES_Descriptor
   * or esds payload is accepted too and unwrapped). Built for AAC-LC when omitted.
   */
  audioSpecificConfig?: Uint8Array;
  /** Priming samples at the start to hide with an edit list. */
  encoderDelay?: number;
  /** Bitrate hint for the esds (bits/s); computed from the data when omitted. */
  avgBitrate?: number;
}

export interface M4aMuxer {
  /** One raw AAC access unit (no ADTS header) and its duration in samples (1024 for AAC-LC). */
  addSample(data: Uint8Array, durationSamples: number): void;
  /**
   * Returns the whole file as parts: `[ftyp, moov, mdat header, ...samples]`.
   * `totalInputSamples` (real input length) trims encoder padding at the end via the edit list.
   */
  finish(totalInputSamples?: number): Uint8Array[];
}

const AAC_RATES = [96000, 88200, 64000, 48000, 44100, 32000, 24000, 22050, 16000, 12000, 11025, 8000, 7350];

/** AudioSpecificConfig for AAC-LC (object type 2) without SBR/PS. */
export function aacAudioSpecificConfig(sampleRate: number, channelCount: number): Uint8Array {
  // Channel configurations 1…6 are 1…6 channels; 7 means 8 channels (7.1).
  const chanCfg = channelCount >= 1 && channelCount <= 6 ? channelCount : channelCount === 8 ? 7 : -1;
  if (chanCfg < 0) throw new RangeError("AAC supports 1–6 or 8 channels");
  const idx = AAC_RATES.indexOf(sampleRate);
  const w = new BitWriter(8);
  w.bits(2, 5); // AAC-LC
  if (idx >= 0) w.bits(idx, 4);
  else {
    w.bits(15, 4); // explicit frequency
    w.bits(sampleRate, 24);
  }
  w.bits(chanCfg, 4);
  w.bits(0, 3); // frameLengthFlag (1024), dependsOnCoreCoder, extensionFlag
  w.align();
  return w.bytes();
}

/**
 * Normalises an encoder's AAC `description` to a bare AudioSpecificConfig.
 * Chromium gives the ASC itself; WebKit gives a whole ES_Descriptor (tag 3),
 * and some encoders an esds payload with version/flags in front. Returns null
 * when nothing usable is found.
 */
export function extractAudioSpecificConfig(desc: Uint8Array): Uint8Array | null {
  if (!desc.length) return null;
  let b = desc;
  if (b.length > 5 && b[0] === 0 && b[1] === 0 && b[2] === 0 && b[3] === 0 && b[4] === 0x03) b = b.subarray(4);
  if (b[0] !== 0x03) return b[0] >> 3 ? desc.slice() : null; // object type 0 is invalid: not an ASC
  const readLen = (o: number): [number, number] => {
    let len = 0;
    for (let i = 0; i < 4 && o < b.length; i++) {
      const v = b[o++];
      len = (len << 7) | (v & 0x7f);
      if (!(v & 0x80)) break;
    }
    return [len, o];
  };
  // Walk descriptors depth-first looking for DecoderSpecificInfo (tag 5).
  const walk = (o: number, end: number): Uint8Array | null => {
    while (o < end) {
      const t = b[o];
      const [len, body] = readLen(o + 1);
      if (t === 0x05) return b.slice(body, body + len);
      if (t === 0x03) {
        let p = body + 2; // ES_ID
        const flags = b[p++];
        if (flags & 0x80) p += 2; // dependsOn_ES_ID
        if (flags & 0x40) p += 1 + b[p]; // URL
        if (flags & 0x20) p += 2; // OCR_ES_ID
        const r = walk(p, body + len);
        if (r) return r;
      } else if (t === 0x04) {
        const r = walk(body + 13, body + len);
        if (r) return r;
      }
      o = body + len;
    }
    return null;
  };
  return walk(0, b.length);
}

// ---------------------------------------------------------------- box writing

class Buf {
  private b = new Uint8Array(1024);
  len = 0;
  private grow(n: number) {
    if (this.len + n <= this.b.length) return;
    let s = this.b.length * 2;
    while (s < this.len + n) s *= 2;
    const nb = new Uint8Array(s);
    nb.set(this.b.subarray(0, this.len));
    this.b = nb;
  }
  u8(v: number) {
    this.grow(1);
    this.b[this.len++] = v & 0xff;
  }
  u16(v: number) {
    this.u8(v >> 8);
    this.u8(v);
  }
  u24(v: number) {
    this.u8(v >> 16);
    this.u16(v);
  }
  u32(v: number) {
    this.u16(Math.floor(v / 65536) & 0xffff);
    this.u16(v & 0xffff);
  }
  u64(v: number) {
    this.u32(Math.floor(v / 2 ** 32));
    this.u32(v >>> 0);
  }
  str(s: string) {
    for (let i = 0; i < s.length; i++) this.u8(s.charCodeAt(i));
  }
  bytes(d: Uint8Array) {
    this.grow(d.length);
    this.b.set(d, this.len);
    this.len += d.length;
  }
  zeros(n: number) {
    this.grow(n);
    this.b.fill(0, this.len, this.len + n);
    this.len += n;
  }
  /** Writes a box: size placeholder, type, body, then patches the size. */
  box(type: string, body: () => void) {
    const start = this.len;
    this.u32(0);
    this.str(type);
    body();
    const size = this.len - start;
    this.b[start] = size >>> 24;
    this.b[start + 1] = (size >> 16) & 0xff;
    this.b[start + 2] = (size >> 8) & 0xff;
    this.b[start + 3] = size & 0xff;
  }
  full(type: string, version: number, flags: number, body: () => void) {
    this.box(type, () => {
      this.u8(version);
      this.u24(flags);
      body();
    });
  }
  out(): Uint8Array {
    return this.b.slice(0, this.len);
  }
}

const MATRIX = [0x00010000, 0, 0, 0, 0x00010000, 0, 0, 0, 0x40000000];

/** MPEG-4 descriptor header with a one- or four-byte length. */
function descriptor(b: Buf, tag: number, body: Uint8Array) {
  b.u8(tag);
  if (body.length < 128) b.u8(body.length);
  else {
    b.u8(0x80 | ((body.length >> 21) & 0x7f));
    b.u8(0x80 | ((body.length >> 14) & 0x7f));
    b.u8(0x80 | ((body.length >> 7) & 0x7f));
    b.u8(body.length & 0x7f);
  }
  b.bytes(body);
}

function esdsBody(asc: Uint8Array, maxBitrate: number, avgBitrate: number, bufferSize: number): Uint8Array {
  const dsi = new Buf();
  descriptor(dsi, 0x05, asc);
  const dcd = new Buf();
  dcd.u8(0x40); // Audio ISO/IEC 14496-3
  dcd.u8((0x05 << 2) | 1); // audio stream, upstream 0, reserved 1
  dcd.u24(Math.min(bufferSize, 0xffffff));
  dcd.u32(maxBitrate);
  dcd.u32(avgBitrate);
  dcd.bytes(dsi.out());
  const es = new Buf();
  es.u16(0); // ES_ID
  es.u8(0); // flags
  descriptor(es, 0x04, dcd.out());
  descriptor(es, 0x06, Uint8Array.of(0x02));
  const top = new Buf();
  descriptor(top, 0x03, es.out());
  return top.out();
}

export function createM4aMuxer(opts: M4aMuxerOptions): M4aMuxer {
  const { sampleRate, channelCount } = opts;
  if (!(sampleRate > 0 && Number.isInteger(sampleRate))) throw new RangeError("Bad sample rate");
  const asc =
    (opts.audioSpecificConfig && extractAudioSpecificConfig(opts.audioSpecificConfig)) ?? aacAudioSpecificConfig(sampleRate, channelCount);
  const delay = Math.max(0, Math.round(opts.encoderDelay ?? 0));
  const samples: Uint8Array[] = [];
  const durations: number[] = [];
  let totalDuration = 0;
  let totalBytes = 0;
  let finished = false;

  return {
    addSample(data, durationSamples) {
      if (finished) throw new Error("M4A muxer already finished");
      samples.push(data);
      durations.push(durationSamples);
      totalDuration += durationSamples;
      totalBytes += data.length;
    },
    finish(totalInputSamples) {
      if (finished) throw new Error("M4A muxer already finished");
      finished = true;
      const count = samples.length;
      // Chunks of about one second.
      const perChunk = Math.max(1, Math.round(sampleRate / 1024));
      const chunkCount = Math.ceil(count / perChunk);
      const mdatHeader = totalBytes + 8 > 0xffffffff ? 16 : 8;

      // stts runs
      const stts: [number, number][] = [];
      for (const d of durations) {
        const last = stts[stts.length - 1];
        if (last && last[1] === d) last[0]++;
        else stts.push([1, d]);
      }
      // Edit list: hide priming and (optionally) end padding.
      const available = Math.max(0, totalDuration - delay);
      const playable = totalInputSamples !== undefined ? Math.min(available, Math.max(0, Math.round(totalInputSamples))) : available;
      const useEdit = delay > 0 || playable !== totalDuration;
      const movieDuration = useEdit ? playable : totalDuration;
      const seconds = totalDuration / sampleRate || 1;
      const avgBitrate = opts.avgBitrate ?? Math.round((totalBytes * 8) / seconds);
      let maxSample = 0;
      for (const s of samples) maxSample = Math.max(maxSample, s.length);
      // Peak bitrate over one-second windows is close to avg for CBR-ish AAC; report the max per-frame rate bound.
      const maxBitrate = Math.max(avgBitrate, Math.round((maxSample * 8 * sampleRate) / 1024));

      const ftyp = new Buf();
      ftyp.box("ftyp", () => {
        ftyp.str("M4A ");
        ftyp.u32(0);
        ftyp.str("M4A isomiso2mp42");
      });
      const ftypBytes = ftyp.out();

      const build = (co64: boolean, moovSize: number): Uint8Array => {
        const b = new Buf();
        const base = ftypBytes.length + moovSize + mdatHeader;
        b.box("moov", () => {
          b.full("mvhd", 0, 0, () => {
            b.u32(0);
            b.u32(0);
            b.u32(sampleRate);
            b.u32(movieDuration);
            b.u32(0x00010000); // rate 1.0
            b.u16(0x0100); // volume 1.0
            b.zeros(10);
            for (const m of MATRIX) b.u32(m);
            b.zeros(24);
            b.u32(2); // next track ID
          });
          b.box("trak", () => {
            b.full("tkhd", 0, 7, () => {
              b.u32(0);
              b.u32(0);
              b.u32(1); // track ID
              b.u32(0);
              b.u32(movieDuration);
              b.zeros(8);
              b.u16(0); // layer
              b.u16(1); // alternate group
              b.u16(0x0100); // volume
              b.u16(0);
              for (const m of MATRIX) b.u32(m);
              b.u32(0);
              b.u32(0);
            });
            if (useEdit) {
              b.box("edts", () => {
                b.full("elst", 0, 0, () => {
                  b.u32(1);
                  b.u32(movieDuration); // segment duration (movie timescale)
                  b.u32(delay); // media time
                  b.u16(1);
                  b.u16(0);
                });
              });
            }
            b.box("mdia", () => {
              b.full("mdhd", 0, 0, () => {
                b.u32(0);
                b.u32(0);
                b.u32(sampleRate);
                b.u32(totalDuration);
                b.u16(0x55c4); // "und"
                b.u16(0);
              });
              b.full("hdlr", 0, 0, () => {
                b.u32(0);
                b.str("soun");
                b.zeros(12);
                b.str("SoundHandler\0");
              });
              b.box("minf", () => {
                b.full("smhd", 0, 0, () => {
                  b.u16(0);
                  b.u16(0);
                });
                b.box("dinf", () => {
                  b.full("dref", 0, 0, () => {
                    b.u32(1);
                    b.full("url ", 0, 1, () => {});
                  });
                });
                b.box("stbl", () => {
                  b.full("stsd", 0, 0, () => {
                    b.u32(1);
                    b.box("mp4a", () => {
                      b.zeros(6);
                      b.u16(1); // data reference index
                      b.zeros(8);
                      b.u16(channelCount);
                      b.u16(16);
                      b.u16(0);
                      b.u16(0);
                      b.u32(sampleRate <= 0xffff ? sampleRate * 65536 : 0);
                      b.full("esds", 0, 0, () => b.bytes(esdsBody(asc, maxBitrate, avgBitrate, maxSample)));
                    });
                  });
                  b.full("stts", 0, 0, () => {
                    b.u32(stts.length);
                    for (const [n, d] of stts) {
                      b.u32(n);
                      b.u32(d);
                    }
                  });
                  b.full("stsc", 0, 0, () => {
                    const lastCount = count - (chunkCount - 1) * perChunk;
                    const entries: [number, number][] = [];
                    if (chunkCount > 0) entries.push([1, Math.min(perChunk, count)]);
                    if (chunkCount > 1 && lastCount !== perChunk) entries.push([chunkCount, lastCount]);
                    b.u32(entries.length);
                    for (const [first, n] of entries) {
                      b.u32(first);
                      b.u32(n);
                      b.u32(1);
                    }
                  });
                  b.full("stsz", 0, 0, () => {
                    b.u32(0);
                    b.u32(count);
                    for (const s of samples) b.u32(s.length);
                  });
                  b.full(co64 ? "co64" : "stco", 0, 0, () => {
                    b.u32(chunkCount);
                    let off = base;
                    for (let c = 0; c < chunkCount; c++) {
                      if (co64) b.u64(off);
                      else b.u32(off);
                      const end = Math.min(count, (c + 1) * perChunk);
                      for (let i = c * perChunk; i < end; i++) off += samples[i].length;
                    }
                  });
                });
              });
            });
          });
        });
        return b.out();
      };

      // The moov size does not depend on the offsets' values, only on stco vs co64.
      const co64 = ftypBytes.length + build(true, 0).length + mdatHeader + totalBytes > 0xffffffff;
      const size = build(co64, 0).length;
      const moov = build(co64, size);

      const mdat = new Buf();
      if (mdatHeader === 8) {
        mdat.u32(totalBytes + 8);
        mdat.str("mdat");
      } else {
        mdat.u32(1);
        mdat.str("mdat");
        mdat.u64(totalBytes + 16);
      }
      return [ftypBytes, moov, mdat.out(), ...samples];
    },
  };
}
