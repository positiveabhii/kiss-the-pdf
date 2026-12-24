/**
 * ASCII (0–127) and the two common 8-bit extensions: ISO-8859-1 (Latin-1)
 * and Windows-1252, which differ only in 128–159 (C1 controls vs. printable
 * characters such as € and curly quotes).
 */

import { UiError } from "../ui-error";
import { msg } from "@/i18n/msg";
export type Charset = "ascii" | "latin1" | "cp1252";

export type AsciiRow = {
  code: number;
  /** Unicode code point the byte maps to (differs from `code` in Windows-1252 128–159). */
  codePoint: number | null;
  char: string;
  /** What to show for the character: caret notation or an abbreviation for invisible ones. */
  display: string;
  abbr?: string;
  name?: string;
  escape?: string;
  caret?: string;
  entities: string[];
  kind: "control" | "space" | "digit" | "upper" | "lower" | "punct" | "symbol" | "letter" | "undefined";
};

const C0 = [
  ["NUL", "Null"],
  ["SOH", "Start of Heading"],
  ["STX", "Start of Text"],
  ["ETX", "End of Text"],
  ["EOT", "End of Transmission"],
  ["ENQ", "Enquiry"],
  ["ACK", "Acknowledge"],
  ["BEL", "Bell"],
  ["BS", "Backspace"],
  ["HT", "Horizontal Tab"],
  ["LF", "Line Feed (newline)"],
  ["VT", "Vertical Tab"],
  ["FF", "Form Feed"],
  ["CR", "Carriage Return"],
  ["SO", "Shift Out"],
  ["SI", "Shift In"],
  ["DLE", "Data Link Escape"],
  ["DC1", "Device Control 1 (XON)"],
  ["DC2", "Device Control 2"],
  ["DC3", "Device Control 3 (XOFF)"],
  ["DC4", "Device Control 4"],
  ["NAK", "Negative Acknowledge"],
  ["SYN", "Synchronous Idle"],
  ["ETB", "End of Transmission Block"],
  ["CAN", "Cancel"],
  ["EM", "End of Medium"],
  ["SUB", "Substitute"],
  ["ESC", "Escape"],
  ["FS", "File Separator"],
  ["GS", "Group Separator"],
  ["RS", "Record Separator"],
  ["US", "Unit Separator"],
];

const C1 = ["PAD", "HOP", "BPH", "NBH", "IND", "NEL", "SSA", "ESA", "HTS", "HTJ", "VTS", "PLD", "PLU", "RI", "SS2", "SS3", "DCS", "PU1", "PU2", "STS", "CCH", "MW", "SPA", "EPA", "SOS", "SGCI", "SCI", "CSI", "ST", "OSC", "PM", "APC"];

const ESCAPES: Record<number, string> = { 0: "\\0", 7: "\\a", 8: "\\b", 9: "\\t", 10: "\\n", 11: "\\v", 12: "\\f", 13: "\\r", 27: "\\e" };

/** HTML5 named references for printable ASCII. */
const ASCII_NAMES: Record<number, string> = {
  9: "Tab",
  10: "NewLine",
  33: "excl",
  34: "quot",
  35: "num",
  36: "dollar",
  37: "percnt",
  38: "amp",
  39: "apos",
  40: "lpar",
  41: "rpar",
  42: "ast",
  43: "plus",
  44: "comma",
  46: "period",
  47: "sol",
  58: "colon",
  59: "semi",
  60: "lt",
  61: "equals",
  62: "gt",
  63: "quest",
  64: "commat",
  91: "lsqb",
  92: "bsol",
  93: "rsqb",
  94: "Hat",
  95: "lowbar",
  96: "grave",
  123: "lcub",
  124: "verbar",
  125: "rcub",
};

const LATIN1_NAMES =
  "nbsp iexcl cent pound curren yen brvbar sect uml copy ordf laquo not shy reg macr deg plusmn sup2 sup3 acute micro para middot cedil sup1 ordm raquo frac14 frac12 frac34 iquest Agrave Aacute Acirc Atilde Auml Aring AElig Ccedil Egrave Eacute Ecirc Euml Igrave Iacute Icirc Iuml ETH Ntilde Ograve Oacute Ocirc Otilde Ouml times Oslash Ugrave Uacute Ucirc Uuml Yacute THORN szlig agrave aacute acirc atilde auml aring aelig ccedil egrave eacute ecirc euml igrave iacute icirc iuml eth ntilde ograve oacute ocirc otilde ouml divide oslash ugrave uacute ucirc uuml yacute thorn yuml".split(
    " "
  );

/** Windows-1252 bytes 0x80–0x9F → Unicode code point (null = unassigned). */
export const CP1252: (number | null)[] = [
  0x20ac, null, 0x201a, 0x0192, 0x201e, 0x2026, 0x2020, 0x2021, 0x02c6, 0x2030, 0x0160, 0x2039, 0x0152, null, 0x017d, null,
  null, 0x2018, 0x2019, 0x201c, 0x201d, 0x2022, 0x2013, 0x2014, 0x02dc, 0x2122, 0x0161, 0x203a, 0x0153, null, 0x017e, 0x0178,
];

const CP1252_NAMES: Record<number, string> = {
  0x20ac: "euro",
  0x201a: "sbquo",
  0x0192: "fnof",
  0x201e: "bdquo",
  0x2026: "hellip",
  0x2020: "dagger",
  0x2021: "Dagger",
  0x02c6: "circ",
  0x2030: "permil",
  0x0160: "Scaron",
  0x2039: "lsaquo",
  0x0152: "OElig",
  0x017d: "Zcaron",
  0x2018: "lsquo",
  0x2019: "rsquo",
  0x201c: "ldquo",
  0x201d: "rdquo",
  0x2022: "bull",
  0x2013: "ndash",
  0x2014: "mdash",
  0x02dc: "tilde",
  0x2122: "trade",
  0x0161: "scaron",
  0x203a: "rsaquo",
  0x0153: "oelig",
  0x017e: "zcaron",
  0x0178: "Yuml",
};

function kindOf(cp: number): AsciiRow["kind"] {
  if (cp < 32 || cp === 127 || (cp >= 128 && cp < 160)) return "control";
  if (cp === 32 || cp === 160) return "space";
  if (cp >= 48 && cp <= 57) return "digit";
  if (cp >= 65 && cp <= 90) return "upper";
  if (cp >= 97 && cp <= 122) return "lower";
  if (cp < 128) return "punct";
  return /\p{L}/u.test(String.fromCodePoint(cp)) ? "letter" : "symbol";
}

export function row(code: number, charset: Charset = "ascii"): AsciiRow {
  let cp: number | null = code;
  if (code >= 128 && code < 160 && charset === "cp1252") cp = CP1252[code - 128];
  if (cp === null) return { code, codePoint: null, char: "", display: "", name: "Unassigned in Windows-1252", entities: [], kind: "undefined" };

  const char = String.fromCodePoint(cp);
  const kind = kindOf(cp);
  const r: AsciiRow = { code, codePoint: cp, char, display: char, entities: [], kind };
  if (code < 32) {
    [r.abbr, r.name] = C0[code];
    r.caret = `^${String.fromCharCode(code + 64)}`;
    r.display = r.caret;
  } else if (code === 32) {
    r.abbr = "SP";
    r.name = "Space";
    r.display = "SP";
  } else if (code === 127) {
    r.abbr = "DEL";
    r.name = "Delete";
    r.caret = "^?";
    r.display = r.caret;
  } else if (code >= 128 && code < 160 && charset !== "cp1252") {
    r.abbr = C1[code - 128];
    r.name = "C1 control character";
    r.display = r.abbr;
  } else if (code === 160) {
    r.name = "No-break space";
    r.abbr = "NBSP";
    r.display = "NBSP";
  } else if (code === 173) {
    r.name = "Soft hyphen";
    r.abbr = "SHY";
    r.display = "-";
  }
  if (ESCAPES[code] !== undefined) r.escape = ESCAPES[code];
  const named = cp < 128 ? ASCII_NAMES[cp] : cp >= 160 && cp <= 255 ? LATIN1_NAMES[cp - 160] : CP1252_NAMES[cp];
  if (named) r.entities.push(`&${named};`);
  if (kind !== "control" || code === 9 || code === 10 || code === 13) r.entities.push(`&#${cp};`, `&#x${cp.toString(16).toUpperCase()};`);
  return r;
}

export function table(extended: boolean, charset: Charset): AsciiRow[] {
  return Array.from({ length: extended ? 256 : 128 }, (_, i) => row(i, charset));
}

export const hex = (n: number, w = 2) => n.toString(16).toUpperCase().padStart(w, "0");
export const oct = (n: number) => n.toString(8).padStart(3, "0");
export const bin = (n: number) => n.toString(2).padStart(8, "0");

/** Matches by character, decimal, 0x hex, name or abbreviation. */
export function matchRow(r: AsciiRow, query: string): boolean {
  const q = query.trim();
  if (!q) return true;
  if (q.length === 1) return r.char === q;
  const lower = q.toLowerCase();
  if (/^\d+$/.test(q)) return r.code === Number(q);
  if (/^(0x|\\x|u\+)[0-9a-f]+$/i.test(q)) {
    const n = parseInt(q.slice(2), 16);
    return r.code === n || r.codePoint === n;
  }
  if (/^[0-9a-f]{2}h$/i.test(q)) return r.code === parseInt(q.slice(0, 2), 16);
  if (/^&#?x?[0-9a-z]+;?$/i.test(q)) return r.entities.some((e) => e.toLowerCase() === (q.endsWith(";") ? lower : `${lower};`));
  return [r.abbr, r.name, r.escape, r.caret, ...r.entities].some((s) => s && s.toLowerCase().includes(lower));
}

export type Base = 10 | 16 | 8 | 2;

/** "Hi" → "72 105" (decimal), "48 69" (hex)… Code points above 127 are kept and flagged. */
export function textToCodes(text: string, base: Base, sep = " "): { output: string; nonAscii: number } {
  let nonAscii = 0;
  const parts: string[] = [];
  for (const ch of text) {
    const cp = ch.codePointAt(0)!;
    if (cp > 127) nonAscii++;
    const s = cp.toString(base).toUpperCase();
    parts.push(base === 2 ? s.padStart(8, "0") : base === 16 ? s.padStart(2, "0") : base === 8 ? s.padStart(3, "0") : s);
  }
  return { output: parts.join(sep), nonAscii };
}

/** Reverse of textToCodes; accepts spaces, commas or line breaks (and 0x / 0b prefixes). */
export function codesToText(input: string, base: Base): string {
  const tokens = input.split(/[\s,;]+/).filter(Boolean);
  return tokens
    .map((t) => {
      const clean = t.replace(/^(0x|\\x|0b|0o|&#x?|U\+)/i, "").replace(/;$/, "");
      const pattern = base === 16 ? /^[0-9a-f]+$/i : base === 2 ? /^[01]+$/ : base === 8 ? /^[0-7]+$/ : /^\d+$/;
      if (!pattern.test(clean)) throw new UiError(base === 16 ? msg("\"{t}\" is not a valid hex code.") : base === 2 ? msg("\"{t}\" is not a valid binary code.") : base === 8 ? msg("\"{t}\" is not a valid octal code.") : msg("\"{t}\" is not a valid decimal code."), { t });
      const n = parseInt(clean, base);
      if (n > 0x10ffff) throw new UiError(msg("{t} is beyond the last Unicode code point."), { t });
      return String.fromCodePoint(n);
    })
    .join("");
}
