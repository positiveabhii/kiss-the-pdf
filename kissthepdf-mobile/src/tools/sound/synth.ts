import { fillNoise, newNoiseState, type BeatAccent, type NoiseColor } from "@web/features/tools/everyday/audio-core";

/*
 * Pure sound synthesis for the phone's metronome, tone generator, noise
 * generator and timer alarms. The website uses Web Audio oscillators; React
 * Native has no Web Audio, and expo-audio plays files. So the app renders the
 * same sounds into PCM here, writes them as a WAV file (encodeWav) and loops
 * the file. Everything is sample-exact and has no React Native imports, so it
 * is unit-tested in Node (synth.test.ts).
 */

export const SAMPLE_RATE = 48_000;

/* ----------------------------------------------------------------- WAV */

/** 16-bit PCM WAV from one (mono) or two (stereo) channels of samples in [-1, 1]. */
export function encodeWav(channels: Float32Array[], sampleRate = SAMPLE_RATE): Uint8Array {
  const ch = channels.length;
  if (ch < 1 || ch > 2) throw new RangeError("1 or 2 channels");
  const frames = channels[0].length;
  const data = frames * ch * 2;
  const buf = new ArrayBuffer(44 + data);
  const v = new DataView(buf);
  const str = (o: number, s: string) => {
    for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i));
  };
  str(0, "RIFF");
  v.setUint32(4, 36 + data, true);
  str(8, "WAVE");
  str(12, "fmt ");
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true); // PCM
  v.setUint16(22, ch, true);
  v.setUint32(24, sampleRate, true);
  v.setUint32(28, sampleRate * ch * 2, true);
  v.setUint16(32, ch * 2, true);
  v.setUint16(34, 16, true);
  str(36, "data");
  v.setUint32(40, data, true);
  let o = 44;
  for (let i = 0; i < frames; i++) {
    for (let c = 0; c < ch; c++) {
      const s = Math.max(-1, Math.min(1, channels[c][i]));
      v.setInt16(o, s < 0 ? Math.round(s * 32768) : Math.round(s * 32767), true);
      o += 2;
    }
  }
  return new Uint8Array(buf);
}

/* --------------------------------------------------------- oscillators */

export type Wave = "sine" | "square" | "sawtooth" | "triangle";

/** PolyBLEP correction: removes most of the aliasing from the jumps in square and sawtooth waves. */
function blep(t: number, dt: number): number {
  if (t < dt) {
    const x = t / dt;
    return x + x - x * x - 1;
  }
  if (t > 1 - dt) {
    const x = (t - 1) / dt;
    return x * x + x + x + 1;
  }
  return 0;
}

/** One sample of a wave at phase `p` (0–1) with phase step `dt` (frequency / sample rate). Shapes match Web Audio's OscillatorNode. */
export function oscSample(wave: Wave, p: number, dt: number): number {
  switch (wave) {
    case "sine":
      return Math.sin(2 * Math.PI * p);
    case "sawtooth":
      return 2 * ((p + 0.5) % 1) - 1 - blep((p + 0.5) % 1, dt);
    case "square":
      return (p < 0.5 ? 1 : -1) + blep(p, dt) - blep((p + 0.5) % 1, dt);
    case "triangle":
      return 1 - 4 * Math.abs(((p + 0.25) % 1) - 0.5);
  }
}

/* ------------------------------------------------------------ metronome */

export type ClickSound = "click" | "beep" | "wood";
export type ClickLevel = "accent" | "beat" | "sub";

const CLICK_FREQ: Record<ClickSound, Record<ClickLevel, number>> = {
  click: { accent: 1800, beat: 1200, sub: 800 },
  beep: { accent: 1320, beat: 880, sub: 660 },
  wood: { accent: 1050, beat: 780, sub: 560 },
};
const CLICK_WAVE: Record<ClickSound, Wave> = { click: "square", beep: "sine", wood: "triangle" };

/** One metronome click, the website's oscillator + envelope rendered to samples. */
export function renderClick(sound: ClickSound, level: ClickLevel, sr = SAMPLE_RATE): Float32Array {
  const f0 = CLICK_FREQ[sound][level];
  const peak = level === "accent" ? 1 : level === "beat" ? 0.6 : 0.3;
  const dur = sound === "beep" ? 0.08 : 0.035;
  const n = Math.ceil(dur * sr);
  const out = new Float32Array(n);
  const attack = 0.002;
  let p = 0;
  for (let i = 0; i < n; i++) {
    const t = i / sr;
    // Wood block: pitch falls to 60% over 50 ms (exponential, as on the website).
    const f = sound === "wood" ? f0 * Math.pow(0.6, Math.min(1, t / 0.05)) : f0;
    const dt = f / sr;
    // Exponential ramps from 0.0001 to the peak in 2 ms, then back to 0.0001 at `dur`.
    const env = t < attack ? 0.0001 * Math.pow(peak / 0.0001, t / attack) : peak * Math.pow(0.0001 / peak, (t - attack) / (dur - attack));
    out[i] = oscSample(CLICK_WAVE[sound], p, dt) * env * 0.9;
    p = (p + dt) % 1;
  }
  return out;
}

export type MetronomeConfig = { bpm: number; beats: number; sub: number; accents: BeatAccent[]; sound: ClickSound };

/** Number of bars in the loop: the loop lasts at least `minSeconds`, so the loop seam (the only place timing can slip) comes rarely. */
export function loopBars(cfg: Pick<MetronomeConfig, "bpm" | "beats">, minSeconds = 16): number {
  const bar = (60 / cfg.bpm) * cfg.beats;
  return Math.max(1, Math.ceil(minSeconds / bar));
}

export type MetronomeLoop = {
  samples: Float32Array;
  /** Sample index of each step (beat or subdivision), in order. */
  steps: number[];
  bars: number;
  /** Seconds the loop lasts, from its sample count (what the player actually plays). */
  seconds: number;
  /** Seconds the loop should last at exactly this tempo. */
  idealSeconds: number;
};

/**
 * A loop of whole bars with every click at its exact sample position.
 * Click k starts at round(k × step), measured from the loop start, so the
 * rounding never builds up: each click is within half a sample (≈0.01 ms) of
 * its ideal time, and the loop length is within half a sample of whole bars.
 * Clicks that ring past the end wrap round to the start, so the loop is seamless.
 */
export function renderMetronomeLoop(cfg: MetronomeConfig, sr = SAMPLE_RATE, minSeconds = 16): MetronomeLoop {
  const bars = loopBars(cfg, minSeconds);
  const stepsPerBar = cfg.beats * cfg.sub;
  const totalSteps = bars * stepsPerBar;
  const step = (60 * sr) / cfg.bpm / cfg.sub;
  const length = Math.round(totalSteps * step);
  const samples = new Float32Array(length);
  const cache = new Map<ClickLevel, Float32Array>();
  const click = (level: ClickLevel) => {
    let c = cache.get(level);
    if (!c) cache.set(level, (c = renderClick(cfg.sound, level, sr)));
    return c;
  };
  const steps: number[] = [];
  for (let k = 0; k < totalSteps; k++) {
    const at = Math.round(k * step);
    steps.push(at);
    const inBar = k % stepsPerBar;
    const beatIdx = Math.floor(inBar / cfg.sub);
    const isBeat = inBar % cfg.sub === 0;
    const acc = cfg.accents[beatIdx] ?? 1;
    if (acc === 0) continue;
    const c = click(isBeat ? (acc === 2 ? "accent" : "beat") : "sub");
    for (let i = 0; i < c.length; i++) samples[(at + i) % length] += c[i];
  }
  // Mixing overlapping clicks (fast tempos with beeps) can pass full scale.
  let max = 0;
  for (let i = 0; i < length; i++) max = Math.max(max, Math.abs(samples[i]));
  if (max > 0.98) for (let i = 0; i < length; i++) samples[i] *= 0.98 / max;
  return { samples, steps, bars, seconds: length / sr, idealSeconds: (totalSteps * 60) / cfg.bpm / cfg.sub };
}

/** Which beat of the bar is sounding at `t` seconds into the loop (for the beat lights). */
export function beatAt(t: number, cfg: Pick<MetronomeConfig, "bpm" | "beats">, loopSeconds: number): number {
  const beat = 60 / cfg.bpm;
  const pos = ((t % loopSeconds) + loopSeconds) % loopSeconds;
  return Math.floor(pos / beat + 1e-9) % cfg.beats;
}

/* ---------------------------------------------------------------- tones */

export type Channel = "both" | "left" | "right" | "alternate";

/** Splits a mono signal into the channels a speaker test needs: one (both speakers), or a stereo pair. */
function route(mono: Float32Array, channel: Channel, sr: number): Float32Array[] {
  if (channel === "both") return [mono];
  const silent = new Float32Array(mono.length);
  if (channel === "left") return [mono, silent];
  if (channel === "right") return [silent, mono];
  // Alternate: one second left, one second right, with a 10 ms equal-power cross-fade at each switch.
  const l = new Float32Array(mono.length);
  const r = new Float32Array(mono.length);
  const fade = Math.round(0.01 * sr);
  for (let i = 0; i < mono.length; i++) {
    const t = i / sr;
    const sec = Math.floor(t);
    const into = i - sec * sr;
    // 0 = fully left, 1 = fully right.
    let x = sec % 2 === 0 ? 0 : 1;
    if (into < fade) x = sec % 2 === 0 ? 1 - into / fade : into / fade;
    l[i] = mono[i] * Math.cos((x * Math.PI) / 2);
    r[i] = mono[i] * Math.sin((x * Math.PI) / 2);
  }
  return [l, r];
}

export type ToneLoop = { channels: Float32Array[]; frequency: number; seconds: number };

/**
 * A steady tone that loops without a click: the loop holds a whole number of
 * cycles, so the frequency is rounded to the nearest one that fits (to within
 * a few millihertz; within 0.25 Hz for the alternating left/right test, whose
 * loop must last exactly 2 seconds).
 */
export function renderToneLoop(wave: Wave, freq: number, channel: Channel, sr = SAMPLE_RATE, amplitude = 0.9): ToneLoop {
  const f = Math.max(1, Math.min(sr / 2 - 1, freq));
  let cycles: number;
  let n: number;
  if (channel === "alternate") {
    n = 2 * sr;
    cycles = Math.max(1, Math.round(f * 2));
  } else {
    cycles = Math.max(1, Math.round(f * 2));
    n = Math.round((cycles * sr) / f);
  }
  const mono = new Float32Array(n);
  const dt = cycles / n;
  for (let i = 0; i < n; i++) mono[i] = oscSample(wave, (i * dt) % 1, dt) * amplitude;
  return { channels: route(mono, channel, sr), frequency: (cycles * sr) / n, seconds: n / sr };
}

/** Frequency at time `t` of an exponential sweep (equal time per octave). */
export function sweepFrequency(from: number, to: number, seconds: number, t: number): number {
  return from * Math.pow(to / from, Math.max(0, Math.min(1, t / seconds)));
}

/** An exponential sweep from `from` to `to` Hz over `seconds`, with 20 ms fades at both ends. */
export function renderSweep(wave: Wave, from: number, to: number, seconds: number, channel: Channel, sr = SAMPLE_RATE, amplitude = 0.9): Float32Array[] {
  const a = Math.max(1, Math.min(sr / 2 - 1, from));
  const b = Math.max(1, Math.min(sr / 2 - 1, to));
  const n = Math.round(seconds * sr);
  const mono = new Float32Array(n);
  const fade = Math.round(0.02 * sr);
  let p = 0;
  for (let i = 0; i < n; i++) {
    const dt = sweepFrequency(a, b, seconds, i / sr) / sr;
    const env = Math.min(1, i / fade, (n - 1 - i) / fade);
    mono[i] = oscSample(wave, p, dt) * amplitude * env;
    p = (p + dt) % 1;
  }
  return route(mono, channel, sr);
}

/* ---------------------------------------------------------------- noise */

/**
 * The website's looping stereo noise buffer: independent left and right
 * channels, with the tail cross-faded into the head so the loop has no seam.
 */
export function renderNoiseLoop(color: NoiseColor, seconds = 12, sr = SAMPLE_RATE, random: () => number = Math.random): Float32Array[] {
  const len = Math.floor(sr * seconds);
  const fade = Math.floor(sr * 0.5);
  const out: Float32Array[] = [];
  for (let ch = 0; ch < 2; ch++) {
    const raw = new Float32Array(len + fade);
    fillNoise(color, raw, newNoiseState(), random);
    const o = raw.slice(0, len);
    for (let i = 0; i < fade; i++) {
      const w = i / fade;
      o[i] = raw[i] * w + raw[len + i] * (1 - w);
    }
    out.push(o);
  }
  return out;
}

/* ---------------------------------------------------------------- alarm */

/**
 * The website's timer alarm (shared.tsx playAlarm): `count` pairs of 880 Hz
 * square beeps, one pair a second, then `tail` seconds of silence so the file
 * can loop as "beep-beep … beep-beep … pause".
 */
export function renderAlarm(count = 4, tail = 0.5, sr = SAMPLE_RATE): Float32Array {
  const n = Math.round((count + tail) * sr);
  const out = new Float32Array(n);
  const dt = 880 / sr;
  for (let i = 0; i < count; i++) {
    for (let j = 0; j < 2; j++) {
      const t0 = i + j * 0.22;
      const start = Math.round(t0 * sr);
      const len = Math.round(0.18 * sr);
      let p = 0;
      for (let k = 0; k < len && start + k < n; k++) {
        const t = k / sr;
        const env = t < 0.01 ? (t / 0.01) * 0.35 : t < 0.14 ? 0.35 : t < 0.16 ? 0.35 * (1 - (t - 0.14) / 0.02) : 0;
        out[start + k] += oscSample("square", p, dt) * env * 2;
        p = (p + dt) % 1;
      }
    }
  }
  return out;
}
