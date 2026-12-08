// Copied from kissthepdf-web/src/features/tools/everyday/audio-core.ts by scripts/sync-from-web.mjs (source sha256 9419d1fed6a1).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
/**
 * Pure audio maths for the metronome, tone and noise generators (kept free of
 * Web Audio so it can be unit-tested).
 */

export type NoiseColor = "white" | "pink" | "brown";

export type NoiseState = { b: Float64Array; last: number };

export function newNoiseState(): NoiseState {
  return { b: new Float64Array(7), last: 0 };
}

/**
 * Fills `out` with noise of the given colour.
 * - white: flat spectrum, uniform in [-1, 1].
 * - pink: −3 dB/octave, Paul Kellet's refined filter (accurate to ±0.05 dB above 9.2 Hz at 44.1 kHz).
 * - brown (red): −6 dB/octave, a leaky integrator of white noise.
 * Output is scaled to roughly the same loudness for all three.
 */
export function fillNoise(color: NoiseColor, out: Float32Array, state: NoiseState, random: () => number = Math.random): void {
  const b = state.b;
  for (let i = 0; i < out.length; i++) {
    const white = random() * 2 - 1;
    if (color === "white") {
      out[i] = white * 0.5;
    } else if (color === "pink") {
      b[0] = 0.99886 * b[0] + white * 0.0555179;
      b[1] = 0.99332 * b[1] + white * 0.0750759;
      b[2] = 0.969 * b[2] + white * 0.153852;
      b[3] = 0.8665 * b[3] + white * 0.3104856;
      b[4] = 0.55 * b[4] + white * 0.5329522;
      b[5] = -0.7616 * b[5] - white * 0.016898;
      out[i] = (b[0] + b[1] + b[2] + b[3] + b[4] + b[5] + b[6] + white * 0.5362) * 0.11;
      b[6] = white * 0.115926;
    } else {
      state.last = (state.last + 0.02 * white) / 1.02;
      out[i] = state.last * 3.5;
    }
  }
}

/** RMS level of a buffer. */
export function rms(buf: Float32Array): number {
  let s = 0;
  for (let i = 0; i < buf.length; i++) s += buf[i] * buf[i];
  return Math.sqrt(s / buf.length);
}

/**
 * Tempo from tap times (ms). Uses the taps after the last pause longer than
 * `resetAfter` ms, averaging the intervals; needs at least two taps.
 */
export function tapTempo(taps: number[], resetAfter = 2000): number | null {
  let start = 0;
  for (let i = 1; i < taps.length; i++) if (taps[i] - taps[i - 1] > resetAfter) start = i;
  const recent = taps.slice(Math.max(start, taps.length - 8));
  if (recent.length < 2) return null;
  const span = recent[recent.length - 1] - recent[0];
  if (span <= 0) return null;
  return Math.round((60000 * (recent.length - 1)) / span);
}

/** Seconds per click for a tempo, where `noteValue` is the beat unit (4 = quarter, 8 = eighth). Tempo is always in quarter notes. */
export function secondsPerBeat(bpm: number, noteValue = 4): number {
  return (60 / bpm) * (4 / noteValue);
}

export type BeatAccent = 0 | 1 | 2; // 0 = muted, 1 = normal, 2 = accent

/** Default accent pattern: first beat accented; compound metres (6/8, 9/8, 12/8) accent every third beat too. */
export function defaultAccents(beats: number, noteValue: number): BeatAccent[] {
  return Array.from({ length: beats }, (_, i) => {
    if (i === 0) return 2;
    if (noteValue === 8 && beats % 3 === 0 && beats > 3 && i % 3 === 0) return 2;
    return 1;
  });
}

/** Italian tempo marking for a BPM. */
export function tempoName(bpm: number): string {
  if (bpm < 40) return "Grave";
  if (bpm < 60) return "Largo";
  if (bpm < 66) return "Larghetto";
  if (bpm < 76) return "Adagio";
  if (bpm < 108) return "Andante";
  if (bpm < 120) return "Moderato";
  if (bpm < 156) return "Allegro";
  if (bpm < 176) return "Vivace";
  if (bpm < 200) return "Presto";
  return "Prestissimo";
}

/** Frequency of a note (A4 = 440 Hz by default): noteFrequency("C4") ≈ 261.63. */
export function noteFrequency(note: string, a4 = 440): number | null {
  const m = /^([A-Ga-g])([#b]?)(-?\d)$/.exec(note.trim());
  if (!m) return null;
  const base: Record<string, number> = { C: -9, D: -7, E: -5, F: -4, G: -2, A: 0, B: 2 };
  const semis = base[m[1].toUpperCase()] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0) + (Number(m[3]) - 4) * 12;
  return a4 * 2 ** (semis / 12);
}

/** Nearest note name and cents offset for a frequency. */
export function nearestNote(freq: number, a4 = 440): { name: string; cents: number } {
  const names = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
  const n = 12 * Math.log2(freq / a4) + 57; // semitones from C0
  const r = Math.round(n);
  return { name: `${names[((r % 12) + 12) % 12]}${Math.floor(r / 12)}`, cents: Math.round((n - r) * 100) };
}
