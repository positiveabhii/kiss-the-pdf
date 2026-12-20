/**
 * Export planning: which codecs a container can take in this browser,
 * bitrates for a quality or a target file size, the expected size, and the
 * honest warnings (memory, length, resolution, phones) shown before a job
 * starts. Pure: the browser's codec support is passed in.
 */

import { clamp } from "./time";

export type Container = "mp4" | "webm";
export type VideoCodecId = "avc" | "hevc" | "vp9" | "vp8" | "av1";
export type AudioCodecId = "aac" | "opus";

export interface CodecSupport {
  /** Whether the browser has WebCodecs at all. */
  webcodecs: boolean;
  video: VideoCodecId[];
  audio: AudioCodecId[];
}

export const VIDEO_CODEC_LABEL: Record<VideoCodecId, string> = { avc: "H.264", hevc: "H.265 (HEVC)", vp9: "VP9", vp8: "VP8", av1: "AV1" };
export const AUDIO_CODEC_LABEL: Record<AudioCodecId, string> = { aac: "AAC", opus: "Opus" };

/** Codecs each container may hold, best-supported first. */
export const CONTAINER_CODECS: Record<Container, { video: VideoCodecId[]; audio: AudioCodecId[] }> = {
  mp4: { video: ["avc", "hevc", "av1", "vp9"], audio: ["aac", "opus"] },
  webm: { video: ["vp9", "vp8", "av1"], audio: ["opus"] },
};

export interface CodecChoice {
  video: VideoCodecId | null;
  audio: AudioCodecId | null;
  /** Things the person should know about this choice (plain sentences). */
  notes: string[];
}

/**
 * Picks the codecs for a container from what this browser can encode. MP4
 * prefers H.264 + AAC, the combination every player and site accepts.
 */
export function chooseCodecs(container: Container, support: CodecSupport, needAudio: boolean, preferVideo?: VideoCodecId): CodecChoice {
  const notes: string[] = [];
  const allowed = CONTAINER_CODECS[container];
  const videoOrder = preferVideo && allowed.video.includes(preferVideo) ? [preferVideo, ...allowed.video.filter((c) => c !== preferVideo)] : allowed.video;
  const video = videoOrder.find((c) => support.video.includes(c)) ?? null;
  const audio = needAudio ? (allowed.audio.find((c) => support.audio.includes(c)) ?? null) : null;
  if (!support.webcodecs) {
    notes.push("This browser has no WebCodecs video encoder, so it can't save video. Use a current Chrome, Edge, Firefox or Safari (17 or newer) on a computer.");
    return { video: null, audio: null, notes };
  }
  if (!video) {
    notes.push(container === "mp4" ? "This browser can't encode MP4 video (H.264). Choose WebM instead." : "This browser can't encode WebM video (VP9 or VP8). Choose MP4 instead.");
  } else if (container === "mp4" && video !== "avc") {
    notes.push(`H.264 isn't available here, so the MP4 uses ${VIDEO_CODEC_LABEL[video]}, which older players and some sites don't accept.`);
  }
  if (needAudio && !audio) {
    notes.push(container === "mp4" ? "This browser can't encode AAC or Opus audio, so the MP4 would have no sound. Choose WebM, or export without sound." : "This browser can't encode Opus audio for WebM.");
  } else if (container === "mp4" && audio === "opus") {
    notes.push("AAC audio isn't available in this browser, so the sound is Opus. Chrome, Firefox and VLC play it; QuickTime and some older devices don't.");
  }
  return { video, audio, notes };
}

export type Quality = "low" | "medium" | "high" | "max";

/** Bits per pixel per frame for H.264; newer codecs need less for the same look. */
const BPP: Record<Quality, number> = { low: 0.045, medium: 0.075, high: 0.11, max: 0.18 };
const CODEC_EFFICIENCY: Record<VideoCodecId, number> = { avc: 1, hevc: 0.65, vp9: 0.7, vp8: 1.1, av1: 0.55 };

export const QUALITY_LABEL: Record<Quality, string> = { low: "Small file", medium: "Balanced", high: "High", max: "Best" };

/** Video bitrate (bits/s) for a size, frame rate, quality and codec. */
export function videoBitrate(width: number, height: number, fps: number, quality: Quality, codec: VideoCodecId = "avc"): number {
  // Motion cost grows less than linearly with frame rate.
  const effFps = fps <= 30 ? fps : 30 + (fps - 30) * 0.5;
  const bits = width * height * effFps * BPP[quality] * CODEC_EFFICIENCY[codec];
  return Math.round(clamp(bits, 150_000, 80_000_000));
}

export const AUDIO_BITRATES = [64_000, 96_000, 128_000, 192_000, 256_000];

export function audioBitrate(quality: Quality): number {
  return quality === "low" ? 96_000 : quality === "medium" ? 128_000 : quality === "high" ? 160_000 : 192_000;
}

/** Container overhead as a fraction of the payload (headers, indexes). */
const OVERHEAD = 0.02;

export function estimateSize(duration: number, videoBps: number, audioBps: number): number {
  return Math.round(((videoBps + audioBps) * duration * (1 + OVERHEAD)) / 8);
}

export interface TargetPlan {
  videoBitrate: number;
  audioBitrate: number;
  /** Suggested short side (height for landscape) so the bitrate is enough. */
  shortSide: number;
  feasible: boolean;
  note?: string;
}

/** Short sides offered for export, largest first. */
export const SHORT_SIDES = [2160, 1440, 1080, 720, 540, 480, 360, 240];

/**
 * Bitrates to land a file near `targetBytes`. The encoder aims for an average
 * bitrate, so the result is usually within about 10% of the target; the tool
 * checks the real size afterwards.
 */
export function planForTargetSize(targetBytes: number, duration: number, srcWidth: number, srcHeight: number, fps: number, codec: VideoCodecId = "avc", withAudio = true): TargetPlan {
  const budget = (targetBytes * 8 * 0.94) / (1 + OVERHEAD) / Math.max(0.1, duration);
  let audio = withAudio ? (budget > 2_000_000 ? 128_000 : budget > 600_000 ? 96_000 : 64_000) : 0;
  let video = budget - audio;
  const short = Math.min(srcWidth, srcHeight);
  const long = Math.max(srcWidth, srcHeight);
  const aspect = long / Math.max(1, short);
  // Largest size whose bits-per-pixel stays watchable (≥ 0.04 for H.264).
  const minBpp = 0.04 * CODEC_EFFICIENCY[codec];
  const effFps = fps <= 30 ? fps : 30 + (fps - 30) * 0.5;
  let shortSide = SHORT_SIDES.filter((s) => s <= short).find((s) => (s * s * aspect * effFps * minBpp) <= video) ?? Math.min(240, short);
  if (shortSide > short) shortSide = short;
  if (video < 80_000) {
    audio = withAudio ? 32_000 : 0;
    video = budget - audio;
  }
  const feasible = video >= 60_000;
  return {
    videoBitrate: Math.round(Math.max(60_000, video)),
    audioBitrate: audio,
    shortSide,
    feasible,
    note: feasible ? undefined : `A ${duration.toFixed(0)}-second video can't be made that small and still be watchable. Try a larger target, a shorter clip or remove the sound.`,
  };
}

export interface JobFacts {
  width: number;
  height: number;
  fps: number;
  duration: number;
  /** navigator.deviceMemory in GB, if the browser tells. */
  deviceMemory?: number;
  mobile?: boolean;
  /** Expected output bytes (held in memory until saved). */
  outputBytes: number;
  hasAudio: boolean;
}

export interface JobCheck {
  /** Stops the job before it starts. */
  error?: string;
  warnings: string[];
  /** Rough peak memory in bytes. */
  memory: number;
}

const GB = 1024 ** 3;

/**
 * What can go wrong before it does. The output is assembled in memory, and
 * mixed sound takes 48 kHz × 2 channels × 4 bytes per second.
 */
export function checkJob(f: JobFacts): JobCheck {
  const warnings: string[] = [];
  const audioMem = f.hasAudio ? f.duration * 48_000 * 2 * 4 : 0;
  const frameMem = f.width * f.height * 4 * 12;
  const memory = Math.round(f.outputBytes * 1.1 + audioMem + frameMem);
  const budget = (f.deviceMemory ? Math.min(f.deviceMemory, 8) : f.mobile ? 3 : 6) * GB * (f.mobile ? 0.25 : 0.4);
  let error: string | undefined;
  if (f.width * f.height > 3840 * 2160 * 1.01) error = "Larger than 4K (3840×2160) isn't supported. Choose a smaller size.";
  else if (memory > budget * 1.6) error = `This export needs about ${(memory / GB).toFixed(1)} GB of memory, more than this browser can be expected to give one tab. Lower the resolution or quality, or export a shorter part.`;
  else if (memory > budget) warnings.push(`This export needs about ${(memory / GB).toFixed(1)} GB of memory. It may fail on this device; close other tabs, or lower the resolution.`);
  if (f.width * f.height > 1920 * 1080 * 1.01 && f.mobile) warnings.push("Phones often can't encode video larger than 1080p. If the export fails, choose 1080p or 720p.");
  const realtime = (f.width * f.height * f.fps) / (1920 * 1080 * 30);
  if (f.duration * realtime > 20 * 60) warnings.push("This is a long render. Keep the tab open and in front: browsers slow down background tabs.");
  if (f.mobile && f.duration > 10 * 60) warnings.push("Long exports on a phone can be stopped when the screen locks. Keep the screen on.");
  return { error, warnings, memory };
}

/** Output file name: "holiday.mp4" → "holiday-edit.webm". */
export function outputName(source: string, suffix: string, ext: string): string {
  const base = (source.replace(/\.[^.]+$/, "") || "video").replace(/[\\/:*?"<>|]+/g, "-").slice(0, 80);
  return `${base}${suffix ? `-${suffix}` : ""}.${ext}`;
}
