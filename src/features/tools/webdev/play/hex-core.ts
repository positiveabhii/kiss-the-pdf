/**
 * Pure helpers for the hex viewer: row formatting, offset parsing, byte
 * search and file-type detection from magic numbers. No DOM here.
 */

import { UiError } from "../ui-error";
import { msg } from "@/i18n/msg";
export const BYTES_PER_ROW = 16;

const HEX = Array.from({ length: 256 }, (_, i) => i.toString(16).padStart(2, "0").toUpperCase());

/** Two-digit uppercase hex for a byte. */
export function hexByte(b: number): string {
  return HEX[b & 0xff];
}

/** Offset column text, at least 8 hex digits (more for files over 4 GB). */
export function formatOffset(offset: number, totalSize = 0): string {
  const width = Math.max(8, totalSize > 0 ? (totalSize - 1).toString(16).length : 0);
  return offset.toString(16).toUpperCase().padStart(width, "0");
}

/** Printable ASCII (0x20–0x7E) as itself, everything else as a dot. */
export function asciiChar(b: number): string {
  return b >= 0x20 && b <= 0x7e ? String.fromCharCode(b) : ".";
}

/** One row of the classic hex dump: "00000010  48 65 6C …  |Hel…|". */
export function formatRow(bytes: Uint8Array, rowStart: number, totalSize = bytes.length): string {
  const end = Math.min(rowStart + BYTES_PER_ROW, bytes.length);
  const hex: string[] = [];
  let ascii = "";
  for (let i = rowStart; i < rowStart + BYTES_PER_ROW; i++) {
    if (i < end) {
      hex.push(hexByte(bytes[i]));
      ascii += asciiChar(bytes[i]);
    } else hex.push("  ");
    if (i - rowStart === 7) hex.push("");
  }
  return `${formatOffset(rowStart, totalSize)}  ${hex.join(" ")}  |${ascii}|`;
}

/** A plain-text hex dump of `bytes[start, end)`, row-aligned. */
export function hexDump(bytes: Uint8Array, start = 0, end = bytes.length): string {
  const first = Math.floor(start / BYTES_PER_ROW) * BYTES_PER_ROW;
  const lines: string[] = [];
  for (let r = first; r < end; r += BYTES_PER_ROW) lines.push(formatRow(bytes.subarray(0, end), r, bytes.length));
  return lines.join("\n");
}

/**
 * Parses an offset typed by the user: "0x1F", "1Fh", "$1F" (hex) or "31"
 * (decimal). Returns null when it isn't a non-negative integer.
 */
export function parseOffset(text: string): number | null {
  const t = text.trim().replace(/[_\s]/g, "");
  if (!t) return null;
  let m = /^(?:0x|\$|#)([0-9a-f]+)$/i.exec(t);
  if (m) return parseInt(m[1], 16);
  m = /^([0-9a-f]+)h$/i.exec(t);
  if (m) return parseInt(m[1], 16);
  if (/^\d+$/.test(t)) return parseInt(t, 10);
  return null;
}

/**
 * Parses a hex byte pattern such as "89 50 4E 47", "89504e47" or
 * "0x89,0x50". `??` matches any byte. Throws a readable error when invalid.
 */
export function parseHexPattern(text: string): (number | null)[] {
  const cleaned = text.replace(/0x/gi, "").replace(/[\s,;:-]/g, "");
  if (!cleaned) throw new Error(msg("Type some hex bytes, e.g. 89 50 4E 47."));
  if (cleaned.length % 2) throw new Error(msg("Hex bytes come in pairs of digits; the pattern has an odd number of digits."));
  const out: (number | null)[] = [];
  for (let i = 0; i < cleaned.length; i += 2) {
    const pair = cleaned.slice(i, i + 2);
    if (pair === "??") out.push(null);
    else if (/^[0-9a-f]{2}$/i.test(pair)) out.push(parseInt(pair, 16));
    else throw new UiError(msg("\"{pair}\" is not a hex byte. Use 0–9 and A–F, or ?? for any byte."), { pair });
  }
  return out;
}

/** UTF-8 bytes of a search string. */
export function textPattern(text: string, caseInsensitive = false): (number | null)[] {
  return Array.from(new TextEncoder().encode(caseInsensitive ? text.toLowerCase() : text));
}

/**
 * Offsets of every match of `pattern` in `bytes` (non-overlapping is not
 * required: overlapping matches are reported). Stops after `limit` matches.
 * With `caseInsensitive`, ASCII letters A–Z in the data match a–z.
 */
export function findAll(bytes: Uint8Array, pattern: (number | null)[], limit = 10000, caseInsensitive = false): number[] {
  const n = pattern.length;
  const hits: number[] = [];
  if (!n || n > bytes.length) return hits;
  const fold = (b: number) => (caseInsensitive && b >= 0x41 && b <= 0x5a ? b + 32 : b);
  const first = pattern[0];
  outer: for (let i = 0; i <= bytes.length - n; i++) {
    if (first !== null && fold(bytes[i]) !== first) continue;
    for (let j = 1; j < n; j++) {
      const p = pattern[j];
      if (p !== null && fold(bytes[i + j]) !== p) continue outer;
    }
    hits.push(i);
    if (hits.length >= limit) break;
  }
  return hits;
}

/** Integer interpretations of the bytes at `offset` (null where the file is too short). */
export function readNumbers(bytes: Uint8Array, offset: number) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const has = (n: number) => offset >= 0 && offset + n <= bytes.length;
  return {
    uint8: has(1) ? view.getUint8(offset) : null,
    int8: has(1) ? view.getInt8(offset) : null,
    uint16le: has(2) ? view.getUint16(offset, true) : null,
    uint16be: has(2) ? view.getUint16(offset, false) : null,
    int16le: has(2) ? view.getInt16(offset, true) : null,
    int16be: has(2) ? view.getInt16(offset, false) : null,
    uint32le: has(4) ? view.getUint32(offset, true) : null,
    uint32be: has(4) ? view.getUint32(offset, false) : null,
    int32le: has(4) ? view.getInt32(offset, true) : null,
    int32be: has(4) ? view.getInt32(offset, false) : null,
    float32le: has(4) ? view.getFloat32(offset, true) : null,
    float64le: has(8) ? view.getFloat64(offset, true) : null,
  };
}

type Magic = { name: string; ext: string; at?: number; sig: (number | null)[] };

const ascii = (s: string) => Array.from(s, (c) => c.charCodeAt(0));

const MAGICS: Magic[] = [
  { name: msg("PNG image"), ext: "png", sig: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a] },
  { name: msg("JPEG image"), ext: "jpg", sig: [0xff, 0xd8, 0xff] },
  { name: msg("GIF image"), ext: "gif", sig: ascii("GIF8") },
  { name: msg("WebP image"), ext: "webp", sig: [...ascii("RIFF"), null, null, null, null, ...ascii("WEBP")] },
  { name: msg("WAV audio"), ext: "wav", sig: [...ascii("RIFF"), null, null, null, null, ...ascii("WAVE")] },
  { name: msg("AVI video"), ext: "avi", sig: [...ascii("RIFF"), null, null, null, null, ...ascii("AVI ")] },
  { name: msg("BMP image"), ext: "bmp", sig: ascii("BM") },
  { name: msg("TIFF image (little-endian)"), ext: "tif", sig: [0x49, 0x49, 0x2a, 0x00] },
  { name: msg("TIFF image (big-endian)"), ext: "tif", sig: [0x4d, 0x4d, 0x00, 0x2a] },
  { name: msg("ICO icon"), ext: "ico", sig: [0x00, 0x00, 0x01, 0x00] },
  { name: msg("PDF document"), ext: "pdf", sig: ascii("%PDF-") },
  { name: msg("ZIP archive (also DOCX, XLSX, JAR, APK)"), ext: "zip", sig: [0x50, 0x4b, 0x03, 0x04] },
  { name: msg("ZIP archive (empty)"), ext: "zip", sig: [0x50, 0x4b, 0x05, 0x06] },
  { name: msg("GZIP archive"), ext: "gz", sig: [0x1f, 0x8b] },
  { name: msg("7-Zip archive"), ext: "7z", sig: [0x37, 0x7a, 0xbc, 0xaf, 0x27, 0x1c] },
  { name: msg("RAR archive"), ext: "rar", sig: ascii("Rar!\x1a\x07") },
  { name: msg("XZ archive"), ext: "xz", sig: [0xfd, 0x37, 0x7a, 0x58, 0x5a, 0x00] },
  { name: msg("BZIP2 archive"), ext: "bz2", sig: ascii("BZh") },
  { name: msg("Zstandard archive"), ext: "zst", sig: [0x28, 0xb5, 0x2f, 0xfd] },
  { name: msg("ELF executable"), ext: "elf", sig: [0x7f, 0x45, 0x4c, 0x46] },
  { name: msg("Windows executable (PE/MZ)"), ext: "exe", sig: ascii("MZ") },
  { name: msg("Mach-O binary (64-bit)"), ext: "macho", sig: [0xcf, 0xfa, 0xed, 0xfe] },
  { name: msg("Mach-O binary (32-bit)"), ext: "macho", sig: [0xce, 0xfa, 0xed, 0xfe] },
  { name: msg("Mach-O universal binary / Java class"), ext: "bin", sig: [0xca, 0xfe, 0xba, 0xbe] },
  { name: msg("WebAssembly module"), ext: "wasm", sig: [0x00, 0x61, 0x73, 0x6d] },
  { name: msg("SQLite database"), ext: "sqlite", sig: ascii("SQLite format 3\0") },
  { name: msg("MP3 audio (ID3 tag)"), ext: "mp3", sig: ascii("ID3") },
  { name: msg("Ogg media"), ext: "ogg", sig: ascii("OggS") },
  { name: msg("FLAC audio"), ext: "flac", sig: ascii("fLaC") },
  { name: msg("MP4 / QuickTime / HEIC"), ext: "mp4", at: 4, sig: ascii("ftyp") },
  { name: msg("Matroska / WebM video"), ext: "mkv", sig: [0x1a, 0x45, 0xdf, 0xa3] },
  { name: msg("WOFF font"), ext: "woff", sig: ascii("wOFF") },
  { name: msg("WOFF2 font"), ext: "woff2", sig: ascii("wOF2") },
  { name: msg("OpenType font"), ext: "otf", sig: ascii("OTTO") },
  { name: msg("TrueType font"), ext: "ttf", sig: [0x00, 0x01, 0x00, 0x00, 0x00] },
  { name: msg("Microsoft Office legacy (DOC, XLS, PPT, MSI)"), ext: "doc", sig: [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1] },
  { name: msg("PostScript"), ext: "ps", sig: ascii("%!PS") },
  { name: msg("RTF document"), ext: "rtf", sig: ascii("{\\rtf") },
  { name: msg("Text with UTF-8 BOM"), ext: "txt", sig: [0xef, 0xbb, 0xbf] },
  { name: msg("Text with UTF-16 LE BOM"), ext: "txt", sig: [0xff, 0xfe] },
  { name: msg("Text with UTF-16 BE BOM"), ext: "txt", sig: [0xfe, 0xff] },
];

/** Best guess at the file type from its first bytes, or null. */
export function detectType(bytes: Uint8Array): { name: string; ext: string } | null {
  for (const m of MAGICS) {
    const at = m.at ?? 0;
    if (bytes.length < at + m.sig.length) continue;
    if (m.sig.every((b, i) => b === null || bytes[at + i] === b)) return { name: m.name, ext: m.ext };
  }
  // Fallback: mostly printable ASCII/UTF-8 in the first 4 KB → text.
  const head = bytes.subarray(0, 4096);
  if (head.length) {
    let printable = 0;
    for (const b of head) if (b === 9 || b === 10 || b === 13 || (b >= 0x20 && b < 0x7f) || b >= 0x80) printable++;
    if (printable / head.length > 0.97 && !head.includes(0)) {
      const start = new TextDecoder().decode(head.subarray(0, 64)).trimStart().toLowerCase();
      if (start.startsWith("<?xml") || start.startsWith("<svg")) return { name: msg("XML / SVG text"), ext: "xml" };
      if (start.startsWith("<!doctype html") || start.startsWith("<html")) return { name: msg("HTML text"), ext: "html" };
      if (start.startsWith("{") || start.startsWith("[")) return { name: msg("Text (possibly JSON)"), ext: "json" };
      return { name: msg("Plain text"), ext: "txt" };
    }
  }
  return null;
}
