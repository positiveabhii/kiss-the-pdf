/**
 * Streaming FLAC encoder, pure TypeScript (no WebAssembly, no dependencies).
 *
 * Stream: `fLaC`, STREAMINFO (block/frame size ranges, total samples, MD5 of
 * the audio), VORBIS_COMMENT (vendor "KissThePDF"), PADDING, then fixed-
 * blocksize frames. Each frame: header with CRC-8, UTF-8 coded frame number,
 * one subframe per channel, CRC-16 footer.
 *
 * Per subframe the encoder picks the cheapest of CONSTANT, VERBATIM, FIXED
 * (order 0–4) and LPC (Levinson–Durbin on a Tukey(0.5)-windowed
 * autocorrelation, order up to 12, quantised coefficients with error
 * feedback), detects "wasted" low zero bits, and codes residuals with
 * partitioned Rice codes (partition order 0–8, one parameter per partition,
 * 4- or 5-bit parameters, escape to raw bits when that is smaller). Stereo
 * picks independent, left/side, side/right or mid/side per frame.
 *
 * Roughly `flac -5` density; see flac.test.ts for measured ratios.
 */
import type { Channels } from "../dsp/types";
import { BitWriter, crc16, crc8 } from "./bits";
import { Md5 } from "./md5";
import { createQuantizer, type Quantizer } from "./quantize";
import type { StreamingEncoder } from "./types";

export type FlacBitDepth = 16 | 24;

export interface FlacEncoder {
  readonly sampleRate: number;
  readonly channelCount: number;
  readonly bitsPerSample: FlacBitDepth;
  readonly blockSize: number;
  /** Samples per channel accepted so far. */
  readonly totalSamples: number;
  /** Float input (-1..1); 16-bit output gets TPDF dither, 24-bit is rounded. */
  encode(chunk: Channels): void;
  /** Integer input already in range for `bitsPerSample` (used by tests; bit-exact round trip). */
  encodeInt(chunk: Int32Array[]): void;
  /** Takes the frames completed so far (they will not be returned again). */
  drain(): Uint8Array[];
  /**
   * Flushes the last (short) block and returns `[metadata header, ...frames not yet drained]`.
   * The header must come first in the file, before any drained frames.
   */
  finish(): Uint8Array[];
}

const MAX_LPC_ORDER = 12;
const MAX_PARTITION_ORDER = 8;
const PADDING_BYTES = 1024;
const VENDOR = "KissThePDF";

// ---------------------------------------------------------------- residual coding

interface RicePlan {
  /** 0 = 4-bit parameters, 1 = 5-bit. */
  method: 0 | 1;
  order: number;
  /** Rice parameter per partition, or -1-rawBits for an escaped partition. */
  params: Int32Array;
  bits: number;
}

function bitLength(u: number): number {
  return u === 0 ? 0 : u < 0x80000000 ? 32 - Math.clz32(u) : Math.floor(Math.log2(u)) + 1;
}

/** Best cost of one partition: [bits, param] where param < 0 encodes escape (-1 - rawBits). */
function partitionCost(sum: number, count: number, maxU: number, kmax: number, paramBits: number, out: Float64Array): void {
  let bestBits = Infinity;
  let bestK = 0;
  if (count > 0) {
    const mean = sum / count;
    const k0 = mean > 1 ? Math.floor(Math.log2(mean)) : 0;
    for (let k = Math.max(0, k0 - 1); k <= Math.min(kmax, k0 + 1); k++) {
      const b = paramBits + count * (k + 1) + Math.floor(sum / 2 ** k);
      if (b < bestBits) {
        bestBits = b;
        bestK = k;
      }
    }
  } else {
    bestBits = paramBits;
  }
  const raw = bitLength(maxU);
  if (raw <= 31) {
    const b = paramBits + 5 + count * raw;
    if (b < bestBits) {
      bestBits = b;
      bestK = -1 - raw;
    }
  }
  out[0] = bestBits;
  out[1] = bestK;
}

/** Chooses partition order and parameters for residual `r` (n - predOrder values) of an n-sample block. */
function planRice(r: Int32Array, n: number, predOrder: number): RicePlan {
  let pmax = 0;
  while (pmax < MAX_PARTITION_ORDER && n % (1 << (pmax + 1)) === 0 && n >> (pmax + 1) > predOrder) pmax++;
  let parts = 1 << pmax;
  let sums = new Float64Array(parts);
  let maxes = new Float64Array(parts);
  let counts = new Int32Array(parts);
  const psize = n >> pmax;
  let idx = 0;
  for (let j = 0; j < parts; j++) {
    const cnt = j === 0 ? psize - predOrder : psize;
    let s = 0;
    let m = 0;
    for (let i = 0; i < cnt; i++, idx++) {
      const e = r[idx];
      const u = e >= 0 ? 2 * e : -2 * e - 1;
      s += u;
      if (u > m) m = u;
    }
    sums[j] = s;
    maxes[j] = m;
    counts[j] = cnt;
  }
  const tmp = new Float64Array(2);
  let best: RicePlan | null = null;
  for (let p = pmax; p >= 0; p--) {
    for (const method of [0, 1] as const) {
      const kmax = method === 0 ? 14 : 30;
      const pb = method === 0 ? 4 : 5;
      let bits = 6;
      const params = new Int32Array(parts);
      for (let j = 0; j < parts; j++) {
        partitionCost(sums[j], counts[j], maxes[j], kmax, pb, tmp);
        bits += tmp[0];
        params[j] = tmp[1];
      }
      if (!best || bits < best.bits) best = { method, order: p, params, bits };
    }
    if (p === 0) break;
    // Merge neighbours for the next coarser order.
    parts >>= 1;
    const s2 = new Float64Array(parts);
    const m2 = new Float64Array(parts);
    const c2 = new Int32Array(parts);
    for (let j = 0; j < parts; j++) {
      s2[j] = sums[2 * j] + sums[2 * j + 1];
      m2[j] = Math.max(maxes[2 * j], maxes[2 * j + 1]);
      c2[j] = counts[2 * j] + counts[2 * j + 1];
    }
    sums = s2;
    maxes = m2;
    counts = c2;
  }
  return best as RicePlan;
}

function writeResidual(w: BitWriter, r: Int32Array, n: number, predOrder: number, plan: RicePlan): void {
  w.bits(plan.method, 2);
  w.bits(plan.order, 4);
  const parts = 1 << plan.order;
  const psize = n >> plan.order;
  const pb = plan.method === 0 ? 4 : 5;
  const escape = plan.method === 0 ? 15 : 31;
  let idx = 0;
  for (let j = 0; j < parts; j++) {
    const cnt = j === 0 ? psize - predOrder : psize;
    const k = plan.params[j];
    if (k < 0) {
      const raw = -1 - k;
      w.bits(escape, pb);
      w.bits(raw, 5);
      for (let i = 0; i < cnt; i++) w.signed(r[idx++], raw);
    } else {
      w.bits(k, pb);
      for (let i = 0; i < cnt; i++) {
        const e = r[idx++];
        w.rice(e >= 0 ? 2 * e : -2 * e - 1, k);
      }
    }
  }
}

// ---------------------------------------------------------------- predictors

const RESIDUAL_LIMIT = 2 ** 30;

/** Sum of |residual| for fixed orders 0…4 (index = order). */
function fixedSums(x: Int32Array, n: number): Float64Array {
  const s = new Float64Array(5);
  if (n < 5) {
    for (let i = 0; i < n; i++) s[0] += Math.abs(x[i]);
    s[1] = s[2] = s[3] = s[4] = Infinity;
    return s;
  }
  let a = x[3] - x[2];
  let b = a - (x[2] - x[1]);
  let c = b - (x[2] - x[1] - (x[1] - x[0]));
  let last = x[3];
  for (let i = 4; i < n; i++) {
    const e0 = x[i];
    const e1 = e0 - last;
    const e2 = e1 - a;
    const e3 = e2 - b;
    const e4 = e3 - c;
    s[0] += Math.abs(e0);
    s[1] += Math.abs(e1);
    s[2] += Math.abs(e2);
    s[3] += Math.abs(e3);
    s[4] += Math.abs(e4);
    last = e0;
    a = e1;
    b = e2;
    c = e3;
  }
  return s;
}

function fixedResidual(x: Int32Array, n: number, order: number): Int32Array | null {
  const r = new Int32Array(n - order);
  for (let i = order; i < n; i++) {
    let e: number;
    switch (order) {
      case 0:
        e = x[i];
        break;
      case 1:
        e = x[i] - x[i - 1];
        break;
      case 2:
        e = x[i] - 2 * x[i - 1] + x[i - 2];
        break;
      case 3:
        e = x[i] - 3 * x[i - 1] + 3 * x[i - 2] - x[i - 3];
        break;
      default:
        e = x[i] - 4 * x[i - 1] + 6 * x[i - 2] - 4 * x[i - 3] + x[i - 4];
    }
    if (e > RESIDUAL_LIMIT || e < -RESIDUAL_LIMIT) return null;
    r[i - order] = e;
  }
  return r;
}

const windowCache = new Map<number, Float64Array>();

function tukey(n: number): Float64Array {
  const hit = windowCache.get(n);
  if (hit) return hit;
  const w = new Float64Array(n).fill(1);
  const np = Math.floor(0.25 * n);
  if (np > 0) {
    for (let i = 0; i < np; i++) {
      const v = 0.5 - 0.5 * Math.cos((Math.PI * i) / np);
      w[i] = v;
      w[n - 1 - i] = v;
    }
  }
  if (windowCache.size > 8) windowCache.clear();
  windowCache.set(n, w);
  return w;
}

interface LpcModel {
  order: number;
  precision: number;
  shift: number;
  coefs: Int32Array;
}

/** Levinson–Durbin: returns per-order predictor coefficients (x[i] ≈ Σ a[j]·x[i-1-j]) and errors. */
function levinson(R: Float64Array, maxOrder: number): { coefs: Float64Array[]; errors: Float64Array } {
  const coefs: Float64Array[] = [];
  const errors = new Float64Array(maxOrder + 1).fill(Infinity);
  let err = R[0];
  let a = new Float64Array(0);
  for (let i = 1; i <= maxOrder; i++) {
    if (!(err > 0)) break;
    let acc = R[i];
    for (let j = 0; j < i - 1; j++) acc -= a[j] * R[i - 1 - j];
    const k = acc / err;
    const next = new Float64Array(i);
    for (let j = 0; j < i - 1; j++) next[j] = a[j] - k * a[i - 2 - j];
    next[i - 1] = k;
    a = next;
    err *= 1 - k * k;
    coefs[i] = a;
    errors[i] = err;
  }
  return { coefs, errors };
}

function quantizeLpc(lp: Float64Array, precision: number): LpcModel | null {
  let cmax = 0;
  for (const c of lp) cmax = Math.max(cmax, Math.abs(c));
  if (!(cmax > 0) || !Number.isFinite(cmax)) return null;
  const e = Math.floor(Math.log2(cmax)) + 1;
  let shift = precision - 1 - e;
  if (shift > 15) shift = 15;
  if (shift < 0) return null;
  const qmax = (1 << (precision - 1)) - 1;
  const qmin = -qmax - 1;
  const coefs = new Int32Array(lp.length);
  let errAcc = 0;
  const scale = 2 ** shift;
  for (let i = 0; i < lp.length; i++) {
    const v = lp[i] * scale + errAcc;
    let q = Math.round(v);
    if (q > qmax) q = qmax;
    else if (q < qmin) q = qmin;
    errAcc = v - q;
    coefs[i] = q;
  }
  return { order: lp.length, precision, shift, coefs };
}

function lpcResidual(x: Int32Array, n: number, m: LpcModel): Int32Array | null {
  const { order, coefs, shift } = m;
  const r = new Int32Array(n - order);
  const div = 2 ** shift;
  for (let i = order; i < n; i++) {
    let sum = 0;
    for (let j = 0; j < order; j++) sum += coefs[j] * x[i - 1 - j];
    const e = x[i] - Math.floor(sum / div);
    if (e > RESIDUAL_LIMIT || e < -RESIDUAL_LIMIT) return null;
    r[i - order] = e;
  }
  return r;
}

function qlpPrecision(bps: number, blockSize: number): number {
  if (bps > 16) return 15;
  if (blockSize <= 192) return 7;
  if (blockSize <= 384) return 8;
  if (blockSize <= 576) return 9;
  if (blockSize <= 1152) return 10;
  if (blockSize <= 2304) return 11;
  if (blockSize <= 4608) return 12;
  return 13;
}

// ---------------------------------------------------------------- subframes

type Subframe =
  | { kind: "constant"; value: number; bits: number }
  | { kind: "verbatim"; bits: number }
  | { kind: "fixed"; order: number; residual: Int32Array; plan: RicePlan; bits: number }
  | { kind: "lpc"; model: LpcModel; residual: Int32Array; plan: RicePlan; bits: number };

interface Chosen {
  sub: Subframe;
  /** Samples after removing wasted bits. */
  x: Int32Array;
  wasted: number;
  /** Bits per sample after removing wasted bits. */
  bps: number;
}

function chooseSubframe(raw: Int32Array, n: number, bps: number, blockSize: number): Chosen {
  // CONSTANT
  let same = true;
  const v0 = raw[0];
  let or = 0;
  for (let i = 0; i < n; i++) {
    const v = raw[i];
    if (v !== v0) same = false;
    or |= v;
  }
  if (same) return { sub: { kind: "constant", value: v0, bits: 8 + bps }, x: raw, wasted: 0, bps };

  // Wasted low bits (e.g. 16-bit material in a 24-bit stream).
  let wasted = 0;
  let x = raw;
  if ((or & 1) === 0) {
    while (((or >> wasted) & 1) === 0 && wasted < bps - 1) wasted++;
    x = new Int32Array(n);
    for (let i = 0; i < n; i++) x[i] = raw[i] >> wasted;
  }
  const eb = bps - wasted;
  const head = 8 + wasted;

  let best: Subframe = { kind: "verbatim", bits: head + n * eb };

  // FIXED
  if (n > 4) {
    const sums = fixedSums(x, n);
    let order = 0;
    for (let o = 1; o <= 4; o++) if (sums[o] < sums[order]) order = o;
    const residual = fixedResidual(x, n, order);
    if (residual) {
      const plan = planRice(residual, n, order);
      const bits = head + order * eb + plan.bits;
      if (bits < best.bits) best = { kind: "fixed", order, residual, plan, bits };
    }
  } else {
    const residual = fixedResidual(x, n, 0);
    if (residual) {
      const plan = planRice(residual, n, 0);
      const bits = head + plan.bits;
      if (bits < best.bits) best = { kind: "fixed", order: 0, residual, plan, bits };
    }
  }

  // LPC
  const maxOrder = Math.min(MAX_LPC_ORDER, n >> 3);
  if (maxOrder >= 1) {
    const w = tukey(n);
    const R = new Float64Array(maxOrder + 1);
    const xw = new Float64Array(n);
    for (let i = 0; i < n; i++) xw[i] = x[i] * w[i];
    for (let lag = 0; lag <= maxOrder; lag++) {
      let s = 0;
      for (let i = lag; i < n; i++) s += xw[i] * xw[i - lag];
      R[lag] = s;
    }
    if (R[0] > 0) {
      const { coefs, errors } = levinson(R, maxOrder);
      const precision = qlpPrecision(bps, blockSize);
      // Pick the order with the smallest expected size (residual bits from the
      // prediction error plus the cost of warm-up samples and coefficients).
      let bestOrder = 0;
      let bestEst = Infinity;
      for (let o = 1; o <= maxOrder; o++) {
        const e = errors[o];
        if (!coefs[o] || !(e < Infinity)) break;
        const perSample = e > 0 ? Math.max(0, 0.5 * Math.log2((0.5 * e) / n)) : 0;
        const est = (n - o) * perSample + o * (eb + precision);
        if (est < bestEst) {
          bestEst = est;
          bestOrder = o;
        }
      }
      for (const o of bestOrder ? new Set([bestOrder, Math.min(maxOrder, 8)]) : []) {
        if (!coefs[o]) continue;
        const model = quantizeLpc(coefs[o], precision);
        if (!model) continue;
        const residual = lpcResidual(x, n, model);
        if (!residual) continue;
        const plan = planRice(residual, n, o);
        const bits = head + o * eb + 4 + 5 + o * precision + plan.bits;
        if (bits < best.bits) best = { kind: "lpc", model, residual, plan, bits };
      }
    }
  }
  return { sub: best, x, wasted, bps: eb };
}

function writeSubframe(w: BitWriter, c: Chosen, n: number, fullBps: number): void {
  const { sub, x, wasted, bps } = c;
  const typeCode =
    sub.kind === "constant" ? 0 : sub.kind === "verbatim" ? 1 : sub.kind === "fixed" ? 8 | sub.order : 32 | (sub.model.order - 1);
  w.bits(typeCode, 7); // zero pad bit + 6-bit type
  if (wasted) {
    w.bits(1, 1);
    w.unary(wasted - 1);
  } else {
    w.bits(0, 1);
  }
  switch (sub.kind) {
    case "constant":
      w.signed(sub.value, fullBps);
      return;
    case "verbatim":
      for (let i = 0; i < n; i++) w.signed(x[i], bps);
      return;
    case "fixed":
      for (let i = 0; i < sub.order; i++) w.signed(x[i], bps);
      writeResidual(w, sub.residual, n, sub.order, sub.plan);
      return;
    case "lpc": {
      const m = sub.model;
      for (let i = 0; i < m.order; i++) w.signed(x[i], bps);
      w.bits(m.precision - 1, 4);
      w.signed(m.shift, 5);
      for (let i = 0; i < m.order; i++) w.signed(m.coefs[i], m.precision);
      writeResidual(w, sub.residual, n, m.order, sub.plan);
    }
  }
}

// ---------------------------------------------------------------- frames

function blockSizeCode(n: number): { code: number; extra: number; extraBits: number } {
  if (n === 192) return { code: 1, extra: 0, extraBits: 0 };
  for (let k = 2; k <= 5; k++) if (n === 576 << (k - 2)) return { code: k, extra: 0, extraBits: 0 };
  for (let k = 8; k <= 15; k++) if (n === 256 << (k - 8)) return { code: k, extra: 0, extraBits: 0 };
  return n <= 256 ? { code: 6, extra: n - 1, extraBits: 8 } : { code: 7, extra: n - 1, extraBits: 16 };
}

const RATE_CODES = new Map<number, number>([
  [88200, 1],
  [176400, 2],
  [192000, 3],
  [8000, 4],
  [16000, 5],
  [22050, 6],
  [24000, 7],
  [32000, 8],
  [44100, 9],
  [48000, 10],
  [96000, 11],
]);

function sampleRateCode(rate: number): { code: number; extra: number; extraBits: number } {
  const c = RATE_CODES.get(rate);
  if (c) return { code: c, extra: 0, extraBits: 0 };
  if (rate % 1000 === 0 && rate / 1000 <= 255) return { code: 12, extra: rate / 1000, extraBits: 8 };
  if (rate <= 65535) return { code: 13, extra: rate, extraBits: 16 };
  if (rate % 10 === 0 && rate / 10 <= 65535) return { code: 14, extra: rate / 10, extraBits: 16 };
  return { code: 0, extra: 0, extraBits: 0 };
}

/** FLAC's "UTF-8" coding of the frame number (up to 36 bits). */
function writeUtf8(w: BitWriter, v: number): void {
  if (v < 0x80) {
    w.bits(v, 8);
    return;
  }
  let bytes = 2;
  while (bytes < 7 && v >= 2 ** (5 * bytes + 1)) bytes++;
  const lead = bytes === 7 ? 0xfe : (0xff00 >> bytes) & 0xff;
  const shift = 6 * (bytes - 1);
  w.bits(lead | Math.floor(v / 2 ** shift), 8);
  for (let i = bytes - 2; i >= 0; i--) w.bits(0x80 | (Math.floor(v / 2 ** (6 * i)) & 0x3f), 8);
}

function sumAbsFixedBest(x: Int32Array, n: number): number {
  const s = fixedSums(x, n);
  return Math.min(s[0], s[1], s[2], s[3], s[4]);
}

function estimateBits(sumAbs: number, n: number): number {
  return n * Math.log2(1 + sumAbs / Math.max(1, n));
}

function encodeFrame(
  chans: Int32Array[],
  n: number,
  frameNumber: number,
  bps: number,
  sampleRate: number,
  blockSize: number,
): Uint8Array {
  const nc = chans.length;
  let assignment = nc - 1;
  let sub: Int32Array[] = chans.map((c) => c.subarray(0, n));
  let subBps: number[] = chans.map(() => bps);
  if (nc === 2) {
    const L = sub[0];
    const R = sub[1];
    const M = new Int32Array(n);
    const S = new Int32Array(n);
    for (let i = 0; i < n; i++) {
      M[i] = (L[i] + R[i]) >> 1;
      S[i] = L[i] - R[i];
    }
    const eL = estimateBits(sumAbsFixedBest(L, n), n);
    const eR = estimateBits(sumAbsFixedBest(R, n), n);
    const eM = estimateBits(sumAbsFixedBest(M, n), n);
    const eS = estimateBits(sumAbsFixedBest(S, n), n) + n; // side needs one more bit
    const options = [
      { a: 1, cost: eL + eR, chans: [L, R], bps: [bps, bps] },
      { a: 8, cost: eL + eS, chans: [L, S], bps: [bps, bps + 1] },
      { a: 9, cost: eS + eR, chans: [S, R], bps: [bps + 1, bps] },
      { a: 10, cost: eM + eS, chans: [M, S], bps: [bps, bps + 1] },
    ];
    let pick = options[0];
    for (const o of options) if (o.cost < pick.cost) pick = o;
    assignment = pick.a;
    sub = pick.chans;
    subBps = pick.bps;
  }

  const w = new BitWriter(Math.ceil((n * nc * (bps + 1)) / 8) + 64);
  w.bits(0xfff8, 16); // sync + reserved + fixed-blocksize
  const bs = blockSizeCode(n);
  const sr = sampleRateCode(sampleRate);
  w.bits(bs.code, 4);
  w.bits(sr.code, 4);
  w.bits(assignment, 4);
  w.bits(bps === 16 ? 4 : 6, 3);
  w.bits(0, 1);
  writeUtf8(w, frameNumber);
  if (bs.extraBits) w.bits(bs.extra, bs.extraBits);
  if (sr.extraBits) w.bits(sr.extra, sr.extraBits);
  w.bits(crc8(w.view()), 8);
  for (let c = 0; c < nc; c++) {
    const chosen = chooseSubframe(sub[c], n, subBps[c], blockSize);
    writeSubframe(w, chosen, n, subBps[c]);
  }
  w.align();
  w.bits(crc16(w.view()), 16);
  return w.bytes();
}

// ---------------------------------------------------------------- stream

function metadataBlockHeader(last: boolean, type: number, length: number): Uint8Array {
  return new Uint8Array([(last ? 0x80 : 0) | type, (length >> 16) & 0xff, (length >> 8) & 0xff, length & 0xff]);
}

export function createFlacEncoder(
  sampleRate: number,
  channelCount: number,
  bitsPerSample: FlacBitDepth = 16,
  blockSize = 4096,
): FlacEncoder {
  if (!(sampleRate >= 1 && sampleRate <= 655350 && Number.isInteger(sampleRate))) throw new RangeError("FLAC sample rate must be 1…655350 Hz");
  if (!(channelCount >= 1 && channelCount <= 8)) throw new RangeError("FLAC supports 1–8 channels");
  if (bitsPerSample !== 16 && bitsPerSample !== 24) throw new RangeError("FLAC bit depth must be 16 or 24");
  if (!(blockSize >= 16 && blockSize <= 65535)) throw new RangeError("FLAC block size must be 16…65535");

  const buf = Array.from({ length: channelCount }, () => new Int32Array(blockSize));
  let fill = 0;
  let frameNumber = 0;
  let total = 0;
  let minFrame = Infinity;
  let maxFrame = 0;
  let pending: Uint8Array[] = [];
  let finished = false;
  const md5 = new Md5();
  const bytesPerSample = bitsPerSample / 8;
  const md5Buf = new Uint8Array(blockSize * channelCount * bytesPerSample);
  const quantizers: Quantizer[] = Array.from({ length: channelCount }, (_, c) =>
    createQuantizer(bitsPerSample, bitsPerSample === 16, 0x464c4143 + c),
  );
  const qScratch = new Int32Array(blockSize);

  const flushBlock = () => {
    const n = fill;
    if (!n) return;
    // MD5 of the interleaved little-endian samples, as STREAMINFO defines it.
    let o = 0;
    for (let i = 0; i < n; i++) {
      for (let c = 0; c < channelCount; c++) {
        const s = buf[c][i];
        md5Buf[o++] = s & 0xff;
        md5Buf[o++] = (s >> 8) & 0xff;
        if (bytesPerSample === 3) md5Buf[o++] = (s >> 16) & 0xff;
      }
    }
    md5.update(md5Buf.subarray(0, o));
    const frame = encodeFrame(buf, n, frameNumber++, bitsPerSample, sampleRate, blockSize);
    minFrame = Math.min(minFrame, frame.length);
    maxFrame = Math.max(maxFrame, frame.length);
    pending.push(frame);
    fill = 0;
  };

  const take = (len: number, copy: (c: number, from: number, count: number, at: number) => void) => {
    let from = 0;
    while (from < len) {
      const count = Math.min(blockSize - fill, len - from);
      for (let c = 0; c < channelCount; c++) copy(c, from, count, fill);
      fill += count;
      from += count;
      total += count;
      if (fill === blockSize) flushBlock();
    }
  };

  const check = (chunk: ArrayLike<number>[]) => {
    if (finished) throw new Error("FLAC encoder already finished");
    if (chunk.length !== channelCount) throw new RangeError(`Expected ${channelCount} channel(s), got ${chunk.length}`);
    const n = chunk[0].length;
    for (const c of chunk) if (c.length !== n) throw new RangeError("Channels differ in length");
    return n;
  };

  const lo = -(2 ** (bitsPerSample - 1));
  const hi = 2 ** (bitsPerSample - 1) - 1;

  return {
    sampleRate,
    channelCount,
    bitsPerSample,
    blockSize,
    get totalSamples() {
      return total;
    },
    encode(chunk) {
      const n = check(chunk);
      take(n, (c, from, count, at) => {
        quantizers[c](chunk[c].subarray(from, from + count), qScratch);
        buf[c].set(qScratch.subarray(0, count), at);
      });
    },
    encodeInt(chunk) {
      const n = check(chunk);
      for (const c of chunk) for (let i = 0; i < n; i++) if (c[i] < lo || c[i] > hi) throw new RangeError(`Sample out of ${bitsPerSample}-bit range`);
      take(n, (c, from, count, at) => buf[c].set(chunk[c].subarray(from, from + count), at));
    },
    drain() {
      const out = pending;
      pending = [];
      return out;
    },
    finish() {
      if (finished) throw new Error("FLAC encoder already finished");
      flushBlock();
      finished = true;

      const si = new Uint8Array(34);
      const w = new BitWriter(34);
      w.bits(blockSize, 16);
      w.bits(blockSize, 16);
      w.bits(minFrame === Infinity ? 0 : minFrame, 24);
      w.bits(maxFrame, 24);
      w.bits(sampleRate, 20);
      w.bits(channelCount - 1, 3);
      w.bits(bitsPerSample - 1, 5);
      w.bits(total, 36);
      si.set(w.bytes());
      si.set(md5.digest(), 18);

      const vendor = new TextEncoder().encode(VENDOR);
      const vc = new Uint8Array(4 + vendor.length + 4);
      const vv = new DataView(vc.buffer);
      vv.setUint32(0, vendor.length, true);
      vc.set(vendor, 4);
      vv.setUint32(4 + vendor.length, 0, true);

      const parts = [
        new TextEncoder().encode("fLaC"),
        metadataBlockHeader(false, 0, si.length),
        si,
        metadataBlockHeader(false, 4, vc.length),
        vc,
        metadataBlockHeader(true, 1, PADDING_BYTES),
        new Uint8Array(PADDING_BYTES),
      ];
      const header = new Uint8Array(parts.reduce((s, p) => s + p.length, 0));
      let o = 0;
      for (const p of parts) {
        header.set(p, o);
        o += p.length;
      }
      const out = [header, ...pending];
      pending = [];
      return out;
    },
  };
}

/**
 * `StreamingEncoder` wrapper: finished frames go into Blob parts as they are
 * produced, and the metadata header (which needs the totals) is put in front
 * in `finish()`.
 */
export function createFlacStreamingEncoder(
  sampleRate: number,
  channelCount: number,
  bitsPerSample: FlacBitDepth = 16,
): StreamingEncoder {
  const enc = createFlacEncoder(sampleRate, channelCount, bitsPerSample);
  const parts: BlobPart[] = [];
  let state: "open" | "done" | "aborted" = "open";
  const check = () => {
    if (state === "aborted") throw new Error("Encoder was aborted");
    if (state === "done") throw new Error("Encoder already finished");
  };
  return {
    async write(chunk) {
      check();
      enc.encode(chunk);
      const frames = enc.drain();
      if (frames.length) parts.push(new Blob(frames as Uint8Array<ArrayBuffer>[]));
    },
    async finish() {
      check();
      state = "done";
      const [header, ...rest] = enc.finish();
      return new Blob([header as Uint8Array<ArrayBuffer>, ...parts, ...(rest as Uint8Array<ArrayBuffer>[])], { type: "audio/flac" });
    },
    abort() {
      state = "aborted";
      parts.length = 0;
    },
  };
}
