"use client";

/**
 * One-file jobs that don't need compositing (trim, mute, rotate, crop,
 * resize, compress, convert) run as a Mediabunny Conversion: streams are
 * copied untouched where possible (instant and lossless), and decoded and
 * re-encoded with WebCodecs only where the job needs it.
 */

import type { AudioCodecId, Container, VideoCodecId } from "../engine/plan";
import { Cancelled } from "./audio-mix";
import { friendlyEncodeError } from "./export";
import { mediabunny } from "./mb";

export type OutContainer = Container | "mov" | "mkv";

export interface ConvertJob {
  container: OutContainer;
  /** Output video codec; omit to keep the source codec when the container allows it. */
  videoCodec?: VideoCodecId;
  audioCodec?: AudioCodecId;
  videoBitrate?: number;
  audioBitrate?: number;
  width?: number;
  height?: number;
  fit?: "contain" | "cover" | "fill";
  rotate?: 0 | 90 | 180 | 270;
  flip?: boolean;
  /** Bake rotation into the pixels instead of writing rotation metadata. */
  bakeRotation?: boolean;
  crop?: { left: number; top: number; width: number; height: number };
  trim?: { start: number; end: number };
  /** Drop the sound. */
  mute?: boolean;
  /** Re-encode even when copying would be possible (exact cut points). */
  forceTranscode?: boolean;
  frameRate?: number;
}

export interface ConvertResult {
  blob: Blob;
  /** Whether video was copied without re-encoding. */
  copiedVideo: boolean;
  copiedAudio: boolean;
  /** Tracks that couldn't go into the output, with the reason. */
  dropped: string[];
}

export const CONTAINER_EXT: Record<OutContainer, string> = { mp4: "mp4", webm: "webm", mov: "mov", mkv: "mkv" };

/** The container a file came in, when the converter can write it back (else MP4). */
export function sameContainer(name: string): OutContainer {
  const ext = name.split(".").pop()?.toLowerCase();
  return ext === "webm" ? "webm" : ext === "mov" ? "mov" : ext === "mkv" ? "mkv" : "mp4";
}

export async function convertFile(file: Blob, job: ConvertJob, onProgress: (fraction: number) => void, signal?: AbortSignal): Promise<ConvertResult> {
  const mb = await mediabunny();
  const input = new mb.Input({ source: new mb.BlobSource(file), formats: mb.ALL_FORMATS });
  const format =
    job.container === "mp4"
      ? new mb.Mp4OutputFormat({ fastStart: "in-memory" })
      : job.container === "mov"
        ? new mb.MovOutputFormat({ fastStart: "in-memory" })
        : job.container === "mkv"
          ? new mb.MkvOutputFormat()
          : new mb.WebMOutputFormat();
  const target = new mb.BufferTarget();
  const output = new mb.Output({ format, target });
  const reencode = !!(job.forceTranscode || job.width || job.height || job.crop || job.videoBitrate || job.frameRate || (job.rotate && job.bakeRotation) || (job.flip && job.bakeRotation));
  let conversion: Awaited<ReturnType<typeof mb.Conversion.init>> | null = null;
  const onAbort = () => void conversion?.cancel();
  signal?.addEventListener("abort", onAbort);
  try {
    conversion = await mb.Conversion.init({
      input,
      output,
      showWarnings: false,
      trim: job.trim,
      copy: job.forceTranscode ? false : {},
      video: {
        codec: job.videoCodec,
        bitrate: job.videoBitrate,
        width: job.width,
        height: job.height,
        fit: job.width && job.height ? (job.fit ?? "contain") : undefined,
        rotate: job.rotate || undefined,
        flip: job.flip || undefined,
        allowTransformationMetadata: !job.bakeRotation,
        crop: job.crop,
        frameRate: job.frameRate,
        forceTranscode: reencode || undefined,
      },
      audio: job.mute ? { discard: true } : { codec: job.audioCodec, bitrate: job.audioBitrate, forceTranscode: job.forceTranscode || undefined },
    });
    const dropped = conversion.discardedTracks.map((d) => `${d.track.type} track: ${reasonText(d.reason)}`);
    if (!conversion.isValid) {
      throw new Error(dropped.length ? `This file can't be converted here: ${dropped.join("; ")}.` : "This file can't be converted here.");
    }
    conversion.onProgress = (f) => onProgress(Math.max(0, Math.min(1, f)));
    if (signal?.aborted) throw new Cancelled();
    await conversion.execute();
    const buf = target.buffer;
    if (!buf) throw new Error("The converter produced no data.");
    const mime = await output.getMimeType().catch(() => "video/mp4");
    const videoIn = conversion.utilizedTracks.find((t) => t.type === "video");
    const audioIn = conversion.utilizedTracks.find((t) => t.type === "audio");
    return {
      blob: new Blob([buf], { type: mime.split(";")[0] }),
      copiedVideo: !!videoIn && !reencode && (!job.videoCodec || job.videoCodec === videoIn.codec),
      copiedAudio: !!audioIn && !job.forceTranscode && (!job.audioCodec || job.audioCodec === audioIn.codec),
      dropped,
    };
  } catch (e) {
    if (signal?.aborted || (e instanceof Error && e.name === "ConversionCanceledError")) throw new Cancelled();
    throw friendlyEncodeError(e);
  } finally {
    signal?.removeEventListener("abort", onAbort);
    input.dispose();
  }
}

function reasonText(reason: string): string {
  switch (reason) {
    case "discarded_by_user":
      return "removed as asked";
    case "max_track_count_reached":
    case "max_track_count_of_type_reached":
      return "the format can't hold another track of this type";
    case "unknown_source_codec":
      return "its codec isn't recognised";
    case "undecodable_source_codec":
      return "this browser can't decode it";
    case "no_encodable_target_codec":
      return "this browser can't encode it into the chosen format";
    default:
      return reason.replace(/_/g, " ");
  }
}
