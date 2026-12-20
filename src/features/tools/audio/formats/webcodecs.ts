/**
 * Opus (Ogg) and AAC (M4A) export through the browser's own WebCodecs
 * `AudioEncoder` (browser only). Nothing leaves the device; when a browser has
 * no encoder for a codec, `probeWebCodecs()` says so and export is refused
 * instead of producing a different format.
 *
 * Sample rates: Opus is always encoded at 48 kHz. Input at any other rate is
 * resampled here, in a streaming fashion with the DSP layer's band-limited
 * resampler (`stream-resample.ts`, identical to one-shot resampling, no
 * boundary clicks); callers can pass audio at its native rate. The original
 * rate is recorded in OpusHead. AAC uses the input rate when the browser's
 * encoder accepts it, otherwise 48 kHz (then 44.1 kHz) with the same resampler.
 *
 * Gapless: Opus pre-skip comes from the encoder's OpusHead when it provides
 * one, else 312 (libopus' lookahead at 48 kHz); the final Ogg granule trims
 * the padding. AAC priming (from a negative first timestamp when reported,
 * else `AAC_DEFAULT_PRIMING`) and padding are hidden with an MP4 edit list.
 */
import type { Channels } from "../dsp/types";
import { createM4aMuxer, type M4aMuxer } from "./mp4";
import { createOggOpusMuxer, opusPacketSamples, type OggOpusMuxer } from "./ogg";
import { createStreamResampler, type StreamResampler } from "./stream-resample";
import type { StreamingEncoder } from "./types";

export type WebCodec = "opus" | "aac";

export interface WebCodecsProbe {
  opus: boolean;
  aac: boolean;
  /** User-facing reason per unsupported codec. */
  reasons: Partial<Record<WebCodec, string>>;
}

export interface WebCodecsEncoderOptions {
  codec: WebCodec;
  /** Rate of the audio given to `write()` (any rate; see the module note). */
  sampleRate: number;
  /** 1 or 2. */
  channelCount: number;
  bitrateKbps: number;
}

/** libopus lookahead at 48 kHz, used when the encoder reports no pre-skip. */
export const OPUS_DEFAULT_PRESKIP = 312;
/** AAC-LC encoder delay used when the encoder reports none (Apple/Chromium AudioToolbox and FDK use 2112; plain LC frames 1024). */
export const AAC_DEFAULT_PRIMING = 2112;

const AAC_CODEC = "mp4a.40.2";
const MAX_QUEUE = 8;

function hasAudioEncoder(): boolean {
  return typeof AudioEncoder !== "undefined" && typeof AudioData !== "undefined";
}

async function supported(config: AudioEncoderConfig): Promise<boolean> {
  try {
    const r = await AudioEncoder.isConfigSupported(config);
    return r.supported === true;
  } catch {
    return false;
  }
}

function opusConfig(channels: number, bitrate: number, detailed: boolean): AudioEncoderConfig {
  const c: AudioEncoderConfig = { codec: "opus", sampleRate: 48000, numberOfChannels: channels, bitrate };
  if (detailed) (c as AudioEncoderConfig & { opus?: Record<string, unknown> }).opus = { format: "opus", frameDuration: 20000 };
  return c;
}

function aacConfig(rate: number, channels: number, bitrate: number): AudioEncoderConfig {
  const c: AudioEncoderConfig = { codec: AAC_CODEC, sampleRate: rate, numberOfChannels: channels, bitrate };
  (c as AudioEncoderConfig & { aac?: Record<string, unknown> }).aac = { format: "aac" };
  return c;
}

export async function probeWebCodecs(): Promise<WebCodecsProbe> {
  if (!hasAudioEncoder()) {
    const why = "This browser has no built-in audio encoder (WebCodecs). Try a recent Chrome, Edge or Firefox.";
    return { opus: false, aac: false, reasons: { opus: why, aac: why } };
  }
  const [opus, aac48, aac44] = await Promise.all([
    supported(opusConfig(2, 96000, false)),
    supported(aacConfig(48000, 2, 160000)),
    supported(aacConfig(44100, 2, 160000)),
  ]);
  const aac = aac48 || aac44;
  const reasons: WebCodecsProbe["reasons"] = {};
  if (!opus) reasons.opus = "This browser has no Opus encoder (WebCodecs). Try Chrome, Edge or Firefox.";
  if (!aac) {
    reasons.aac =
      "This browser has no AAC encoder (WebCodecs); AAC is patent-licensed and only some browsers ship one. Try Chrome or Edge on Windows or macOS, or Safari, or pick Opus, MP3 or FLAC.";
  }
  return { opus, aac, reasons };
}

function readOpusPreSkip(desc: Uint8Array | null): number | null {
  if (!desc || desc.length < 19) return null;
  if (String.fromCharCode(...desc.subarray(0, 8)) !== "OpusHead") return null;
  return desc[10] | (desc[11] << 8);
}

function toBytes(src: AllowSharedBufferSource | undefined): Uint8Array | null {
  if (!src) return null;
  if (src instanceof ArrayBuffer) return new Uint8Array(src.slice(0));
  if (ArrayBuffer.isView(src)) return new Uint8Array(src.buffer, src.byteOffset, src.byteLength).slice();
  return null;
}

export async function createWebCodecsEncoder(opts: WebCodecsEncoderOptions): Promise<StreamingEncoder> {
  const { codec, sampleRate, channelCount } = opts;
  if (!hasAudioEncoder()) throw new Error("This browser has no built-in audio encoder (WebCodecs).");
  if (channelCount !== 1 && channelCount !== 2) throw new RangeError(`${codec === "opus" ? "Opus" : "AAC"} export supports mono or stereo; downmix first.`);
  const bitrate = Math.round(opts.bitrateKbps * 1000);

  // Pick the encode rate and config.
  let encodeRate: number;
  let config: AudioEncoderConfig;
  if (codec === "opus") {
    encodeRate = 48000;
    config = opusConfig(channelCount, bitrate, true);
    if (!(await supported(config))) {
      config = opusConfig(channelCount, bitrate, false);
      if (!(await supported(config))) throw new Error("This browser has no Opus encoder (WebCodecs).");
    }
  } else {
    const candidates = [sampleRate, 48000, 44100].filter((r, i, a) => a.indexOf(r) === i);
    let found: AudioEncoderConfig | null = null;
    encodeRate = 0;
    for (const r of candidates) {
      const c = aacConfig(r, channelCount, bitrate);
      if (await supported(c)) {
        found = c;
        encodeRate = r;
        break;
      }
    }
    if (!found) throw new Error("This browser has no AAC encoder (WebCodecs).");
    config = found;
  }
  const resampler: StreamResampler | null = encodeRate !== sampleRate ? createStreamResampler(sampleRate, encodeRate, channelCount) : null;

  let failure: Error | null = null;
  let state: "open" | "finishing" | "done" | "aborted" = "open";
  let description: Uint8Array | null = null;
  let firstTimestamp: number | null = null;
  const parts: BlobPart[] = [];
  let ogg: OggOpusMuxer | null = null;
  const aacFrames: { data: Uint8Array; duration: number }[] = [];
  let framesIn = 0; // at encodeRate
  let inputFrames = 0; // at sampleRate

  const ensureOgg = () => {
    if (!ogg) {
      const preSkip = readOpusPreSkip(description) ?? OPUS_DEFAULT_PRESKIP;
      ogg = createOggOpusMuxer({
        channelCount,
        preSkip,
        inputSampleRate: sampleRate,
        opusHead: description && readOpusPreSkip(description) !== null ? description : undefined,
      });
    }
    return ogg;
  };

  const encoder = new AudioEncoder({
    output(chunk, meta) {
      const d = toBytes(meta?.decoderConfig?.description);
      if (d && !description) description = d;
      if (firstTimestamp === null) firstTimestamp = chunk.timestamp;
      const data = new Uint8Array(chunk.byteLength);
      chunk.copyTo(data);
      if (codec === "opus") {
        const mux = ensureOgg();
        const n = opusPacketSamples(data) || Math.round(((chunk.duration ?? 20000) * 48000) / 1e6);
        mux.addPacket(data, n);
        for (const p of mux.drain()) parts.push(p as Uint8Array<ArrayBuffer>);
      } else {
        aacFrames.push({ data, duration: 1024 }); // AAC-LC access units are always 1024 samples
      }
    },
    error(e) {
      failure = e instanceof Error ? e : new Error(String(e));
    },
  });
  encoder.configure(config);

  const waitQueue = async () => {
    while (encoder.encodeQueueSize > MAX_QUEUE && !failure) {
      await new Promise<void>((res) => {
        let settled = false;
        const done = () => {
          if (settled) return;
          settled = true;
          encoder.removeEventListener("dequeue", done);
          res();
        };
        encoder.addEventListener("dequeue", done);
        setTimeout(done, 20); // browsers without the dequeue event
      });
    }
  };

  const feed = (chunk: Channels) => {
    const n = chunk[0]?.length ?? 0;
    if (!n) return;
    const planar = new Float32Array(n * channelCount);
    for (let c = 0; c < channelCount; c++) {
      const src = chunk[c];
      const o = c * n;
      for (let i = 0; i < n; i++) {
        const v = src[i];
        planar[o + i] = v > 1 ? 1 : v < -1 ? -1 : v === v ? v : 0;
      }
    }
    const audio = new AudioData({
      format: "f32-planar",
      sampleRate: encodeRate,
      numberOfFrames: n,
      numberOfChannels: channelCount,
      timestamp: Math.round((framesIn * 1e6) / encodeRate),
      data: planar,
    });
    framesIn += n;
    encoder.encode(audio);
    audio.close();
  };

  const check = () => {
    if (failure) throw failure;
    if (state === "aborted") throw new Error("Encoder was aborted");
    if (state !== "open") throw new Error("Encoder already finished");
  };

  return {
    async write(chunk) {
      check();
      if (chunk.length !== channelCount) throw new RangeError(`Expected ${channelCount} channel(s), got ${chunk.length}`);
      inputFrames += chunk[0].length;
      feed(resampler ? resampler.push(chunk) : chunk);
      await waitQueue();
      check();
    },
    async finish() {
      check();
      state = "finishing";
      if (resampler) feed(resampler.flush());
      await encoder.flush();
      if (failure) throw failure;
      encoder.close();
      state = "done";
      const realFrames = resampler ? Math.round((inputFrames * encodeRate) / sampleRate) : inputFrames;
      if (codec === "opus") {
        const mux = ensureOgg();
        for (const p of mux.finish(realFrames)) parts.push(p as Uint8Array<ArrayBuffer>);
        return new Blob(parts, { type: "audio/ogg; codecs=opus" });
      }
      const ts = firstTimestamp ?? 0;
      const priming = ts < 0 ? Math.round((-ts * encodeRate) / 1e6) : AAC_DEFAULT_PRIMING;
      const m4a: M4aMuxer = createM4aMuxer({
        sampleRate: encodeRate,
        channelCount,
        audioSpecificConfig: description ?? undefined,
        encoderDelay: priming,
        avgBitrate: bitrate,
      });
      for (const f of aacFrames) m4a.addSample(f.data, f.duration);
      return new Blob(m4a.finish(realFrames) as Uint8Array<ArrayBuffer>[], { type: "audio/mp4" });
    },
    abort() {
      if (state === "done" || state === "aborted") return;
      state = "aborted";
      parts.length = 0;
      aacFrames.length = 0;
      try {
        encoder.close();
      } catch {
        /* already closed */
      }
    },
  };
}
