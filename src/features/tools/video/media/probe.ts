"use client";

import type { AssetKind, MediaAsset } from "../engine/model";
import { uid } from "../engine/model";
import { mediabunny } from "./mb";

export const VIDEO_ACCEPT = "video/*,.mp4,.m4v,.mov,.webm,.mkv";
export const IMAGE_ACCEPT = "image/png,image/jpeg,image/webp,image/gif,image/avif,image/bmp,.png,.jpg,.jpeg,.webp,.gif,.avif,.bmp";
export const AUDIO_ACCEPT = "audio/*,.mp3,.wav,.m4a,.aac,.ogg,.oga,.opus,.flac,.weba";
export const MEDIA_ACCEPT = `${VIDEO_ACCEPT},${IMAGE_ACCEPT},${AUDIO_ACCEPT}`;

/** A file that opened, with what the editor needs to know about it. */
export interface Probed {
  asset: MediaAsset;
  file: File;
  videoCodec?: string;
  audioCodec?: string;
  /** Sound is present but this browser can't decode it. */
  audioUndecodable?: boolean;
  rotation?: number;
  /** Short note to show next to the file, e.g. why its sound is missing. */
  note?: string;
}

export class MediaError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "MediaError";
  }
}

const ext = (name: string) => (name.split(".").pop() ?? "").toLowerCase();

export function kindOf(file: File): AssetKind | null {
  const t = file.type;
  const e = ext(file.name);
  if (t.startsWith("image/") || ["png", "jpg", "jpeg", "webp", "gif", "avif", "bmp"].includes(e)) return "image";
  if (t.startsWith("audio/") || ["mp3", "wav", "m4a", "aac", "ogg", "oga", "opus", "flac", "weba"].includes(e)) return "audio";
  if (t.startsWith("video/") || ["mp4", "m4v", "mov", "webm", "mkv"].includes(e)) return "video";
  return null;
}

const CODEC_NAME: Record<string, string> = { avc: "H.264", hevc: "H.265 (HEVC)", vp9: "VP9", vp8: "VP8", av1: "AV1", prores: "ProRes", aac: "AAC", opus: "Opus", mp3: "MP3", vorbis: "Vorbis", flac: "FLAC", ac3: "Dolby AC-3", eac3: "Dolby E-AC-3" };
export const codecName = (c?: string | null) => (c ? (CODEC_NAME[c] ?? c.toUpperCase()) : "unknown");

async function probeImage(file: File): Promise<Probed> {
  let bmp: ImageBitmap;
  try {
    bmp = await createImageBitmap(file);
  } catch {
    throw new MediaError(`${file.name} couldn't be opened as a picture. Use PNG, JPG, WebP or GIF.`);
  }
  const asset: MediaAsset = { id: uid("a"), kind: "image", name: file.name, duration: 0, width: bmp.width, height: bmp.height, hasAudio: false, size: file.size };
  bmp.close();
  return { asset, file };
}

async function probeAv(file: File, kind: "video" | "audio"): Promise<Probed> {
  const mb = await mediabunny();
  const input = new mb.Input({ source: new mb.BlobSource(file), formats: mb.ALL_FORMATS });
  try {
    let video = null;
    let audio = null;
    try {
      video = kind === "video" ? await input.getPrimaryVideoTrack() : null;
      audio = await input.getPrimaryAudioTrack();
    } catch {
      throw new MediaError(`${file.name} isn't a format this tool can read. MP4, MOV, WebM and MKV video work; for other formats convert the file first.`);
    }
    if (kind === "video" && !video) {
      if (audio) return probeAv(file, "audio");
      throw new MediaError(`${file.name} has no video track.`);
    }
    if (kind === "audio" && !audio) throw new MediaError(`${file.name} has no sound in it.`);
    const duration = await input.computeDuration();
    if (!(duration > 0)) throw new MediaError(`${file.name} seems to be empty (its length is 0).`);
    const out: Probed = { file, asset: { id: uid("a"), kind, name: file.name, duration, width: 0, height: 0, hasAudio: false, size: file.size } };
    if (video) {
      const codec = await video.getCodec();
      out.videoCodec = codec ?? undefined;
      if (!(await video.canDecode())) {
        throw new MediaError(`${file.name} uses ${codecName(codec)} video, which this browser can't decode. ${codec === "hevc" ? "H.265 videos from iPhones open in Safari and in Chrome or Edge on most computers, but not in Firefox. " : ""}Try another browser, or convert the file to H.264 MP4 first.`);
      }
      out.asset.width = await video.getDisplayWidth();
      out.asset.height = await video.getDisplayHeight();
      out.rotation = await video.getRotation();
      try {
        const stats = await video.computePacketStats(60);
        if (stats.averagePacketRate > 0) out.asset.fps = Math.round(stats.averagePacketRate * 100) / 100;
      } catch {
        /* frame rate is only a hint */
      }
    }
    if (audio) {
      const codec = await audio.getCodec();
      out.audioCodec = codec ?? undefined;
      if (await audio.canDecode()) out.asset.hasAudio = true;
      else {
        out.audioUndecodable = true;
        out.note = `Its ${codecName(codec)} sound can't be decoded in this browser, so it will be silent here.`;
        if (kind === "audio") throw new MediaError(`${file.name} uses ${codecName(codec)} audio, which this browser can't decode.`);
      }
    }
    return out;
  } finally {
    input.dispose();
  }
}

/** Opens a picture, video or audio file and reads what the editor needs. Throws MediaError with a message for people. */
export async function probeFile(file: File): Promise<Probed> {
  const kind = kindOf(file);
  if (!kind) throw new MediaError(`${file.name} isn't a video, picture or audio file.`);
  if (kind === "image") return probeImage(file);
  return probeAv(file, kind);
}
