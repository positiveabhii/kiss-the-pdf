"use client";

/**
 * Sound for export: decodes each clip's audio and mixes the project with an
 * OfflineAudioContext (volume, fades, crossfades, speed, loops), giving one
 * 48 kHz stereo AudioBuffer for the encoder.
 */

import type { MediaAsset, Project } from "../engine/model";
import { assetById, clipEnd, isMedia, projectDuration } from "../engine/model";
import { audible, gainEnvelope } from "../engine/compose";
// Pitch-preserving time stretch from the Audio tools' DSP (read-only use).
import { changeSpeed } from "../../audio/dsp/stretch";
import { mediabunny } from "./mb";

export const MIX_RATE = 48_000;

export class Cancelled extends Error {
  constructor() {
    super("Cancelled");
    this.name = "AbortError";
  }
}

const check = (signal?: AbortSignal) => {
  if (signal?.aborted) throw new Cancelled();
};

/**
 * Decodes a file's sound to an AudioBuffer at its own sample rate. Uses
 * WebCodecs through Mediabunny, then the Web Audio decoder as a fallback.
 * Returns null when the file has no decodable sound.
 */
export async function decodeAudio(file: Blob, signal?: AbortSignal): Promise<AudioBuffer | null> {
  try {
    const mb = await mediabunny();
    const input = new mb.Input({ source: new mb.BlobSource(file), formats: mb.ALL_FORMATS });
    try {
      const track = await input.getPrimaryAudioTrack();
      if (!track || !(await track.canDecode())) throw new Error("no track");
      const duration = await input.computeDuration([track]);
      const sr = await track.getSampleRate();
      const channels = Math.min(2, await track.getNumberOfChannels());
      const length = Math.max(1, Math.ceil(duration * sr));
      const out = new AudioBuffer({ length, numberOfChannels: channels, sampleRate: sr });
      const sink = new mb.AudioBufferSink(track);
      const data = Array.from({ length: channels }, (_, c) => out.getChannelData(c));
      for await (const { buffer, timestamp } of sink.buffers()) {
        check(signal);
        const at = Math.round(timestamp * sr);
        for (let c = 0; c < channels; c++) {
          const src = buffer.getChannelData(Math.min(c, buffer.numberOfChannels - 1));
          const from = Math.max(0, -at);
          const n = Math.min(src.length - from, length - at - from);
          if (n > 0) data[c].set(src.subarray(from, from + n), at + from);
        }
      }
      return out;
    } finally {
      input.dispose();
    }
  } catch (e) {
    if (e instanceof Cancelled) throw e;
  }
  try {
    const ctx = new OfflineAudioContext(2, 1, MIX_RATE);
    return await ctx.decodeAudioData(await file.arrayBuffer());
  } catch {
    return null;
  }
}

/** Min/max peaks per bucket for drawing a waveform. */
export function peaks(buffer: AudioBuffer, buckets: number): Float32Array {
  const out = new Float32Array(buckets * 2);
  const ch = buffer.getChannelData(0);
  const per = Math.max(1, Math.floor(ch.length / buckets));
  for (let b = 0; b < buckets; b++) {
    let lo = 0;
    let hi = 0;
    const end = Math.min(ch.length, (b + 1) * per);
    for (let i = b * per; i < end; i += 4) {
      const v = ch[i];
      if (v < lo) lo = v;
      if (v > hi) hi = v;
    }
    out[b * 2] = lo;
    out[b * 2 + 1] = hi;
  }
  return out;
}

function sliceBuffer(src: AudioBuffer, from: number, to: number): Float32Array[] {
  const a = Math.max(0, Math.floor(from * src.sampleRate));
  const b = Math.min(src.length, Math.ceil(to * src.sampleRate));
  return Array.from({ length: src.numberOfChannels }, (_, c) => src.getChannelData(c).slice(a, Math.max(a, b)));
}

/**
 * Mixes the audible clips of `p` between `from` and `to` (timeline seconds).
 * Returns null when nothing in the project makes sound.
 */
export async function mixProject(
  p: Project,
  files: Map<string, Blob>,
  opts: { from?: number; to?: number; signal?: AbortSignal; onStage?: (text: string) => void } = {}
): Promise<AudioBuffer | null> {
  const from = opts.from ?? 0;
  const to = opts.to ?? projectDuration(p);
  const clips = p.clips.filter(isMedia).filter((c) => audible(p, c) && clipEnd(c) > from && c.start < to);
  if (!clips.length || to <= from) return null;
  const decoded = new Map<string, AudioBuffer | null>();
  const assets = [...new Set(clips.map((c) => c.assetId))];
  for (let i = 0; i < assets.length; i++) {
    check(opts.signal);
    const asset = assetById(p, assets[i]) as MediaAsset;
    opts.onStage?.(`Decoding sound ${i + 1} of ${assets.length}…`);
    const file = files.get(asset.id);
    decoded.set(asset.id, file ? await decodeAudio(file, opts.signal) : null);
  }
  const length = Math.max(1, Math.ceil((to - from) * MIX_RATE));
  const ctx = new OfflineAudioContext(2, length, MIX_RATE);
  let any = false;
  for (const c of clips) {
    check(opts.signal);
    const buf = decoded.get(c.assetId);
    if (!buf) continue;
    const asset = assetById(p, c.assetId)!;
    const node = ctx.createBufferSource();
    const gain = ctx.createGain();
    node.connect(gain).connect(ctx.destination);
    const span = c.duration * c.speed;
    let offset = c.in;
    let srcLen = span;
    if (Math.abs(c.speed - 1) > 1e-3 && c.keepPitch && !c.loop) {
      opts.onStage?.("Changing speed of the sound…");
      // Pre-stretch the used part so the pitch stays the same.
      const part = sliceBuffer(buf, c.in, c.in + span);
      const stretched = changeSpeed(part, buf.sampleRate, { tempo: c.speed }, undefined, opts.signal);
      const sb = new AudioBuffer({ length: Math.max(1, stretched[0]?.length ?? 1), numberOfChannels: stretched.length, sampleRate: buf.sampleRate });
      stretched.forEach((ch, i) => sb.copyToChannel(ch as Float32Array<ArrayBuffer>, i));
      node.buffer = sb;
      offset = 0;
      srcLen = c.duration;
    } else {
      node.buffer = buf;
      node.playbackRate.value = c.speed;
      if (c.loop) {
        node.loop = true;
        node.loopStart = c.in;
        node.loopEnd = asset.duration > c.in ? asset.duration : buf.duration;
      }
    }
    const env = gainEnvelope(p, c);
    const at = (t: number) => Math.max(0, t - from);
    gain.gain.setValueAtTime(env[0]?.g ?? 1, at(c.start));
    for (const pt of env.slice(1)) gain.gain.linearRampToValueAtTime(pt.g, at(pt.t));
    // Start inside the range when the clip begins before `from`.
    const skip = Math.max(0, from - c.start);
    const playLen = Math.max(0, Math.min(c.duration, to - c.start) - skip);
    if (playLen <= 0) continue;
    const srcSkip = node.buffer === buf ? skip * c.speed : skip;
    if (c.loop) node.start(at(c.start + skip), offset + (srcSkip % Math.max(1e-3, (node.loopEnd || buf.duration) - c.in)), playLen * c.speed);
    else node.start(at(c.start + skip), offset + srcSkip, Math.min(srcLen, playLen * (node.buffer === buf ? c.speed : 1)));
    any = true;
  }
  if (!any) return null;
  opts.onStage?.("Mixing sound…");
  return ctx.startRendering();
}
