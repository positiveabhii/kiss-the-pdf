import {
  decodePDFRawStream,
  PDFArray,
  PDFDict,
  PDFDocument,
  PDFHexString,
  PDFName,
  PDFNumber,
  PDFRawStream,
  PDFRef,
  PDFStream,
  PDFString,
  type PDFObject,
} from "@cantoo/pdf-lib";
import { parseContent, type COp, type CVal } from "@web/features/tools/enhancement/ops/content-parser";
import { pageText, type TextOptions } from "@web/features/tools/convert/ops/pdf-text";

/**
 * Text extraction in plain JavaScript, on top of pdf-lib: no pdf.js, no
 * WebAssembly, no native code, so it runs the same on Android, iOS and in
 * Node tests. (Android's PdfRenderer can't return text, and the website's
 * pdf.js doesn't run in Hermes.)
 *
 * It walks each page's content stream (and nested Form XObjects), tracks the
 * text and graphics state, and turns the shown strings into Unicode with the
 * font's /ToUnicode map, or its /Encoding + /Differences for simple fonts.
 * The result is pdf.js-shaped text items, so the website's own line-building
 * (pdf-text.ts) and search (search.ts) code runs on it unchanged.
 *
 * Limits, reported rather than guessed: scanned pages have no text (OCR is a
 * separate tool), and a few PDFs use fonts with no Unicode information at all
 * (Type0 fonts without /ToUnicode), whose text can't be recovered this way.
 */

export interface TextItem {
  str: string;
  /** Text rendering matrix at the start of the item, in PDF user space. */
  transform: number[];
  width: number;
  height: number;
  hasEOL?: boolean;
}

export interface PageTextResult {
  items: TextItem[];
  /** Glyphs whose font gave no way to map them to Unicode. */
  unmapped: number;
  /** The page's content couldn't be parsed (damaged stream or unsupported filter). */
  failed: boolean;
}

type Matrix = [number, number, number, number, number, number];
const IDENTITY: Matrix = [1, 0, 0, 1, 0, 0];

/** a × b in PDF's row-vector convention (apply a, then b). */
export function mul(a: Matrix, b: Matrix): Matrix {
  return [
    a[0] * b[0] + a[1] * b[2],
    a[0] * b[1] + a[1] * b[3],
    a[2] * b[0] + a[3] * b[2],
    a[2] * b[1] + a[3] * b[3],
    a[4] * b[0] + a[5] * b[2] + b[4],
    a[4] * b[1] + a[5] * b[3] + b[5],
  ];
}

/* ------------------------------------------------------------ encodings */

const CP1252_HIGH: Record<number, number> = {
  0x80: 0x20ac, 0x82: 0x201a, 0x83: 0x0192, 0x84: 0x201e, 0x85: 0x2026, 0x86: 0x2020, 0x87: 0x2021, 0x88: 0x02c6,
  0x89: 0x2030, 0x8a: 0x0160, 0x8b: 0x2039, 0x8c: 0x0152, 0x8e: 0x017d, 0x91: 0x2018, 0x92: 0x2019, 0x93: 0x201c,
  0x94: 0x201d, 0x95: 0x2022, 0x96: 0x2013, 0x97: 0x2014, 0x98: 0x02dc, 0x99: 0x2122, 0x9a: 0x0161, 0x9b: 0x203a,
  0x9c: 0x0153, 0x9e: 0x017e, 0x9f: 0x0178,
};

const STANDARD_HIGH: Record<number, number> = {
  0x27: 0x2019, 0x60: 0x2018, 0xa1: 0xa1, 0xa2: 0xa2, 0xa3: 0xa3, 0xa4: 0x2044, 0xa5: 0xa5, 0xa6: 0x0192, 0xa7: 0xa7,
  0xa8: 0xa4, 0xa9: 0x27, 0xaa: 0x201c, 0xab: 0xab, 0xac: 0x2039, 0xad: 0x203a, 0xae: 0xfb01, 0xaf: 0xfb02,
  0xb1: 0x2013, 0xb2: 0x2020, 0xb3: 0x2021, 0xb4: 0xb7, 0xb6: 0xb6, 0xb7: 0x2022, 0xb8: 0x201a, 0xb9: 0x201e,
  0xba: 0x201d, 0xbb: 0xbb, 0xbc: 0x2026, 0xbd: 0x2030, 0xbf: 0xbf, 0xc1: 0x60, 0xc2: 0xb4, 0xc3: 0x02c6,
  0xc4: 0x02dc, 0xc5: 0xaf, 0xc6: 0x02d8, 0xc7: 0x02d9, 0xc8: 0xa8, 0xca: 0x02da, 0xcb: 0xb8, 0xcd: 0x02dd,
  0xce: 0x02db, 0xcf: 0x02c7, 0xd0: 0x2014, 0xe1: 0xc6, 0xe3: 0xaa, 0xe8: 0x0141, 0xe9: 0xd8, 0xea: 0x0152,
  0xeb: 0xba, 0xf1: 0xe6, 0xf5: 0x0131, 0xf8: 0x0142, 0xf9: 0xf8, 0xfa: 0x0153, 0xfb: 0xdf,
};

// MacRomanEncoding 0x80–0xFF.
const MAC_ROMAN_HIGH =
  "ÄÅÇÉÑÖÜáàâäãåçéèêëíìîïñóòôöõúùûü†°¢£§•¶ß®©™´¨≠ÆØ∞±≤≥¥µ∂∑∏π∫ªºΩæø¿¡¬√ƒ≈∆«»… ÀÃÕŒœ–—“”‘’÷◊ÿŸ⁄€‹›ﬁﬂ‡·‚„‰ÂÊÁËÈÍÎÏÌÓÔÒÚÛÙıˆ˜¯˘˙˚¸˝˛ˇ";

type BaseEncoding = "WinAnsiEncoding" | "MacRomanEncoding" | "StandardEncoding";

function baseCode(code: number, enc: BaseEncoding): string {
  if (enc === "MacRomanEncoding") return code >= 0x80 ? (MAC_ROMAN_HIGH[code - 0x80] ?? "") : String.fromCharCode(code);
  if (enc === "StandardEncoding") {
    const m = STANDARD_HIGH[code];
    if (m !== undefined) return String.fromCharCode(m);
    return code < 0x80 ? String.fromCharCode(code) : "";
  }
  const m = CP1252_HIGH[code];
  return String.fromCharCode(m ?? code);
}

/** Glyph names that don't spell their character (the common part of the Adobe Glyph List). */
const GLYPHS: Record<string, string> = {
  space: " ", exclam: "!", quotedbl: '"', numbersign: "#", dollar: "$", percent: "%", ampersand: "&", quotesingle: "'",
  quoteright: "’", quoteleft: "‘", parenleft: "(", parenright: ")", asterisk: "*", plus: "+", comma: ",",
  hyphen: "-", minus: "−", period: ".", slash: "/", zero: "0", one: "1", two: "2", three: "3", four: "4", five: "5",
  six: "6", seven: "7", eight: "8", nine: "9", colon: ":", semicolon: ";", less: "<", equal: "=", greater: ">",
  question: "?", at: "@", bracketleft: "[", backslash: "\\", bracketright: "]", asciicircum: "^", underscore: "_",
  grave: "`", braceleft: "{", bar: "|", braceright: "}", asciitilde: "~", bullet: "•", endash: "–",
  emdash: "—", ellipsis: "…", quotedblleft: "“", quotedblright: "”", quotesinglbase: "‚",
  quotedblbase: "„", guillemotleft: "«", guillemotright: "»", guilsinglleft: "‹",
  guilsinglright: "›", fi: "fi", fl: "fl", ff: "ff", ffi: "ffi", ffl: "ffl", dagger: "†",
  daggerdbl: "‡", copyright: "©", registered: "®", trademark: "™", degree: "°",
  section: "§", paragraph: "¶", periodcentered: "·", sterling: "£", yen: "¥",
  Euro: "€", euro: "€", cent: "¢", currency: "¤", multiply: "×", divide: "÷",
  plusminus: "±", germandbls: "ß", dotlessi: "ı", nbspace: " ", nonbreakingspace: " ",
  exclamdown: "¡", questiondown: "¿", onehalf: "½", onequarter: "¼", threequarters: "¾",
  rupee: "₹", rupeeindian: "₹", AE: "Æ", ae: "æ", OE: "Œ", oe: "œ", Oslash: "Ø",
  oslash: "ø", Lslash: "Ł", lslash: "ł", Eth: "Ð", eth: "ð", Thorn: "Þ", thorn: "þ",
  florin: "ƒ", perthousand: "‰", fraction: "⁄", ordfeminine: "ª", ordmasculine: "º",
  logicalnot: "¬", mu: "µ", brokenbar: "¦", dieresis: "¨", acute: "´", cedilla: "¸",
  macron: "¯", circumflex: "ˆ", tilde: "˜", caron: "ˇ", ring: "˚", breve: "˘",
};

const ACCENTS: Record<string, string> = {
  acute: "́", grave: "̀", circumflex: "̂", dieresis: "̈", tilde: "̃", ring: "̊",
  cedilla: "̧", caron: "̌", macron: "̄", breve: "̆", ogonek: "̨", dotaccent: "̇",
  hungarumlaut: "̋",
};

export function glyphToUnicode(name: string): string | null {
  const plain = name.split(".")[0].split("_");
  if (plain.length > 1) {
    const parts = plain.map(glyphToUnicode);
    return parts.every((p) => p !== null) ? parts.join("") : null;
  }
  const n = plain[0];
  if (GLYPHS[n] !== undefined) return GLYPHS[n];
  if (/^[A-Za-z]$/.test(n)) return n;
  let m = /^uni([0-9A-Fa-f]{4})+$/.exec(n);
  if (m) {
    let out = "";
    for (let k = 3; k < n.length; k += 4) out += String.fromCharCode(parseInt(n.slice(k, k + 4), 16));
    return out;
  }
  m = /^u([0-9A-Fa-f]{4,6})$/.exec(n);
  if (m) return String.fromCodePoint(parseInt(m[1], 16));
  // Accented Latin letters: "eacute", "Udieresis", "ccedilla"…
  m = /^([A-Za-z])(acute|grave|circumflex|dieresis|tilde|ring|cedilla|caron|macron|breve|ogonek|dotaccent|hungarumlaut)$/.exec(n);
  if (m) {
    const combined = m[1] + ACCENTS[m[2]];
    try {
      return combined.normalize("NFC");
    } catch {
      return combined;
    }
  }
  return null;
}

/* ------------------------------------------------------------- ToUnicode */

function hexToUtf16(hex: string): string {
  if (hex.length <= 2) return hex ? String.fromCharCode(parseInt(hex, 16)) : "";
  let out = "";
  for (let k = 0; k + 4 <= hex.length; k += 4) out += String.fromCharCode(parseInt(hex.slice(k, k + 4), 16));
  return out;
}

export interface ToUnicodeMap {
  map: Map<number, string>;
  /** Byte lengths of codes from begincodespacerange (empty when not given). */
  codeLengths: Set<number>;
}

/** Parses a /ToUnicode CMap (bfchar, bfrange, codespacerange). */
export function parseToUnicode(text: string): ToUnicodeMap {
  const map = new Map<number, string>();
  const codeLengths = new Set<number>();
  const body = text.replace(/%[^\r\n]*/g, "");
  for (const block of body.matchAll(/begincodespacerange([\s\S]*?)endcodespacerange/g)) {
    for (const m of block[1].matchAll(/<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>/g)) codeLengths.add(Math.ceil(m[1].length / 2));
  }
  for (const block of body.matchAll(/beginbfchar([\s\S]*?)endbfchar/g)) {
    for (const m of block[1].matchAll(/<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]*)>/g)) map.set(parseInt(m[1], 16), hexToUtf16(m[2]));
  }
  for (const block of body.matchAll(/beginbfrange([\s\S]*?)endbfrange/g)) {
    for (const m of block[1].matchAll(/<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>\s*(<[0-9A-Fa-f]*>|\[[^\]]*\])/g)) {
      const lo = parseInt(m[1], 16);
      const hi = Math.min(parseInt(m[2], 16), lo + 0xffff);
      const dst = m[3];
      if (dst.startsWith("[")) {
        const list = [...dst.matchAll(/<([0-9A-Fa-f]*)>/g)].map((x) => hexToUtf16(x[1]));
        for (let c = lo; c <= hi && c - lo < list.length; c++) map.set(c, list[c - lo]);
      } else {
        const start = dst.slice(1, -1);
        const base = hexToUtf16(start);
        if (!base) continue;
        const last = base.charCodeAt(base.length - 1);
        for (let c = lo; c <= hi; c++) map.set(c, base.slice(0, -1) + String.fromCharCode(last + (c - lo)));
      }
    }
  }
  return { map, codeLengths };
}

/* ------------------------------------------------------------------ fonts */

interface Glyph {
  text: string;
  /** Advance in text space units per 1 pt of font size (glyph width / 1000). */
  width: number;
  /** Single-byte code 32: word spacing applies. */
  wordSpace: boolean;
  mapped: boolean;
}

interface FontInfo {
  decode(bytes: string): Glyph[];
}

function deref(doc: PDFDocument, o: PDFObject | undefined): PDFObject | undefined {
  return o instanceof PDFRef ? doc.context.lookup(o) : o;
}

function num(o: PDFObject | undefined, fallback = 0): number {
  return o instanceof PDFNumber ? o.asNumber() : fallback;
}

function nameOf(o: PDFObject | undefined): string | undefined {
  return o instanceof PDFName ? o.decodeText() : undefined;
}

export function streamBytes(doc: PDFDocument, o: PDFObject | undefined): Uint8Array | null {
  const s = deref(doc, o);
  if (s instanceof PDFRawStream) return decodePDFRawStream(s).decode();
  if (s instanceof PDFStream) {
    const anyS = s as unknown as { getUnencodedContents?: () => Uint8Array; getContents: () => Uint8Array };
    return anyS.getUnencodedContents ? anyS.getUnencodedContents() : anyS.getContents();
  }
  return null;
}

function latin1String(bytes: Uint8Array): string {
  let s = "";
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return s;
}

const MONO = /courier|mono/i;

function loadFont(doc: PDFDocument, dict: PDFDict): FontInfo {
  const subtype = nameOf(dict.get(PDFName.of("Subtype")));
  let toUnicode: ToUnicodeMap | null = null;
  try {
    const tu = streamBytes(doc, dict.get(PDFName.of("ToUnicode")));
    if (tu) toUnicode = parseToUnicode(latin1String(tu));
  } catch {
    toUnicode = null;
  }
  const baseFont = nameOf(dict.get(PDFName.of("BaseFont"))) ?? "";

  if (subtype === "Type0") {
    const desc = deref(doc, dict.get(PDFName.of("DescendantFonts")));
    const cid = desc instanceof PDFArray ? deref(doc, desc.get(0)) : undefined;
    const widths = new Map<number, number>();
    let dw = 1000;
    if (cid instanceof PDFDict) {
      dw = num(deref(doc, cid.get(PDFName.of("DW"))), 1000);
      const w = deref(doc, cid.get(PDFName.of("W")));
      if (w instanceof PDFArray) {
        const arr = w.asArray().map((x) => deref(doc, x));
        for (let i = 0; i < arr.length; ) {
          const first = num(arr[i]);
          const next = arr[i + 1];
          if (next instanceof PDFArray) {
            next.asArray().forEach((x, k) => widths.set(first + k, num(deref(doc, x))));
            i += 2;
          } else {
            const last = num(next);
            const width = num(arr[i + 2]);
            for (let c = first; c <= last && c - first < 0x10000; c++) widths.set(c, width);
            i += 3;
          }
        }
      }
    }
    const lengths = toUnicode?.codeLengths;
    const oneByte = lengths && lengths.size === 1 && lengths.has(1);
    return {
      decode(bytes) {
        const out: Glyph[] = [];
        const step = oneByte ? 1 : 2;
        for (let i = 0; i + step - 1 < bytes.length; i += step) {
          const code = step === 1 ? bytes.charCodeAt(i) : (bytes.charCodeAt(i) << 8) | bytes.charCodeAt(i + 1);
          const t = toUnicode?.map.get(code);
          out.push({ text: t ?? "", width: (widths.get(code) ?? dw) / 1000, wordSpace: false, mapped: t !== undefined });
        }
        return out;
      },
    };
  }

  // Simple fonts: one byte per code.
  const first = num(deref(doc, dict.get(PDFName.of("FirstChar"))), 0);
  const wArr = deref(doc, dict.get(PDFName.of("Widths")));
  const widths = wArr instanceof PDFArray ? wArr.asArray().map((x) => num(deref(doc, x))) : null;
  let scale = 1;
  if (subtype === "Type3") {
    const fm = deref(doc, dict.get(PDFName.of("FontMatrix")));
    if (fm instanceof PDFArray) scale = num(deref(doc, fm.get(0)), 0.001) * 1000;
  }
  const fallbackWidth = MONO.test(baseFont) ? 600 : 500;

  let base: BaseEncoding = subtype === "Type1" && !/Helvetica|Times|Courier|Arial/i.test(baseFont) ? "StandardEncoding" : "WinAnsiEncoding";
  const differences = new Map<number, string>();
  const enc = deref(doc, dict.get(PDFName.of("Encoding")));
  const encName = nameOf(enc);
  if (encName === "WinAnsiEncoding" || encName === "MacRomanEncoding" || encName === "StandardEncoding") base = encName;
  if (enc instanceof PDFDict) {
    const b = nameOf(enc.get(PDFName.of("BaseEncoding")));
    if (b === "WinAnsiEncoding" || b === "MacRomanEncoding" || b === "StandardEncoding") base = b;
    const diffs = deref(doc, enc.get(PDFName.of("Differences")));
    if (diffs instanceof PDFArray) {
      let code = 0;
      for (const x of diffs.asArray()) {
        const v = deref(doc, x);
        if (v instanceof PDFNumber) code = v.asNumber();
        else if (v instanceof PDFName) differences.set(code++, v.decodeText());
      }
    }
  }
  const symbolic = /Symbol|Dingbats/i.test(baseFont);

  return {
    decode(bytes) {
      const out: Glyph[] = [];
      for (let i = 0; i < bytes.length; i++) {
        const code = bytes.charCodeAt(i);
        let text: string | null | undefined = toUnicode?.map.get(code);
        if (text === undefined) {
          const g = differences.get(code);
          if (g !== undefined) text = glyphToUnicode(g);
          else if (!symbolic) text = baseCode(code, base);
          else text = null;
        }
        const w = widths && code - first >= 0 && code - first < widths.length ? widths[code - first] * scale : fallbackWidth;
        out.push({ text: text ?? "", width: w / 1000, wordSpace: code === 32, mapped: text !== null && text !== undefined });
      }
      return out;
    },
  };
}

/* ---------------------------------------------------------- interpreter */

interface GState {
  ctm: Matrix;
  font: FontInfo | null;
  fontSize: number;
  charSpace: number;
  wordSpace: number;
  hScale: number;
  leading: number;
  rise: number;
}

const n = (v: CVal | undefined) => (v && v.t === "num" ? v.v : 0);

class PageReader {
  items: TextItem[] = [];
  unmapped = 0;
  private fonts = new Map<PDFDict, FontInfo>();

  constructor(private doc: PDFDocument) {}

  private font(resources: PDFDict | undefined, name: string): FontInfo | null {
    const fonts = resources ? deref(this.doc, resources.get(PDFName.of("Font"))) : undefined;
    if (!(fonts instanceof PDFDict)) return null;
    const dict = deref(this.doc, fonts.get(PDFName.of(name)));
    if (!(dict instanceof PDFDict)) return null;
    const cached = this.fonts.get(dict);
    if (cached) return cached;
    const f = loadFont(this.doc, dict);
    this.fonts.set(dict, f);
    return f;
  }

  run(ops: COp[], resources: PDFDict | undefined, start: GState, depth: number) {
    let gs: GState = { ...start };
    const stack: GState[] = [];
    let tm: Matrix = IDENTITY;
    let tlm: Matrix = IDENTITY;

    const show = (bytes: string) => {
      if (!gs.font) return;
      const glyphs = gs.font.decode(bytes);
      if (!glyphs.length) return;
      const trm = mul([gs.fontSize * gs.hScale, 0, 0, gs.fontSize, 0, gs.rise], mul(tm, gs.ctm));
      const m = mul(tm, gs.ctm);
      let str = "";
      let advance = 0;
      for (const g of glyphs) {
        if (g.mapped) str += g.text;
        else this.unmapped++;
        advance += (g.width * gs.fontSize + gs.charSpace + (g.wordSpace ? gs.wordSpace : 0)) * gs.hScale;
      }
      if (str) {
        this.items.push({
          str,
          transform: trm,
          width: advance * Math.hypot(m[0], m[1]),
          height: gs.fontSize * Math.hypot(m[2], m[3]),
        });
      }
      tm = mul([1, 0, 0, 1, advance, 0], tm);
    };
    const nextLine = (tx: number, ty: number) => {
      tlm = mul([1, 0, 0, 1, tx, ty], tlm);
      tm = tlm;
    };

    for (const op of ops) {
      const a = op.operands;
      switch (op.op) {
        case "q":
          stack.push({ ...gs });
          break;
        case "Q":
          gs = stack.pop() ?? gs;
          break;
        case "cm":
          gs.ctm = mul([n(a[0]), n(a[1]), n(a[2]), n(a[3]), n(a[4]), n(a[5])], gs.ctm);
          break;
        case "BT":
          tm = IDENTITY;
          tlm = IDENTITY;
          break;
        case "Tf": {
          const name = a[0]?.t === "name" ? a[0].v : "";
          gs.font = this.font(resources, name);
          gs.fontSize = n(a[1]);
          break;
        }
        case "Tc":
          gs.charSpace = n(a[0]);
          break;
        case "Tw":
          gs.wordSpace = n(a[0]);
          break;
        case "Tz":
          gs.hScale = n(a[0]) / 100;
          break;
        case "TL":
          gs.leading = n(a[0]);
          break;
        case "Ts":
          gs.rise = n(a[0]);
          break;
        case "Td":
          nextLine(n(a[0]), n(a[1]));
          break;
        case "TD":
          gs.leading = -n(a[1]);
          nextLine(n(a[0]), n(a[1]));
          break;
        case "Tm":
          tlm = [n(a[0]), n(a[1]), n(a[2]), n(a[3]), n(a[4]), n(a[5])];
          tm = tlm;
          break;
        case "T*":
          nextLine(0, -gs.leading);
          break;
        case "Tj":
          if (a[0]?.t === "str") show(a[0].v);
          break;
        case "'":
          nextLine(0, -gs.leading);
          if (a[0]?.t === "str") show(a[0].v);
          break;
        case '"':
          gs.wordSpace = n(a[0]);
          gs.charSpace = n(a[1]);
          nextLine(0, -gs.leading);
          if (a[2]?.t === "str") show(a[2].v);
          break;
        case "TJ":
          if (a[0]?.t === "arr") {
            for (const part of a[0].v) {
              if (part.t === "str") show(part.v);
              else if (part.t === "num") {
                const shift = (-part.v / 1000) * gs.fontSize * gs.hScale;
                // A big negative kern (how many PDFs draw a word space) leaves a gap that pageText turns into a space.
                tm = mul([1, 0, 0, 1, shift, 0], tm);
              }
            }
          }
          break;
        case "Do": {
          if (depth > 8 || a[0]?.t !== "name") break;
          const xobjs = resources ? deref(this.doc, resources.get(PDFName.of("XObject"))) : undefined;
          if (!(xobjs instanceof PDFDict)) break;
          const xo = deref(this.doc, xobjs.get(PDFName.of(a[0].v)));
          if (!(xo instanceof PDFStream) || nameOf(xo.dict.get(PDFName.of("Subtype"))) !== "Form") break;
          try {
            const bytes = streamBytes(this.doc, xo);
            if (!bytes) break;
            const mArr = deref(this.doc, xo.dict.get(PDFName.of("Matrix")));
            const fm: Matrix = mArr instanceof PDFArray && mArr.size() === 6 ? (mArr.asArray().map((x) => num(deref(this.doc, x))) as Matrix) : IDENTITY;
            const res = deref(this.doc, xo.dict.get(PDFName.of("Resources")));
            this.run(parseContent(bytes), res instanceof PDFDict ? res : resources, { ...gs, ctm: mul(fm, gs.ctm) }, depth + 1);
          } catch {
            // A broken form XObject loses only its own text.
          }
          break;
        }
      }
    }
  }
}

function pageContentBytes(doc: PDFDocument, contents: PDFObject | undefined): Uint8Array {
  const c = deref(doc, contents);
  const parts: Uint8Array[] = [];
  if (c instanceof PDFArray) {
    for (const x of c.asArray()) {
      const b = streamBytes(doc, x);
      if (b) parts.push(b, new Uint8Array([0x0a]));
    }
  } else {
    const b = streamBytes(doc, c);
    if (b) parts.push(b);
  }
  const len = parts.reduce((s, p) => s + p.length, 0);
  const out = new Uint8Array(len);
  let o = 0;
  for (const p of parts) {
    out.set(p, o);
    o += p.length;
  }
  return out;
}

/** Text items of one page (0-based index). Never throws for a bad page: `failed` says so. */
export function readPageText(doc: PDFDocument, index: number): PageTextResult {
  const page = doc.getPage(index);
  const reader = new PageReader(doc);
  try {
    const node = page.node;
    const res = deref(doc, node.Resources() ?? node.getInheritableAttribute(PDFName.of("Resources")));
    const bytes = pageContentBytes(doc, node.Contents());
    const start: GState = { ctm: IDENTITY, font: null, fontSize: 0, charSpace: 0, wordSpace: 0, hScale: 1, leading: 0, rise: 0 };
    reader.run(parseContent(bytes), res instanceof PDFDict ? res : undefined, start, 0);
    return { items: reader.items, unmapped: reader.unmapped, failed: false };
  } catch {
    return { items: reader.items, unmapped: reader.unmapped, failed: true };
  }
}

/** Opens a PDF for text reading. Wrong/missing password → throws pdf-lib's error. */
export async function loadForText(bytes: Uint8Array, password?: string): Promise<PDFDocument> {
  return PDFDocument.load(bytes, { updateMetadata: false, ...(password ? { password } : {}) });
}

export interface DocumentText {
  /** Text of each page (index 0 = page 1). */
  pages: string[];
  /** 1-based pages with no text at all (usually scans). */
  emptyPages: number[];
  /** 1-based pages where some glyphs couldn't be turned into letters. */
  unmappedPages: number[];
  /** 1-based pages whose content couldn't be read. */
  failedPages: number[];
}

export async function extractDocumentText(
  doc: PDFDocument,
  opts: TextOptions & { pages?: number[] } = { keepLayout: false },
  onProgress?: (done: number, total: number) => void
): Promise<DocumentText> {
  const list = opts.pages ?? Array.from({ length: doc.getPageCount() }, (_, i) => i + 1);
  const out: DocumentText = { pages: [], emptyPages: [], unmappedPages: [], failedPages: [] };
  for (let k = 0; k < list.length; k++) {
    const p = list[k];
    const r = readPageText(doc, p - 1);
    const text = pageText(r.items, opts);
    out.pages.push(text);
    if (!text.trim()) out.emptyPages.push(p);
    if (r.unmapped > 0) out.unmappedPages.push(p);
    if (r.failed) out.failedPages.push(p);
    onProgress?.(k + 1, list.length);
    // Let the UI breathe on long documents.
    if (k % 5 === 4) await new Promise((res) => setTimeout(res, 0));
  }
  return out;
}

/** Formats extracted pages into one .txt body (with optional page separators). */
export function joinPages(text: DocumentText, pageNumbers: number[], separators: boolean): string {
  const parts: string[] = [];
  text.pages.forEach((t, i) => {
    if (separators) parts.push(`----- Page ${pageNumbers[i]} -----\n${t}`);
    else if (t) parts.push(t);
  });
  return parts.join("\n\n").replace(/\n{4,}/g, "\n\n\n") + "\n";
}

export function textOfPdfString(o: PDFObject | undefined): string | undefined {
  if (o instanceof PDFString || o instanceof PDFHexString) return o.decodeText();
  return undefined;
}
