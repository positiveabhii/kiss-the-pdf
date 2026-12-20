import { generateImpulseResponse, REVERB_PRESETS } from "../dsp/reverb";
import { dbToGain } from "../dsp/types";
import { clipEnvelopeAt, envelopeCurve } from "./fades";
import { audibleTracks, clipEnd } from "./project";
import type { Clip, Project, Track } from "./types";

/**
 * Builds the Web Audio graph that plays a project, for live playback
 * (AudioContext) and for export (OfflineAudioContext) alike, so what you
 * hear is what you export:
 *
 *   clip source → clip gain (fades × clip gain) → track input
 *   track input → EQ biquads → compressor → (dry + reverb) → volume → pan → master
 *
 * Only the window [from, to) of the timeline is scheduled, starting at
 * context time `when`.
 */

export interface TrackNodes {
  input: GainNode;
  volume: GainNode;
  pan: StereoPannerNode;
}

export interface BuiltGraph {
  master: GainNode;
  tracks: Map<string, TrackNodes>;
  sources: AudioBufferSourceNode[];
  stop(): void;
}

const irCache = new Map<string, AudioBuffer>();
function impulse(ctx: BaseAudioContext, preset: string): AudioBuffer {
  const key = `${ctx.sampleRate}:${preset}`;
  let buf = irCache.get(key);
  if (!buf) {
    const p = REVERB_PRESETS.find((r) => r.id === preset) ?? REVERB_PRESETS[0];
    const ir = generateImpulseResponse(ctx.sampleRate, p.params);
    buf = new AudioBuffer({ length: ir[0].length, numberOfChannels: 2, sampleRate: ctx.sampleRate });
    ir.forEach((c, i) => buf!.copyToChannel(c as Float32Array<ArrayBuffer>, i));
    irCache.set(key, buf);
  }
  return buf;
}

/** Longest reverb tail used by the project (seconds), for render pre-roll. */
export function reverbTail(project: Project): number {
  let t = 0;
  for (const tr of project.tracks) {
    if (!tr.fx.reverb) continue;
    const p = REVERB_PRESETS.find((r) => r.id === tr.fx.reverb!.preset);
    t = Math.max(t, p?.params.seconds ?? 2);
  }
  return t;
}

export function trackVolume(track: Track, audible: Set<string>): number {
  return audible.has(track.id) ? dbToGain(track.gainDb) : 0;
}

function buildTrack(ctx: BaseAudioContext, track: Track, master: AudioNode, audible: Set<string>): TrackNodes {
  const input = ctx.createGain();
  let node: AudioNode = input;
  for (const b of track.fx.eq ?? []) {
    if (b.enabled === false) continue;
    const f = ctx.createBiquadFilter();
    f.type = b.type;
    f.frequency.value = Math.min(b.frequency, ctx.sampleRate / 2 - 1);
    f.Q.value = b.q;
    f.gain.value = b.gainDb;
    node.connect(f);
    node = f;
  }
  if (track.fx.compressor) {
    const c = track.fx.compressor;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = Math.max(-100, Math.min(0, c.thresholdDb));
    comp.ratio.value = Math.max(1, Math.min(20, c.ratio));
    comp.knee.value = Math.max(0, Math.min(40, c.kneeDb));
    comp.attack.value = Math.max(0, Math.min(1, c.attackMs / 1000));
    comp.release.value = Math.max(0, Math.min(1, c.releaseMs / 1000));
    const makeup = ctx.createGain();
    makeup.gain.value = dbToGain(c.makeupDb);
    node.connect(comp);
    comp.connect(makeup);
    node = makeup;
  }
  const volume = ctx.createGain();
  volume.gain.value = trackVolume(track, audible);
  if (track.fx.reverb && track.fx.reverb.mix > 0) {
    const mix = Math.max(0, Math.min(1, track.fx.reverb.mix));
    const dry = ctx.createGain();
    const wet = ctx.createGain();
    dry.gain.value = Math.cos((mix * Math.PI) / 2);
    wet.gain.value = Math.sin((mix * Math.PI) / 2);
    const conv = ctx.createConvolver();
    conv.normalize = false;
    conv.buffer = impulse(ctx, track.fx.reverb.preset);
    node.connect(dry);
    node.connect(conv);
    conv.connect(wet);
    dry.connect(volume);
    wet.connect(volume);
  } else node.connect(volume);
  const pan = ctx.createStereoPanner();
  pan.pan.value = Math.max(-1, Math.min(1, track.pan));
  volume.connect(pan);
  pan.connect(master);
  return { input, volume, pan };
}

/** Schedules the clip's gain: clip gain times its fades, over local times [t0, t1), starting at context time `at`. */
function scheduleGain(param: AudioParam, clip: Clip, t0: number, t1: number, at: number) {
  const g = dbToGain(clip.gainDb);
  const fi = clip.fadeIn.duration;
  const fo = clip.fadeOut.duration;
  param.setValueAtTime(g * clipEnvelopeAt(t0, clip.duration, clip.fadeIn, clip.fadeOut), at);
  const seg = (a: number, b: number) => {
    const s = Math.max(a, t0);
    const e = Math.min(b, t1);
    if (e - s <= 1e-4) return;
    param.setValueCurveAtTime(envelopeCurve(s, e, clip.duration, clip.fadeIn, clip.fadeOut, g), at + (s - t0), e - s);
  };
  if (fi > 0) seg(0, fi);
  if (fo > 0) {
    const fs = clip.duration - fo;
    // Hold the level between the fades.
    if (fs > Math.max(fi, t0) && fs < t1) param.setValueAtTime(g * clipEnvelopeAt(fs, clip.duration, clip.fadeIn, clip.fadeOut), at + (fs - t0));
    seg(Math.max(fs, fi), clip.duration);
  }
}

export interface GraphOptions {
  from: number;
  /** End of the window; default: end of the project. */
  to?: number;
  /** Context time at which timeline time `from` plays. */
  when: number;
  /** The buffer to play for a clip (processed copy when ready). */
  bufferFor: (clip: Clip) => AudioBuffer | undefined;
  destination?: AudioNode;
}

export function buildGraph(ctx: BaseAudioContext, project: Project, o: GraphOptions): BuiltGraph {
  const master = ctx.createGain();
  master.gain.value = dbToGain(project.master.gainDb);
  master.connect(o.destination ?? ctx.destination);
  const audible = audibleTracks(project);
  const tracks = new Map<string, TrackNodes>();
  for (const t of project.tracks) tracks.set(t.id, buildTrack(ctx, t, master, audible));
  const sources: AudioBufferSourceNode[] = [];
  const to = o.to ?? Infinity;
  for (const c of project.clips) {
    if (c.muted) continue;
    const tn = tracks.get(c.trackId);
    if (!tn) continue;
    const end = Math.min(clipEnd(c), to);
    if (end <= o.from || c.start >= to) continue;
    const buf = o.bufferFor(c);
    if (!buf) continue;
    const local0 = Math.max(0, o.from - c.start);
    const local1 = end - c.start;
    const startAt = o.when + (c.start + local0 - o.from);
    const offset = c.offset + local0;
    const dur = local1 - local0;
    if (dur <= 0 || offset >= buf.duration) continue;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const gain = ctx.createGain();
    scheduleGain(gain.gain, c, local0, local1, startAt);
    src.connect(gain);
    gain.connect(tn.input);
    src.start(startAt, offset, Math.min(dur, buf.duration - offset));
    sources.push(src);
  }
  return {
    master,
    tracks,
    sources,
    stop() {
      for (const s of sources) {
        try {
          s.stop();
        } catch {
          /* not started */
        }
        s.disconnect();
      }
      master.disconnect();
    },
  };
}

/**
 * Renders the timeline window [from, to) to planar float audio with an
 * OfflineAudioContext. `preroll` seconds before `from` are rendered and
 * dropped, so compressor state and reverb tails carry across chunk joins.
 */
export async function renderWindow(project: Project, bufferFor: GraphOptions["bufferFor"], from: number, to: number, sampleRate: number, channelCount: 1 | 2, preroll = 0): Promise<Float32Array[]> {
  const pre = Math.min(preroll, from);
  const frames = Math.max(1, Math.round((to - from) * sampleRate));
  const preFrames = Math.round(pre * sampleRate);
  const ctx = new OfflineAudioContext(2, frames + preFrames, sampleRate);
  buildGraph(ctx, project, { from: from - pre, to, when: 0, bufferFor });
  const out = await ctx.startRendering();
  const l = out.getChannelData(0).subarray(preFrames, preFrames + frames);
  const r = out.getChannelData(1).subarray(preFrames, preFrames + frames);
  if (channelCount === 2) return [new Float32Array(l), new Float32Array(r)];
  const m = new Float32Array(frames);
  for (let i = 0; i < frames; i++) m[i] = 0.5 * (l[i] + r[i]);
  return [m];
}
