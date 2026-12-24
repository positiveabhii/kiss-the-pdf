/**
 * The player's sound chain, built on the <video> element with Web Audio the
 * first time an effect or a volume boost is used (a media element can be
 * connected only once, and only after a user gesture on some browsers).
 *
 * source → stereo matrix (width, balance, mono) → 5-band EQ → bass → voice
 *        → compressor (voice clarity / night mode) → [8D panner | dry]
 *        → gain (volume boost up to 300%) → limiter → speakers
 */
import { msg } from "@/i18n/msg";


export interface AudioFx {
  /** 0–3 (1 = 100%). Above 1 the limiter keeps peaks from clipping. */
  gain: number;
  eq: [number, number, number, number, number];
  /** Extra low-shelf boost, dB (0–12). */
  bass: number;
  voice: boolean;
  night: boolean;
  /** 0 = mono … 1 = normal … 2 = extra wide. */
  width: number;
  /** −1 left … 1 right. */
  balance: number;
  mono: boolean;
  eightD: boolean;
  /** Seconds per orbit. */
  eightDSpeed: number;
  /** Orbit radius (how far the sound swings), 1–3. */
  eightDWidth: number;
}

export const DEFAULT_FX: AudioFx = {
  gain: 1,
  eq: [0, 0, 0, 0, 0],
  bass: 0,
  voice: false,
  night: false,
  width: 1,
  balance: 0,
  mono: false,
  eightD: false,
  eightDSpeed: 8,
  eightDWidth: 2,
};

export const EQ_BANDS = [
  { label: "60 Hz", type: "lowshelf" as const, freq: 60 },
  { label: "230 Hz", type: "peaking" as const, freq: 230 },
  { label: "910 Hz", type: "peaking" as const, freq: 910 },
  { label: "3.6 kHz", type: "peaking" as const, freq: 3600 },
  { label: "14 kHz", type: "highshelf" as const, freq: 14000 },
];

export const EQ_PRESETS: { id: string; label: string; eq: AudioFx["eq"] }[] = [
  { id: "flat", label: msg("Flat"), eq: [0, 0, 0, 0, 0] },
  { id: "movie", label: msg("Movie"), eq: [4, 1, 0, 2, 3] },
  { id: "music", label: msg("Music"), eq: [3, 1, -1, 1, 3] },
  { id: "speech", label: msg("Speech"), eq: [-4, -1, 2, 4, 1] },
  { id: "bass", label: msg("Bass"), eq: [7, 4, 0, 0, 0] },
  { id: "treble", label: msg("Treble"), eq: [0, 0, 0, 3, 6] },
];

/** Whether any setting needs the Web Audio chain (otherwise the element plays untouched). */
export function needsGraph(fx: AudioFx): boolean {
  return (
    fx.gain > 1 || fx.eq.some((g) => g !== 0) || fx.bass !== 0 || fx.voice || fx.night || fx.width !== 1 || fx.balance !== 0 || fx.mono || fx.eightD
  );
}

/**
 * 2×2 mixing matrix [LL, RL, LR, RR] (out = from): width via mid/side, then
 * balance, then mono. width 1, balance 0 → identity.
 */
export function stereoMatrix(width: number, balance: number, mono: boolean): [number, number, number, number] {
  const w = mono ? 0 : Math.max(0, Math.min(2, width));
  // L' = (1+w)/2·L + (1−w)/2·R ; R' = (1−w)/2·L + (1+w)/2·R
  const same = (1 + w) / 2;
  const cross = (1 - w) / 2;
  const b = Math.max(-1, Math.min(1, balance));
  const gl = Math.min(1, 1 - b);
  const gr = Math.min(1, 1 + b);
  return [same * gl, cross * gl, cross * gr, same * gr];
}

/** 8D orbit position at time `t` seconds: a horizontal circle around the listener. */
export function orbit(t: number, period: number, radius: number): { x: number; z: number } {
  const a = (2 * Math.PI * t) / Math.max(1, period);
  return { x: Math.sin(a) * radius, z: -Math.cos(a) * radius };
}

export class AudioGraph {
  readonly ctx: AudioContext;
  private source: MediaElementAudioSourceNode;
  private ll: GainNode;
  private rl: GainNode;
  private lr: GainNode;
  private rr: GainNode;
  private eq: BiquadFilterNode[];
  private bass: BiquadFilterNode;
  private voice: BiquadFilterNode;
  private comp: DynamicsCompressorNode;
  private dry: GainNode;
  private wet: GainNode;
  private panner: PannerNode;
  private gain: GainNode;
  private limiter: DynamicsCompressorNode;
  private timer: ReturnType<typeof setInterval> | null = null;
  private fx: AudioFx = DEFAULT_FX;

  constructor(media: HTMLMediaElement) {
    const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    this.ctx = new Ctx();
    const c = this.ctx;
    this.source = c.createMediaElementSource(media);

    const split = c.createChannelSplitter(2);
    const merge = c.createChannelMerger(2);
    this.ll = c.createGain();
    this.rl = c.createGain();
    this.lr = c.createGain();
    this.rr = c.createGain();
    this.source.connect(split);
    split.connect(this.ll, 0);
    split.connect(this.rl, 1);
    split.connect(this.lr, 0);
    split.connect(this.rr, 1);
    this.ll.connect(merge, 0, 0);
    this.rl.connect(merge, 0, 0);
    this.lr.connect(merge, 0, 1);
    this.rr.connect(merge, 0, 1);

    this.eq = EQ_BANDS.map((b) => {
      const f = c.createBiquadFilter();
      f.type = b.type;
      f.frequency.value = b.freq;
      if (b.type === "peaking") f.Q.value = 1;
      return f;
    });
    this.bass = c.createBiquadFilter();
    this.bass.type = "lowshelf";
    this.bass.frequency.value = 110;
    this.voice = c.createBiquadFilter();
    this.voice.type = "peaking";
    this.voice.frequency.value = 2500;
    this.voice.Q.value = 0.8;
    this.comp = c.createDynamicsCompressor();

    let node: AudioNode = merge;
    for (const f of [...this.eq, this.bass, this.voice, this.comp]) {
      node.connect(f);
      node = f;
    }

    this.dry = c.createGain();
    this.wet = c.createGain();
    this.panner = c.createPanner();
    this.panner.panningModel = "HRTF";
    this.panner.distanceModel = "inverse";
    this.panner.refDistance = 1;
    this.panner.rolloffFactor = 0.3;
    node.connect(this.dry);
    node.connect(this.panner);
    this.panner.connect(this.wet);

    this.gain = c.createGain();
    this.limiter = c.createDynamicsCompressor();
    this.limiter.threshold.value = -1.5;
    this.limiter.knee.value = 0;
    this.limiter.ratio.value = 20;
    this.limiter.attack.value = 0.002;
    this.limiter.release.value = 0.12;
    this.dry.connect(this.gain);
    this.wet.connect(this.gain);
    this.gain.connect(this.limiter);
    this.limiter.connect(c.destination);
    this.apply(DEFAULT_FX);
  }

  resume() {
    if (this.ctx.state === "suspended") void this.ctx.resume();
  }

  apply(fx: AudioFx) {
    this.fx = fx;
    const now = this.ctx.currentTime;
    const set = (p: AudioParam, v: number) => p.setTargetAtTime(v, now, 0.03);
    const [a, b, cc, d] = stereoMatrix(fx.width, fx.balance, fx.mono);
    set(this.ll.gain, a);
    set(this.rl.gain, b);
    set(this.lr.gain, cc);
    set(this.rr.gain, d);
    this.eq.forEach((f, i) => set(f.gain, fx.eq[i]));
    set(this.bass.gain, fx.bass);
    set(this.voice.gain, fx.voice ? 6 : 0);
    // Night mode squashes loud and quiet together; voice clarity is gentler.
    const c = this.comp;
    if (fx.night) {
      set(c.threshold, -45);
      set(c.ratio, 10);
      set(c.knee, 12);
    } else if (fx.voice) {
      set(c.threshold, -28);
      set(c.ratio, 4);
      set(c.knee, 10);
    } else {
      set(c.threshold, 0);
      set(c.ratio, 1);
      set(c.knee, 0);
    }
    // Compression lowers the level; make up some of it.
    const makeup = fx.night ? 2.2 : fx.voice ? 1.4 : 1;
    set(this.gain.gain, fx.gain * makeup);
    set(this.dry.gain, fx.eightD ? 0 : 1);
    set(this.wet.gain, fx.eightD ? 1.6 : 0);
    if (fx.eightD && !this.timer) this.startOrbit();
    if (!fx.eightD && this.timer) this.stopOrbit();
  }

  private startOrbit() {
    const p = this.panner;
    const tick = () => {
      const { x, z } = orbit(this.ctx.currentTime, this.fx.eightDSpeed, this.fx.eightDWidth);
      const t = this.ctx.currentTime;
      if (p.positionX) {
        p.positionX.setTargetAtTime(x, t, 0.05);
        p.positionY.setTargetAtTime(0, t, 0.05);
        p.positionZ.setTargetAtTime(z, t, 0.05);
      } else {
        (p as unknown as { setPosition(x: number, y: number, z: number): void }).setPosition(x, 0, z);
      }
    };
    tick();
    this.timer = setInterval(tick, 40);
  }

  private stopOrbit() {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
  }

  close() {
    this.stopOrbit();
    void this.ctx.close().catch(() => {});
  }
}
