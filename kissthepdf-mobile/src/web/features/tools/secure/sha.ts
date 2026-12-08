// Copied from kissthepdf-web/src/features/tools/secure/sha.ts by scripts/sync-from-web.mjs (source sha256 a7e6e4e8e3a1).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
/**
 * Incremental (streaming) SHA-1, SHA-256, SHA-384 and SHA-512 in plain
 * TypeScript (FIPS 180-4). Web Crypto's digest() needs the whole input in
 * memory at once, so multi-gigabyte files are hashed chunk by chunk here
 * instead. Round constants and initial values are derived from the primes at
 * load time (exactly as the standard defines them) rather than typed in, and
 * the tests check every algorithm against the NIST examples and Node's crypto.
 */

export interface IncrementalHash {
  update(data: Uint8Array): this;
  /** Finishes the hash. The object can't be updated afterwards. */
  digest(): Uint8Array;
}

// ---- constants from first principles ---------------------------------------

function primes(n: number): number[] {
  const out: number[] = [];
  for (let c = 2; out.length < n; c++) if (out.every((p) => c % p !== 0)) out.push(c);
  return out;
}

// BigInt(…) rather than literals: the project's TS target predates ES2020.
const B0 = BigInt(0);
const B1 = BigInt(1);
const B32 = BigInt(32);
const MASK32 = BigInt(0xffffffff);
const MASK64 = (MASK32 << B32) | MASK32;

/** floor(n^(1/k)) for BigInt n (Newton's method from above). */
function iroot(n: bigint, k: bigint): bigint {
  let x = B1 << BigInt(Math.ceil(n.toString(2).length / Number(k)) + 1);
  for (;;) {
    let pow = B1;
    for (let i = B1; i < k; i += B1) pow *= x;
    const y = ((k - B1) * x + n / pow) / k;
    if (y >= x || y === B0) return x;
    x = y;
  }
}

/** First 64 bits of the fractional part of p^(1/k), as [hi, lo] 32-bit words. */
function frac64(p: number, k: 2 | 3): [number, number] {
  const r = iroot(BigInt(p) << BigInt(64 * k), BigInt(k)) & MASK64;
  return [Number(r >> B32) | 0, Number(r & MASK32) | 0];
}

const P = primes(80);
const K64 = P.map((p) => frac64(p, 3));
const K512_HI = Int32Array.from(K64.map((k) => k[0]));
const K512_LO = Int32Array.from(K64.map((k) => k[1]));
const K256 = K512_HI.slice(0, 64);
const IV512 = P.slice(0, 8).map((p) => frac64(p, 2));
const IV384 = P.slice(8, 16).map((p) => frac64(p, 2));

// ---- shared block buffering -------------------------------------------------

abstract class BlockHash implements IncrementalHash {
  private buf: Uint8Array;
  private bufLen = 0;
  private total = 0;
  private done = false;
  constructor(private blockLen: number, private lenBytes: 8 | 16) {
    this.buf = new Uint8Array(blockLen);
  }
  protected abstract block(data: Uint8Array, off: number): void;
  protected abstract out(): Uint8Array;

  update(data: Uint8Array): this {
    if (this.done) throw new Error("Hash already finished.");
    const bl = this.blockLen;
    let i = 0;
    this.total += data.length;
    if (this.bufLen) {
      const take = Math.min(bl - this.bufLen, data.length);
      this.buf.set(data.subarray(0, take), this.bufLen);
      this.bufLen += take;
      i = take;
      if (this.bufLen < bl) return this;
      this.block(this.buf, 0);
      this.bufLen = 0;
    }
    for (; i + bl <= data.length; i += bl) this.block(data, i);
    if (i < data.length) {
      this.buf.set(data.subarray(i), 0);
      this.bufLen = data.length - i;
    }
    return this;
  }

  digest(): Uint8Array {
    if (this.done) throw new Error("Hash already finished.");
    const bl = this.blockLen;
    const total = this.total;
    const pad = new Uint8Array(((this.bufLen + 1 + this.lenBytes + bl - 1) & ~(bl - 1)) - this.bufLen);
    pad[0] = 0x80;
    // Message length in bits, big-endian, in the last 8 bytes (upper bytes stay 0).
    const hi = Math.floor(total / 0x20000000);
    const lo = (total % 0x20000000) * 8;
    const n = pad.length;
    pad[n - 8] = hi >>> 24;
    pad[n - 7] = hi >>> 16;
    pad[n - 6] = hi >>> 8;
    pad[n - 5] = hi;
    pad[n - 4] = lo >>> 24;
    pad[n - 3] = lo >>> 16;
    pad[n - 2] = lo >>> 8;
    pad[n - 1] = lo;
    this.update(pad);
    this.done = true;
    return this.out();
  }
}

const rd32 = (d: Uint8Array, o: number) => (d[o] << 24) | (d[o + 1] << 16) | (d[o + 2] << 8) | d[o + 3];

function words(state: Int32Array, count: number): Uint8Array {
  const out = new Uint8Array(count * 4);
  for (let i = 0; i < count; i++) {
    const w = state[i];
    out[i * 4] = w >>> 24;
    out[i * 4 + 1] = w >>> 16;
    out[i * 4 + 2] = w >>> 8;
    out[i * 4 + 3] = w;
  }
  return out;
}

// ---- SHA-1 -------------------------------------------------------------------

export class Sha1 extends BlockHash {
  private h = Int32Array.from([0x67452301, 0xefcdab89, 0x98badcfe, 0x10325476, 0xc3d2e1f0]);
  private w = new Int32Array(80);
  constructor() {
    super(64, 8);
  }
  protected block(d: Uint8Array, off: number) {
    const w = this.w;
    for (let t = 0; t < 16; t++) w[t] = rd32(d, off + t * 4);
    for (let t = 16; t < 80; t++) {
      const x = w[t - 3] ^ w[t - 8] ^ w[t - 14] ^ w[t - 16];
      w[t] = (x << 1) | (x >>> 31);
    }
    let [a, b, c, dd, e] = this.h;
    for (let t = 0; t < 80; t++) {
      let f: number, k: number;
      if (t < 20) {
        f = (b & c) | (~b & dd);
        k = 0x5a827999;
      } else if (t < 40) {
        f = b ^ c ^ dd;
        k = 0x6ed9eba1;
      } else if (t < 60) {
        f = (b & c) | (b & dd) | (c & dd);
        k = 0x8f1bbcdc;
      } else {
        f = b ^ c ^ dd;
        k = 0xca62c1d6;
      }
      const tmp = (((a << 5) | (a >>> 27)) + f + e + k + w[t]) | 0;
      e = dd;
      dd = c;
      c = (b << 30) | (b >>> 2);
      b = a;
      a = tmp;
    }
    const h = this.h;
    h[0] += a;
    h[1] += b;
    h[2] += c;
    h[3] += dd;
    h[4] += e;
  }
  protected out() {
    return words(this.h, 5);
  }
}

// ---- SHA-256 -----------------------------------------------------------------

export class Sha256 extends BlockHash {
  private h = Int32Array.from(IV512.map((v) => v[0]));
  private w = new Int32Array(64);
  constructor() {
    super(64, 8);
  }
  protected block(d: Uint8Array, off: number) {
    const w = this.w;
    for (let t = 0; t < 16; t++) w[t] = rd32(d, off + t * 4);
    for (let t = 16; t < 64; t++) {
      const x = w[t - 15];
      const y = w[t - 2];
      const s0 = ((x >>> 7) | (x << 25)) ^ ((x >>> 18) | (x << 14)) ^ (x >>> 3);
      const s1 = ((y >>> 17) | (y << 15)) ^ ((y >>> 19) | (y << 13)) ^ (y >>> 10);
      w[t] = (w[t - 16] + s0 + w[t - 7] + s1) | 0;
    }
    const h = this.h;
    let a = h[0], b = h[1], c = h[2], dd = h[3], e = h[4], f = h[5], g = h[6], hh = h[7];
    for (let t = 0; t < 64; t++) {
      const S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
      const ch = (e & f) ^ (~e & g);
      const t1 = (hh + S1 + ch + K256[t] + w[t]) | 0;
      const S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const t2 = (S0 + maj) | 0;
      hh = g;
      g = f;
      f = e;
      e = (dd + t1) | 0;
      dd = c;
      c = b;
      b = a;
      a = (t1 + t2) | 0;
    }
    h[0] += a;
    h[1] += b;
    h[2] += c;
    h[3] += dd;
    h[4] += e;
    h[5] += f;
    h[6] += g;
    h[7] += hh;
  }
  protected out() {
    return words(this.h, 8);
  }
}

// ---- SHA-512 / SHA-384 (64-bit words as hi/lo 32-bit pairs) -----------------------

export class Sha512 extends BlockHash {
  private hh: Int32Array;
  private hl: Int32Array;
  private wh = new Int32Array(80);
  private wl = new Int32Array(80);
  constructor(private outWords = 16, iv = IV512) {
    super(128, 16);
    this.hh = Int32Array.from(iv.map((v) => v[0]));
    this.hl = Int32Array.from(iv.map((v) => v[1]));
  }
  protected block(d: Uint8Array, off: number) {
    const wh = this.wh;
    const wl = this.wl;
    for (let t = 0; t < 16; t++) {
      wh[t] = rd32(d, off + t * 8);
      wl[t] = rd32(d, off + t * 8 + 4);
    }
    for (let t = 16; t < 80; t++) {
      // σ0 = ROTR1 ^ ROTR8 ^ SHR7 of w[t-15]
      let xh = wh[t - 15], xl = wl[t - 15];
      const s0h = ((xh >>> 1) | (xl << 31)) ^ ((xh >>> 8) | (xl << 24)) ^ (xh >>> 7);
      const s0l = ((xl >>> 1) | (xh << 31)) ^ ((xl >>> 8) | (xh << 24)) ^ ((xl >>> 7) | (xh << 25));
      // σ1 = ROTR19 ^ ROTR61 ^ SHR6 of w[t-2]
      xh = wh[t - 2];
      xl = wl[t - 2];
      const s1h = ((xh >>> 19) | (xl << 13)) ^ ((xl >>> 29) | (xh << 3)) ^ (xh >>> 6);
      const s1l = ((xl >>> 19) | (xh << 13)) ^ ((xh >>> 29) | (xl << 3)) ^ ((xl >>> 6) | (xh << 26));
      const lo = (s0l >>> 0) + (s1l >>> 0) + (wl[t - 7] >>> 0) + (wl[t - 16] >>> 0);
      wh[t] = (s0h + s1h + wh[t - 7] + wh[t - 16] + Math.floor(lo / 0x100000000)) | 0;
      wl[t] = lo | 0;
    }
    const Hh = this.hh;
    const Hl = this.hl;
    let ah = Hh[0], al = Hl[0], bh = Hh[1], bl = Hl[1], ch = Hh[2], cl = Hl[2], dh = Hh[3], dl = Hl[3];
    let eh = Hh[4], el = Hl[4], fh = Hh[5], fl = Hl[5], gh = Hh[6], gl = Hl[6], hh = Hh[7], hl = Hl[7];
    for (let t = 0; t < 80; t++) {
      // Σ1(e) = ROTR14 ^ ROTR18 ^ ROTR41
      const S1h = ((eh >>> 14) | (el << 18)) ^ ((eh >>> 18) | (el << 14)) ^ ((el >>> 9) | (eh << 23));
      const S1l = ((el >>> 14) | (eh << 18)) ^ ((el >>> 18) | (eh << 14)) ^ ((eh >>> 9) | (el << 23));
      const chh = (eh & fh) ^ (~eh & gh);
      const chl = (el & fl) ^ (~el & gl);
      const t1l = (hl >>> 0) + (S1l >>> 0) + (chl >>> 0) + (K512_LO[t] >>> 0) + (wl[t] >>> 0);
      const t1h = (hh + S1h + chh + K512_HI[t] + wh[t] + Math.floor(t1l / 0x100000000)) | 0;
      // Σ0(a) = ROTR28 ^ ROTR34 ^ ROTR39
      const S0h = ((ah >>> 28) | (al << 4)) ^ ((al >>> 2) | (ah << 30)) ^ ((al >>> 7) | (ah << 25));
      const S0l = ((al >>> 28) | (ah << 4)) ^ ((ah >>> 2) | (al << 30)) ^ ((ah >>> 7) | (al << 25));
      const majh = (ah & bh) ^ (ah & ch) ^ (bh & ch);
      const majl = (al & bl) ^ (al & cl) ^ (bl & cl);
      const t2l = (S0l >>> 0) + (majl >>> 0);
      const t2h = (S0h + majh + Math.floor(t2l / 0x100000000)) | 0;
      hh = gh;
      hl = gl;
      gh = fh;
      gl = fl;
      fh = eh;
      fl = el;
      const el2 = (dl >>> 0) + (t1l >>> 0);
      eh = (dh + t1h + Math.floor(el2 / 0x100000000)) | 0;
      el = el2 | 0;
      dh = ch;
      dl = cl;
      ch = bh;
      cl = bl;
      bh = ah;
      bl = al;
      const al2 = (t1l >>> 0) + (t2l >>> 0);
      ah = (t1h + t2h + Math.floor(al2 / 0x100000000)) | 0;
      al = al2 | 0;
    }
    const add = (i: number, h: number, l: number) => {
      const s = (Hl[i] >>> 0) + (l >>> 0);
      Hh[i] = (Hh[i] + h + Math.floor(s / 0x100000000)) | 0;
      Hl[i] = s | 0;
    };
    add(0, ah, al);
    add(1, bh, bl);
    add(2, ch, cl);
    add(3, dh, dl);
    add(4, eh, el);
    add(5, fh, fl);
    add(6, gh, gl);
    add(7, hh, hl);
  }
  protected out() {
    const inter = new Int32Array(16);
    for (let i = 0; i < 8; i++) {
      inter[i * 2] = this.hh[i];
      inter[i * 2 + 1] = this.hl[i];
    }
    return words(inter, this.outWords);
  }
}

export class Sha384 extends Sha512 {
  constructor() {
    super(12, IV384);
  }
}
