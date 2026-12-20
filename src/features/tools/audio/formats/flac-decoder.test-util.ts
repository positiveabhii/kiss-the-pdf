/**
 * Minimal FLAC decoder for tests only: handles everything flac.ts emits
 * (fixed blocksize, CONSTANT / VERBATIM / FIXED / LPC subframes, wasted bits,
 * stereo decorrelation, Rice methods 0/1, escapes) and checks CRC-8 / CRC-16.
 */
import { crc16, crc8 } from "./bits";

class BitReader {
  pos = 0; // bit position
  constructor(private b: Uint8Array) {}
  bit(): number {
    const v = (this.b[this.pos >> 3] >> (7 - (this.pos & 7))) & 1;
    this.pos++;
    return v;
  }
  bits(n: number): number {
    let v = 0;
    for (let i = 0; i < n; i++) v = v * 2 + this.bit();
    return v;
  }
  signed(n: number): number {
    if (n === 0) return 0;
    const v = this.bits(n);
    return v >= 2 ** (n - 1) ? v - 2 ** n : v;
  }
  unary(): number {
    let q = 0;
    while (this.bit() === 0) q++;
    return q;
  }
  rice(k: number): number {
    const u = this.unary() * 2 ** k + this.bits(k);
    return u % 2 === 0 ? u / 2 : -(u + 1) / 2;
  }
  align(): void {
    this.pos = (this.pos + 7) & ~7;
  }
  get byte(): number {
    return this.pos >> 3;
  }
}

export interface DecodedFlac {
  sampleRate: number;
  channels: number;
  bitsPerSample: number;
  totalSamples: number;
  minBlock: number;
  maxBlock: number;
  minFrame: number;
  maxFrame: number;
  md5: Uint8Array;
  vendor: string;
  samples: Int32Array[];
  subframeKinds: Record<string, number>;
  assignments: Record<number, number>;
}

export function decodeFlac(file: Uint8Array): DecodedFlac {
  if (String.fromCharCode(...file.subarray(0, 4)) !== "fLaC") throw new Error("no fLaC marker");
  let o = 4;
  let last = false;
  const info: Partial<DecodedFlac> = { vendor: "" };
  while (!last) {
    last = (file[o] & 0x80) !== 0;
    const type = file[o] & 0x7f;
    const len = (file[o + 1] << 16) | (file[o + 2] << 8) | file[o + 3];
    const body = file.subarray(o + 4, o + 4 + len);
    if (type === 0) {
      const r = new BitReader(body);
      info.minBlock = r.bits(16);
      info.maxBlock = r.bits(16);
      info.minFrame = r.bits(24);
      info.maxFrame = r.bits(24);
      info.sampleRate = r.bits(20);
      info.channels = r.bits(3) + 1;
      info.bitsPerSample = r.bits(5) + 1;
      info.totalSamples = r.bits(36);
      info.md5 = body.slice(18, 34);
    } else if (type === 4) {
      const vl = new DataView(body.buffer, body.byteOffset).getUint32(0, true);
      info.vendor = new TextDecoder().decode(body.subarray(4, 4 + vl));
    }
    o += 4 + len;
  }
  const nc = info.channels as number;
  const bps = info.bitsPerSample as number;
  const total = info.totalSamples as number;
  const samples = Array.from({ length: nc }, () => new Int32Array(total));
  const kinds: Record<string, number> = {};
  const assignments: Record<number, number> = {};
  let at = 0;
  let expectFrame = 0;
  while (o < file.length) {
    const start = o;
    const r = new BitReader(file.subarray(o));
    if (r.bits(15) !== 0x7ffc) throw new Error(`bad sync at ${o}`);
    if (r.bit() !== 0) throw new Error("variable blocksize not expected");
    const bsCode = r.bits(4);
    const srCode = r.bits(4);
    const assign = r.bits(4);
    const ssCode = r.bits(3);
    r.bit();
    // UTF-8 frame number
    const first = r.bits(8);
    let extra = 0;
    let mask = 0x80;
    while (first & mask) {
      extra++;
      mask >>= 1;
    }
    let num = extra === 0 ? first : first & ((1 << (7 - extra)) - 1);
    if (extra === 7) num = 0;
    for (let i = 1; i < extra; i++) num = num * 64 + (r.bits(8) & 0x3f);
    if (num !== expectFrame++) throw new Error(`frame number ${num}`);
    let n: number;
    if (bsCode === 1) n = 192;
    else if (bsCode >= 2 && bsCode <= 5) n = 576 << (bsCode - 2);
    else if (bsCode === 6) n = r.bits(8) + 1;
    else if (bsCode === 7) n = r.bits(16) + 1;
    else if (bsCode >= 8) n = 256 << (bsCode - 8);
    else throw new Error("reserved block size");
    if (srCode === 12) r.bits(8);
    else if (srCode === 13 || srCode === 14) r.bits(16);
    if ((ssCode === 4 ? 16 : ssCode === 6 ? 24 : 0) !== bps) throw new Error("sample size mismatch");
    const hdrEnd = r.byte;
    const c8 = r.bits(8);
    if (crc8(file, start, start + hdrEnd) !== c8) throw new Error("CRC-8 mismatch");
    assignments[assign] = (assignments[assign] ?? 0) + 1;
    const chans: number[][] = [];
    for (let c = 0; c < nc; c++) {
      let sbps = bps;
      if ((assign === 8 && c === 1) || (assign === 9 && c === 0) || (assign === 10 && c === 1)) sbps++;
      if (r.bit() !== 0) throw new Error("subframe pad bit");
      const type = r.bits(6);
      let wasted = 0;
      if (r.bit()) wasted = r.unary() + 1;
      sbps -= wasted;
      const x: number[] = new Array<number>(n);
      const residual = (order: number) => {
        const method = r.bits(2);
        if (method > 1) throw new Error("reserved residual method");
        const pb = method === 0 ? 4 : 5;
        const esc = method === 0 ? 15 : 31;
        const porder = r.bits(4);
        const parts = 1 << porder;
        let i = order;
        for (let p = 0; p < parts; p++) {
          const cnt = (n >> porder) - (p === 0 ? order : 0);
          const k = r.bits(pb);
          if (k === esc) {
            const raw = r.bits(5);
            for (let j = 0; j < cnt; j++) x[i++] = r.signed(raw);
          } else {
            for (let j = 0; j < cnt; j++) x[i++] = r.rice(k);
          }
        }
      };
      if (type === 0) {
        kinds.constant = (kinds.constant ?? 0) + 1;
        const v = r.signed(sbps);
        x.fill(v);
      } else if (type === 1) {
        kinds.verbatim = (kinds.verbatim ?? 0) + 1;
        for (let i = 0; i < n; i++) x[i] = r.signed(sbps);
      } else if (type >= 8 && type <= 12) {
        const order = type & 7;
        kinds[`fixed${order}`] = (kinds[`fixed${order}`] ?? 0) + 1;
        for (let i = 0; i < order; i++) x[i] = r.signed(sbps);
        residual(order);
        const P = [[], [1], [2, -1], [3, -3, 1], [4, -6, 4, -1]][order];
        for (let i = order; i < n; i++) {
          let s = 0;
          for (let j = 0; j < order; j++) s += P[j] * x[i - 1 - j];
          x[i] += s;
        }
      } else if (type >= 32) {
        const order = (type & 31) + 1;
        kinds.lpc = (kinds.lpc ?? 0) + 1;
        for (let i = 0; i < order; i++) x[i] = r.signed(sbps);
        const prec = r.bits(4) + 1;
        const shift = r.signed(5);
        const q: number[] = [];
        for (let i = 0; i < order; i++) q.push(r.signed(prec));
        residual(order);
        for (let i = order; i < n; i++) {
          let s = 0;
          for (let j = 0; j < order; j++) s += q[j] * x[i - 1 - j];
          x[i] += Math.floor(s / 2 ** shift);
        }
      } else {
        throw new Error(`reserved subframe type ${type}`);
      }
      if (wasted) for (let i = 0; i < n; i++) x[i] *= 2 ** wasted;
      chans.push(x);
    }
    r.align();
    const end = r.byte;
    const c16 = r.bits(16);
    if (crc16(file, start, start + end) !== c16) throw new Error("CRC-16 mismatch");
    if (nc === 2 && assign >= 8) {
      const [a, b] = chans;
      for (let i = 0; i < n; i++) {
        let L: number;
        let R: number;
        if (assign === 8) {
          L = a[i];
          R = a[i] - b[i];
        } else if (assign === 9) {
          R = b[i];
          L = a[i] + b[i];
        } else {
          const side = b[i];
          const mid = a[i] * 2 + (side & 1);
          L = (mid + side) >> 1;
          R = (mid - side) >> 1;
        }
        a[i] = L;
        b[i] = R;
      }
    }
    for (let c = 0; c < nc; c++) samples[c].set(chans[c], at);
    at += n;
    o = start + r.byte;
  }
  if (at !== total) throw new Error(`decoded ${at} of ${total} samples`);
  return { ...(info as DecodedFlac), samples, subframeKinds: kinds, assignments };
}
