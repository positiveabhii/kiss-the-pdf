import { decodeUtf8 } from "@/tools/dev/text-decoder";
import type { Segments } from "@web/features/tools/secure/exif-info";
import { detectImageFormat, type ImageFormat } from "@web/features/tools/secure/image-metadata";
import { inflate } from "./png-decode";

/**
 * Reads photo metadata on the phone: EXIF (IFD0, EXIF, GPS, interop and the
 * thumbnail IFD), XMP, IPTC, ICC profile names, JFIF and PNG text, from JPEG,
 * PNG, WebP, TIFF and (by signature scan) HEIC/AVIF.
 *
 * The website uses the exifr library and passes its per-segment output to
 * exif-info.ts. The app has no exifr, so this produces the same shape (segment
 * names and tag names as exifr uses them, GPS also as decimal latitude and
 * longitude) and the website's exif-info.ts does the rest. Pure TS.
 */

export type MetadataRead = { format: ImageFormat; segments: Segments | null; hasThumbnail: boolean };

/* ------------------------------------------------------------- names */

const IFD0: Record<number, string> = {
  0x010e: "ImageDescription",
  0x010f: "Make",
  0x0110: "Model",
  0x0112: "Orientation",
  0x011a: "XResolution",
  0x011b: "YResolution",
  0x0128: "ResolutionUnit",
  0x0131: "Software",
  0x0132: "ModifyDate",
  0x013b: "Artist",
  0x013c: "HostComputer",
  0x0213: "YCbCrPositioning",
  0x8298: "Copyright",
  0x9c9b: "XPTitle",
  0x9c9c: "XPComment",
  0x9c9d: "XPAuthor",
  0x9c9e: "XPKeywords",
  0x9c9f: "XPSubject",
  0x0100: "ImageWidth",
  0x0101: "ImageHeight",
  0x0103: "Compression",
};

const EXIF: Record<number, string> = {
  0x829a: "ExposureTime",
  0x829d: "FNumber",
  0x8822: "ExposureProgram",
  0x8827: "ISO",
  0x8830: "SensitivityType",
  0x9000: "ExifVersion",
  0x9003: "DateTimeOriginal",
  0x9004: "CreateDate",
  0x9010: "OffsetTime",
  0x9011: "OffsetTimeOriginal",
  0x9012: "OffsetTimeDigitized",
  0x9101: "ComponentsConfiguration",
  0x9201: "ShutterSpeedValue",
  0x9202: "ApertureValue",
  0x9203: "BrightnessValue",
  0x9204: "ExposureCompensation",
  0x9205: "MaxApertureValue",
  0x9206: "SubjectDistance",
  0x9207: "MeteringMode",
  0x9208: "LightSource",
  0x9209: "Flash",
  0x920a: "FocalLength",
  0x9214: "SubjectArea",
  0x9286: "UserComment",
  0x9290: "SubSecTime",
  0x9291: "SubSecTimeOriginal",
  0x9292: "SubSecTimeDigitized",
  0xa000: "FlashpixVersion",
  0xa001: "ColorSpace",
  0xa002: "ExifImageWidth",
  0xa003: "ExifImageHeight",
  0xa20e: "FocalPlaneXResolution",
  0xa20f: "FocalPlaneYResolution",
  0xa210: "FocalPlaneResolutionUnit",
  0xa217: "SensingMethod",
  0xa300: "FileSource",
  0xa301: "SceneType",
  0xa401: "CustomRendered",
  0xa402: "ExposureMode",
  0xa403: "WhiteBalance",
  0xa404: "DigitalZoomRatio",
  0xa405: "FocalLengthIn35mmFormat",
  0xa406: "SceneCaptureType",
  0xa408: "Contrast",
  0xa409: "Saturation",
  0xa40a: "Sharpness",
  0xa420: "ImageUniqueID",
  0xa430: "CameraOwnerName",
  0xa431: "BodySerialNumber",
  0xa432: "LensInfo",
  0xa433: "LensMake",
  0xa434: "LensModel",
  0xa435: "LensSerialNumber",
  0xa460: "CompositeImage",
};

const GPS: Record<number, string> = {
  0x0000: "GPSVersionID",
  0x0001: "GPSLatitudeRef",
  0x0002: "GPSLatitude",
  0x0003: "GPSLongitudeRef",
  0x0004: "GPSLongitude",
  0x0005: "GPSAltitudeRef",
  0x0006: "GPSAltitude",
  0x0007: "GPSTimeStamp",
  0x0008: "GPSSatellites",
  0x0009: "GPSStatus",
  0x000a: "GPSMeasureMode",
  0x000b: "GPSDOP",
  0x000c: "GPSSpeedRef",
  0x000d: "GPSSpeed",
  0x000e: "GPSTrackRef",
  0x000f: "GPSTrack",
  0x0010: "GPSImgDirectionRef",
  0x0011: "GPSImgDirection",
  0x0012: "GPSMapDatum",
  0x0017: "GPSDestBearingRef",
  0x0018: "GPSDestBearing",
  0x001b: "GPSProcessingMethod",
  0x001d: "GPSDateStamp",
  0x001f: "GPSHPositioningError",
};

const INTEROP: Record<number, string> = { 0x0001: "InteropIndex", 0x0002: "InteropVersion" };
const IFD1: Record<number, string> = { ...IFD0, 0x0201: "ThumbnailOffset", 0x0202: "ThumbnailLength" };

const ORIENTATION = ["", "Horizontal (normal)", "Mirror horizontal", "Rotate 180", "Mirror vertical", "Mirror horizontal and rotate 270 CW", "Rotate 90 CW", "Mirror horizontal and rotate 90 CW", "Rotate 270 CW"];
const ENUMS: Record<string, Record<number, string>> = {
  ResolutionUnit: { 1: "None", 2: "inches", 3: "cm" },
  ExposureProgram: { 0: "Not defined", 1: "Manual", 2: "Normal program", 3: "Aperture priority", 4: "Shutter priority", 5: "Creative program", 6: "Action program", 7: "Portrait mode", 8: "Landscape mode" },
  MeteringMode: { 0: "Unknown", 1: "Average", 2: "CenterWeightedAverage", 3: "Spot", 4: "MultiSpot", 5: "Pattern", 6: "Partial", 255: "Other" },
  ColorSpace: { 1: "sRGB", 65535: "Uncalibrated" },
  ExposureMode: { 0: "Auto", 1: "Manual", 2: "Auto bracket" },
  WhiteBalance: { 0: "Auto", 1: "Manual" },
  SceneCaptureType: { 0: "Standard", 1: "Landscape", 2: "Portrait", 3: "Night" },
  SensingMethod: { 1: "Not defined", 2: "One-chip color area sensor", 3: "Two-chip color area sensor", 4: "Three-chip color area sensor", 5: "Color sequential area sensor", 7: "Trilinear sensor", 8: "Color sequential linear sensor" },
};

function translate(name: string, v: unknown): unknown {
  if (typeof v !== "number") return v;
  if (name === "Orientation") return ORIENTATION[v] || v;
  if (name === "Flash") {
    const fired = v & 1 ? "Flash fired" : "Flash did not fire";
    const mode = (v >> 3) & 3;
    return mode === 3 ? `${fired}, auto mode` : mode === 2 && !(v & 1) ? "Flash did not fire, compulsory flash mode" : mode === 1 ? `${fired}, compulsory flash mode` : fired;
  }
  return ENUMS[name]?.[v] ?? v;
}

/* --------------------------------------------------------------- bytes */

const ascii = (b: Uint8Array) => {
  let s = "";
  for (let i = 0; i < b.length; i++) s += String.fromCharCode(b[i]);
  return s;
};
const utf8 = (b: Uint8Array) => decodeUtf8(b);
const startsWith = (b: Uint8Array, at: number, sig: string) => {
  if (at + sig.length > b.length) return false;
  for (let i = 0; i < sig.length; i++) if (b[at + i] !== sig.charCodeAt(i)) return false;
  return true;
};
const printable = (b: Uint8Array) => b.length > 0 && b.every((c) => c === 0 || (c >= 32 && c < 127));
const cleanStr = (s: string) => s.replace(/\0+$/, "").trim();
const exifDate = (s: string) => s.replace(/^(\d{4}):(\d{2}):(\d{2})/, "$1-$2-$3");

/* ---------------------------------------------------------------- TIFF */

const TYPE_SIZE: Record<number, number> = { 1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 6: 1, 7: 1, 8: 2, 9: 4, 10: 8, 11: 4, 12: 8, 13: 4 };

type Tiff = { ifd0?: Record<string, unknown>; exif?: Record<string, unknown>; gps?: Record<string, unknown>; interop?: Record<string, unknown>; ifd1?: Record<string, unknown> };

/** Parses an EXIF TIFF block (starting at "II*\0" or "MM\0*"). Never throws; returns what it could read. */
export function parseTiff(t: Uint8Array): Tiff {
  const out: Tiff = {};
  if (t.length < 8) return out;
  const le = t[0] === 0x49 && t[1] === 0x49;
  if (!le && !(t[0] === 0x4d && t[1] === 0x4d)) return out;
  const dv = new DataView(t.buffer, t.byteOffset, t.byteLength);
  const u16 = (o: number) => dv.getUint16(o, le);
  const u32 = (o: number) => dv.getUint32(o, le);
  if (u16(2) !== 42) return out;
  const seen = new Set<number>();

  const value = (type: number, count: number, at: number, name: string): unknown => {
    const size = TYPE_SIZE[type] ?? 1;
    if (at < 0 || at + size * count > t.length) return undefined;
    const raw = t.subarray(at, at + size * count);
    switch (type) {
      case 2:
        return cleanStr(utf8(raw.subarray(0, raw.indexOf(0) >= 0 ? raw.indexOf(0) : raw.length)));
      case 7: {
        if (name === "UserComment") {
          const head = ascii(raw.subarray(0, 8));
          const body = raw.subarray(8);
          if (head.startsWith("UNICODE")) {
            let s = "";
            for (let i = 0; i + 1 < body.length; i += 2) s += String.fromCharCode(le ? body[i] | (body[i + 1] << 8) : (body[i] << 8) | body[i + 1]);
            return cleanStr(s);
          }
          return cleanStr(utf8(body));
        }
        if (name === "GPSProcessingMethod") return cleanStr(ascii(raw.subarray(8)));
        return printable(raw) ? cleanStr(ascii(raw)) : raw.slice();
      }
      case 1:
      case 6: {
        if (name.startsWith("XP")) {
          let s = "";
          for (let i = 0; i + 1 < raw.length; i += 2) s += String.fromCharCode(raw[i] | (raw[i + 1] << 8));
          return cleanStr(s);
        }
        const arr = Array.from(raw, (v) => (type === 6 ? (v << 24) >> 24 : v));
        return count === 1 ? arr[0] : arr;
      }
      default: {
        const arr: number[] = [];
        for (let i = 0; i < count; i++) {
          const o = at + i * size;
          if (type === 3) arr.push(u16(o));
          else if (type === 8) arr.push(dv.getInt16(o, le));
          else if (type === 4 || type === 13) arr.push(u32(o));
          else if (type === 9) arr.push(dv.getInt32(o, le));
          else if (type === 5) {
            const d = u32(o + 4);
            arr.push(d ? u32(o) / d : 0);
          } else if (type === 10) {
            const d = dv.getInt32(o + 4, le);
            arr.push(d ? dv.getInt32(o, le) / d : 0);
          } else if (type === 11) arr.push(dv.getFloat32(o, le));
          else if (type === 12) arr.push(dv.getFloat64(o, le));
        }
        return count === 1 ? arr[0] : arr;
      }
    }
  };

  /** Reads one IFD into `names`; returns sub-IFD pointers and the next IFD offset. */
  const readIfd = (off: number, names: Record<number, string>) => {
    const tags: Record<string, unknown> = {};
    const ptr: Record<string, number> = {};
    if (off < 8 || off + 2 > t.length || seen.has(off)) return { tags, ptr, next: 0 };
    seen.add(off);
    const n = u16(off);
    if (n > 1000) return { tags, ptr, next: 0 };
    for (let i = 0; i < n; i++) {
      const e = off + 2 + i * 12;
      if (e + 12 > t.length) break;
      const tag = u16(e);
      const type = u16(e + 2);
      const count = u32(e + 4);
      if (tag === 0x8769 || tag === 0x8825 || tag === 0xa005) {
        ptr[tag === 0x8769 ? "exif" : tag === 0x8825 ? "gps" : "interop"] = u32(e + 8);
        continue;
      }
      if (tag === 0x927c || tag === 0x02bc || tag === 0x83bb || tag === 0x8773) continue; // maker note, XMP/IPTC/ICC inside TIFF: skipped
      const name = names[tag];
      if (!name || !TYPE_SIZE[type] || count > 65535) continue;
      const size = TYPE_SIZE[type] * count;
      const at = size <= 4 ? e + 8 : u32(e + 8);
      const v = value(type, count, at, name);
      if (v === undefined || v === "") continue;
      tags[name] = /Date/.test(name) && typeof v === "string" && !name.startsWith("GPS") ? exifDate(v) : translate(name, v);
    }
    const nx = off + 2 + n * 12;
    return { tags, ptr, next: nx + 4 <= t.length ? u32(nx) : 0 };
  };

  const ifd0 = readIfd(u32(4), IFD0);
  if (Object.keys(ifd0.tags).length) out.ifd0 = ifd0.tags;
  if (ifd0.ptr.exif) {
    const ex = readIfd(ifd0.ptr.exif, EXIF);
    if (Object.keys(ex.tags).length) out.exif = ex.tags;
    if (ex.ptr.interop) {
      const io = readIfd(ex.ptr.interop, INTEROP);
      if (Object.keys(io.tags).length) out.interop = io.tags;
    }
  }
  if (ifd0.ptr.gps) {
    const g = readIfd(ifd0.ptr.gps, GPS).tags;
    const dms = (v: unknown) => (Array.isArray(v) && v.length >= 3 ? v[0] + v[1] / 60 + v[2] / 3600 : typeof v === "number" ? v : undefined);
    const lat = dms(g.GPSLatitude);
    const lon = dms(g.GPSLongitude);
    if (lat !== undefined) g.latitude = String(g.GPSLatitudeRef ?? "N").toUpperCase().startsWith("S") ? -lat : lat;
    if (lon !== undefined) g.longitude = String(g.GPSLongitudeRef ?? "E").toUpperCase().startsWith("W") ? -lon : lon;
    if (Object.keys(g).length) out.gps = g;
  }
  if (ifd0.next) {
    const one = readIfd(ifd0.next, IFD1);
    if (Object.keys(one.tags).length) out.ifd1 = one.tags;
  }
  return out;
}

/* ------------------------------------------------------------ XMP/IPTC */

const decodeEntities = (s: string) =>
  s
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_m, d) => String.fromCodePoint(Number(d)))
    .replace(/&#x([0-9a-f]+);/gi, (_m, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&amp;/g, "&");

/** Flat tag → value map from an XMP packet (namespace prefixes dropped; lists joined). */
export function parseXmp(xml: string): Record<string, string> {
  const out: Record<string, string> = {};
  const put = (k: string, v: string) => {
    const val = decodeEntities(v.trim());
    if (!val || k in out || /^(xmlns|about|rdf|x|xmptk|parseType)$/i.test(k)) return;
    out[k] = val;
  };
  // Attributes: exif:GPSLatitude="51,30N"
  for (const m of xml.matchAll(/\s([A-Za-z][\w-]*):([A-Za-z][\w-]*)="([^"]*)"/g)) if (m[1] !== "xmlns" && m[1] !== "rdf" && m[1] !== "xml") put(m[2], m[3]);
  // Elements with text or rdf:li lists: <dc:creator><rdf:Seq><rdf:li>Jane</rdf:li></rdf:Seq></dc:creator>
  const re = /<([A-Za-z][\w-]*):([A-Za-z][\w-]*)(?:\s[^>]*)?>([\s\S]*?)<\/\1:\2>/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(xml))) {
    // Containers (x:xmpmeta, rdf:RDF, rdf:Description, …): look inside them.
    if (m[1] === "rdf" || m[1] === "x" || /^\s*<(?!rdf:(?:Seq|Bag|Alt))[A-Za-z][\w-]*:/.test(m[3])) {
      re.lastIndex = m.index + m[0].indexOf(">") + 1;
      continue;
    }
    const items = [...m[3].matchAll(/<rdf:li(?:\s[^>]*)?>([\s\S]*?)<\/rdf:li>/g)].map((x) => x[1].replace(/<[^>]+>/g, "").trim()).filter(Boolean);
    const text = items.length ? items.join(", ") : /<[A-Za-z]/.test(m[3]) ? "" : m[3];
    put(m[2], text);
  }
  return out;
}

const IPTC_NAMES: Record<number, string> = {
  5: "ObjectName",
  25: "Keywords",
  55: "DateCreated",
  60: "TimeCreated",
  80: "By-line",
  85: "By-lineTitle",
  90: "City",
  92: "Sublocation",
  95: "ProvinceState",
  101: "Country",
  105: "Headline",
  110: "Credit",
  115: "Source",
  116: "CopyrightNotice",
  120: "Caption-Abstract",
  122: "Writer-Editor",
};

/** IPTC IIM records from a Photoshop APP13 payload ("Photoshop 3.0\0" + 8BIM blocks). */
export function parseIptc(app13: Uint8Array): Record<string, string> {
  const out: Record<string, string> = {};
  const dv = new DataView(app13.buffer, app13.byteOffset, app13.byteLength);
  let p = 14;
  while (p + 12 <= app13.length && startsWith(app13, p, "8BIM")) {
    const id = dv.getUint16(p + 4);
    const nameLen = app13[p + 6];
    let q = p + 6 + 1 + nameLen;
    if ((nameLen + 1) % 2) q++;
    if (q + 4 > app13.length) break;
    const size = dv.getUint32(q);
    const data = app13.subarray(q + 4, Math.min(app13.length, q + 4 + size));
    if (id === 0x0404) {
      let r = 0;
      while (r + 5 <= data.length && data[r] === 0x1c) {
        const rec = data[r + 1];
        const ds = data[r + 2];
        const len = (data[r + 3] << 8) | data[r + 4];
        if (len & 0x8000) break;
        const v = utf8(data.subarray(r + 5, r + 5 + len)).trim();
        const name = rec === 2 ? IPTC_NAMES[ds] : undefined;
        if (name && v) out[name] = out[name] ? `${out[name]}, ${v}` : v;
        r += 5 + len;
      }
    }
    p = q + 4 + size + (size % 2);
  }
  return out;
}

/** Profile description from an ICC profile, if it has one. */
export function iccDescription(icc: Uint8Array): string | null {
  if (icc.length < 132) return null;
  const dv = new DataView(icc.buffer, icc.byteOffset, icc.byteLength);
  const n = dv.getUint32(128);
  for (let i = 0; i < n && 132 + i * 12 + 12 <= icc.length; i++) {
    const e = 132 + i * 12;
    if (!startsWith(icc, e, "desc")) continue;
    const off = dv.getUint32(e + 4);
    if (off + 12 > icc.length) return null;
    if (startsWith(icc, off, "desc")) {
      const len = dv.getUint32(off + 8);
      return cleanStr(ascii(icc.subarray(off + 12, Math.min(icc.length, off + 12 + len)))) || null;
    }
    if (startsWith(icc, off, "mluc")) {
      const strLen = dv.getUint32(off + 20);
      const strOff = dv.getUint32(off + 24);
      let s = "";
      for (let k = off + strOff; k + 1 < Math.min(icc.length, off + strOff + strLen); k += 2) s += String.fromCharCode(dv.getUint16(k));
      return cleanStr(s) || null;
    }
  }
  return null;
}

/* -------------------------------------------------------------- formats */

const EXIF_ID = "Exif\0\0";
const XMP_ID = "http://ns.adobe.com/xap/1.0/\0";

function merge(seg: Segments, tiff: Tiff) {
  for (const [k, v] of Object.entries(tiff)) if (v && !seg[k]) seg[k] = v;
}

function readJpeg(b: Uint8Array, seg: Segments) {
  const dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
  let p = 2;
  const icc: Uint8Array[] = [];
  while (p + 4 <= b.length && b[p] === 0xff) {
    const m = b[p + 1];
    if (m === 0xd8 || (m >= 0xd0 && m <= 0xd7) || m === 0x01) {
      p += 2;
      continue;
    }
    if (m === 0xda || m === 0xd9) break;
    const len = dv.getUint16(p + 2);
    const d = b.subarray(p + 4, Math.min(b.length, p + 2 + len));
    if (m === 0xe0 && startsWith(d, 0, "JFIF\0") && d.length >= 12) {
      seg.jfif = { JFIFVersion: `${d[5]}.${String(d[6]).padStart(2, "0")}`, ResolutionUnit: ["None", "inches", "cm"][d[7]] ?? d[7], XResolution: (d[8] << 8) | d[9], YResolution: (d[10] << 8) | d[11] };
    } else if (m === 0xe1 && startsWith(d, 0, EXIF_ID)) merge(seg, parseTiff(d.subarray(6)));
    else if (m === 0xe1 && startsWith(d, 0, XMP_ID)) {
      const x = parseXmp(utf8(d.subarray(XMP_ID.length)));
      if (Object.keys(x).length) seg.xmp = { ...(seg.xmp ?? {}), ...x };
    } else if (m === 0xe2 && startsWith(d, 0, "ICC_PROFILE\0")) icc.push(d.subarray(14));
    else if (m === 0xed && startsWith(d, 0, "Photoshop 3.0\0")) {
      const iptc = parseIptc(d);
      if (Object.keys(iptc).length) seg.iptc = iptc;
    } else if (m === 0xfe) {
      const c = cleanStr(utf8(d));
      if (c) seg.comment = { Comment: c };
    }
    p += 2 + len;
  }
  if (icc.length) {
    const all = new Uint8Array(icc.reduce((s, x) => s + x.length, 0));
    let o = 0;
    for (const x of icc) {
      all.set(x, o);
      o += x.length;
    }
    const name = iccDescription(all);
    seg.icc = { ProfileDescription: name ?? "(unnamed)", ProfileSize: all.length };
  }
}

function readPng(b: Uint8Array, seg: Segments) {
  const dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
  let p = 8;
  const text: Record<string, string> = {};
  while (p + 12 <= b.length) {
    const len = dv.getUint32(p);
    const type = ascii(b.subarray(p + 4, p + 8));
    const d = b.subarray(p + 8, Math.min(b.length, p + 8 + len));
    if (type === "IHDR" && d.length >= 13) {
      seg.ihdr = { ImageWidth: dv.getUint32(p + 8), ImageHeight: dv.getUint32(p + 12), BitDepth: d[8], ColorType: ["Grayscale", "", "RGB", "Palette", "Grayscale with Alpha", "", "RGB with Alpha"][d[9]] || d[9], Interlace: d[12] ? "Adam7" : "Noninterlaced" };
    } else if (type === "eXIf") merge(seg, parseTiff(startsWith(d, 0, EXIF_ID) ? d.subarray(6) : d));
    else if (type === "tEXt" || type === "zTXt" || type === "iTXt") {
      const z = d.indexOf(0);
      if (z > 0) {
        const key = ascii(d.subarray(0, z));
        let value = "";
        try {
          if (type === "tEXt") value = utf8(d.subarray(z + 1));
          else if (type === "zTXt") value = utf8(inflate(d.subarray(z + 2)));
          else {
            const compressed = d[z + 1] === 1;
            let q = z + 3;
            q = d.indexOf(0, q) + 1; // language tag
            q = d.indexOf(0, q) + 1; // translated keyword
            const body = d.subarray(q);
            value = utf8(compressed ? inflate(body) : body);
          }
        } catch {
          value = "";
        }
        if (key === "XML:com.adobe.xmp") {
          const x = parseXmp(value);
          if (Object.keys(x).length) seg.xmp = { ...(seg.xmp ?? {}), ...x };
        } else if (value.trim()) text[key] = value.trim().slice(0, 2000);
      }
    } else if (type === "iCCP") {
      const z = d.indexOf(0);
      seg.icc = { ProfileDescription: z > 0 ? ascii(d.subarray(0, z)) : "(unnamed)" };
    } else if (type === "tIME" && d.length >= 7) {
      text.ModifyDate = `${(d[0] << 8) | d[1]}-${String(d[2]).padStart(2, "0")}-${String(d[3]).padStart(2, "0")} ${String(d[4]).padStart(2, "0")}:${String(d[5]).padStart(2, "0")}:${String(d[6]).padStart(2, "0")}`;
    } else if (type === "IEND") break;
    p += 12 + len;
  }
  if (Object.keys(text).length) seg.png = text;
}

function readWebp(b: Uint8Array, seg: Segments) {
  const dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
  let p = 12;
  while (p + 8 <= b.length) {
    const type = ascii(b.subarray(p, p + 4));
    const len = dv.getUint32(p + 4, true);
    const d = b.subarray(p + 8, Math.min(b.length, p + 8 + len));
    if (type === "EXIF") merge(seg, parseTiff(startsWith(d, 0, EXIF_ID) ? d.subarray(6) : d));
    else if (type === "XMP ") {
      const x = parseXmp(utf8(d));
      if (Object.keys(x).length) seg.xmp = x;
    } else if (type === "ICCP") seg.icc = { ProfileDescription: iccDescription(d) ?? "(unnamed)", ProfileSize: d.length };
    p += 8 + len + (len & 1);
  }
}

/** HEIC/AVIF: the Exif item and XMP are found by their signatures (no full ISO-BMFF parse). */
function readByScan(b: Uint8Array, seg: Segments) {
  const limit = Math.min(b.length, 4 * 1024 * 1024);
  for (let i = 0; i + 10 < limit; i++) {
    if (b[i] === 0x45 && startsWith(b, i, EXIF_ID) && ((b[i + 6] === 0x49 && b[i + 7] === 0x49 && b[i + 8] === 0x2a) || (b[i + 6] === 0x4d && b[i + 7] === 0x4d && b[i + 9] === 0x2a))) {
      merge(seg, parseTiff(b.subarray(i + 6)));
      break;
    }
  }
  const s = ascii(b.subarray(0, limit));
  const a = s.indexOf("<x:xmpmeta");
  if (a >= 0) {
    const e = s.indexOf("</x:xmpmeta>", a);
    if (e > a) {
      const x = parseXmp(utf8(b.subarray(a, e + 12)));
      if (Object.keys(x).length) seg.xmp = x;
    }
  }
}

/** Reads every metadata segment it recognises. `segments` is null when the file has none. */
export function readImageMetadata(b: Uint8Array): MetadataRead {
  const format = detectImageFormat(b);
  const seg: Segments = {};
  try {
    if (format === "jpeg") readJpeg(b, seg);
    else if (format === "png") readPng(b, seg);
    else if (format === "webp") readWebp(b, seg);
    else if (format === "tiff") merge(seg, parseTiff(b));
    else if (format === "heic" || format === "avif") readByScan(b, seg);
  } catch {
    // Damaged files: keep whatever was read before the problem.
  }
  const hasThumbnail = !!(seg.ifd1 && (seg.ifd1.ThumbnailLength || seg.ifd1.ThumbnailOffset));
  const any = Object.values(seg).some((s) => s && Object.keys(s).length);
  return { format, segments: any ? seg : null, hasThumbnail };
}

/** Identifying metadata left in a file (for verifying a cleaned result). Orientation alone and colour profiles don't count. */
export function leftoverMetadata(b: Uint8Array): string[] {
  const { segments } = readImageMetadata(b);
  if (!segments) return [];
  const left: string[] = [];
  for (const [name, s] of Object.entries(segments)) {
    if (!s) continue;
    if (name === "icc" || name === "jfif" || name === "ihdr") continue;
    const keys = Object.keys(s).filter((k) => !(name === "ifd0" && k === "Orientation") && !(name === "ifd0" && /Resolution|YCbCr/.test(k)));
    if (keys.length) left.push(`${name}: ${keys.join(", ")}`);
  }
  return left;
}
