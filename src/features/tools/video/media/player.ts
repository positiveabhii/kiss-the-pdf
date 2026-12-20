"use client";

/**
 * Live preview of a project on a canvas. Each media clip gets its own
 * <video>/<audio> element (from a blob: URL of the original file, so nothing
 * is copied); while playing, elements run at the clip's speed and are nudged
 * back into sync with the timeline clock; while paused, the elements are
 * seeked to the exact source time and the frame is drawn when the seek lands.
 * Sound goes through Web Audio gain nodes so volume, fades, crossfades and
 * boosts above 100% are heard as they will be exported.
 */

import { clipGain, frameLayers, type MediaLayer } from "../engine/compose";
import type { MediaClip, Project } from "../engine/model";
import { activeAt, assetById, clipEnd, isMedia, projectDuration, sourceTime } from "../engine/model";
import { ensureFonts } from "./fonts";
import { ColorPass } from "./gl-color";
import { renderLayers, type Picture } from "./render";

interface Voice {
  clipId: string;
  assetId: string;
  el: HTMLVideoElement | HTMLAudioElement;
  gain: GainNode | null;
  source: MediaElementAudioSourceNode | null;
}

const SYNC_TOLERANCE = 0.25;
const PRELOAD = 1.0;

export class PreviewPlayer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private project: Project;
  private urls = new Map<string, string>();
  private images = new Map<string, ImageBitmap>();
  private voices = new Map<string, Voice>();
  private color: ColorPass | null;
  private audio: AudioContext | null = null;
  private raf = 0;
  private playing = false;
  private clockStart = 0;
  private timeStart = 0;
  private time = 0;
  private seekToken = 0;
  private listeners = new Set<(t: number, playing: boolean) => void>();
  /** Stop at this time (end of project or of a loop range). */
  private stopAt: number | null = null;
  private loopRange: [number, number] | null = null;
  private disposed = false;
  captions = true;

  constructor(canvas: HTMLCanvasElement, project: Project) {
    this.canvas = canvas;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) throw new Error("This browser couldn't create a drawing canvas.");
    this.ctx = ctx;
    this.project = project;
    this.color = ColorPass.create();
  }

  get currentTime() {
    return this.time;
  }

  get isPlaying() {
    return this.playing;
  }

  onTick(fn: (t: number, playing: boolean) => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  private emit() {
    for (const l of this.listeners) l(this.time, this.playing);
  }

  /** Registers a file for an asset (blob URL created once). */
  setFile(assetId: string, file: Blob) {
    if (this.urls.has(assetId)) return;
    this.urls.set(assetId, URL.createObjectURL(file));
    const asset = assetById(this.project, assetId);
    if (asset?.kind === "image" || file.type.startsWith("image/")) {
      createImageBitmap(file).then(
        (b) => {
          if (this.disposed) return b.close();
          this.images.set(assetId, b);
          this.refresh();
        },
        () => undefined
      );
    }
  }

  setProject(p: Project) {
    this.project = p;
    const fonts = new Set<string>();
    for (const c of p.clips) if (c.type === "text") fonts.add(c.style.font);
    fonts.add(p.captions.style.font);
    ensureFonts(fonts).then(() => this.refresh());
    // Drop voices of clips that are gone or now point at another asset.
    for (const [id, v] of this.voices) {
      const c = p.clips.find((x) => x.id === id);
      if (!c || !isMedia(c) || c.assetId !== v.assetId) this.dropVoice(id);
    }
    if (this.canvas.width !== p.canvas.width || this.canvas.height !== p.canvas.height) {
      this.canvas.width = p.canvas.width;
      this.canvas.height = p.canvas.height;
    }
    if (!this.playing) this.refresh();
  }

  setLoop(range: [number, number] | null) {
    this.loopRange = range;
  }

  private ensureAudio(): AudioContext | null {
    if (this.audio) return this.audio;
    try {
      this.audio = new AudioContext({ latencyHint: "interactive" });
    } catch {
      this.audio = null;
    }
    return this.audio;
  }

  private voiceFor(c: MediaClip): Voice | null {
    let v = this.voices.get(c.id);
    if (v) return v;
    const asset = assetById(this.project, c.assetId);
    const url = this.urls.get(c.assetId);
    if (!asset || !url || asset.kind === "image") return null;
    const el = document.createElement(asset.kind === "video" ? "video" : "audio") as HTMLVideoElement | HTMLAudioElement;
    el.preload = "auto";
    el.crossOrigin = "anonymous";
    if (el instanceof HTMLVideoElement) {
      el.playsInline = true;
      el.muted = false;
    }
    el.src = url;
    el.addEventListener("seeked", () => !this.playing && this.draw());
    el.addEventListener("loadeddata", () => !this.playing && this.refresh());
    v = { clipId: c.id, assetId: c.assetId, el, gain: null, source: null };
    this.voices.set(c.id, v);
    return v;
  }

  private connect(v: Voice) {
    if (v.gain) return;
    const ac = this.ensureAudio();
    if (!ac) return;
    try {
      v.source = ac.createMediaElementSource(v.el);
      v.gain = ac.createGain();
      v.source.connect(v.gain).connect(ac.destination);
    } catch {
      v.source = null;
      v.gain = null;
    }
  }

  private dropVoice(id: string) {
    const v = this.voices.get(id);
    if (!v) return;
    v.el.pause();
    v.el.removeAttribute("src");
    v.el.load();
    v.source?.disconnect();
    v.gain?.disconnect();
    this.voices.delete(id);
  }

  private picture = (l: MediaLayer): Picture | null => {
    if (l.asset.kind === "image") {
      const b = this.images.get(l.asset.id);
      return b ? { image: b, width: b.width, height: b.height } : null;
    }
    const v = this.voices.get(l.clip.id);
    const el = v?.el;
    if (!(el instanceof HTMLVideoElement) || el.readyState < 2 || !el.videoWidth) return null;
    return { image: el, width: el.videoWidth, height: el.videoHeight };
  };

  /** Draws the current time with whatever frames the elements hold. */
  draw() {
    if (this.disposed) return;
    const p = this.project;
    renderLayers(this.ctx, frameLayers(p, this.time, { captions: this.captions }), {
      width: this.canvas.width,
      height: this.canvas.height,
      background: p.canvas.background,
      picture: this.picture,
      color: this.color,
    });
  }

  /** Re-seeks elements to the current time and draws when they land. */
  refresh() {
    if (!this.playing) void this.seek(this.time);
  }

  /** Moves to `t` (paused or playing). Frames are drawn when the seeks complete. */
  async seek(t: number) {
    const p = this.project;
    this.time = Math.max(0, Math.min(t, projectDuration(p)));
    if (this.playing) {
      this.timeStart = this.time;
      this.clockStart = performance.now();
      this.sync(true);
      this.emit();
      return;
    }
    const token = ++this.seekToken;
    const waits: Promise<void>[] = [];
    for (const c of p.clips) {
      if (!isMedia(c) || !activeAt(c, this.time)) continue;
      const asset = assetById(p, c.assetId);
      if (!asset || asset.kind !== "video") continue;
      const v = this.voiceFor(c);
      if (!v) continue;
      const target = sourceTime(c, this.time, asset);
      if (Math.abs(v.el.currentTime - target) > 1e-3 || v.el.readyState < 2) {
        waits.push(
          new Promise<void>((resolve) => {
            const done = () => {
              v.el.removeEventListener("seeked", done);
              resolve();
            };
            v.el.addEventListener("seeked", done);
            setTimeout(done, 700);
            v.el.currentTime = target;
          })
        );
      }
    }
    this.draw();
    this.emit();
    if (waits.length) {
      await Promise.all(waits);
      if (token === this.seekToken) this.draw();
    }
  }

  play() {
    if (this.playing) return;
    const end = projectDuration(this.project);
    if (end <= 0) return;
    const ac = this.ensureAudio();
    void ac?.resume();
    if (this.loopRange) {
      if (this.time < this.loopRange[0] || this.time >= this.loopRange[1] - 0.02) this.time = this.loopRange[0];
    } else if (this.time >= end - 0.02) this.time = 0;
    this.stopAt = this.loopRange ? this.loopRange[1] : end;
    this.playing = true;
    this.timeStart = this.time;
    this.clockStart = performance.now();
    this.sync(true);
    const loop = () => {
      if (!this.playing) return;
      const t = this.timeStart + (performance.now() - this.clockStart) / 1000;
      if (this.stopAt !== null && t >= this.stopAt) {
        if (this.loopRange) {
          this.timeStart = this.loopRange[0];
          this.clockStart = performance.now();
          this.time = this.loopRange[0];
          this.sync(true);
        } else {
          this.time = this.stopAt;
          this.pause();
          return;
        }
      } else this.time = t;
      this.sync(false);
      this.draw();
      this.emit();
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
    this.emit();
  }

  pause() {
    this.playing = false;
    cancelAnimationFrame(this.raf);
    for (const v of this.voices.values()) v.el.pause();
    this.emit();
    void this.seek(this.time);
  }

  toggle() {
    if (this.playing) this.pause();
    else this.play();
  }

  /** Starts, stops and nudges elements to follow the timeline clock. */
  private sync(hard: boolean) {
    const p = this.project;
    const t = this.time;
    for (const c of p.clips) {
      if (!isMedia(c)) continue;
      const asset = assetById(p, c.assetId);
      if (!asset || asset.kind === "image") continue;
      const active = activeAt(c, t);
      const soon = !active && c.start > t && c.start - t < PRELOAD;
      const v = active || soon ? this.voiceFor(c) : this.voices.get(c.id);
      if (!v) continue;
      const el = v.el;
      if (active) {
        this.connect(v);
        const target = sourceTime(c, t, asset);
        const rate = Math.max(0.0625, Math.min(16, c.speed));
        if (el.playbackRate !== rate) el.playbackRate = rate;
        (el as HTMLMediaElement & { preservesPitch?: boolean }).preservesPitch = c.keepPitch;
        if (c.loop && asset.duration > 0) el.loop = true;
        if (hard || Math.abs(el.currentTime - target) > SYNC_TOLERANCE * Math.max(1, c.speed)) el.currentTime = target;
        const g = clipGain(p, c, t);
        if (v.gain) v.gain.gain.value = g;
        else el.volume = Math.min(1, g);
        if (el.paused) void el.play().catch(() => undefined);
      } else {
        if (!el.paused) el.pause();
        if (soon && Math.abs(el.currentTime - c.in) > 0.05) el.currentTime = c.in;
        // Free elements far from the playhead.
        if (!soon && (t > clipEnd(c) + 5 || c.start - t > 10)) this.dropVoice(c.id);
      }
    }
  }

  dispose() {
    this.disposed = true;
    this.playing = false;
    cancelAnimationFrame(this.raf);
    for (const id of [...this.voices.keys()]) this.dropVoice(id);
    for (const u of this.urls.values()) URL.revokeObjectURL(u);
    for (const b of this.images.values()) b.close();
    this.color?.dispose();
    void this.audio?.close();
    this.listeners.clear();
  }
}
