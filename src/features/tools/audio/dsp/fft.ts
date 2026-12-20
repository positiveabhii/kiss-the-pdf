/**
 * Radix-2 FFTs and analysis windows.
 *
 * - `FFT(size)`: in-place complex transform with precomputed twiddles and
 *   bit-reversal table. Unscaled in both directions (inverse ∘ forward = size·x).
 * - `RealFFT(size)`: real-input transform computed with one complex FFT of
 *   size/2 (about twice as fast as a complex FFT of the full size). `inverse`
 *   is scaled so that `inverse(forward(x)) === x`.
 */

type Buf = Float64Array | Float32Array;

const isPow2 = (n: number) => n >= 1 && (n & (n - 1)) === 0;

/** In-place complex radix-2 FFT of a fixed power-of-two size. */
export class FFT {
  readonly size: number;
  private readonly cos: Float64Array;
  private readonly sin: Float64Array;
  private readonly rev: Uint32Array;

  constructor(size: number) {
    if (!isPow2(size)) throw new RangeError(`FFT size must be a power of two, got ${size}`);
    this.size = size;
    const half = size >> 1;
    this.cos = new Float64Array(Math.max(1, half));
    this.sin = new Float64Array(Math.max(1, half));
    for (let k = 0; k < half; k++) {
      this.cos[k] = Math.cos((2 * Math.PI * k) / size);
      this.sin[k] = Math.sin((2 * Math.PI * k) / size);
    }
    this.rev = new Uint32Array(size);
    let bits = 0;
    while (1 << bits < size) bits++;
    for (let i = 0; i < size; i++) {
      let r = 0;
      for (let b = 0; b < bits; b++) r |= ((i >> b) & 1) << (bits - 1 - b);
      this.rev[i] = r;
    }
  }

  /** Transforms `re`/`im` (length `size`) in place. Forward uses e^(−iωn); no scaling either way. */
  transform(re: Buf, im: Buf, inverse = false): void {
    const n = this.size;
    const rev = this.rev;
    for (let i = 0; i < n; i++) {
      const j = rev[i];
      if (j > i) {
        let t = re[i];
        re[i] = re[j];
        re[j] = t;
        t = im[i];
        im[i] = im[j];
        im[j] = t;
      }
    }
    const cos = this.cos;
    const sin = this.sin;
    const sign = inverse ? 1 : -1;
    for (let len = 2; len <= n; len <<= 1) {
      const halfLen = len >> 1;
      const step = n / len;
      for (let start = 0; start < n; start += len) {
        for (let k = 0, t = 0; k < halfLen; k++, t += step) {
          const wr = cos[t];
          const wi = sign * sin[t];
          const a = start + k;
          const b = a + halfLen;
          const xr = re[b] * wr - im[b] * wi;
          const xi = re[b] * wi + im[b] * wr;
          re[b] = re[a] - xr;
          im[b] = im[a] - xi;
          re[a] += xr;
          im[a] += xi;
        }
      }
    }
  }
}

/**
 * Real-input FFT of a power-of-two `size` (≥ 2). Spectra are `size/2 + 1`
 * bins (DC … Nyquist) in separate real/imaginary arrays.
 */
export class RealFFT {
  readonly size: number;
  /** Number of spectrum bins: size/2 + 1. */
  readonly bins: number;
  private readonly half: number;
  private readonly fft: FFT;
  private readonly zr: Float64Array;
  private readonly zi: Float64Array;
  private readonly wr: Float64Array;
  private readonly wi: Float64Array;

  constructor(size: number) {
    if (!isPow2(size) || size < 2) throw new RangeError(`RealFFT size must be a power of two ≥ 2, got ${size}`);
    this.size = size;
    this.half = size >> 1;
    this.bins = this.half + 1;
    this.fft = new FFT(this.half);
    this.zr = new Float64Array(this.half);
    this.zi = new Float64Array(this.half);
    this.wr = new Float64Array(this.half + 1);
    this.wi = new Float64Array(this.half + 1);
    for (let k = 0; k <= this.half; k++) {
      this.wr[k] = Math.cos((2 * Math.PI * k) / size);
      this.wi[k] = -Math.sin((2 * Math.PI * k) / size);
    }
  }

  /** Forward transform of `input` (length `size`) into `outRe`/`outIm` (length ≥ `bins`). */
  forward(input: Buf, outRe: Buf, outIm: Buf): void {
    const m = this.half;
    const zr = this.zr;
    const zi = this.zi;
    for (let n = 0; n < m; n++) {
      zr[n] = input[2 * n];
      zi[n] = input[2 * n + 1];
    }
    this.fft.transform(zr, zi, false);
    const wr = this.wr;
    const wi = this.wi;
    for (let k = 0; k <= m; k++) {
      const a = k === m ? 0 : k;
      const b = k === 0 ? 0 : m - k;
      // E = (Z[k] + conj Z[m−k]) / 2, O = (Z[k] − conj Z[m−k]) / 2i
      const er = 0.5 * (zr[a] + zr[b]);
      const ei = 0.5 * (zi[a] - zi[b]);
      const or = 0.5 * (zi[a] + zi[b]);
      const oi = -0.5 * (zr[a] - zr[b]);
      outRe[k] = er + wr[k] * or - wi[k] * oi;
      outIm[k] = ei + wr[k] * oi + wi[k] * or;
    }
  }

  /** Inverse transform of `bins` bins into `output` (length `size`); exact inverse of `forward`. */
  inverse(re: Buf, im: Buf, output: Buf): void {
    const m = this.half;
    const zr = this.zr;
    const zi = this.zi;
    const wr = this.wr;
    const wi = this.wi;
    for (let k = 0; k < m; k++) {
      const j = m - k;
      // E = (X[k] + conj X[m−k]) / 2, O = (X[k] − conj X[m−k]) · W^−k / 2, Z = E + iO
      const er = 0.5 * (re[k] + re[j]);
      const ei = 0.5 * (im[k] - im[j]);
      const dr = 0.5 * (re[k] - re[j]);
      const di = 0.5 * (im[k] + im[j]);
      // multiply by conj(W^k) = (wr, −wi)
      const or = dr * wr[k] + di * wi[k];
      const oi = di * wr[k] - dr * wi[k];
      zr[k] = er - oi;
      zi[k] = ei + or;
    }
    this.fft.transform(zr, zi, true);
    const scale = 1 / m;
    for (let n = 0; n < m; n++) {
      output[2 * n] = zr[n] * scale;
      output[2 * n + 1] = zi[n] * scale;
    }
  }
}

/** Hann window of `size` points. `periodic` (default) is the DFT-even form used for STFT overlap-add. */
export function hann(size: number, periodic = true): Float64Array {
  const w = new Float64Array(size);
  const denom = periodic ? size : size - 1;
  if (denom <= 0) {
    w.fill(1);
    return w;
  }
  for (let n = 0; n < size; n++) w[n] = 0.5 - 0.5 * Math.cos((2 * Math.PI * n) / denom);
  return w;
}

/** Zeroth-order modified Bessel function of the first kind (series; accurate to ~1e-15 for x < 50). */
export function besselI0(x: number): number {
  let sum = 1;
  let term = 1;
  const q = (x * x) / 4;
  for (let k = 1; k < 200; k++) {
    term *= q / (k * k);
    sum += term;
    if (term < sum * 1e-17) break;
  }
  return sum;
}

/** Kaiser window value at normalised position `t` ∈ [−1, 1] (0 outside). */
export function kaiserAt(t: number, beta: number): number {
  if (t <= -1 || t >= 1) return t === 1 || t === -1 ? besselI0(0) / besselI0(beta) : 0;
  return besselI0(beta * Math.sqrt(1 - t * t)) / besselI0(beta);
}

/** Normalised sinc: sin(πx)/(πx). */
export function sinc(x: number): number {
  if (x === 0) return 1;
  const px = Math.PI * x;
  return Math.sin(px) / px;
}

/** Smallest power of two ≥ n. */
export function nextPow2(n: number): number {
  let p = 1;
  while (p < n) p <<= 1;
  return p;
}
