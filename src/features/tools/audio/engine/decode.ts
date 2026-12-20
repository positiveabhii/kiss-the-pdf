import { decodeWav } from "../formats/wav";
import { sniffFormat, type SniffResult } from "../formats/sniff";
import { checkFits, deviceHints, guessDurationSec, memoryBudget } from "./memory";

/**
 * Opening files: the browser's own decoder (decodeAudioData), with a check
 * against the memory budget before anything big is read, and our WAV reader
 * as a fallback for WAV variants a browser refuses (e.g. 32-bit float in
 * older Safari). Errors are sentences a person can act on.
 */

export class AudioFileError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AudioFileError";
  }
}

export const AUDIO_ACCEPT = "audio/*,video/mp4,video/webm,video/quicktime,video/x-matroska,.mp3,.wav,.flac,.m4a,.aac,.ogg,.oga,.opus,.webm,.mp4,.mov,.mkv,.aif,.aiff,.caf,.weba";
export const VIDEO_ACCEPT = "video/*,.mp4,.mov,.webm,.mkv,.m4v";

export async function sniffFile(file: Blob): Promise<SniffResult> {
  const head = new Uint8Array(await file.slice(0, 65536).arrayBuffer());
  return sniffFormat(head, file.size);
}

/** Rough duration before decoding: from the header when it says, else a long-side guess. */
export function estimateDuration(file: Blob & { type?: string; name?: string }, sniff: SniffResult): number {
  if (sniff.durationSec && Number.isFinite(sniff.durationSec)) return sniff.durationSec;
  const video = sniff.isVideo || /^video\//.test(file.type ?? "") || /\.(mp4|mov|m4v|mkv|webm)$/i.test(file.name ?? "");
  if (sniff.container === "wav" && sniff.sampleRate && sniff.channels) return guessDurationSec(file.size, "wav", sniff.sampleRate * sniff.channels * 2);
  return guessDurationSec(file.size, video ? "video" : "audio");
}

let decodeCtx: OfflineAudioContext | null = null;
let decodeRate = 0;
function contextFor(sampleRate: number): OfflineAudioContext {
  if (!decodeCtx || decodeRate !== sampleRate) {
    decodeCtx = new OfflineAudioContext(1, 1, sampleRate);
    decodeRate = sampleRate;
  }
  return decodeCtx;
}

/** A sample rate for a new project: the file's own rate when it is a common one, else 48 kHz. */
export function preferredRate(sniff: SniffResult): number {
  const r = sniff.sampleRate;
  return r && [22050, 24000, 32000, 44100, 48000, 88200, 96000].includes(r) ? r : 48000;
}

export interface DecodeOptions {
  sampleRate: number;
  /** Bytes of decoded audio already held (to check what's left). */
  usedBytes?: number;
  /** Skip the memory check (the caller already asked the person). */
  force?: boolean;
}

const OPEN_HINT =
  "This browser couldn't decode it. MP3, WAV, FLAC, AAC/M4A and Ogg/Opus open in current Chrome, Edge and Firefox; Safari opens MP3, WAV, AAC/M4A and FLAC (Ogg/Opus only in recent versions). Protected files (such as iTunes M4P) can't be opened.";

export async function decodeAudioFile(file: File, opts: DecodeOptions): Promise<AudioBuffer> {
  const sniff = await sniffFile(file);
  const dur = estimateDuration(file, sniff);
  const channels = Math.min(2, sniff.channels ?? 2);
  const hints = deviceHints();
  if (!opts.force) {
    const fit = checkFits({ fileBytes: file.size, durationSec: dur, sampleRate: opts.sampleRate, channelCount: channels, usedBytes: opts.usedBytes ?? 0, budgetBytes: memoryBudget(hints), mobile: hints.mobile, name: file.name });
    if (!fit.ok) throw new AudioFileError(fit.message!);
  }
  let bytes: ArrayBuffer;
  try {
    bytes = await file.arrayBuffer();
  } catch {
    throw new AudioFileError(`“${file.name}” couldn't be read. It may be too large for this device's memory, or it was moved while opening.`);
  }
  const wavFallback = sniff.container === "wav" ? new Uint8Array(bytes.slice(0)) : null;
  try {
    return await contextFor(opts.sampleRate).decodeAudioData(bytes);
  } catch (err) {
    if (wavFallback) {
      try {
        const pcm = decodeWav(wavFallback);
        return toAudioBuffer(pcm.channels, pcm.sampleRate, opts.sampleRate);
      } catch {
        /* fall through to the message below */
      }
    }
    if (sniff.isVideo === true || /^video\//.test(file.type))
      throw new AudioFileError(`No audio could be decoded from “${file.name}”. The video may have no sound track, or its audio codec isn't supported by this browser (AAC and Opus usually work; AC-3 and DTS often don't).`);
    if (sniff.container === "unknown") throw new AudioFileError(`“${file.name}” doesn't look like an audio or video file.`);
    throw new AudioFileError(`“${file.name}” (${sniff.container.toUpperCase()}) couldn't be opened. ${OPEN_HINT}${err instanceof Error && err.message ? ` (${err.message})` : ""}`);
  }
}

/** Planar float data → AudioBuffer at `targetRate` (resampled by an OfflineAudioContext when the rates differ). */
export async function toAudioBuffer(channels: Float32Array[], rate: number, targetRate = rate): Promise<AudioBuffer> {
  const length = channels[0]?.length ?? 0;
  const buf = new AudioBuffer({ length: Math.max(1, length), numberOfChannels: Math.max(1, channels.length), sampleRate: rate });
  channels.forEach((c, i) => buf.copyToChannel(c as Float32Array<ArrayBuffer>, i));
  if (rate === targetRate) return buf;
  const out = Math.max(1, Math.round((length * targetRate) / rate));
  const ctx = new OfflineAudioContext(buf.numberOfChannels, out, targetRate);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  src.connect(ctx.destination);
  src.start();
  return ctx.startRendering();
}

export function bufferChannels(buf: AudioBuffer): Float32Array[] {
  return Array.from({ length: buf.numberOfChannels }, (_, i) => buf.getChannelData(i));
}

/** A new AudioBuffer holding these channels (at the same rate). */
export function channelsToBuffer(channels: Float32Array[], sampleRate: number): AudioBuffer {
  const buf = new AudioBuffer({ length: Math.max(1, channels[0]?.length ?? 1), numberOfChannels: Math.max(1, channels.length), sampleRate });
  channels.forEach((c, i) => buf.copyToChannel(c as Float32Array<ArrayBuffer>, i));
  return buf;
}

export function baseName(name: string): string {
  return name.replace(/\.[a-z0-9]{1,5}$/i, "") || "audio";
}
