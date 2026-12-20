/**
 * MP3 export (browser): float PCM → 16-bit (TPDF dither) → LAME in a Web
 * Worker (`public/audio/mp3-worker.js`, which loads `/vendor/lame/lame.min.js`).
 *
 * LAME (lamejs, LGPL-3.0) stays a separate, replaceable static file loaded
 * only by that worker; it is never bundled into the app.
 *
 * Sample rates: MP3 only has the rates in `MP3_SAMPLE_RATES`. For any other
 * rate the caller must resample first (`encode.ts` does that automatically).
 * Channels: 1 or 2 (downmix first).
 *
 * The file starts with a Xing "Info" + LAME tag frame (frame count, encoder
 * delay and padding), so players that honour it play exactly the input length.
 */
import type { Channels } from "../dsp/types";
import { mp3InfoFrame } from "./mp3-info";
import { createQuantizer, type Quantizer } from "./quantize";
import { resampleInto } from "./stream-resample";
import type { StreamingEncoder } from "./types";

/** MPEG-1 (32/44.1/48 kHz), MPEG-2 (16/22.05/24 kHz) and MPEG-2.5 (8/11.025/12 kHz). */
export const MP3_SAMPLE_RATES = [8000, 11025, 12000, 16000, 22050, 24000, 32000, 44100, 48000] as const;

export const MP3_WORKER_URL = "/audio/mp3-worker.js";

const MPEG1_KBPS = [32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320];
const MPEG2_KBPS = [8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160];

/** Bitrates (kbps) valid at `sampleRate`. */
export function mp3Bitrates(sampleRate: number): number[] {
  if (sampleRate >= 32000) return MPEG1_KBPS;
  if (sampleRate >= 16000) return MPEG2_KBPS;
  return MPEG2_KBPS.filter((k) => k <= 64); // LAME's MPEG-2.5 range
}

/** Nearest valid bitrate for the sample rate. */
export function nearestMp3Bitrate(sampleRate: number, kbps: number): number {
  const list = mp3Bitrates(sampleRate);
  let best = list[0];
  for (const k of list) if (Math.abs(k - kbps) < Math.abs(best - kbps)) best = k;
  return best;
}

/** Nearest MP3 rate at or above `rate` (or the highest), for callers that resample. */
export function mp3TargetRate(rate: number): number {
  for (const r of MP3_SAMPLE_RATES) if (r >= rate) return r;
  return 48000;
}

/**
 * Where LAME (with its default settings, as lamejs runs it) lowers the output
 * rate for a bitrate: channels → input rate → kbps → output rate. Measured
 * from lamejs 1.2.1; combinations not listed keep their rate. lamejs's own
 * resampler produces near-silence, so `createMp3Encoder` resamples to these
 * rates itself (band-limited, DSP layer) and LAME never resamples.
 */
const LAME_RATE_DROPS: Record<number, Record<number, Record<number, number>>> = {
  1: {
    11025: { 8: 8000 },
    12000: { 8: 8000 },
    16000: { 8: 8000 },
    22050: { 8: 8000, 16: 16000, 24: 16000 },
    24000: { 8: 8000, 16: 16000, 24: 16000, 32: 22050 },
    32000: { 32: 22050, 40: 24000 },
    44100: { 32: 22050, 40: 24000, 48: 32000, 56: 32000 },
    48000: { 32: 22050, 40: 24000, 48: 32000, 56: 32000 },
  },
  2: {
    11025: { 8: 8000, 16: 8000, 24: 8000 },
    12000: { 8: 8000, 16: 8000, 24: 8000 },
    16000: { 8: 8000, 16: 8000, 24: 8000 },
    22050: { 8: 8000, 16: 8000, 24: 8000, 32: 16000, 40: 16000 },
    24000: { 8: 8000, 16: 8000, 24: 8000, 32: 16000, 40: 16000, 48: 22050 },
    32000: { 32: 16000, 40: 16000, 48: 22050, 56: 24000, 64: 24000 },
    44100: { 32: 16000, 40: 16000, 48: 22050, 56: 24000, 64: 24000, 80: 32000, 96: 32000 },
    48000: { 32: 16000, 40: 16000, 48: 22050, 56: 24000, 64: 24000, 80: 32000, 96: 32000, 112: 44100 },
  },
};

/**
 * Sample rate the MP3 file will have for this input rate (an MP3 rate),
 * channel count and bitrate: low bitrates are written at a lower rate, as
 * LAME does by default (e.g. 64 kbps stereo at 44.1 kHz → 24 kHz).
 */
export function mp3OutputRate(sampleRate: number, channelCount: number, bitrateKbps: number): number {
  const kbps = nearestMp3Bitrate(sampleRate, bitrateKbps);
  return LAME_RATE_DROPS[channelCount === 1 ? 1 : 2][sampleRate]?.[kbps] ?? sampleRate;
}

type WorkerReply =
  | { type: "ready" }
  | { type: "ack" | "done"; id: number; data: Uint8Array }
  | { type: "error"; id?: number; message: string };

const MAX_IN_FLIGHT = 3;

export interface Mp3EncoderOptions {
  /** Worker script URL (default `/audio/mp3-worker.js`). */
  workerUrl?: string;
}

/**
 * Streaming MP3 encoder for audio at one of `MP3_SAMPLE_RATES` (throws for
 * other rates: resample first). The bitrate snaps to the nearest valid one;
 * at low bitrates the file is written at `mp3OutputRate(...)`.
 */
export function createMp3Encoder(
  sampleRate: number,
  channelCount: number,
  bitrateKbps: number,
  options: Mp3EncoderOptions = {},
): StreamingEncoder {
  if (!(MP3_SAMPLE_RATES as readonly number[]).includes(sampleRate)) {
    throw new RangeError(`MP3 does not support ${sampleRate} Hz. Resample to one of ${MP3_SAMPLE_RATES.join(", ")} Hz first.`);
  }
  if (channelCount !== 1 && channelCount !== 2) throw new RangeError("MP3 supports mono or stereo; downmix first.");
  if (typeof Worker === "undefined") throw new Error("This browser cannot run Web Workers, which MP3 export needs.");
  const outRate = mp3OutputRate(sampleRate, channelCount, bitrateKbps);
  const kbps = nearestMp3Bitrate(outRate, bitrateKbps);
  return resampleInto(createLameEncoder(outRate, channelCount, kbps, options), sampleRate, outRate, channelCount);
}

/** LAME in the worker at a rate it keeps (see `LAME_RATE_DROPS`). */
function createLameEncoder(sampleRate: number, channelCount: number, kbps: number, options: Mp3EncoderOptions): StreamingEncoder {

  const worker = new Worker(options.workerUrl ?? MP3_WORKER_URL);
  const parts: Uint8Array<ArrayBuffer>[] = [];
  let inputSamples = 0;
  const quantizers: Quantizer[] = Array.from({ length: channelCount }, (_, c) => createQuantizer(16, true, 0x4d503300 + c));
  let failure: Error | null = null;
  let state: "open" | "finishing" | "done" | "aborted" = "open";
  let nextId = 1;
  let inFlight = 0;
  let wake: (() => void) | null = null;
  let finishResolve: ((b: Uint8Array) => void) | null = null;
  let finishReject: ((e: Error) => void) | null = null;

  let readyResolve: () => void = () => {};
  let readyReject: (e: Error) => void = () => {};
  const ready = new Promise<void>((res, rej) => {
    readyResolve = res;
    readyReject = rej;
  });
  ready.catch(() => {}); // surfaced through write()/finish()

  const fail = (e: Error) => {
    if (!failure) failure = e;
    readyReject(e);
    finishReject?.(e);
    const w = wake;
    wake = null;
    w?.();
    worker.terminate();
  };

  worker.onmessage = (ev: MessageEvent<WorkerReply>) => {
    const m = ev.data;
    if (m.type === "ready") readyResolve();
    else if (m.type === "ack") {
      if (m.data.length) parts.push(m.data as Uint8Array<ArrayBuffer>);
      inFlight--;
      const w = wake;
      wake = null;
      w?.();
    } else if (m.type === "done") {
      if (m.data.length) parts.push(m.data as Uint8Array<ArrayBuffer>);
      finishResolve?.(m.data);
    } else if (m.type === "error") {
      fail(new Error(`MP3 encoder: ${m.message}`));
    }
  };
  worker.onerror = (ev: ErrorEvent) => {
    ev.preventDefault();
    fail(new Error(`The MP3 encoder could not start (${ev.message || "worker failed to load"}).`));
  };
  worker.postMessage({ type: "init", channels: channelCount, sampleRate, kbps });

  const check = () => {
    if (failure) throw failure;
    if (state === "aborted") throw new Error("Encoder was aborted");
    if (state !== "open") throw new Error("Encoder already finished");
  };

  return {
    async write(chunk: Channels) {
      check();
      if (chunk.length !== channelCount) throw new RangeError(`Expected ${channelCount} channel(s), got ${chunk.length}`);
      const n = chunk[0].length;
      if (!n) return;
      await ready;
      while (inFlight >= MAX_IN_FLIGHT && !failure) await new Promise<void>((res) => (wake = res));
      check();
      const left = new Int16Array(n);
      quantizers[0](chunk[0], left);
      const msg: { type: "pcm"; id: number; left: Int16Array; right?: Int16Array } = { type: "pcm", id: nextId++, left };
      const transfer: ArrayBuffer[] = [left.buffer];
      if (channelCount === 2) {
        const right = new Int16Array(n);
        quantizers[1](chunk[1], right);
        msg.right = right;
        transfer.push(right.buffer);
      }
      inFlight++;
      inputSamples += n;
      worker.postMessage(msg, transfer);
    },
    async finish() {
      check();
      state = "finishing";
      await ready;
      const done = new Promise<Uint8Array>((res, rej) => {
        finishResolve = res;
        finishReject = rej;
      });
      worker.postMessage({ type: "finish", id: nextId++ });
      await done;
      state = "done";
      worker.terminate();
      // Prepend a Xing "Info" + LAME tag frame so players trim encoder delay and padding (gapless, exact length).
      const audio = new Uint8Array(parts.reduce((s, p) => s + p.length, 0));
      let o = 0;
      for (const p of parts) {
        audio.set(p, o);
        o += p.length;
      }
      const info = mp3InfoFrame(audio, inputSamples, kbps, sampleRate);
      return new Blob(info ? [info as Uint8Array<ArrayBuffer>, audio] : [audio], { type: "audio/mpeg" });
    },
    abort() {
      if (state === "done") return;
      state = "aborted";
      parts.length = 0;
      worker.terminate();
      fail(new Error("Encoder was aborted"));
    },
  };
}
