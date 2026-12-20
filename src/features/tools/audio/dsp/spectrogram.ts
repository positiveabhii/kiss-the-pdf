/**
 * Spectrogram rendering data and colour map.
 *
 * Each output column analyses up to `framesPerColumn` (default 4) Hann
 * frames spread evenly over the column's time span and keeps the max power
 * per bin, so zoomed-out views do not miss short events. Magnitudes are
 * scaled so a full-scale sine reads 0 dB. Rows map either linearly or
 * logarithmically between `minFreq` and `maxFreq`; a row spanning several
 * bins takes their max, a row narrower than a bin interpolates between the
 * two nearest bins. Row 0 is the LOWEST frequency (flip when drawing).
 */
import { hann, RealFFT } from "./fft";

export interface SpectrogramOptions {
  /** Power of two. Default 2048. */
  fftSize?: number;
  /** Default 0. */
  startSample?: number;
  /** Exclusive. Default channel length. */
  endSample?: number;
  /** Output width. */
  columns: number;
  /** Output height. Default 256 (log) or fftSize/2 (linear). */
  rows?: number;
  /** dB mapped to 0. Default −100. */
  minDb?: number;
  /** dB mapped to 255. Default 0. */
  maxDb?: number;
  /** Hz. Default 30. */
  minFreq?: number;
  /** Hz. Default sampleRate / 2. */
  maxFreq?: number;
  /** Default "log". */
  scale?: "log" | "linear";
  /** Frames analysed per column (max-combined). Default 4. */
  framesPerColumn?: number;
}

export interface SpectrogramData {
  /** columns × rows intensities 0–255, column-major: data[col · rows + row]. */
  data: Uint8Array;
  rows: number;
  columns: number;
}

/** Computes spectrogram intensities for `channel[startSample … endSample)`. */
export function spectrogramColumns(channel: Float32Array, sampleRate: number, opts: SpectrogramOptions): SpectrogramData {
  const N = opts.fftSize ?? 2048;
  const fft = new RealFFT(N);
  const bins = fft.bins;
  const scale = opts.scale ?? "log";
  const rows = Math.max(1, Math.round(opts.rows ?? (scale === "log" ? 256 : N / 2)));
  const columns = Math.max(0, Math.floor(opts.columns));
  const start = Math.max(0, opts.startSample ?? 0);
  const end = Math.min(channel.length, opts.endSample ?? channel.length);
  const minDb = opts.minDb ?? -100;
  const maxDb = opts.maxDb ?? 0;
  const nyq = sampleRate / 2;
  const fMax = Math.min(nyq, opts.maxFreq ?? nyq);
  const fMin = Math.max(scale === "log" ? 1 : 0, Math.min(fMax, opts.minFreq ?? 30));
  const perCol = Math.max(1, Math.round(opts.framesPerColumn ?? 4));
  const w = hann(N);
  const ampScale = 2 / (N / 2); // Σw = N/2 for periodic Hann
  const binHz = sampleRate / N;

  // row → bin span (fractional for interpolation)
  const rowLo = new Float64Array(rows);
  const rowHi = new Float64Array(rows);
  const rowFreq = (r: number) =>
    scale === "log" ? fMin * Math.pow(fMax / fMin, r / rows) : fMin + ((fMax - fMin) * r) / rows;
  for (let r = 0; r < rows; r++) {
    rowLo[r] = rowFreq(r) / binHz;
    rowHi[r] = rowFreq(r + 1) / binHz;
  }

  const data = new Uint8Array(columns * rows);
  const frame = new Float64Array(N);
  const re = new Float64Array(bins);
  const im = new Float64Array(bins);
  const power = new Float64Array(bins);
  const span = end - start;
  const dbRange = maxDb - minDb || 1;

  for (let col = 0; col < columns && span > 0; col++) {
    power.fill(0);
    const c0 = start + (col * span) / columns;
    const cw = span / columns;
    const frames = cw > N ? perCol : 1;
    for (let f = 0; f < frames; f++) {
      const centre = Math.round(c0 + ((f + 0.5) * cw) / frames);
      const t0 = centre - N / 2;
      for (let i = 0; i < N; i++) {
        const t = t0 + i;
        frame[i] = t >= 0 && t < channel.length ? channel[t] * w[i] : 0;
      }
      fft.forward(frame, re, im);
      for (let k = 0; k < bins; k++) {
        const p = re[k] * re[k] + im[k] * im[k];
        if (p > power[k]) power[k] = p;
      }
    }
    const base = col * rows;
    for (let r = 0; r < rows; r++) {
      const lo = rowLo[r];
      const hi = rowHi[r];
      let p: number;
      const a = Math.ceil(lo);
      const b = Math.min(bins - 1, Math.floor(hi));
      if (b >= a) {
        p = 0;
        for (let k = a; k <= b; k++) if (power[k] > p) p = power[k];
      } else {
        const mid = Math.min(bins - 1, (lo + hi) / 2);
        const k = Math.min(bins - 2, Math.floor(mid));
        const frac = mid - k;
        p = power[k] * (1 - frac) + power[k + 1] * frac;
      }
      const dB = p > 0 ? 10 * Math.log10(p * ampScale * ampScale) : -Infinity;
      const v = ((dB - minDb) / dbRange) * 255;
      data[base + r] = v <= 0 ? 0 : v >= 255 ? 255 : Math.round(v);
    }
  }
  return { data, rows, columns };
}

// inferno-like anchors (black → purple → red → orange → pale yellow)
const ANCHORS: readonly [number, number, number][] = [
  [0, 0, 4],
  [31, 12, 72],
  [85, 15, 109],
  [136, 34, 106],
  [186, 54, 85],
  [227, 89, 51],
  [249, 140, 10],
  [249, 201, 50],
  [252, 255, 164],
];

/** 256-entry RGB lookup table, `SPECTROGRAM_LUT[3·v … 3·v+2]`. */
export const SPECTROGRAM_LUT: Uint8Array = (() => {
  const lut = new Uint8Array(256 * 3);
  const segs = ANCHORS.length - 1;
  for (let v = 0; v < 256; v++) {
    const pos = (v / 255) * segs;
    const i = Math.min(segs - 1, Math.floor(pos));
    const t = pos - i;
    for (let c = 0; c < 3; c++) lut[v * 3 + c] = Math.round(ANCHORS[i][c] + (ANCHORS[i + 1][c] - ANCHORS[i][c]) * t);
  }
  return lut;
})();

/** Colour for intensity `v` (0–255, as in `SpectrogramData.data`). */
export function spectrogramColor(v: number): [number, number, number] {
  const i = Math.max(0, Math.min(255, Math.round(v))) * 3;
  return [SPECTROGRAM_LUT[i], SPECTROGRAM_LUT[i + 1], SPECTROGRAM_LUT[i + 2]];
}
