/**
 * Bit-level writer and the CRCs used by FLAC (CRC-8, CRC-16) and Ogg (CRC-32).
 */

export class BitWriter {
  private buf: Uint8Array;
  private pos = 0;
  /** Pending bits (fewer than 8 between calls), right-aligned. */
  private acc = 0;
  private nbits = 0;

  constructor(capacity = 4096) {
    this.buf = new Uint8Array(Math.max(16, capacity));
  }

  private ensure(extra: number): void {
    if (this.pos + extra <= this.buf.length) return;
    let size = this.buf.length * 2;
    while (size < this.pos + extra) size *= 2;
    const next = new Uint8Array(size);
    next.set(this.buf.subarray(0, this.pos));
    this.buf = next;
  }

  /** Writes the low `n` bits of the non-negative integer `v` (n ≤ 24), MSB first. */
  private put(v: number, n: number): void {
    this.acc = (this.acc << n) | v;
    this.nbits += n;
    if (this.nbits >= 8) {
      this.ensure(4);
      while (this.nbits >= 8) {
        this.nbits -= 8;
        this.buf[this.pos++] = (this.acc >>> this.nbits) & 0xff;
      }
      this.acc &= (1 << this.nbits) - 1;
    }
  }

  /** Unsigned value `v` (0 ≤ v < 2^n) in `n` bits, n ≤ 53. */
  bits(v: number, n: number): void {
    while (n > 24) {
      n -= 24;
      const hi = Math.floor(v / 2 ** n);
      this.put(hi & 0xffffff, 24);
      v -= hi * 2 ** n;
    }
    if (n > 0) this.put(v & ((1 << n) - 1), n);
  }

  /** Two's-complement signed value in `n` bits (n ≤ 32). */
  signed(v: number, n: number): void {
    if (n === 0) return;
    this.bits(v < 0 ? v + 2 ** n : v, n);
  }

  /** `q` zero bits then a one. */
  unary(q: number): void {
    while (q >= 24) {
      this.put(0, 24);
      q -= 24;
    }
    this.put(1, q + 1);
  }

  /** Rice code of zig-zagged `u` (u ≥ 0) with parameter k. */
  rice(u: number, k: number): void {
    if (u < 0x40000000) {
      const q = u >>> k;
      this.unary(q);
      if (k) this.put(u & ((1 << k) - 1), k);
    } else {
      const p = 2 ** k;
      const q = Math.floor(u / p);
      this.unary(q);
      this.bits(u - q * p, k);
    }
  }

  /** Pads with zero bits to the next byte boundary. */
  align(): void {
    if (this.nbits) this.put(0, 8 - this.nbits);
  }

  get bitLength(): number {
    return this.pos * 8 + this.nbits;
  }

  /** Byte length so far (call after `align()`). */
  get length(): number {
    return this.pos;
  }

  /** Copy of the bytes written so far (after `align()`). */
  bytes(): Uint8Array {
    return this.buf.slice(0, this.pos);
  }

  /** Live view of the written bytes (valid until the next write). */
  view(): Uint8Array {
    return this.buf.subarray(0, this.pos);
  }
}

// ---------------------------------------------------------------- CRCs

function table8(poly: number): Uint8Array {
  const t = new Uint8Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let j = 0; j < 8; j++) c = c & 0x80 ? ((c << 1) ^ poly) & 0xff : (c << 1) & 0xff;
    t[i] = c;
  }
  return t;
}

function table16(poly: number): Uint16Array {
  const t = new Uint16Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i << 8;
    for (let j = 0; j < 8; j++) c = c & 0x8000 ? ((c << 1) ^ poly) & 0xffff : (c << 1) & 0xffff;
    t[i] = c;
  }
  return t;
}

function table32(poly: number): Uint32Array {
  const t = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i << 24;
    for (let j = 0; j < 8; j++) c = c & 0x80000000 ? (c << 1) ^ poly : c << 1;
    t[i] = c >>> 0;
  }
  return t;
}

const T8 = table8(0x07);
const T16 = table16(0x8005);
const T32 = table32(0x04c11db7);

/** FLAC frame-header CRC-8 (poly x^8+x^2+x+1, init 0). */
export function crc8(b: Uint8Array, start = 0, end = b.length): number {
  let c = 0;
  for (let i = start; i < end; i++) c = T8[c ^ b[i]];
  return c;
}

/** FLAC frame CRC-16 (poly 0x8005, init 0, no reflection). */
export function crc16(b: Uint8Array, start = 0, end = b.length): number {
  let c = 0;
  for (let i = start; i < end; i++) c = ((c << 8) & 0xffff) ^ T16[(c >> 8) ^ b[i]];
  return c;
}

/** Ogg page CRC-32 (poly 0x04C11DB7, init 0, no reflection, no final xor). */
export function crc32(b: Uint8Array, start = 0, end = b.length, init = 0): number {
  let c = init >>> 0;
  for (let i = start; i < end; i++) c = ((c << 8) ^ T32[(c >>> 24) ^ b[i]]) >>> 0;
  return c;
}
