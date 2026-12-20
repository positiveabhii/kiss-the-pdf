/**
 * Export entry point: which formats this browser can write, a streaming
 * encoder for each (loaded on demand with dynamic `import()`, so a format's
 * code is fetched only when it is used), and size estimates.
 *
 * Every encoder accepts audio at any sample rate: MP3 input at a rate MP3
 * lacks is resampled to the next MP3 rate up (48 kHz at most), and at low
 * bitrates MP3 is written at the lower rate LAME prefers (see
 * `mp3OutputRate`, e.g. 64 kbps stereo → 24 kHz); Opus is always
 * encoded at 48 kHz and AAC at the input rate when the browser allows (see
 * webcodecs.ts). WAV and FLAC keep the input rate.
 */
import type { EncodeOptions, ExportFormat, FormatInfo, StreamingEncoder } from "./types";

export const MP3_BITRATES = [64, 96, 128, 160, 192, 256, 320];
export const OPUS_BITRATES = [24, 32, 48, 64, 96, 128, 160];
export const AAC_BITRATES = [64, 96, 128, 160, 192, 256];

const BASE: Record<ExportFormat, Omit<FormatInfo, "supported" | "reason">> = {
  wav: { format: "wav", label: "WAV", ext: "wav", mime: "audio/wav", lossy: false },
  flac: { format: "flac", label: "FLAC", ext: "flac", mime: "audio/flac", lossy: false },
  mp3: { format: "mp3", label: "MP3", ext: "mp3", mime: "audio/mpeg", lossy: true, bitrates: MP3_BITRATES, defaultBitrate: 192 },
  aac: { format: "aac", label: "M4A (AAC)", ext: "m4a", mime: "audio/mp4", lossy: true, bitrates: AAC_BITRATES, defaultBitrate: 160 },
  opus: {
    format: "opus",
    label: "Opus (Ogg)",
    ext: "opus",
    mime: "audio/ogg; codecs=opus",
    lossy: true,
    bitrates: OPUS_BITRATES,
    defaultBitrate: 96, // 32–64 is plenty for voice
  },
};

const ORDER: ExportFormat[] = ["mp3", "wav", "flac", "aac", "opus"];

export function fileExtension(format: ExportFormat): string {
  return BASE[format].ext;
}

export function mimeType(format: ExportFormat): string {
  return BASE[format].mime;
}

/** Static facts about a format (no support check). */
export function formatInfo(format: ExportFormat): Omit<FormatInfo, "supported" | "reason"> {
  return BASE[format];
}

let supportCache: Promise<FormatInfo[]> | null = null;

/** What this browser can export. WAV and FLAC always; MP3 with Web Workers; Opus/AAC per WebCodecs. Cached. */
export function getFormatSupport(): Promise<FormatInfo[]> {
  supportCache ??= (async () => {
    const hasWorker = typeof Worker !== "undefined";
    const { probeWebCodecs } = await import("./webcodecs");
    const probe = await probeWebCodecs();
    const status: Record<ExportFormat, { supported: boolean; reason?: string }> = {
      wav: { supported: true },
      flac: { supported: true },
      mp3: hasWorker ? { supported: true } : { supported: false, reason: "MP3 export needs Web Workers, which this browser does not offer." },
      opus: { supported: probe.opus, reason: probe.reasons.opus },
      aac: { supported: probe.aac, reason: probe.reasons.aac },
    };
    return ORDER.map((f) => ({ ...BASE[f], ...status[f] }));
  })();
  return supportCache;
}

/** For tests: forget the cached support probe. */
export function resetFormatSupportCache(): void {
  supportCache = null;
}

function checkOptions(opts: EncodeOptions): void {
  if (!(Number.isInteger(opts.sampleRate) && opts.sampleRate > 0)) throw new RangeError("sampleRate must be a positive integer");
  if (!(Number.isInteger(opts.channelCount) && opts.channelCount > 0)) throw new RangeError("channelCount must be a positive integer");
  if (!(opts.format in BASE)) throw new RangeError(`Unknown format ${String(opts.format)}`);
}

/** Creates a streaming encoder for `opts.format`, loading only that format's code. */
export async function createEncoder(opts: EncodeOptions): Promise<StreamingEncoder> {
  checkOptions(opts);
  const { sampleRate, channelCount } = opts;
  switch (opts.format) {
    case "wav": {
      const { createWavEncoder } = await import("./wav");
      return createWavEncoder(sampleRate, channelCount, opts.bitDepth ?? 16);
    }
    case "flac": {
      const { createFlacStreamingEncoder } = await import("./flac");
      return createFlacStreamingEncoder(sampleRate, channelCount, opts.bitDepth === 24 || opts.bitDepth === 32 ? 24 : 16);
    }
    case "mp3": {
      const [{ createMp3Encoder, mp3TargetRate }, { resampleInto }] = await Promise.all([import("./mp3"), import("./stream-resample")]);
      const kbps = opts.bitrateKbps ?? BASE.mp3.defaultBitrate ?? 192;
      const target = mp3TargetRate(sampleRate);
      return resampleInto(createMp3Encoder(target, channelCount, kbps), sampleRate, target, channelCount);
    }
    case "opus":
    case "aac": {
      const { createWebCodecsEncoder } = await import("./webcodecs");
      return createWebCodecsEncoder({
        codec: opts.format,
        sampleRate,
        channelCount,
        bitrateKbps: opts.bitrateKbps ?? BASE[opts.format].defaultBitrate ?? 128,
      });
    }
  }
}

export interface SizeEstimate {
  bytes: number;
  /** False only when the size is known to the byte (WAV). */
  approximate: boolean;
}

/**
 * Expected file size. WAV is exact; FLAC assumes ≈55 % of 16-bit PCM (≈65 %
 * of 24-bit) since lossless ratios depend on the material; lossy formats use
 * the bitrate plus rough container overhead.
 */
export function estimateSize(
  format: ExportFormat,
  durationSec: number,
  sampleRate: number,
  channelCount: number,
  opts: { bitrateKbps?: number; bitDepth?: 16 | 24 | 32 } = {},
): SizeEstimate {
  const d = Math.max(0, durationSec);
  const frames = Math.round(d * sampleRate);
  switch (format) {
    case "wav": {
      const bits = opts.bitDepth ?? 16;
      const header = 44 + (channelCount > 2 ? 24 : bits === 32 ? 14 : 0);
      const data = frames * channelCount * (bits / 8);
      return { bytes: header + data + (data & 1), approximate: false };
    }
    case "flac": {
      const bits = opts.bitDepth === 24 || opts.bitDepth === 32 ? 24 : 16;
      const ratio = bits === 16 ? 0.55 : 0.65;
      return { bytes: Math.round(8 + 38 + 4 + 18 + 4 + 1024 + frames * channelCount * (bits / 8) * ratio), approximate: true };
    }
    case "mp3": {
      const kbps = opts.bitrateKbps ?? 192;
      return { bytes: Math.round((kbps * 1000 * (d + 0.05)) / 8), approximate: true }; // + encoder delay/padding frames
    }
    case "opus": {
      const kbps = opts.bitrateKbps ?? 96;
      // Ogg: ~1 lacing byte per 20 ms packet + a 27-byte page header per second; ~150 bytes of headers.
      return { bytes: Math.round((kbps * 1000 * d) / 8 + d * (50 + 27) + 150), approximate: true };
    }
    case "aac": {
      const kbps = opts.bitrateKbps ?? 160;
      const aus = Math.ceil((frames + 2112) / 1024) + 1;
      // MP4: ~700 bytes of boxes + 4 bytes per access unit (stsz) + 4 per chunk (≈ per second).
      return { bytes: Math.round((kbps * 1000 * d) / 8 + 700 + aus * 4 + Math.ceil(d) * 4), approximate: true };
    }
  }
}
