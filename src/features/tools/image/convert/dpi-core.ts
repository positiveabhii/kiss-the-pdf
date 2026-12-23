/**
 * Read and write the DPI (print resolution) stored in JPG and PNG files,
 * byte by byte, without decoding or re-encoding a single pixel.
 *
 * JPG: the JFIF APP0 segment holds a density and unit (0 = aspect ratio
 * only, 1 = dots per inch, 2 = dots per cm). Files without one (many camera
 * photos start with an Exif APP1 instead) get an 18-byte JFIF segment right
 * after the start marker. If an Exif block has XResolution / YResolution /
 * ResolutionUnit tags, they are rewritten too, because some programs read
 * those first.
 *
 * PNG: the pHYs chunk holds pixels per metre on each axis and a unit
 * (1 = metre). It is replaced if present, otherwise inserted right after
 * IHDR, with a fresh CRC-32.
 */

import { msg } from "@/i18n/msg";
import { UserError } from "../shared/user-error";

export type DpiKind = "jpeg" | "png";

export type DpiInfo = {
  kind: DpiKind;
  width: number;
  height: number;
  /** Stored horizontal / vertical DPI, or null when the file holds none. */
  dpiX: number | null;
  dpiY: number | null;
  /** Where the value came from, for the UI. */
  source: "jfif" | "exif" | "phys" | "none";
};

const INCH_PER_METRE = 1 / 0.0254;

/** "jpeg", "png" or null for anything else, from the first bytes. */
export function sniff(b: Uint8Array): DpiKind | null {
  if (b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "jpeg";
  if (b.length >= 8 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47 && b[4] === 0x0d && b[5] === 0x0a && b[6] === 0x1a && b[7] === 0x0a) return "png";
  return null;
}

/* ------------------------------------------------------------------ CRC-32 */

let crcTable: Uint32Array | null = null;
function table(): Uint32Array {
  if (crcTable) return crcTable;
  crcTable = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    crcTable[n] = c >>> 0;
  }
  return crcTable;
}

/** CRC-32 (ISO 3309 / PNG) of `bytes`. */
export function crc32(bytes: Uint8Array): number {
  const t = table();
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) c = t[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

/* ------------------------------------------------------------------- helpers */

const u16 = (b: Uint8Array, o: number) => (b[o] << 8) | b[o + 1];
const u32 = (b: Uint8Array, o: number) => ((b[o] << 24) | (b[o + 1] << 16) | (b[o + 2] << 8) | b[o + 3]) >>> 0;
function put16(b: Uint8Array, o: number, v: number) {
  b[o] = (v >> 8) & 0xff;
  b[o + 1] = v & 0xff;
}
function put32(b: Uint8Array, o: number, v: number) {
  b[o] = (v >>> 24) & 0xff;
  b[o + 1] = (v >>> 16) & 0xff;
  b[o + 2] = (v >>> 8) & 0xff;
  b[o + 3] = v & 0xff;
}
function concat(...parts: Uint8Array[]): Uint8Array {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let o = 0;
  for (const p of parts) {
    out.set(p, o);
    o += p.length;
  }
  return out;
}

/** DPI as stored: whole numbers stay whole, others keep two decimals. */
const tidy = (v: number) => Math.round(v * 100) / 100;

/** Accepted DPI range: JFIF stores 16-bit values. */
export const MIN_DPI = 1;
export const MAX_DPI = 65535;

export function validDpi(dpi: number): boolean {
  return Number.isFinite(dpi) && dpi >= MIN_DPI && dpi <= MAX_DPI;
}

/* ---------------------------------------------------------------------- JPEG */

type Segment = { marker: number; start: number; dataStart: number; end: number };

/** The marker segments before the image data (SOS), in order. */
function jpegSegments(b: Uint8Array): Segment[] {
  const out: Segment[] = [];
  let o = 2;
  while (o + 4 <= b.length) {
    if (b[o] !== 0xff) throw new Error(msg("This JPG file is damaged: a marker is missing where one should be."));
    let m = b[o + 1];
    // Fill bytes (0xFF padding) before a marker are allowed.
    while (m === 0xff && o + 2 < b.length) {
      o++;
      m = b[o + 1];
    }
    if (m === 0xd9) break; // EOI
    if (m === 0x01 || (m >= 0xd0 && m <= 0xd7)) {
      o += 2;
      continue;
    }
    const len = u16(b, o + 2);
    if (len < 2 || o + 2 + len > b.length) throw new Error(msg("This JPG file is damaged or cut short."));
    out.push({ marker: m, start: o, dataStart: o + 4, end: o + 2 + len });
    if (m === 0xda) break; // SOS: compressed data follows
    o += 2 + len;
  }
  return out;
}

const isJfif = (b: Uint8Array, s: Segment) =>
  s.marker === 0xe0 && s.end - s.dataStart >= 14 && b[s.dataStart] === 0x4a && b[s.dataStart + 1] === 0x46 && b[s.dataStart + 2] === 0x49 && b[s.dataStart + 3] === 0x46 && b[s.dataStart + 4] === 0;

const isExif = (b: Uint8Array, s: Segment) =>
  s.marker === 0xe1 && s.end - s.dataStart >= 14 && b[s.dataStart] === 0x45 && b[s.dataStart + 1] === 0x78 && b[s.dataStart + 2] === 0x69 && b[s.dataStart + 3] === 0x66 && b[s.dataStart + 4] === 0 && b[s.dataStart + 5] === 0;

/** SOF markers that carry the frame size (not DHT C4, JPG C8 or DAC CC). */
const isSof = (m: number) => m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc;

type ExifRes = { tiff: number; le: boolean; x?: number; y?: number; unit?: number };

/** Find XResolution (0x011A), YResolution (0x011B) and ResolutionUnit (0x0128) in IFD0. Offsets are absolute. */
function exifResolution(b: Uint8Array, s: Segment): ExifRes | null {
  const tiff = s.dataStart + 6;
  if (tiff + 8 > s.end) return null;
  const le = b[tiff] === 0x49 && b[tiff + 1] === 0x49;
  const be = b[tiff] === 0x4d && b[tiff + 1] === 0x4d;
  if (!le && !be) return null;
  const r16 = (o: number) => (le ? b[o] | (b[o + 1] << 8) : u16(b, o));
  const r32 = (o: number) => (le ? (b[o] | (b[o + 1] << 8) | (b[o + 2] << 16) | (b[o + 3] << 24)) >>> 0 : u32(b, o));
  const ifd = tiff + r32(tiff + 4);
  if (ifd + 2 > s.end) return null;
  const count = r16(ifd);
  const res: ExifRes = { tiff, le };
  for (let i = 0; i < count; i++) {
    const e = ifd + 2 + i * 12;
    if (e + 12 > s.end) break;
    const tag = r16(e);
    const type = r16(e + 2);
    if ((tag === 0x011a || tag === 0x011b) && type === 5) {
      const at = tiff + r32(e + 8);
      if (at + 8 <= s.end) res[tag === 0x011a ? "x" : "y"] = at;
    } else if (tag === 0x0128 && type === 3) {
      res.unit = e + 8;
    }
  }
  return res;
}

function readExifDpi(b: Uint8Array, r: ExifRes): { x: number; y: number } | null {
  if (r.x === undefined) return null;
  const r32 = (o: number) => (r.le ? (b[o] | (b[o + 1] << 8) | (b[o + 2] << 16) | (b[o + 3] << 24)) >>> 0 : u32(b, o));
  const r16 = (o: number) => (r.le ? b[o] | (b[o + 1] << 8) : u16(b, o));
  const rational = (o: number) => {
    const d = r32(o + 4);
    return d ? r32(o) / d : 0;
  };
  const unit = r.unit === undefined ? 2 : r16(r.unit);
  if (unit !== 2 && unit !== 3) return null;
  const k = unit === 3 ? 2.54 : 1;
  const x = rational(r.x) * k;
  const y = r.y === undefined ? x : rational(r.y) * k;
  return x > 0 && y > 0 ? { x: tidy(x), y: tidy(y) } : null;
}

function writeExifDpi(b: Uint8Array, r: ExifRes, dpi: number) {
  const w32 = (o: number, v: number) => {
    if (r.le) {
      b[o] = v & 0xff;
      b[o + 1] = (v >>> 8) & 0xff;
      b[o + 2] = (v >>> 16) & 0xff;
      b[o + 3] = (v >>> 24) & 0xff;
    } else put32(b, o, v);
  };
  // Whole DPI as n/1, fractional as n/100.
  const whole = Number.isInteger(dpi);
  const num = whole ? dpi : Math.round(dpi * 100);
  const den = whole ? 1 : 100;
  for (const at of [r.x, r.y]) {
    if (at === undefined) continue;
    w32(at, num);
    w32(at + 4, den);
  }
  if (r.unit !== undefined) {
    if (r.le) {
      b[r.unit] = 2;
      b[r.unit + 1] = 0;
    } else put16(b, r.unit, 2);
  }
}

function readJpeg(b: Uint8Array): DpiInfo {
  const segs = jpegSegments(b);
  const sof = segs.find((s) => isSof(s.marker));
  const width = sof && sof.end - sof.dataStart >= 5 ? u16(b, sof.dataStart + 3) : 0;
  const height = sof && sof.end - sof.dataStart >= 5 ? u16(b, sof.dataStart + 1) : 0;
  const jfif = segs.find((s) => isJfif(b, s));
  if (jfif) {
    const unit = b[jfif.dataStart + 7];
    const x = u16(b, jfif.dataStart + 8);
    const y = u16(b, jfif.dataStart + 10);
    if ((unit === 1 || unit === 2) && x > 0 && y > 0) {
      const k = unit === 2 ? 2.54 : 1;
      return { kind: "jpeg", width, height, dpiX: tidy(x * k), dpiY: tidy(y * k), source: "jfif" };
    }
  }
  const exif = segs.find((s) => isExif(b, s));
  const r = exif ? exifResolution(b, exif) : null;
  const e = r ? readExifDpi(b, r) : null;
  if (e) return { kind: "jpeg", width, height, dpiX: e.x, dpiY: e.y, source: "exif" };
  return { kind: "jpeg", width, height, dpiX: null, dpiY: null, source: "none" };
}

/** A new JFIF APP0 segment: version 1.01, the given unit and density, no thumbnail. */
export function jfifSegment(dpi: number): Uint8Array {
  const s = new Uint8Array(18);
  s.set([0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01, 0x01, 0x01]);
  put16(s, 12, dpi);
  put16(s, 14, dpi);
  return s; // bytes 16–17: thumbnail 0 × 0
}

function writeJpeg(src: Uint8Array, dpi: number): Uint8Array {
  // JFIF density is a whole number of dots per inch.
  const whole = Math.max(MIN_DPI, Math.min(MAX_DPI, Math.round(dpi)));
  const segs = jpegSegments(src);
  const b = src.slice();
  const exif = segs.find((s) => isExif(b, s));
  const r = exif ? exifResolution(b, exif) : null;
  if (r) writeExifDpi(b, r, whole);
  const jfif = segs.find((s) => isJfif(b, s));
  if (jfif) {
    b[jfif.dataStart + 7] = 1;
    put16(b, jfif.dataStart + 8, whole);
    put16(b, jfif.dataStart + 10, whole);
    return b;
  }
  return concat(b.subarray(0, 2), jfifSegment(whole), b.subarray(2));
}

/* ----------------------------------------------------------------------- PNG */

type Chunk = { type: string; start: number; dataStart: number; length: number; end: number };

function pngChunks(b: Uint8Array): Chunk[] {
  const out: Chunk[] = [];
  let o = 8;
  while (o + 12 <= b.length) {
    const length = u32(b, o);
    const type = String.fromCharCode(b[o + 4], b[o + 5], b[o + 6], b[o + 7]);
    const end = o + 12 + length;
    if (end > b.length) throw new Error(msg("This PNG file is damaged or cut short."));
    out.push({ type, start: o, dataStart: o + 8, length, end });
    if (type === "IEND") break;
    o = end;
  }
  if (!out.length || out[0].type !== "IHDR") throw new Error(msg("This PNG file is damaged: it has no IHDR header."));
  return out;
}

/** A complete PNG chunk (length, type, data, CRC over type + data). */
export function pngChunk(type: string, data: Uint8Array): Uint8Array {
  const c = new Uint8Array(12 + data.length);
  put32(c, 0, data.length);
  for (let i = 0; i < 4; i++) c[4 + i] = type.charCodeAt(i);
  c.set(data, 8);
  put32(c, 8 + data.length, crc32(c.subarray(4, 8 + data.length)));
  return c;
}

/** Pixels per metre for a DPI, as PNG stores it. 300 dpi → 11811. */
export const dpiToPpm = (dpi: number) => Math.round(dpi * INCH_PER_METRE);
/** DPI for a pixels-per-metre value, to two decimals. 11811 → 300. */
export const ppmToDpi = (ppm: number) => tidy(ppm / INCH_PER_METRE);

export function physData(dpi: number): Uint8Array {
  const d = new Uint8Array(9);
  const ppm = dpiToPpm(dpi);
  put32(d, 0, ppm);
  put32(d, 4, ppm);
  d[8] = 1;
  return d;
}

function readPng(b: Uint8Array): DpiInfo {
  const chunks = pngChunks(b);
  const ihdr = chunks[0];
  const width = u32(b, ihdr.dataStart);
  const height = u32(b, ihdr.dataStart + 4);
  const phys = chunks.find((c) => c.type === "pHYs" && c.length === 9);
  if (phys && b[phys.dataStart + 8] === 1) {
    const x = u32(b, phys.dataStart);
    const y = u32(b, phys.dataStart + 4);
    if (x > 0 && y > 0) {
      // A stored 72-dpi value is 2835 ppm; round-trip it to the DPI people know.
      return { kind: "png", width, height, dpiX: ppmToDpi(x), dpiY: ppmToDpi(y), source: "phys" };
    }
  }
  return { kind: "png", width, height, dpiX: null, dpiY: null, source: "none" };
}

function writePng(b: Uint8Array, dpi: number): Uint8Array {
  const chunks = pngChunks(b);
  const fresh = pngChunk("pHYs", physData(dpi));
  const phys = chunks.find((c) => c.type === "pHYs");
  if (phys) return concat(b.subarray(0, phys.start), fresh, b.subarray(phys.end));
  const ihdr = chunks[0];
  return concat(b.subarray(0, ihdr.end), fresh, b.subarray(ihdr.end));
}

/* ----------------------------------------------------------------- public API */

/** Read pixel size and stored DPI. Throws a readable Error for other formats or damaged files. */
export function readDpi(bytes: Uint8Array): DpiInfo {
  const kind = sniff(bytes);
  if (kind === "jpeg") return readJpeg(bytes);
  if (kind === "png") return readPng(bytes);
  throw new Error(msg("Only JPG and PNG files store a DPI value this tool can change. WebP, GIF and AVIF have no standard DPI field."));
}

/** A copy of the file with `dpi` stored. The image data is copied byte for byte. */
export function writeDpi(bytes: Uint8Array, dpi: number): Uint8Array {
  if (!validDpi(dpi)) throw new UserError(msg("DPI must be between {min} and {max}."), { min: String(MIN_DPI), max: String(MAX_DPI) });
  const kind = sniff(bytes);
  if (kind === "jpeg") return writeJpeg(bytes, dpi);
  if (kind === "png") return writePng(bytes, dpi);
  throw new Error(msg("Only JPG and PNG files store a DPI value this tool can change. WebP, GIF and AVIF have no standard DPI field."));
}

/** Print size of a w × h image at `dpi`. */
export function printSize(w: number, h: number, dpi: number): { inW: number; inH: number; cmW: number; cmH: number } {
  const inW = w / dpi;
  const inH = h / dpi;
  return { inW, inH, cmW: inW * 2.54, cmH: inH * 2.54 };
}

/** DPI that prints `w` pixels across `cm` centimetres. */
export function dpiForWidthCm(w: number, cm: number): number {
  return cm > 0 ? tidy(w / (cm / 2.54)) : 0;
}

export const DPI_PRESETS = [72, 96, 150, 200, 300, 600];
