"use client";

/**
 * Focus sounds for the reader: calm loops from the site's own CC0 music
 * library (public/audio/library, made by code in this repository) and noise
 * generated on the spot. Everything plays through Web Audio with gentle
 * fades; nothing is fetched from another site.
 */
import { msg } from "@/i18n/msg";
import { brownNoise, loopPoints, makeSeamless, pinkNoise, whiteNoise } from "./noise";

export interface FocusSoundInfo {
  id: string;
  label: string;
  kind: "track" | "noise";
  src?: string;
}

export const FOCUS_SOUNDS: FocusSoundInfo[] = [
  { id: "lofi-rainy-window", label: msg("Lo-fi rainy window"), kind: "track", src: "/audio/library/music/lofi-rainy-window.mp3" },
  { id: "ambient-drift", label: msg("Ambient drift"), kind: "track", src: "/audio/library/music/ambient-drift.mp3" },
  { id: "lofi-sunday-morning", label: msg("Lo-fi Sunday morning"), kind: "track", src: "/audio/library/music/lofi-sunday-morning.mp3" },
  { id: "inspiring-piano", label: msg("Soft piano"), kind: "track", src: "/audio/library/music/inspiring-piano.mp3" },
  { id: "tech-minimal-pulse", label: msg("Minimal pulse"), kind: "track", src: "/audio/library/music/tech-minimal-pulse.mp3" },
  { id: "rain", label: msg("Rain"), kind: "noise" },
  { id: "brown", label: msg("Brown noise"), kind: "noise" },
  { id: "pink", label: msg("Pink noise"), kind: "noise" },
  { id: "white", label: msg("White noise"), kind: "noise" },
];

const FADE = 1;

interface Playing {
  id: string;
  gain: GainNode;
  stop: (when: number) => void;
}

export class FocusPlayer {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private playing: Playing | null = null;
  private buffers = new Map<string, Promise<AudioBuffer>>();
  private volume = 0.5;

  private context(): AudioContext {
    if (!this.ctx) {
      const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new Ctor();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.volume * this.volume;
      this.master.connect(this.ctx.destination);
    }
    return this.ctx;
  }

  get current(): string | null {
    return this.playing?.id ?? null;
  }

  /** 0–1; squared so the slider feels even. */
  setVolume(v: number) {
    this.volume = Math.max(0, Math.min(1, v));
    if (this.ctx && this.master) this.master.gain.setTargetAtTime(this.volume * this.volume, this.ctx.currentTime, 0.05);
  }

  private buffer(info: FocusSoundInfo): Promise<AudioBuffer> {
    let p = this.buffers.get(info.id);
    if (!p) {
      const ctx = this.context();
      p =
        info.kind === "track"
          ? fetch(info.src!)
              .then((r) => {
                if (!r.ok) throw new Error(`Couldn't load ${info.label}.`);
                return r.arrayBuffer();
              })
              .then((b) => ctx.decodeAudioData(b))
          : Promise.resolve(noiseBuffer(ctx, info.id));
      p.catch(() => this.buffers.delete(info.id));
      this.buffers.set(info.id, p);
    }
    return p;
  }

  /** Must be called from a user gesture the first time (browsers block autoplay). */
  async play(id: string): Promise<void> {
    const info = FOCUS_SOUNDS.find((s) => s.id === id) ?? FOCUS_SOUNDS[0];
    const ctx = this.context();
    if (ctx.state === "suspended") await ctx.resume();
    if (this.playing?.id === info.id) return;
    this.fadeOutCurrent();
    const buf = await this.buffer(info);
    if (this.playing) this.fadeOutCurrent();
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    if (info.kind === "track") {
      const { start, end } = loopPoints(buf.getChannelData(0));
      src.loopStart = start / buf.sampleRate;
      src.loopEnd = end / buf.sampleRate;
    }
    const gain = ctx.createGain();
    gain.gain.value = 0;
    let tail: AudioNode = src;
    const extra: AudioScheduledSourceNode[] = [];
    if (info.id === "rain") {
      const hp = ctx.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.value = 400;
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 7000;
      const swell = ctx.createGain();
      swell.gain.value = 0.8;
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.07;
      const depth = ctx.createGain();
      depth.gain.value = 0.2;
      lfo.connect(depth).connect(swell.gain);
      lfo.start();
      extra.push(lfo);
      tail = tail.connect(hp).connect(lp).connect(swell);
    } else if (info.id === "white") {
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 8000;
      tail = tail.connect(lp);
    }
    tail.connect(gain).connect(this.master!);
    const t = ctx.currentTime;
    src.start(t, info.kind === "track" ? src.loopStart : 0);
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(info.kind === "noise" ? 0.7 : 1, t + FADE);
    this.playing = {
      id: info.id,
      gain,
      stop: (when) => {
        src.stop(when);
        extra.forEach((n) => n.stop(when));
      },
    };
  }

  private fadeOutCurrent() {
    const p = this.playing;
    if (!p || !this.ctx) return;
    this.playing = null;
    const t = this.ctx.currentTime;
    p.gain.gain.cancelScheduledValues(t);
    p.gain.gain.setValueAtTime(p.gain.gain.value, t);
    p.gain.gain.linearRampToValueAtTime(0, t + FADE * 0.7);
    p.stop(t + FADE * 0.7 + 0.05);
  }

  stop() {
    this.fadeOutCurrent();
  }

  dispose() {
    this.fadeOutCurrent();
    const ctx = this.ctx;
    this.ctx = null;
    if (ctx) setTimeout(() => void ctx.close().catch(() => undefined), 900);
  }
}

function noiseBuffer(ctx: AudioContext, id: string): AudioBuffer {
  const rate = ctx.sampleRate;
  const len = rate * 12;
  const make = id === "brown" ? brownNoise : id === "white" ? whiteNoise : pinkNoise;
  const buf = ctx.createBuffer(2, len - Math.floor(rate * 0.5), rate);
  for (let ch = 0; ch < 2; ch++) {
    // Separate noise per ear sounds wider and calmer than the same noise in both.
    const data = makeSeamless(make(len), Math.floor(rate * 0.5));
    buf.copyToChannel(new Float32Array(data), ch);
  }
  return buf;
}
