"use client";

import type { AudioCodecId, CodecSupport, VideoCodecId } from "../engine/plan";
import { mediabunny } from "./mb";

/** Whether this browser exposes WebCodecs encoders at all. */
export function hasWebCodecs(): boolean {
  return typeof window !== "undefined" && "VideoEncoder" in window && "VideoFrame" in window;
}

export function isMobileDevice(): boolean {
  if (typeof navigator === "undefined") return false;
  const nav = navigator as Navigator & { userAgentData?: { mobile?: boolean } };
  return nav.userAgentData?.mobile ?? /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
}

export function deviceMemory(): number | undefined {
  const m = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  return typeof m === "number" ? m : undefined;
}

const cache = new Map<string, Promise<CodecSupport>>();

/** Video and audio codecs this browser can encode at the given size. */
export function detectSupport(width = 1920, height = 1080): Promise<CodecSupport> {
  const key = `${width}x${height}`;
  let p = cache.get(key);
  if (!p) {
    p = (async () => {
      if (!hasWebCodecs()) return { webcodecs: false, video: [], audio: [] };
      const mb = await mediabunny();
      const videoCodecs: VideoCodecId[] = ["avc", "vp9", "vp8", "av1", "hevc"];
      const audioCodecs: AudioCodecId[] = ["aac", "opus"];
      const video = (
        await Promise.all(videoCodecs.map(async (c) => ((await mb.canEncodeVideo(c, { width, height, bitrate: 4_000_000 }).catch(() => false)) ? c : null)))
      ).filter(Boolean) as VideoCodecId[];
      const audio = (
        await Promise.all(audioCodecs.map(async (c) => ((await mb.canEncodeAudio(c, { numberOfChannels: 2, sampleRate: 48_000, bitrate: 128_000 }).catch(() => false)) ? c : null)))
      ).filter(Boolean) as AudioCodecId[];
      return { webcodecs: true, video, audio };
    })();
    cache.set(key, p);
  }
  return p;
}
