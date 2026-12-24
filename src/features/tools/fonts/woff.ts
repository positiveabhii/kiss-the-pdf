import { msg } from "@/i18n/msg";
import { UiError } from "../developer/ui-error";

/**
 * WOFF 1.0 (W3C Recommendation, 2012) encoder and decoder for TrueType/OpenType (sfnt) fonts.
 * Tables are zlib-compressed with the browser's CompressionStream("deflate"); a table is stored
 * uncompressed when compression would not make it smaller, as the spec requires.
 */

export type SfntTable = { tag: string; checksum: number; data: Uint8Array };
export type Sfnt = { flavor: number; tables: SfntTable[] };

const align4 = (n: number) => (n + 3) & ~3;

async function pipe(bytes: Uint8Array, stream: CompressionStream | DecompressionStream): Promise<Uint8Array> {
  const out = new Response(new Blob([bytes as BlobPart]).stream().pipeThrough(stream));
  return new Uint8Array(await out.arrayBuffer());
}
export const zlibCompress = (b: Uint8Array) => pipe(b, new CompressionStream("deflate"));
export const zlibDecompress = (b: Uint8Array) => pipe(b, new DecompressionStream("deflate"));

/** Kind of font file from its first four bytes. */
export function sniffFont(bytes: Uint8Array): "ttf" | "otf" | "woff" | "woff2" | "ttc" | null {
  if (bytes.length < 4) return null;
  const sig = String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3]);
  if (sig === "\0\x01\0\0" || sig === "true") return "ttf";
  if (sig === "OTTO") return "otf";
  if (sig === "wOFF") return "woff";
  if (sig === "wOF2") return "woff2";
  if (sig === "ttcf") return "ttc";
  return null;
}

/** Reads the table directory of a TrueType/OpenType file. */
export function parseSfnt(bytes: Uint8Array): Sfnt {
  const kind = sniffFont(bytes);
  if (kind === "woff" || kind === "woff2") throw new Error(msg("This file is already a web font (WOFF/WOFF2). Choose a .ttf or .otf file."));
  if (kind === "ttc") throw new Error(msg("Font collections (.ttc) contain several fonts and can't be converted to one WOFF. Extract a single font first."));
  if (kind === null) throw new Error(msg("This doesn't look like a TrueType or OpenType font (.ttf or .otf)."));
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const numTables = view.getUint16(4);
  if (numTables === 0 || 12 + numTables * 16 > bytes.length) throw new Error(msg("The font's table directory is damaged."));
  const tables: SfntTable[] = [];
  for (let i = 0; i < numTables; i++) {
    const p = 12 + i * 16;
    const tag = String.fromCharCode(bytes[p], bytes[p + 1], bytes[p + 2], bytes[p + 3]);
    const checksum = view.getUint32(p + 4);
    const offset = view.getUint32(p + 8);
    const length = view.getUint32(p + 12);
    if (offset + length > bytes.length) throw new UiError(msg("The font is truncated: table \"{tag}\" runs past the end of the file."), { tag });
    tables.push({ tag, checksum, data: bytes.subarray(offset, offset + length) });
  }
  return { flavor: view.getUint32(0), tables };
}

/** Encodes a TTF/OTF as WOFF 1.0. */
export async function sfntToWoff(bytes: Uint8Array): Promise<Uint8Array> {
  const { flavor, tables } = parseSfnt(bytes);
  const sorted = [...tables].sort((a, b) => (a.tag < b.tag ? -1 : a.tag > b.tag ? 1 : 0));
  const packed = await Promise.all(
    sorted.map(async (t) => {
      const z = await zlibCompress(t.data);
      return z.length < t.data.length ? z : t.data;
    })
  );
  const headerSize = 44 + 20 * sorted.length;
  let offset = headerSize;
  const offsets = packed.map((p) => {
    const o = offset;
    offset += align4(p.length);
    return o;
  });
  // WOFF length is the total file size; the final table's padding is optional, we keep it (still 4-aligned).
  const total = offset;
  const totalSfntSize = 12 + 16 * sorted.length + sorted.reduce((s, t) => s + align4(t.data.length), 0);
  const out = new Uint8Array(total);
  const v = new DataView(out.buffer);
  out.set([0x77, 0x4f, 0x46, 0x46], 0); // "wOFF"
  v.setUint32(4, flavor);
  v.setUint32(8, total);
  v.setUint16(12, sorted.length);
  v.setUint16(14, 0);
  v.setUint32(16, totalSfntSize);
  v.setUint16(20, 1); // font version: major
  v.setUint16(22, 0); // minor
  // metaOffset/metaLength/metaOrigLength/privOffset/privLength stay 0
  sorted.forEach((t, i) => {
    const p = 44 + i * 20;
    for (let k = 0; k < 4; k++) out[p + k] = t.tag.charCodeAt(k);
    v.setUint32(p + 4, offsets[i]);
    v.setUint32(p + 8, packed[i].length);
    v.setUint32(p + 12, t.data.length);
    v.setUint32(p + 16, t.checksum);
    out.set(packed[i], offsets[i]);
  });
  return out;
}

/** Decodes a WOFF 1.0 file back to its sfnt tables (used to verify output). */
export async function woffToSfnt(bytes: Uint8Array): Promise<Sfnt & { totalSfntSize: number }> {
  if (sniffFont(bytes) !== "woff") throw new Error(msg("Not a WOFF file."));
  const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (v.getUint32(8) !== bytes.length) throw new Error(msg("WOFF length field does not match the file size."));
  const n = v.getUint16(12);
  const tables: SfntTable[] = [];
  for (let i = 0; i < n; i++) {
    const p = 44 + i * 20;
    const tag = String.fromCharCode(bytes[p], bytes[p + 1], bytes[p + 2], bytes[p + 3]);
    const off = v.getUint32(p + 4);
    const comp = v.getUint32(p + 8);
    const orig = v.getUint32(p + 12);
    const raw = bytes.subarray(off, off + comp);
    const data = comp === orig ? raw : await zlibDecompress(raw);
    if (data.length !== orig) throw new UiError(msg("Table {tag} decompressed to the wrong size."), { tag });
    tables.push({ tag, checksum: v.getUint32(p + 16), data });
  }
  return { flavor: v.getUint32(4), tables, totalSfntSize: v.getUint32(16) };
}

/** Reads the font's family and style names from its `name` table (IDs 1 and 2, or 16 and 17). */
export function fontNames(bytes: Uint8Array): { family?: string; style?: string } {
  try {
    const t = parseSfnt(bytes).tables.find((x) => x.tag === "name");
    if (!t) return {};
    const v = new DataView(t.data.buffer, t.data.byteOffset, t.data.byteLength);
    const count = v.getUint16(2);
    const strOff = v.getUint16(4);
    const found: Record<number, string> = {};
    for (let i = 0; i < count; i++) {
      const p = 6 + i * 12;
      const platform = v.getUint16(p);
      const id = v.getUint16(p + 6);
      const len = v.getUint16(p + 8);
      const off = strOff + v.getUint16(p + 10);
      if (found[id] || ![1, 2, 16, 17].includes(id)) continue;
      const raw = t.data.subarray(off, off + len);
      if (platform === 3 || platform === 0) {
        let s = "";
        for (let k = 0; k + 1 < raw.length; k += 2) s += String.fromCharCode((raw[k] << 8) | raw[k + 1]);
        found[id] = s;
      } else if (platform === 1) found[id] = String.fromCharCode(...raw);
    }
    return { family: found[16] ?? found[1], style: found[17] ?? found[2] };
  } catch {
    return {};
  }
}
