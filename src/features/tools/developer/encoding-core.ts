import { msg } from "@/i18n/msg";
import { UiError } from "./ui-error";

/**
 * Pure encoding logic for the Developer "encoders" tools: Base64 (RFC 4648),
 * data URLs, file-type sniffing, percent-encoding, HTML entities and the
 * shared text ⇄ hex / binary / decimal / octal engine. No DOM access, so
 * everything here is unit-tested in node.
 */

const enc = new TextEncoder();

export function utf8Bytes(text: string): Uint8Array {
  return enc.encode(text);
}

/** Decodes UTF-8; `valid` is false when replacement characters had to be inserted. */
export function utf8Text(bytes: Uint8Array): { text: string; valid: boolean } {
  try {
    return { text: new TextDecoder("utf-8", { fatal: true }).decode(bytes), valid: true };
  } catch {
    return { text: new TextDecoder("utf-8").decode(bytes), valid: false };
  }
}

/* ------------------------------------------------------------------ Base64 */

const B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
const B64URL = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";

export type Base64Options = {
  /** RFC 4648 §5 alphabet (- and _ instead of + and /). */
  urlSafe?: boolean;
  /** Keep the trailing = padding (default true). */
  padding?: boolean;
  /** Insert a line break every N characters (76 for MIME, 64 for PEM). 0 = none. */
  wrap?: number;
};

export function bytesToBase64(bytes: Uint8Array, o: Base64Options = {}): string {
  const alphabet = o.urlSafe ? B64URL : B64;
  const parts: string[] = [];
  let chunk = "";
  const n = bytes.length;
  for (let i = 0; i < n; i += 3) {
    const a = bytes[i];
    const b = i + 1 < n ? bytes[i + 1] : 0;
    const c = i + 2 < n ? bytes[i + 2] : 0;
    const triple = (a << 16) | (b << 8) | c;
    chunk += alphabet[(triple >> 18) & 63] + alphabet[(triple >> 12) & 63];
    chunk += i + 1 < n ? alphabet[(triple >> 6) & 63] : "=";
    chunk += i + 2 < n ? alphabet[triple & 63] : "=";
    if (chunk.length >= 8192) {
      parts.push(chunk);
      chunk = "";
    }
  }
  parts.push(chunk);
  let out = parts.join("");
  if (o.padding === false) out = out.replace(/=+$/, "");
  if (o.wrap && o.wrap > 0) {
    const lines: string[] = [];
    for (let i = 0; i < out.length; i += o.wrap) lines.push(out.slice(i, i + o.wrap));
    out = lines.join("\n");
  }
  return out;
}

const B64_LOOKUP = (() => {
  const t = new Int16Array(128).fill(-1);
  for (let i = 0; i < 64; i++) t[B64.charCodeAt(i)] = i;
  t["-".charCodeAt(0)] = 62;
  t["_".charCodeAt(0)] = 63;
  return t;
})();

/**
 * Decodes standard or URL-safe Base64. Whitespace and line breaks are ignored,
 * padding is optional. Throws an actionable error for anything else.
 */
export function base64ToBytes(input: string): Uint8Array {
  const clean = input.replace(/[\s]+/g, "");
  let end = clean.length;
  let pad = 0;
  while (end > 0 && clean[end - 1] === "=") {
    end--;
    pad++;
  }
  if (pad > 2) throw new Error(msg("Too much padding: Base64 ends with at most two = signs."));
  const body = clean.slice(0, end);
  for (let i = 0; i < body.length; i++) {
    const code = body.charCodeAt(i);
    if (code >= 128 || B64_LOOKUP[code] < 0) {
      if (body[i] === "=") throw new UiError(msg("Not valid Base64: character = (padding in the middle) at position {position}. Base64 uses only A–Z, a–z, 0–9, + and / (or - and _ in the URL-safe variant)."), { position: String(i + 1) });
      throw new UiError(msg("Not valid Base64: character \"{char}\" at position {position}. Base64 uses only A–Z, a–z, 0–9, + and / (or - and _ in the URL-safe variant)."), { char: body[i], position: String(i + 1) });
    }
  }
  if (body.length % 4 === 1) throw new Error(msg("Not valid Base64: the length is off by one character, so the data is probably truncated or has a stray character."));
  if (pad && (body.length + pad) % 4 !== 0) throw new Error(msg("Not valid Base64: the = padding doesn't match the length. Remove the padding or check the data was copied completely."));
  const outLen = Math.floor((body.length * 3) / 4);
  const out = new Uint8Array(outLen);
  let o = 0;
  for (let i = 0; i < body.length; i += 4) {
    const a = B64_LOOKUP[body.charCodeAt(i)];
    const b = B64_LOOKUP[body.charCodeAt(i + 1)];
    const c = i + 2 < body.length ? B64_LOOKUP[body.charCodeAt(i + 2)] : 0;
    const d = i + 3 < body.length ? B64_LOOKUP[body.charCodeAt(i + 3)] : 0;
    const triple = (a << 18) | (b << 12) | (c << 6) | d;
    if (o < outLen) out[o++] = (triple >> 16) & 255;
    if (o < outLen) out[o++] = (triple >> 8) & 255;
    if (o < outLen) out[o++] = triple & 255;
  }
  return out;
}

export function textToBase64(text: string, o: Base64Options = {}): string {
  return bytesToBase64(utf8Bytes(text), o);
}

/* --------------------------------------------------------------- Data URLs */

export type DataUrl = { mime: string; params: string[]; base64: boolean; data: string };

/** Splits `data:[<mime>][;params][;base64],<data>`. Returns null when the input isn't a data URL. */
export function parseDataUrl(input: string): DataUrl | null {
  const m = /^\s*data:([^,]*),([\s\S]*)$/i.exec(input);
  if (!m) return null;
  const meta = m[1].split(";").map((s) => s.trim()).filter(Boolean);
  const base64 = meta.length > 0 && meta[meta.length - 1].toLowerCase() === "base64";
  if (base64) meta.pop();
  const mime = meta[0] && meta[0].includes("/") ? meta.shift()!.toLowerCase() : "text/plain";
  return { mime, params: meta, base64, data: m[2].trim() };
}

/** Bytes of a data URL's payload (Base64 or percent-encoded). */
export function dataUrlBytes(d: DataUrl): Uint8Array {
  return d.base64 ? base64ToBytes(d.data) : percentDecodeBytes(d.data, false);
}

export function toDataUrl(base64: string, mime: string): string {
  return `data:${mime};base64,${base64.replace(/\s+/g, "")}`;
}

/* ----------------------------------------------------- File type sniffing */

export type FileType = { mime: string; ext: string; label: string };

const startsWith = (b: Uint8Array, sig: number[], offset = 0) => sig.every((v, i) => b[offset + i] === v);
const ascii = (b: Uint8Array, from: number, len: number) => String.fromCharCode(...b.subarray(from, from + len));

/** Identifies common formats from their leading "magic" bytes. */
export function sniffFileType(b: Uint8Array): FileType | null {
  if (startsWith(b, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return { mime: "image/png", ext: "png", label: msg("PNG image") };
  if (startsWith(b, [0xff, 0xd8, 0xff])) return { mime: "image/jpeg", ext: "jpg", label: msg("JPEG image") };
  if (ascii(b, 0, 6) === "GIF87a" || ascii(b, 0, 6) === "GIF89a") return { mime: "image/gif", ext: "gif", label: msg("GIF image") };
  if (ascii(b, 0, 4) === "RIFF" && ascii(b, 8, 4) === "WEBP") return { mime: "image/webp", ext: "webp", label: msg("WebP image") };
  if (ascii(b, 0, 4) === "RIFF" && ascii(b, 8, 4) === "WAVE") return { mime: "audio/wav", ext: "wav", label: msg("WAV audio") };
  if (ascii(b, 0, 2) === "BM" && b.length > 14) return { mime: "image/bmp", ext: "bmp", label: msg("BMP image") };
  if (startsWith(b, [0x00, 0x00, 0x01, 0x00])) return { mime: "image/x-icon", ext: "ico", label: msg("ICO icon") };
  if (startsWith(b, [0x49, 0x49, 0x2a, 0x00]) || startsWith(b, [0x4d, 0x4d, 0x00, 0x2a])) return { mime: "image/tiff", ext: "tif", label: msg("TIFF image") };
  if (ascii(b, 4, 4) === "ftyp") {
    const brand = ascii(b, 8, 4);
    if (brand === "avif" || brand === "avis") return { mime: "image/avif", ext: "avif", label: msg("AVIF image") };
    if (/^hei[cx]|^mif1|^msf1/.test(brand)) return { mime: "image/heic", ext: "heic", label: msg("HEIC image") };
    if (/^qt/.test(brand)) return { mime: "video/quicktime", ext: "mov", label: msg("QuickTime video") };
    return { mime: "video/mp4", ext: "mp4", label: msg("MP4 media") };
  }
  if (ascii(b, 0, 5) === "%PDF-") return { mime: "application/pdf", ext: "pdf", label: msg("PDF document") };
  if (startsWith(b, [0x50, 0x4b, 0x03, 0x04])) return { mime: "application/zip", ext: "zip", label: msg("ZIP archive (or DOCX/XLSX)") };
  if (startsWith(b, [0x1f, 0x8b])) return { mime: "application/gzip", ext: "gz", label: msg("Gzip archive") };
  if (ascii(b, 0, 3) === "ID3" || startsWith(b, [0xff, 0xfb])) return { mime: "audio/mpeg", ext: "mp3", label: msg("MP3 audio") };
  if (ascii(b, 0, 4) === "OggS") return { mime: "audio/ogg", ext: "ogg", label: msg("Ogg media") };
  if (ascii(b, 0, 4) === "wOFF") return { mime: "font/woff", ext: "woff", label: msg("WOFF font") };
  if (ascii(b, 0, 4) === "wOF2") return { mime: "font/woff2", ext: "woff2", label: msg("WOFF2 font") };
  // Text formats: look at the first non-blank characters.
  const head = utf8Text(b.subarray(0, 512)).text.replace(/^\uFEFF/, "").trimStart().slice(0, 256).toLowerCase();
  if (head.startsWith("<svg") || (head.startsWith("<?xml") && head.includes("<svg"))) return { mime: "image/svg+xml", ext: "svg", label: msg("SVG image") };
  if (head.startsWith("<!doctype html") || head.startsWith("<html")) return { mime: "text/html", ext: "html", label: msg("HTML document") };
  if (head.startsWith("<?xml")) return { mime: "application/xml", ext: "xml", label: msg("XML document") };
  if ((head.startsWith("{") || head.startsWith("[")) && utf8Text(b).valid) {
    try {
      JSON.parse(utf8Text(b).text);
      return { mime: "application/json", ext: "json", label: "JSON" };
    } catch {
      /* not JSON */
    }
  }
  return null;
}

export function isImageMime(mime: string): boolean {
  return /^image\/(png|jpeg|gif|webp|bmp|x-icon|vnd\.microsoft\.icon|svg\+xml|avif)$/.test(mime);
}

/* ------------------------------------------------------- Percent-encoding */

export type UrlMode = "component" | "uri" | "form";

/**
 * - component: encodeURIComponent (for a single query value or path segment)
 * - uri: encodeURI (a whole URL; keeps : / ? # & = intact)
 * - form: application/x-www-form-urlencoded (space → +, also encodes ! ' ( ) ~)
 */
export function urlEncode(text: string, mode: UrlMode): string {
  try {
    if (mode === "uri") return encodeURI(text);
    const c = encodeURIComponent(text);
    if (mode === "component") return c;
    return c.replace(/[!'()~]/g, (ch) => "%" + ch.charCodeAt(0).toString(16).toUpperCase()).replace(/%20/g, "+");
  } catch {
    throw new Error(msg("The text contains an unpaired surrogate (half of an emoji), which can't be encoded as UTF-8. Remove the broken character and try again."));
  }
}

/** Percent-decodes to bytes, failing with the exact position of a malformed escape. */
export function percentDecodeBytes(text: string, plusAsSpace: boolean): Uint8Array {
  const out: number[] = [];
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === "%") {
      const hex = text.slice(i + 1, i + 3);
      if (!/^[0-9a-fA-F]{2}$/.test(hex)) {
        throw new UiError(msg("Malformed escape at position {position}: \"%\" must be followed by two hex digits, found \"%{hex}\". A literal percent sign is written %25."), { position: String(i + 1), hex });
      }
      out.push(parseInt(hex, 16));
      i += 2;
    } else if (ch === "+" && plusAsSpace) {
      out.push(0x20);
    } else {
      const cp = text.codePointAt(i)!;
      if (cp > 0xffff) i++;
      for (const b of utf8Bytes(String.fromCodePoint(cp))) out.push(b);
    }
  }
  return Uint8Array.from(out);
}

/** Decodes percent-encoding. `uri` mode leaves reserved escapes (%2F, %3F…) intact like decodeURI. */
export function urlDecode(text: string, mode: UrlMode): string {
  if (mode === "uri") {
    percentDecodeBytes(text, false); // validates and gives a precise error
    try {
      return decodeURI(text);
    } catch {
      throw new Error(msg("The escapes don't form valid UTF-8 text. The data may be in another encoding (such as Latin-1) or cut in the middle of a character."));
    }
  }
  const bytes = percentDecodeBytes(text, mode === "form");
  const { text: out, valid } = utf8Text(bytes);
  if (!valid) throw new Error(msg("The escapes don't form valid UTF-8 text. The data may be in another encoding (such as Latin-1) or cut in the middle of a character."));
  return out;
}

/** True when the text still contains percent escapes (likely encoded twice). */
export function looksPercentEncoded(text: string): boolean {
  return /%[0-9a-fA-F]{2}/.test(text);
}

export type UrlPart = { part: string; value: string };

/** Breaks an absolute URL into parts and decoded query parameters, or returns null. */
export function urlBreakdown(text: string): { parts: UrlPart[]; params: [string, string][] } | null {
  const t = text.trim();
  if (!/^[a-z][a-z0-9+.-]*:\/\/\S+$/i.test(t)) return null;
  let u: URL;
  try {
    u = new URL(t);
  } catch {
    return null;
  }
  const parts: UrlPart[] = [
    { part: "Protocol", value: u.protocol },
    { part: "Host", value: u.hostname },
  ];
  if (u.port) parts.push({ part: "Port", value: u.port });
  if (u.username) parts.push({ part: "User", value: u.username });
  parts.push({ part: "Path", value: safeDecode(u.pathname) });
  if (u.hash) parts.push({ part: "Fragment", value: safeDecode(u.hash) });
  return { parts, params: [...u.searchParams.entries()] };
}

function safeDecode(s: string) {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
}

/* ----------------------------------------------------------- HTML entities */

/** Named character references: the HTML 4 set plus the common HTML5 additions. */
export const NAMED_ENTITIES: Record<string, number> = (() => {
  const map: Record<string, number> = {
    quot: 34, amp: 38, apos: 39, lt: 60, gt: 62,
    Tab: 9, NewLine: 10, excl: 33, num: 35, dollar: 36, percnt: 37, lpar: 40, rpar: 41, ast: 42, plus: 43, comma: 44,
    period: 46, sol: 47, colon: 58, semi: 59, equals: 61, quest: 63, commat: 64, lsqb: 91, lbrack: 91, bsol: 92,
    rsqb: 93, rbrack: 93, Hat: 94, lowbar: 95, grave: 96, lcub: 123, lbrace: 123, verbar: 124, vert: 124, rcub: 125, rbrace: 125,
    OElig: 338, oelig: 339, Scaron: 352, scaron: 353, Yuml: 376, fnof: 402, circ: 710, tilde: 732,
    thetasym: 977, upsih: 978, piv: 982,
    ensp: 8194, emsp: 8195, thinsp: 8201, zwnj: 8204, zwj: 8205, lrm: 8206, rlm: 8207, ndash: 8211, mdash: 8212,
    lsquo: 8216, rsquo: 8217, sbquo: 8218, ldquo: 8220, rdquo: 8221, bdquo: 8222, dagger: 8224, Dagger: 8225,
    bull: 8226, hellip: 8230, permil: 8240, prime: 8242, Prime: 8243, lsaquo: 8249, rsaquo: 8250, oline: 8254,
    frasl: 8260, euro: 8364, image: 8465, weierp: 8472, real: 8476, trade: 8482, alefsym: 8501,
    larr: 8592, uarr: 8593, rarr: 8594, darr: 8595, harr: 8596, crarr: 8629, lArr: 8656, uArr: 8657, rArr: 8658,
    dArr: 8659, hArr: 8660, forall: 8704, part: 8706, exist: 8707, empty: 8709, nabla: 8711, isin: 8712,
    notin: 8713, ni: 8715, prod: 8719, sum: 8721, minus: 8722, lowast: 8727, radic: 8730, prop: 8733, infin: 8734,
    ang: 8736, and: 8743, or: 8744, cap: 8745, cup: 8746, int: 8747, there4: 8756, sim: 8764, cong: 8773,
    asymp: 8776, ne: 8800, equiv: 8801, le: 8804, ge: 8805, sub: 8834, sup: 8835, nsub: 8836, sube: 8838,
    supe: 8839, oplus: 8853, otimes: 8855, perp: 8869, sdot: 8901, lceil: 8968, rceil: 8969, lfloor: 8970,
    rfloor: 8971, lang: 10216, rang: 10217, loz: 9674, spades: 9824, clubs: 9827, hearts: 9829, diams: 9830,
    starf: 9733, star: 9734, check: 10003, cross: 10007,
  };
  const latin1 =
    "nbsp iexcl cent pound curren yen brvbar sect uml copy ordf laquo not shy reg macr deg plusmn sup2 sup3 acute micro para middot cedil sup1 ordm raquo frac14 frac12 frac34 iquest Agrave Aacute Acirc Atilde Auml Aring AElig Ccedil Egrave Eacute Ecirc Euml Igrave Iacute Icirc Iuml ETH Ntilde Ograve Oacute Ocirc Otilde Ouml times Oslash Ugrave Uacute Ucirc Uuml Yacute THORN szlig agrave aacute acirc atilde auml aring aelig ccedil egrave eacute ecirc euml igrave iacute icirc iuml eth ntilde ograve oacute ocirc otilde ouml divide oslash ugrave uacute ucirc uuml yacute thorn yuml".split(" ");
  latin1.forEach((n, i) => (map[n] = 160 + i));
  const greek = "Alpha Beta Gamma Delta Epsilon Zeta Eta Theta Iota Kappa Lambda Mu Nu Xi Omicron Pi Rho _ Sigma Tau Upsilon Phi Chi Psi Omega".split(" ");
  greek.forEach((n, i) => {
    if (n === "_") return;
    map[n] = 913 + i;
    map[n.toLowerCase()] = 945 + i;
  });
  map.sigmaf = 962;
  return map;
})();

/** Code point → preferred name (first spelling wins; ASCII punctuation aliases are skipped). */
const ENTITY_NAME: Map<number, string> = (() => {
  const m = new Map<number, string>();
  const asciiAliases = new Set(["Tab", "NewLine", "excl", "num", "dollar", "percnt", "lpar", "rpar", "ast", "plus", "comma", "period", "sol", "colon", "semi", "equals", "quest", "commat", "lsqb", "lbrack", "bsol", "rsqb", "rbrack", "Hat", "lowbar", "grave", "lcub", "lbrace", "verbar", "vert", "rcub", "rbrace", "apos"]);
  for (const [name, cp] of Object.entries(NAMED_ENTITIES)) if (!asciiAliases.has(name) && !m.has(cp)) m.set(cp, name);
  return m;
})();

export type EntityFormat = "named" | "decimal" | "hex";
export type EntityScope = "special" | "nonascii" | "all";

/**
 * Escapes text for HTML.
 * - special: only & < > " ' (enough for element content and quoted attributes)
 * - nonascii: those five plus every character outside printable ASCII
 * - all: every character except spaces and line breaks (obfuscation, e.g. e-mail addresses)
 * Named format falls back to a numeric reference when a character has no name.
 */
export function htmlEncode(text: string, scope: EntityScope, format: EntityFormat): string {
  let out = "";
  for (const ch of text) {
    const cp = ch.codePointAt(0)!;
    const special = cp === 38 || cp === 60 || cp === 62 || cp === 34 || cp === 39;
    const encode =
      special ||
      (scope === "nonascii" && cp > 126) ||
      (scope === "all" && ch !== " " && ch !== "\n" && ch !== "\r" && ch !== "\t");
    if (!encode) {
      out += ch;
      continue;
    }
    if (format === "named" && ENTITY_NAME.has(cp)) out += `&${ENTITY_NAME.get(cp)};`;
    else if (format === "hex" || (format === "named" && cp === 39)) out += `&#x${cp.toString(16).toUpperCase()};`;
    else out += `&#${cp};`;
  }
  return out;
}

/** Decodes named, decimal and hex character references. Unknown names are left untouched and counted. */
export function htmlDecode(text: string): { text: string; unknown: string[] } {
  const unknown: string[] = [];
  const out = text.replace(/&(#[xX][0-9a-fA-F]+|#[0-9]+|[A-Za-z][A-Za-z0-9]*);/g, (m, body: string) => {
    if (body[0] === "#") {
      const cp = body[1] === "x" || body[1] === "X" ? parseInt(body.slice(2), 16) : parseInt(body.slice(1), 10);
      // HTML maps invalid/zero/surrogate references to U+FFFD.
      if (!Number.isFinite(cp) || cp === 0 || cp > 0x10ffff || (cp >= 0xd800 && cp <= 0xdfff)) return "�";
      return String.fromCodePoint(cp);
    }
    const cp = NAMED_ENTITIES[body];
    if (cp === undefined) {
      if (!unknown.includes(m)) unknown.push(m);
      return m;
    }
    return String.fromCodePoint(cp);
  });
  return { text: out, unknown };
}

/* ------------------------------------- Text ⇄ hex / binary / decimal / octal */

export type Radix = 2 | 8 | 10 | 16;
export type CodeUnit = "utf8" | "codepoint";

export type CodecOptions = {
  radix: Radix;
  unit: CodeUnit;
  separator: string;
  /** 0x / 0b / 0o (none for decimal). */
  prefix?: boolean;
  /** Pad every value to a fixed width (bytes: 8 bits, 3 octal digits, 2 hex digits; code points: 4 hex digits). */
  pad?: boolean;
  upper?: boolean;
};

export const RADIX_PREFIX: Record<Radix, string> = { 2: "0b", 8: "0o", 10: "", 16: "0x" };

function padWidth(radix: Radix, unit: CodeUnit): number {
  if (unit === "utf8") return { 2: 8, 8: 3, 10: 3, 16: 2 }[radix];
  return { 2: 8, 8: 3, 10: 0, 16: 4 }[radix];
}

export function textToCodes(text: string, o: CodecOptions): string[] {
  const values = o.unit === "utf8" ? Array.from(utf8Bytes(text)) : Array.from(text, (c) => c.codePointAt(0)!);
  const width = o.pad ? padWidth(o.radix, o.unit) : 0;
  return values.map((v) => {
    let s = v.toString(o.radix);
    if (o.upper) s = s.toUpperCase();
    if (width) s = s.padStart(width, "0");
    return (o.prefix ? RADIX_PREFIX[o.radix] : "") + s;
  });
}

export function encodeTextTo(text: string, o: CodecOptions): string {
  return textToCodes(text, o).join(o.separator);
}

const DIGITS: Record<Radix, RegExp> = { 2: /^[01]+$/, 8: /^[0-7]+$/, 10: /^[0-9]+$/, 16: /^[0-9a-fA-F]+$/ };
const RADIX_NAME: Record<Radix, string> = { 2: msg("binary"), 8: msg("octal"), 10: msg("decimal"), 16: msg("hex") };

/**
 * Splits encoded input into numbers. Separators (spaces, commas, colons,
 * dashes, line breaks…) and prefixes (0x, \x, %, U+, 0b, 0o, \) are detected
 * automatically. Runs without separators are split at the natural byte width
 * (2 hex digits, 8 bits, 3 octal digits).
 */
export function parseCodes(input: string, radix: Radix, unit: CodeUnit): number[] {
  let s = input.trim();
  if (!s) return [];
  // Strip prefixes, also C-style \x41 and URL-style %41 runs.
  if (radix === 16) s = s.replace(/0x|\\x|\\u\{?|U\+|%|&#x/gi, " ").replace(/[};]/g, " ");
  if (radix === 2) s = s.replace(/0b/gi, " ");
  if (radix === 8) s = s.replace(/0o|\\(?=[0-7])/gi, " ");
  if (radix === 10) s = s.replace(/&#/g, " ").replace(/;/g, " ");
  const tokens = s.split(/[\s,;:|\-_/.]+/).filter(Boolean);
  const natural = unit === "utf8" ? ({ 2: 8, 8: 3, 10: 0, 16: 2 } as const)[radix] : ({ 2: 0, 8: 0, 10: 0, 16: 0 } as const)[radix];
  const out: number[] = [];
  tokens.forEach((tok, idx) => {
    if (!DIGITS[radix].test(tok)) {
      const bad = [...tok].find((c) => !DIGITS[radix].test(c));
      throw new UiError(msg("\"{token}\" (value {index}) isn't {what}: \"{char}\" is not a {what} digit."), { token: tok, index: String(idx + 1), what: RADIX_NAME[radix], char: String(bad) });
    }
    const max = unit === "utf8" ? 255 : 0x10ffff;
    const single = parseInt(tok, radix);
    if (tokens.length === 1 && natural && tok.length > natural && single > max) {
      if (tok.length % natural !== 0) {
        const vars = { count: String(tok.length), size: String(natural) };
        if (radix === 2) throw new UiError(msg("{count} bits can't be split into whole bytes of {size}. Check for a missing or extra digit, or separate the values with spaces."), vars);
        throw new UiError(msg("{count} digits can't be split into whole bytes of {size}. Check for a missing or extra digit, or separate the values with spaces."), vars);
      }
      for (let i = 0; i < tok.length; i += natural) out.push(parseInt(tok.slice(i, i + natural), radix));
      return;
    }
    if (single > max) {
      const vars = { token: tok, index: String(idx + 1), value: String(single) };
      if (unit === "utf8") throw new UiError(msg("\"{token}\" (value {index}) is {value}, but a byte only goes up to 255. Switch to Code points if these are Unicode values, or separate the bytes."), vars);
      throw new UiError(msg("\"{token}\" (value {index}) is beyond the last Unicode code point (U+10FFFF)."), vars);
    }
    out.push(single);
  });
  return out;
}

export function decodeCodes(input: string, radix: Radix, unit: CodeUnit): { text: string; valid: boolean } {
  const codes = parseCodes(input, radix, unit);
  if (unit === "utf8") return utf8Text(Uint8Array.from(codes));
  let valid = true;
  const text = codes
    .map((cp) => {
      if (cp >= 0xd800 && cp <= 0xdfff) {
        valid = false;
        return "�";
      }
      return String.fromCodePoint(cp);
    })
    .join("");
  return { text, valid };
}
