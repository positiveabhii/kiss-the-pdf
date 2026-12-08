/**
 * Minimal font file reader for the font viewer: detects the format and reads
 * names (name table), metrics (head/maxp/OS/2/post), variable axes (fvar) and
 * the supported characters (cmap) from TTF, OTF, TTC and WOFF files.
 * WOFF2 needs a Brotli decoder plus glyph-table transforms, which browsers
 * don't expose, so only its format is reported (the font still previews).
 */

export type FontFormat = "TrueType" | "OpenType (CFF)" | "TrueType Collection" | "WOFF" | "WOFF2" | "Unknown";

export type FontAxis = { tag: string; min: number; default: number; max: number; name?: string };

export type FontMeta = {
  format: FontFormat;
  /** False for WOFF2 / unknown: only `format` is filled. */
  parsed: boolean;
  names: Partial<Record<"copyright" | "family" | "subfamily" | "fullName" | "version" | "postscript" | "manufacturer" | "designer" | "description" | "license" | "typoFamily" | "typoSubfamily", string>>;
  unitsPerEm?: number;
  glyphCount?: number;
  weightClass?: number;
  italicAngle?: number;
  monospace?: boolean;
  axes: FontAxis[];
  /** Unicode code points with a glyph, ascending. */
  codepoints: number[];
  tables: string[];
};

const NAME_IDS: Record<number, keyof FontMeta["names"]> = {
  0: "copyright",
  1: "family",
  2: "subfamily",
  4: "fullName",
  5: "version",
  6: "postscript",
  8: "manufacturer",
  9: "designer",
  10: "description",
  13: "license",
  16: "typoFamily",
  17: "typoSubfamily",
};

const tag = (v: DataView, o: number) => String.fromCharCode(v.getUint8(o), v.getUint8(o + 1), v.getUint8(o + 2), v.getUint8(o + 3));

export function detectFormat(buf: ArrayBuffer): FontFormat {
  if (buf.byteLength < 12) return "Unknown";
  const v = new DataView(buf);
  const t = tag(v, 0);
  if (t === "wOFF") return "WOFF";
  if (t === "wOF2") return "WOFF2";
  if (t === "ttcf") return "TrueType Collection";
  if (t === "OTTO") return "OpenType (CFF)";
  if (v.getUint32(0) === 0x00010000 || t === "true") return "TrueType";
  return "Unknown";
}

async function inflate(bytes: Uint8Array): Promise<Uint8Array> {
  if (typeof DecompressionStream === "undefined") throw new Error("This browser can't decompress WOFF tables.");
  const stream = new Blob([bytes as BlobPart]).stream().pipeThrough(new DecompressionStream("deflate"));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

/** Table tag → its bytes (decompressed for WOFF). */
async function readTables(buf: ArrayBuffer, format: FontFormat): Promise<Map<string, DataView>> {
  const v = new DataView(buf);
  const out = new Map<string, DataView>();
  if (format === "WOFF") {
    const n = v.getUint16(12);
    for (let i = 0; i < n; i++) {
      const r = 44 + i * 20;
      const t = tag(v, r);
      const offset = v.getUint32(r + 4);
      const comp = v.getUint32(r + 8);
      const orig = v.getUint32(r + 12);
      if (offset + comp > buf.byteLength) continue;
      const raw = new Uint8Array(buf, offset, comp);
      const bytes = comp < orig ? await inflate(raw) : raw;
      out.set(t, new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength));
    }
    return out;
  }
  const start = format === "TrueType Collection" ? v.getUint32(12) : 0;
  const n = v.getUint16(start + 4);
  for (let i = 0; i < n; i++) {
    const r = start + 12 + i * 16;
    const offset = v.getUint32(r + 8);
    const length = v.getUint32(r + 12);
    if (offset + length > buf.byteLength) continue;
    out.set(tag(v, r), new DataView(buf, offset, length));
  }
  return out;
}

function utf16be(v: DataView, o: number, len: number): string {
  let s = "";
  for (let i = 0; i + 1 < len; i += 2) s += String.fromCharCode(v.getUint16(o + i));
  return s;
}

function latin1(v: DataView, o: number, len: number): string {
  let s = "";
  for (let i = 0; i < len; i++) s += String.fromCharCode(v.getUint8(o + i));
  return s;
}

function readNames(v: DataView): { names: FontMeta["names"]; byId: Map<number, string> } {
  const count = v.getUint16(2);
  const strings = v.getUint16(4);
  const best = new Map<number, { score: number; text: string }>();
  for (let i = 0; i < count; i++) {
    const r = 6 + i * 12;
    if (r + 12 > v.byteLength) break;
    const platform = v.getUint16(r);
    const encoding = v.getUint16(r + 2);
    const lang = v.getUint16(r + 4);
    const id = v.getUint16(r + 6);
    const len = v.getUint16(r + 8);
    const off = strings + v.getUint16(r + 10);
    if (off + len > v.byteLength) continue;
    let score = 0;
    let text: string;
    if (platform === 3 || platform === 0) {
      text = utf16be(v, off, len);
      score = platform === 3 && lang === 0x409 ? 3 : platform === 3 ? 2 : 1;
      if (platform === 3 && encoding === 0) score -= 0.5; // symbol encoding
    } else if (platform === 1 && encoding === 0) {
      text = latin1(v, off, len);
      score = lang === 0 ? 1.5 : 0.5;
    } else continue;
    const prev = best.get(id);
    if (!prev || score > prev.score) best.set(id, { score, text: text.trim() });
  }
  const names: FontMeta["names"] = {};
  const byId = new Map<number, string>();
  for (const [id, { text }] of best) {
    byId.set(id, text);
    const key = NAME_IDS[id];
    if (key && text) names[key] = text;
  }
  return { names, byId };
}

/** Code points with a non-zero glyph from the best Unicode cmap subtable. */
export function readCmap(v: DataView, limit = 70000): number[] {
  const n = v.getUint16(2);
  const subs: { platform: number; encoding: number; offset: number; format: number }[] = [];
  for (let i = 0; i < n; i++) {
    const r = 4 + i * 8;
    const offset = v.getUint32(r + 4);
    if (offset + 2 > v.byteLength) continue;
    subs.push({ platform: v.getUint16(r), encoding: v.getUint16(r + 2), offset, format: v.getUint16(offset) });
  }
  const unicode = (s: (typeof subs)[number]) => s.platform === 0 || (s.platform === 3 && (s.encoding === 1 || s.encoding === 10 || s.encoding === 0));
  const pick = subs.find((s) => unicode(s) && s.format === 12) ?? subs.find((s) => unicode(s) && s.format === 4);
  if (!pick) return [];
  const set = new Set<number>();
  const o = pick.offset;
  if (pick.format === 12) {
    const groups = v.getUint32(o + 12);
    for (let g = 0; g < groups && set.size < limit; g++) {
      const r = o + 16 + g * 12;
      if (r + 12 > v.byteLength) break;
      const start = v.getUint32(r);
      const end = v.getUint32(r + 4);
      const glyph = v.getUint32(r + 8);
      for (let c = start; c <= end && set.size < limit; c++) if (glyph + (c - start) !== 0) set.add(c);
    }
  } else {
    const segX2 = v.getUint16(o + 6);
    const ends = o + 14;
    const starts = ends + segX2 + 2;
    const deltas = starts + segX2;
    const ranges = deltas + segX2;
    for (let i = 0; i < segX2 / 2; i++) {
      const end = v.getUint16(ends + i * 2);
      const start = v.getUint16(starts + i * 2);
      const delta = v.getInt16(deltas + i * 2);
      const rangeOff = v.getUint16(ranges + i * 2);
      for (let c = start; c <= end && c !== 0xffff && set.size < limit; c++) {
        let glyph: number;
        if (rangeOff === 0) glyph = (c + delta) & 0xffff;
        else {
          const at = ranges + i * 2 + rangeOff + (c - start) * 2;
          if (at + 2 > v.byteLength) continue;
          glyph = v.getUint16(at);
          if (glyph !== 0) glyph = (glyph + delta) & 0xffff;
        }
        if (glyph !== 0) set.add(c);
      }
    }
  }
  return [...set].sort((a, b) => a - b);
}

export async function readFontMeta(buf: ArrayBuffer): Promise<FontMeta> {
  const format = detectFormat(buf);
  const meta: FontMeta = { format, parsed: false, names: {}, axes: [], codepoints: [], tables: [] };
  if (format === "WOFF2" || format === "Unknown") return meta;
  const tables = await readTables(buf, format);
  meta.tables = [...tables.keys()].sort();
  const safe = <T,>(fn: () => T): T | undefined => {
    try {
      return fn();
    } catch {
      return undefined;
    }
  };
  let byId = new Map<number, string>();
  const name = tables.get("name");
  if (name) {
    const r = safe(() => readNames(name));
    if (r) {
      meta.names = r.names;
      byId = r.byId;
    }
  }
  const head = tables.get("head");
  if (head) meta.unitsPerEm = safe(() => head.getUint16(18));
  const maxp = tables.get("maxp");
  if (maxp) meta.glyphCount = safe(() => maxp.getUint16(4));
  const os2 = tables.get("OS/2");
  if (os2) meta.weightClass = safe(() => os2.getUint16(4));
  const post = tables.get("post");
  if (post) {
    meta.italicAngle = safe(() => post.getInt32(4) / 65536);
    meta.monospace = safe(() => post.getUint32(12) !== 0);
  }
  const fvar = tables.get("fvar");
  if (fvar) {
    meta.axes =
      safe(() => {
        const at = fvar.getUint16(4);
        const count = fvar.getUint16(8);
        const size = fvar.getUint16(10);
        return Array.from({ length: count }, (_, i) => {
          const r = at + i * size;
          return {
            tag: tag(fvar, r),
            min: fvar.getInt32(r + 4) / 65536,
            default: fvar.getInt32(r + 8) / 65536,
            max: fvar.getInt32(r + 12) / 65536,
            name: byId.get(fvar.getUint16(r + 18)),
          };
        });
      }) ?? [];
  }
  const cmap = tables.get("cmap");
  if (cmap) meta.codepoints = safe(() => readCmap(cmap)) ?? [];
  meta.parsed = true;
  return meta;
}

/** Unicode block names for grouping the glyph grid (common ranges only). */
export const BLOCKS: [number, number, string][] = [
  [0x0000, 0x007f, "Basic Latin"],
  [0x0080, 0x00ff, "Latin-1 Supplement"],
  [0x0100, 0x024f, "Latin Extended"],
  [0x0250, 0x02ff, "IPA & Spacing Modifiers"],
  [0x0300, 0x036f, "Combining Marks"],
  [0x0370, 0x03ff, "Greek"],
  [0x0400, 0x052f, "Cyrillic"],
  [0x0590, 0x05ff, "Hebrew"],
  [0x0600, 0x06ff, "Arabic"],
  [0x0900, 0x097f, "Devanagari"],
  [0x0980, 0x0dff, "Other Indic"],
  [0x0e00, 0x0e7f, "Thai"],
  [0x1e00, 0x1eff, "Latin Extended Additional"],
  [0x2000, 0x206f, "Punctuation"],
  [0x20a0, 0x20cf, "Currency"],
  [0x2100, 0x214f, "Letterlike"],
  [0x2150, 0x218f, "Number Forms"],
  [0x2190, 0x21ff, "Arrows"],
  [0x2200, 0x22ff, "Math Operators"],
  [0x2300, 0x23ff, "Technical"],
  [0x2500, 0x259f, "Box Drawing"],
  [0x25a0, 0x25ff, "Geometric Shapes"],
  [0x2600, 0x27bf, "Symbols & Dingbats"],
  [0x3000, 0x9fff, "CJK"],
  [0xac00, 0xd7af, "Hangul"],
  [0xe000, 0xf8ff, "Private Use"],
  [0xfb00, 0xfb4f, "Ligatures"],
  [0x1f300, 0x1faff, "Emoji & Pictographs"],
];

export function blockOf(cp: number): string {
  for (const [a, b, n] of BLOCKS) if (cp >= a && cp <= b) return n;
  return "Other";
}

/** Combining marks and controls render oddly alone; the grid skips them. */
export const isPrintable = (cp: number) => !(cp < 0x20 || (cp >= 0x7f && cp < 0xa0) || (cp >= 0x300 && cp <= 0x36f) || cp === 0xad);
