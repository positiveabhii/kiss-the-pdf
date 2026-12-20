import { buildGraph, trackVolume, type BuiltGraph } from "./graph";
import { audibleTracks, projectDuration } from "./project";
import type { Clip, Project } from "./types";
import { dbToGain } from "../dsp/types";

/**
 * Live playback of a project on one AudioContext. The timeline position is
 * derived from the audio clock, so the playhead never drifts from the sound.
 * Edits while playing rebuild the graph from the current position; volume,
 * pan, mute and solo change in place without a gap. Loop playback schedules
 * each next pass ahead of time so the loop point is seamless.
 */
export interface LoopRange {
  start: number;
  end: number;
}

export class Transport {
  readonly ctx: AudioContext;
  private graph: BuiltGraph | null = null;
  private next: BuiltGraph | null = null;
  private startCtx = 0;
  private startPos = 0;
  private project: Project | null = null;
  private bufferFor: (c: Clip) => AudioBuffer | undefined = () => undefined;
  private loop: LoopRange | null = null;
  private timer: ReturnType<typeof setInterval> | null = null;
  private endTime = Infinity;
  readonly output: GainNode;
  readonly analysers: [AnalyserNode, AnalyserNode];
  playing = false;
  onEnded?: () => void;

  constructor(sampleRate?: number) {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    let ctx: AudioContext;
    try {
      ctx = new Ctor(sampleRate ? { sampleRate, latencyHint: "interactive" } : { latencyHint: "interactive" });
    } catch {
      ctx = new Ctor();
    }
    this.ctx = ctx;
    this.output = ctx.createGain();
    const split = ctx.createChannelSplitter(2);
    const a = ctx.createAnalyser();
    const b = ctx.createAnalyser();
    a.fftSize = b.fftSize = 2048;
    this.output.connect(ctx.destination);
    this.output.connect(split);
    split.connect(a, 0);
    split.connect(b, 1);
    this.analysers = [a, b];
  }

  setSource(project: Project, bufferFor: (c: Clip) => AudioBuffer | undefined) {
    this.project = project;
    this.bufferFor = bufferFor;
  }

  position(): number {
    if (!this.playing) return this.startPos;
    let p = this.startPos + (this.ctx.currentTime - this.startCtx);
    if (this.loop && p >= this.loop.end) {
      const len = this.loop.end - this.loop.start;
      p = this.loop.start + ((p - this.loop.start) % len);
    }
    return p;
  }

  async play(from: number, loop: LoopRange | null = null) {
    if (!this.project) return;
    if (this.ctx.state !== "running") await this.ctx.resume();
    this.stopGraphs();
    this.loop = loop && loop.end - loop.start > 0.05 ? loop : null;
    const start = this.loop ? Math.min(Math.max(from, this.loop.start), this.loop.end - 0.01) : from;
    const when = this.ctx.currentTime + 0.03;
    this.startCtx = when - 0;
    this.startPos = start;
    const end = this.loop ? this.loop.end : projectDuration(this.project);
    this.graph = buildGraph(this.ctx, this.project, { from: start, to: end, when, bufferFor: this.bufferFor, destination: this.output });
    this.endTime = when + (end - start);
    this.playing = true;
    this.startTimer();
  }

  private startTimer() {
    if (this.timer) clearInterval(this.timer);
    this.timer = setInterval(() => this.tick(), 50);
  }

  private tick() {
    if (!this.playing || !this.project) return;
    const now = this.ctx.currentTime;
    if (this.loop) {
      // Schedule the next pass ~0.3 s before the current one ends.
      if (!this.next && this.endTime - now < 0.3) {
        this.next = buildGraph(this.ctx, this.project, { from: this.loop.start, to: this.loop.end, when: this.endTime, bufferFor: this.bufferFor, destination: this.output });
      }
      if (this.next && now >= this.endTime) {
        const old = this.graph;
        this.graph = this.next;
        this.next = null;
        setTimeout(() => old?.stop(), 100);
        this.endTime += this.loop.end - this.loop.start;
      }
    } else if (now >= this.endTime + 0.05) {
      this.startPos = projectDuration(this.project);
      this.halt();
      this.onEnded?.();
    }
  }

  /** Re-plans playback after an edit (no-op when stopped). */
  async refresh(project: Project, bufferFor: (c: Clip) => AudioBuffer | undefined) {
    this.setSource(project, bufferFor);
    if (this.playing) await this.play(this.position(), this.loop);
  }

  /** Updates volume / pan / mute / solo in place. Returns false when the graph has to be rebuilt. */
  liveMix(project: Project): boolean {
    this.project = project;
    if (!this.graph) return true;
    const audible = audibleTracks(project);
    for (const g of [this.graph, this.next]) {
      if (!g) continue;
      g.master.gain.setTargetAtTime(dbToGain(project.master.gainDb), this.ctx.currentTime, 0.01);
      for (const t of project.tracks) {
        const n = g.tracks.get(t.id);
        if (!n) return false;
        n.volume.gain.setTargetAtTime(trackVolume(t, audible), this.ctx.currentTime, 0.01);
        n.pan.pan.setTargetAtTime(t.pan, this.ctx.currentTime, 0.01);
      }
    }
    return true;
  }

  setLoop(loop: LoopRange | null) {
    const was = this.playing;
    const pos = this.position();
    this.loop = loop;
    if (was) void this.play(pos, loop);
  }

  pause() {
    this.startPos = this.position();
    this.halt();
  }

  seek(t: number) {
    if (this.playing) void this.play(t, this.loop);
    else this.startPos = Math.max(0, t);
  }

  private stopGraphs() {
    this.graph?.stop();
    this.next?.stop();
    this.graph = this.next = null;
  }

  private halt() {
    this.playing = false;
    this.stopGraphs();
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
  }

  /** Peak level per channel (0–1) of what is playing now, for meters. */
  levels(): [number, number] {
    const buf = new Float32Array(this.analysers[0].fftSize);
    return this.analysers.map((a) => {
      a.getFloatTimeDomainData(buf);
      let p = 0;
      for (let i = 0; i < buf.length; i++) p = Math.max(p, Math.abs(buf[i]));
      return p;
    }) as [number, number];
  }

  dispose() {
    this.halt();
    void this.ctx.close();
  }
}
