"use client";

/** Renders a project through the editor's exporter with codecs this browser has. */

import type { Project } from "../../engine/model";
import { projectDuration } from "../../engine/model";
import type { Container, Quality } from "../../engine/plan";
import { audioBitrate, AUDIO_CODEC_LABEL, checkJob, chooseCodecs, estimateSize, outputName, VIDEO_CODEC_LABEL, videoBitrate } from "../../engine/plan";
import { evenCanvas } from "../../engine/quick";
import { exportProject } from "../../media/export";
import { deviceMemory, detectSupport, isMobileDevice } from "../../media/support";
import type { JobResult } from "../common";

export interface RenderOptions {
  container: Container;
  quality: Quality;
  /** Limit the short side (e.g. 1080). */
  maxShort?: number;
  withSound: boolean;
  suffix: string;
  /** Exact bitrates (compress to a size). */
  videoBitrate?: number;
  audioBitrate?: number;
  captions?: boolean;
  before?: number;
}

export async function renderProject(p: Project, files: Map<string, Blob>, o: RenderOptions, progress: (f: number, stage?: string) => void, signal: AbortSignal): Promise<JobResult> {
  const size = evenCanvas(p.canvas.width, p.canvas.height, o.maxShort ?? Infinity);
  const support = await detectSupport(size.width, size.height);
  const choice = chooseCodecs(o.container, support, o.withSound);
  if (!choice.video) throw new Error(choice.notes[0] ?? "This browser can't encode video.");
  const duration = projectDuration(p);
  const vbr = o.videoBitrate ?? videoBitrate(size.width, size.height, p.canvas.fps, o.quality, choice.video);
  const abr = o.audioBitrate ?? audioBitrate(o.quality);
  const check = checkJob({ width: size.width, height: size.height, fps: p.canvas.fps, duration, outputBytes: estimateSize(duration, vbr, choice.audio ? abr : 0), hasAudio: !!choice.audio, deviceMemory: deviceMemory(), mobile: isMobileDevice() });
  if (check.error) throw new Error(check.error);
  const r = await exportProject(
    { ...p, canvas: { ...p.canvas, ...size } },
    files,
    { container: o.container, width: size.width, height: size.height, fps: p.canvas.fps, videoCodec: choice.video, audioCodec: choice.audio, videoBitrate: vbr, audioBitrate: abr, captions: o.captions },
    (pr) => progress(pr.fraction, pr.stage),
    signal
  );
  return {
    blob: r.blob,
    name: outputName(p.name || "video", o.suffix, o.container),
    before: o.before,
    notes: [
      `${size.width}×${size.height}, ${p.canvas.fps} fps, ${VIDEO_CODEC_LABEL[choice.video]}${r.hasAudio && choice.audio ? ` + ${AUDIO_CODEC_LABEL[choice.audio]}` : ", no sound"}.`,
      ...choice.notes,
      ...check.warnings,
    ],
  };
}
