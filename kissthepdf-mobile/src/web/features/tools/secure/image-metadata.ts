// Copied from kissthepdf-web/src/features/tools/secure/image-metadata.ts by scripts/sync-from-web.mjs (source sha256 7f9dad6cf0af).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
/**
 * Lossless metadata removal for JPEG, PNG and WebP: the file is rebuilt from
 * its own segments/chunks with the metadata ones left out. Pixel data is
 * copied byte for byte, never decoded or re-encoded, so quality is unchanged.
 *
 * Two modes:
 *  - "all": remove EXIF, XMP, IPTC/Photoshop, comments, text chunks, embedded
 *    thumbnails and trailing data (MPF secondary images, motion-photo video).
 *    Optionally keep the colour profile and a minimal EXIF with only the
 *    Orientation tag, so photos don't appear rotated.
 *  - "location": keep EXIF but delete the GPS IFD (entry removed from IFD0,
 *    GPS data zeroed) and remove XMP and IPTC, which can carry place names
 *    and coordinates too.
 *
 * Pure byte manipulation: no DOM, testable in Node.
 */

export type StripMode = "all" | "location";

export interface StripOptions {
  mode: StripMode;
  /** Keep ICC colour profiles (JPEG APP2 ICC_PROFILE, PNG iCCP/sRGB/gAMA/cHRM, WebP ICCP). */
  keepColorProfile: boolean;
  /** "all" mode: write a tiny EXIF block with only the Orientation tag (when it isn't 1). */
  keepOrientation: boolean;
}

export type ImageFormat = "jpeg" | "png" | "webp" | "gif" | "heic" | "avif" | "tiff" | "bmp" | "unknown";

export interface RemovedItem {
  label: string;
  bytes: number;
}

export interface StripResult {
  format: "jpeg" | "png" | "webp";
  data: Uint8Array;
  removed: RemovedItem[];
  /** EXIF orientation found in the input (1–8), if any. */
  orientation: number | null;
  /** Orientation tag written to the output (all mode, keepOrientation). */
  orientationKept: boolean;
  /** Location mode: whether a GPS block was found and removed. */
  gpsRemoved: boolean;
}

export const DEFAULT_STRIP: StripOptions = { mode: "all", keepColorProfile: true, keepOrientation: true };

/** Identify the container from its first bytes. */
export function detectImageFormat(b: Uint8Array): ImageFormat {
  const ascii = (o: number, n: number) => String.fromCharCode(...b.subarray(o, o + n));
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "jpeg";
  if (b[0] === 0x89 && ascii(1, 3) === "PNG") return "png";
  if (ascii(0, 4) === "RIFF" && ascii(8, 4) === "WEBP") return "webp";
  if (ascii(0, 4) === "GIF8") return "gif";
  if (ascii(0, 2) === "BM") return "bmp";
  if ((b[0] === 0x49 && b[1] === 0x49 && b[2] === 0x2a) || (b[0] === 0x4d && b[1] === 0x4d && b[3] === 0x2a)) return "tiff";
  if (ascii(4, 4) === "ftyp") {
    const brand = ascii(8, 4);
    if (/^(avif|avis)$/.test(brand)) return "avif";
    if (/^(heic|heix|hevc|hevx|heim|heis|mif1|msf1)$/.test(brand)) return "heic";
  }
  return "unknown";
}

const UNSUPPORTED: Partial<Record<ImageFormat, string>> = {
  heic: "HEIC/HEIF photos can't be cleaned losslessly in a browser yet. Export the photo as JPEG on your phone or computer first, then clean that.",
  avif: "AVIF isn't supported for lossless cleaning yet. Convert it to JPEG, PNG or WebP first.",
  tiff: "TIFF isn't supported: its metadata is woven into the image structure. Convert it to PNG first.",
  gif: "GIF isn't supported. GIFs rarely carry camera or location data, but they can hold comments.",
  bmp: "BMP files have no metadata segments to remove.",
  unknown: "This doesn't look like a JPEG, PNG or WebP image.",
};

/** Remove metadata. Throws an Error with a readable message for unsupported or damaged files. */
export function stripImageMetadata(input: Uint8Array, opts: StripOptions = DEFAULT_STRIP): StripResult {
  const format = detectImageFormat(input);
  if (format === "jpeg") return stripJpeg(input, opts);
  if (format === "png") return stripPng(input, opts);
  if (format === "webp") return stripWebp(input, opts);
  throw new Error(UNSUPPORTED[format] ?? UNSUPPORTED.unknown!);
}

/* ------------------------------------------------------------------ TIFF/EXIF */

interface Tiff {
  le: boolean;
  u16(o: number): number;
  u32(o: number): number;
  w16(o: number, v: number): void;
  w32(o: number, v: number): void;
}

function tiffView(t: Uint8Array): Tiff | null {
  if (t.length < 8) return null;
  const le = t[0] === 0x49 && t[1] === 0x49;
  const be = t[0] === 0x4d && t[1] === 0x4d;
  if (!le && !be) return null;
  const dv = new DataView(t.buffer, t.byteOffset, t.byteLength);
  if (dv.getUint16(2, le) !== 42) return null;
  return {
    le,
    u16: (o) => dv.getUint16(o, le),
    u32: (o) => dv.getUint32(o, le),
    w16: (o, v) => dv.setUint16(o, v, le),
    w32: (o, v) => dv.setUint32(o, v, le),
  };
}

const TYPE_SIZE: Record<number, number> = { 1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 6: 1, 7: 1, 8: 2, 9: 4, 10: 8, 11: 4, 12: 8, 13: 4 };

/** Orientation (tag 0x0112) from IFD0 of a TIFF block, or null. */
export function readTiffOrientation(t: Uint8Array): number | null {
  const v = tiffView(t);
  if (!v) return null;
  try {
    const ifd = v.u32(4);
    const n = v.u16(ifd);
    for (let i = 0; i < n; i++) {
      const e = ifd + 2 + i * 12;
      if (v.u16(e) === 0x0112) {
        const o = v.u16(e + 8);
        return o >= 1 && o <= 8 ? o : null;
      }
    }
  } catch {
    /* truncated */
  }
  return null;
}

/**
 * Remove GPS from a TIFF block in place: the GPSInfo (0x8825) entry is deleted
 * from IFD0 (later entries shift up) and the GPS IFD and every value it points
 * to are overwritten with zeros. Other offsets are absolute, so they stay valid.
 * Returns true if GPS was present.
 */
export function removeGpsFromTiff(t: Uint8Array): boolean {
  const v = tiffView(t);
  if (!v) return false;
  const ifd = v.u32(4);
  if (ifd + 2 > t.length) return false;
  const n = v.u16(ifd);
  if (ifd + 2 + n * 12 + 4 > t.length) return false;
  let idx = -1;
  for (let i = 0; i < n; i++) if (v.u16(ifd + 2 + i * 12) === 0x8825) idx = i;
  if (idx < 0) return false;
  const gps = v.u32(ifd + 2 + idx * 12 + 8);

  // Zero the GPS IFD and its out-of-line values.
  if (gps + 2 <= t.length) {
    const gn = v.u16(gps);
    const end = gps + 2 + gn * 12 + 4;
    if (end <= t.length) {
      for (let i = 0; i < gn; i++) {
        const e = gps + 2 + i * 12;
        const size = (TYPE_SIZE[v.u16(e + 2)] ?? 1) * v.u32(e + 4);
        if (size > 4) {
          const off = v.u32(e + 8);
          if (off + size <= t.length) t.fill(0, off, off + size);
        }
      }
      t.fill(0, gps, end);
    }
  }

  // Delete the entry from IFD0: shift later entries and the next-IFD pointer up.
  const start = ifd + 2 + idx * 12;
  const tail = ifd + 2 + n * 12 + 4;
  t.copyWithin(start, start + 12, tail);
  t.fill(0, tail - 12, tail);
  v.w16(ifd, n - 1);
  return true;
}

/** A minimal TIFF block holding only IFD0 → Orientation. */
export function orientationOnlyTiff(orientation: number): Uint8Array {
  // "MM", 42, IFD at 8; 1 entry: tag 0x0112 SHORT count 1 value; next IFD 0.
  return new Uint8Array([0x4d, 0x4d, 0, 42, 0, 0, 0, 8, 0, 1, 0x01, 0x12, 0, 3, 0, 0, 0, 1, 0, orientation, 0, 0, 0, 0, 0, 0]);
}

/* ------------------------------------------------------------------ JPEG */

const EXIF_ID = [0x45, 0x78, 0x69, 0x66, 0, 0]; // "Exif\0\0"

function startsWith(b: Uint8Array, offset: number, sig: number[] | string): boolean {
  const s = typeof sig === "string" ? Array.from(sig, (c) => c.charCodeAt(0)) : sig;
  if (offset + s.length > b.length) return false;
  for (let i = 0; i < s.length; i++) if (b[offset + i] !== s[i]) return false;
  return true;
}

function describeApp(marker: number, payload: Uint8Array): string {
  const n = marker - 0xe0;
  if (marker === 0xe1 && startsWith(payload, 0, EXIF_ID)) return "EXIF (camera, settings, dates, GPS, thumbnail)";
  if (marker === 0xe1 && startsWith(payload, 0, "http://ns.adobe.com/xap/1.0/")) return "XMP metadata";
  if (marker === 0xe1 && startsWith(payload, 0, "http://ns.adobe.com/xmp/extension/")) return "Extended XMP metadata";
  if (marker === 0xe2 && startsWith(payload, 0, "ICC_PROFILE\0")) return "ICC colour profile";
  if (marker === 0xe2 && startsWith(payload, 0, "MPF\0")) return "Multi-picture index (MPF)";
  if (marker === 0xed) return "IPTC / Photoshop data";
  if (marker === 0xee && startsWith(payload, 0, "Adobe")) return "Adobe colour transform";
  if (marker === 0xec && startsWith(payload, 0, "Ducky")) return "Photoshop 'Save for Web' data";
  return `APP${n} segment`;
}

function app1Segment(tiff: Uint8Array): Uint8Array {
  const len = 2 + EXIF_ID.length + tiff.length;
  const out = new Uint8Array(2 + len);
  out[0] = 0xff;
  out[1] = 0xe1;
  out[2] = len >> 8;
  out[3] = len & 0xff;
  out.set(EXIF_ID, 4);
  out.set(tiff, 4 + EXIF_ID.length);
  return out;
}

class Removed {
  private map = new Map<string, number>();
  add(label: string, bytes: number) {
    this.map.set(label, (this.map.get(label) ?? 0) + bytes);
  }
  list(): RemovedItem[] {
    return [...this.map].map(([label, bytes]) => ({ label, bytes }));
  }
}

function stripJpeg(b: Uint8Array, o: StripOptions): StripResult {
  const out: Uint8Array[] = [b.subarray(0, 2)];
  const removed = new Removed();
  let orientation: number | null = null;
  let gpsRemoved = false;
  let orientationKept = false;
  let insertAt = -1; // index in `out` for the orientation-only EXIF block
  let p = 2;
  let end = -1;

  const segAt = (pos: number) => {
    if (pos + 4 > b.length) throw new Error("This JPEG is truncated or damaged.");
    const len = (b[pos + 2] << 8) | b[pos + 3];
    if (len < 2 || pos + 2 + len > b.length) throw new Error("This JPEG is truncated or damaged.");
    return { marker: b[pos + 1], next: pos + 2 + len, payload: b.subarray(pos + 4, pos + 2 + len) };
  };

  /** Decide on one marker segment before or between scans. */
  const handle = (pos: number): number => {
    const { marker, next, payload } = segAt(pos);
    const seg = b.subarray(pos, next);
    const isApp = marker >= 0xe0 && marker <= 0xef;
    if (marker === 0xfe) {
      if (o.mode === "all") removed.add("Comment", seg.length);
      else out.push(seg);
      return next;
    }
    if (!isApp) {
      out.push(seg);
      return next;
    }
    if (marker === 0xe0 && (startsWith(payload, 0, "JFIF\0") || startsWith(payload, 0, "JFXX\0"))) {
      // JFIF header stays; a JFXX extension is just a thumbnail.
      if (startsWith(payload, 0, "JFXX\0") && o.mode === "all") removed.add("JFIF thumbnail", seg.length);
      else out.push(seg);
      return next;
    }
    if (marker === 0xee && startsWith(payload, 0, "Adobe")) {
      out.push(seg); // needed to decode CMYK/YCCK colours correctly
      return next;
    }
    const label = describeApp(marker, payload);
    const isExif = marker === 0xe1 && startsWith(payload, 0, EXIF_ID);
    const isIcc = marker === 0xe2 && startsWith(payload, 0, "ICC_PROFILE\0");
    if (isExif) {
      const tiff = payload.subarray(EXIF_ID.length);
      orientation ??= readTiffOrientation(tiff);
      if (o.mode === "location") {
        const copy = seg.slice();
        if (removeGpsFromTiff(copy.subarray(4 + EXIF_ID.length))) {
          gpsRemoved = true;
          removed.add("GPS location (from EXIF)", 0);
        }
        out.push(copy);
        return next;
      }
      if (insertAt < 0) insertAt = out.length;
      removed.add(label, seg.length);
      return next;
    }
    if (isIcc && o.keepColorProfile) {
      out.push(seg);
      return next;
    }
    if (o.mode === "location") {
      // Keep everything except XMP and IPTC, which can carry place names and coordinates.
      const isXmp = marker === 0xe1 && /XMP/.test(label);
      if (isXmp || marker === 0xed) removed.add(label, seg.length);
      else out.push(seg);
      return next;
    }
    removed.add(label, seg.length);
    return next;
  };

  // Header segments up to the first scan.
  for (;;) {
    while (b[p] === 0xff && b[p + 1] === 0xff) p++; // fill bytes
    if (p + 1 >= b.length || b[p] !== 0xff) throw new Error("This JPEG is truncated or damaged.");
    const m = b[p + 1];
    if (m === 0xd9) {
      end = p + 2;
      out.push(b.subarray(p, end));
      break;
    }
    if (m === 0xda) {
      // Scan(s): copy entropy-coded data; parse the segments between scans.
      const sos = segAt(p);
      out.push(b.subarray(p, sos.next));
      p = sos.next;
      let q = p;
      for (;;) {
        if (q + 1 >= b.length) {
          // No EOI: keep what there is.
          out.push(b.subarray(p));
          end = b.length;
          break;
        }
        if (b[q] !== 0xff) {
          q++;
          continue;
        }
        const n = b[q + 1];
        if (n === 0x00 || n === 0xff || (n >= 0xd0 && n <= 0xd7)) {
          q += n === 0xff ? 1 : 2;
          continue;
        }
        out.push(b.subarray(p, q));
        if (n === 0xd9) {
          out.push(b.subarray(q, q + 2));
          end = q + 2;
          break;
        }
        if (n === 0xda) {
          const s = segAt(q);
          out.push(b.subarray(q, s.next));
          p = q = s.next;
          continue;
        }
        p = q = handle(q);
      }
      break;
    }
    p = handle(p);
  }

  if (end < b.length) {
    const extra = b.length - end;
    if (o.mode === "all") removed.add("Data after the image (extra pictures, depth map or motion video)", extra);
    else out.push(b.subarray(end));
  }

  if (o.mode === "all" && o.keepOrientation && orientation && orientation !== 1) {
    const seg = app1Segment(orientationOnlyTiff(orientation));
    out.splice(insertAt >= 0 ? insertAt : 1, 0, seg);
    orientationKept = true;
  }

  return { format: "jpeg", data: concat(out), removed: removed.list(), orientation, orientationKept, gpsRemoved };
}

/* ------------------------------------------------------------------ PNG */

const PNG_KEEP = new Set(["IHDR", "PLTE", "IDAT", "IEND", "tRNS", "sBIT", "bKGD", "hIST", "pHYs", "sPLT", "acTL", "fcTL", "fdAT"]);
const PNG_COLOR = new Set(["iCCP", "sRGB", "gAMA", "cHRM", "cICP", "mDCv", "cLLi"]);
const PNG_LABEL: Record<string, string> = {
  eXIf: "EXIF (camera, settings, dates, GPS)",
  tEXt: "Text metadata (tEXt)",
  zTXt: "Compressed text metadata (zTXt)",
  iTXt: "International text / XMP (iTXt)",
  tIME: "Last-modified time (tIME)",
  iCCP: "ICC colour profile",
};

let crcTable: Uint32Array | null = null;
export function crc32(data: Uint8Array): number {
  if (!crcTable) {
    crcTable = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      crcTable[n] = c >>> 0;
    }
  }
  let c = 0xffffffff;
  for (let i = 0; i < data.length; i++) c = crcTable[(c ^ data[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function stripPng(b: Uint8Array, o: StripOptions): StripResult {
  const out: Uint8Array[] = [b.subarray(0, 8)];
  const removed = new Removed();
  const dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
  let orientation: number | null = null;
  let gpsRemoved = false;
  let p = 8;
  while (p + 12 <= b.length) {
    const len = dv.getUint32(p);
    const type = String.fromCharCode(...b.subarray(p + 4, p + 8));
    const next = p + 12 + len;
    if (next > b.length) throw new Error("This PNG is truncated or damaged.");
    const chunk = b.subarray(p, next);
    const data = b.subarray(p + 8, p + 8 + len);
    p = next;
    if (type === "eXIf") orientation ??= readTiffOrientation(data);
    const critical = type.charCodeAt(0) < 97; // uppercase first letter
    let keep: boolean;
    if (o.mode === "location") {
      if (type === "eXIf") {
        const copy = chunk.slice();
        if (removeGpsFromTiff(copy.subarray(8, 8 + len))) {
          gpsRemoved = true;
          removed.add("GPS location (from EXIF)", 0);
          new DataView(copy.buffer).setUint32(8 + len, crc32(copy.subarray(4, 8 + len)));
        }
        out.push(copy);
        continue;
      }
      keep = !(type === "iTXt" && startsWith(data, 0, "XML:com.adobe.xmp"));
    } else {
      keep = critical || PNG_KEEP.has(type) || (o.keepColorProfile && PNG_COLOR.has(type));
    }
    if (keep) out.push(chunk);
    else removed.add(type === "iTXt" && startsWith(data, 0, "XML:com.adobe.xmp") ? "XMP metadata" : PNG_LABEL[type] ?? `${type} chunk`, chunk.length);
    if (type === "IEND") {
      if (p < b.length && o.mode === "all") removed.add("Data after the image", b.length - p);
      else if (p < b.length) out.push(b.subarray(p));
      break;
    }
  }
  // PNG has no standard orientation outside eXIf; keepOrientation re-adds a minimal eXIf.
  let orientationKept = false;
  if (o.mode === "all" && o.keepOrientation && orientation && orientation !== 1) {
    const t = orientationOnlyTiff(orientation);
    const c = new Uint8Array(12 + t.length);
    const cv = new DataView(c.buffer);
    cv.setUint32(0, t.length);
    c.set([0x65, 0x58, 0x49, 0x66], 4); // "eXIf"
    c.set(t, 8);
    cv.setUint32(8 + t.length, crc32(c.subarray(4, 8 + t.length)));
    out.splice(2, 0, c); // right after IHDR
    orientationKept = true;
  }
  return { format: "png", data: concat(out), removed: removed.list(), orientation, orientationKept, gpsRemoved };
}

/* ------------------------------------------------------------------ WebP */

function stripWebp(b: Uint8Array, o: StripOptions): StripResult {
  const dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
  const removed = new Removed();
  const chunks: Uint8Array[] = [];
  let vp8x: Uint8Array | null = null;
  let orientation: number | null = null;
  let gpsRemoved = false;
  const riffEnd = Math.min(b.length, 8 + dv.getUint32(4, true));
  let p = 12;
  while (p + 8 <= riffEnd) {
    const type = String.fromCharCode(...b.subarray(p, p + 4));
    const len = dv.getUint32(p + 4, true);
    const next = p + 8 + len + (len & 1);
    if (p + 8 + len > b.length) throw new Error("This WebP is truncated or damaged.");
    const chunk = b.subarray(p, Math.min(next, b.length));
    const data = b.subarray(p + 8, p + 8 + len);
    p = next;
    if (type === "EXIF") {
      // Some writers include the "Exif\0\0" prefix inside the chunk.
      const tiffStart = startsWith(data, 0, EXIF_ID) ? EXIF_ID.length : 0;
      orientation ??= readTiffOrientation(data.subarray(tiffStart));
      if (o.mode === "location") {
        const copy = chunk.slice();
        if (removeGpsFromTiff(copy.subarray(8 + tiffStart, 8 + len))) {
          gpsRemoved = true;
          removed.add("GPS location (from EXIF)", 0);
        }
        chunks.push(copy);
      } else removed.add("EXIF (camera, settings, dates, GPS)", chunk.length);
      continue;
    }
    if (type === "XMP ") {
      removed.add("XMP metadata", chunk.length);
      continue;
    }
    if (type === "ICCP" && !o.keepColorProfile && o.mode === "all") {
      removed.add("ICC colour profile", chunk.length);
      continue;
    }
    if (type === "VP8X") {
      vp8x = chunk.slice();
      chunks.push(vp8x);
      continue;
    }
    chunks.push(chunk);
  }
  if (riffEnd < b.length && o.mode === "all") removed.add("Data after the image", b.length - riffEnd);
  if (vp8x) {
    const hasIcc = chunks.some((c) => startsWith(c, 0, "ICCP"));
    const hasExif = chunks.some((c) => startsWith(c, 0, "EXIF"));
    let flags = vp8x[8] & ~(0x20 | 0x08 | 0x04);
    if (hasIcc) flags |= 0x20;
    if (hasExif) flags |= 0x08;
    vp8x[8] = flags;
  }
  // WebP orientation lives only in EXIF; browsers ignore it for WebP, so nothing is re-added.
  const body = concat(chunks);
  const out = new Uint8Array(12 + body.length);
  out.set(b.subarray(0, 12));
  new DataView(out.buffer).setUint32(4, 4 + body.length, true);
  out.set(body, 12);
  return { format: "webp", data: out, removed: removed.list(), orientation, orientationKept: false, gpsRemoved };
}

function concat(parts: Uint8Array[]): Uint8Array {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let o = 0;
  for (const p of parts) {
    out.set(p, o);
    o += p.length;
  }
  return out;
}

/** "photo.jpg" → "photo-clean.jpg". */
export function cleanName(name: string, suffix = "clean"): string {
  const dot = name.lastIndexOf(".");
  return dot > 0 ? `${name.slice(0, dot)}-${suffix}${name.slice(dot)}` : `${name}-${suffix}`;
}

/**
 * exifr can't read WebP, so the viewer repackages a WebP's EXIF and XMP
 * chunks into a minimal JPEG header (SOI, APP1 Exif, APP1 XMP, EOI) that it
 * can. Returns null when the WebP carries neither.
 */
export function webpMetadataAsJpeg(b: Uint8Array): Uint8Array | null {
  if (detectImageFormat(b) !== "webp") return null;
  const dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
  const segs: Uint8Array[] = [new Uint8Array([0xff, 0xd8])];
  const app1 = (payload: Uint8Array) => {
    if (payload.length + 2 > 0xffff) return;
    const s = new Uint8Array(4 + payload.length);
    s.set([0xff, 0xe1, (payload.length + 2) >> 8, (payload.length + 2) & 0xff]);
    s.set(payload, 4);
    segs.push(s);
  };
  let p = 12;
  while (p + 8 <= b.length) {
    const type = String.fromCharCode(...b.subarray(p, p + 4));
    const len = dv.getUint32(p + 4, true);
    const data = b.subarray(p + 8, Math.min(b.length, p + 8 + len));
    if (type === "EXIF") app1(startsWith(data, 0, EXIF_ID) ? data : concat([new Uint8Array(EXIF_ID), data]));
    if (type === "XMP ") app1(concat([new Uint8Array(Array.from("http://ns.adobe.com/xap/1.0/\0", (c) => c.charCodeAt(0))), data]));
    p += 8 + len + (len & 1);
  }
  if (segs.length === 1) return null;
  segs.push(new Uint8Array([0xff, 0xd9]));
  return concat(segs);
}
