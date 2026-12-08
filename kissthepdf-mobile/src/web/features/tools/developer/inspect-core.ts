// Copied from kissthepdf-web/src/features/tools/developer/inspect-core.ts by scripts/sync-from-web.mjs (source sha256 c70e536731f7).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
/**
 * Unicode character inspection: grapheme clusters, code points, general
 * category, script, encodings and names where they can be derived without a
 * full Unicode name database (ASCII, Latin-1, Greek, Cyrillic, spaces and
 * format characters, plus algorithmic names for Hangul, CJK and tags).
 */

export const CATEGORIES: [string, string][] = [
  ["Lu", "Uppercase letter"], ["Ll", "Lowercase letter"], ["Lt", "Titlecase letter"], ["Lm", "Modifier letter"], ["Lo", "Other letter"],
  ["Mn", "Nonspacing mark"], ["Mc", "Spacing mark"], ["Me", "Enclosing mark"],
  ["Nd", "Decimal digit"], ["Nl", "Letter number"], ["No", "Other number"],
  ["Pc", "Connector punctuation"], ["Pd", "Dash punctuation"], ["Ps", "Open punctuation"], ["Pe", "Close punctuation"], ["Pi", "Initial quote"], ["Pf", "Final quote"], ["Po", "Other punctuation"],
  ["Sm", "Math symbol"], ["Sc", "Currency symbol"], ["Sk", "Modifier symbol"], ["So", "Other symbol"],
  ["Zs", "Space separator"], ["Zl", "Line separator"], ["Zp", "Paragraph separator"],
  ["Cc", "Control"], ["Cf", "Format"], ["Cs", "Surrogate"], ["Co", "Private use"], ["Cn", "Unassigned"],
];
const CAT_RE = CATEGORIES.map(([code, label]) => ({ code, label, re: new RegExp(`^\\p{${code}}$`, "u") }));

export const SCRIPTS = [
  "Latin", "Greek", "Cyrillic", "Armenian", "Hebrew", "Arabic", "Syriac", "Thaana", "Devanagari", "Bengali", "Gurmukhi", "Gujarati", "Oriya", "Tamil", "Telugu", "Kannada", "Malayalam", "Sinhala",
  "Thai", "Lao", "Tibetan", "Myanmar", "Georgian", "Hangul", "Ethiopic", "Cherokee", "Khmer", "Mongolian", "Hiragana", "Katakana", "Bopomofo", "Han", "Yi", "Javanese", "Balinese", "Tifinagh",
  "Common", "Inherited",
];
const SCRIPT_RE = SCRIPTS.map((name) => ({ name, re: new RegExp(`^\\p{Script=${name}}$`, "u") }));

export function category(ch: string): { code: string; label: string } {
  const hit = CAT_RE.find((c) => c.re.test(ch));
  return hit ? { code: hit.code, label: hit.label } : { code: "Cn", label: "Unassigned" };
}

export function script(ch: string): string | null {
  return SCRIPT_RE.find((s) => s.re.test(ch))?.name ?? null;
}

const C0 = [
  "NULL", "START OF HEADING", "START OF TEXT", "END OF TEXT", "END OF TRANSMISSION", "ENQUIRY", "ACKNOWLEDGE", "ALERT", "BACKSPACE", "CHARACTER TABULATION", "LINE FEED", "LINE TABULATION", "FORM FEED", "CARRIAGE RETURN", "SHIFT OUT", "SHIFT IN",
  "DATA LINK ESCAPE", "DEVICE CONTROL ONE", "DEVICE CONTROL TWO", "DEVICE CONTROL THREE", "DEVICE CONTROL FOUR", "NEGATIVE ACKNOWLEDGE", "SYNCHRONOUS IDLE", "END OF TRANSMISSION BLOCK", "CANCEL", "END OF MEDIUM", "SUBSTITUTE", "ESCAPE",
  "INFORMATION SEPARATOR FOUR", "INFORMATION SEPARATOR THREE", "INFORMATION SEPARATOR TWO", "INFORMATION SEPARATOR ONE",
];
const DIGITS = ["ZERO", "ONE", "TWO", "THREE", "FOUR", "FIVE", "SIX", "SEVEN", "EIGHT", "NINE"];
const ASCII_PUNCT: Record<number, string> = {
  0x20: "SPACE", 0x21: "EXCLAMATION MARK", 0x22: "QUOTATION MARK", 0x23: "NUMBER SIGN", 0x24: "DOLLAR SIGN", 0x25: "PERCENT SIGN", 0x26: "AMPERSAND", 0x27: "APOSTROPHE",
  0x28: "LEFT PARENTHESIS", 0x29: "RIGHT PARENTHESIS", 0x2a: "ASTERISK", 0x2b: "PLUS SIGN", 0x2c: "COMMA", 0x2d: "HYPHEN-MINUS", 0x2e: "FULL STOP", 0x2f: "SOLIDUS",
  0x3a: "COLON", 0x3b: "SEMICOLON", 0x3c: "LESS-THAN SIGN", 0x3d: "EQUALS SIGN", 0x3e: "GREATER-THAN SIGN", 0x3f: "QUESTION MARK", 0x40: "COMMERCIAL AT",
  0x5b: "LEFT SQUARE BRACKET", 0x5c: "REVERSE SOLIDUS", 0x5d: "RIGHT SQUARE BRACKET", 0x5e: "CIRCUMFLEX ACCENT", 0x5f: "LOW LINE", 0x60: "GRAVE ACCENT",
  0x7b: "LEFT CURLY BRACKET", 0x7c: "VERTICAL LINE", 0x7d: "RIGHT CURLY BRACKET", 0x7e: "TILDE", 0x7f: "DELETE",
};
const LATIN1_SYMBOLS = [
  "NO-BREAK SPACE", "INVERTED EXCLAMATION MARK", "CENT SIGN", "POUND SIGN", "CURRENCY SIGN", "YEN SIGN", "BROKEN BAR", "SECTION SIGN", "DIAERESIS", "COPYRIGHT SIGN", "FEMININE ORDINAL INDICATOR",
  "LEFT-POINTING DOUBLE ANGLE QUOTATION MARK", "NOT SIGN", "SOFT HYPHEN", "REGISTERED SIGN", "MACRON", "DEGREE SIGN", "PLUS-MINUS SIGN", "SUPERSCRIPT TWO", "SUPERSCRIPT THREE", "ACUTE ACCENT", "MICRO SIGN",
  "PILCROW SIGN", "MIDDLE DOT", "CEDILLA", "SUPERSCRIPT ONE", "MASCULINE ORDINAL INDICATOR", "RIGHT-POINTING DOUBLE ANGLE QUOTATION MARK", "VULGAR FRACTION ONE QUARTER", "VULGAR FRACTION ONE HALF",
  "VULGAR FRACTION THREE QUARTERS", "INVERTED QUESTION MARK",
];
// Letters U+00C0–U+00DE (minus ×); the small forms U+00E0–U+00FE mirror them.
const LATIN1_LETTERS = [
  "A WITH GRAVE", "A WITH ACUTE", "A WITH CIRCUMFLEX", "A WITH TILDE", "A WITH DIAERESIS", "A WITH RING ABOVE", "AE", "C WITH CEDILLA", "E WITH GRAVE", "E WITH ACUTE", "E WITH CIRCUMFLEX", "E WITH DIAERESIS",
  "I WITH GRAVE", "I WITH ACUTE", "I WITH CIRCUMFLEX", "I WITH DIAERESIS", "ETH", "N WITH TILDE", "O WITH GRAVE", "O WITH ACUTE", "O WITH CIRCUMFLEX", "O WITH TILDE", "O WITH DIAERESIS", null,
  "O WITH STROKE", "U WITH GRAVE", "U WITH ACUTE", "U WITH CIRCUMFLEX", "U WITH DIAERESIS", "Y WITH ACUTE", "THORN",
];
const GREEK = ["ALPHA", "BETA", "GAMMA", "DELTA", "EPSILON", "ZETA", "ETA", "THETA", "IOTA", "KAPPA", "LAMDA", "MU", "NU", "XI", "OMICRON", "PI", "RHO", null, "SIGMA", "TAU", "UPSILON", "PHI", "CHI", "PSI", "OMEGA"];
const CYRILLIC = [
  "A", "BE", "VE", "GHE", "DE", "IE", "ZHE", "ZE", "I", "SHORT I", "KA", "EL", "EM", "EN", "O", "PE", "ER", "ES", "TE", "U", "EF", "HA", "TSE", "CHE", "SHA", "SHCHA", "HARD SIGN", "YERU", "SOFT SIGN", "E", "YU", "YA",
];
const SPECIAL_NAMES: Record<number, string> = {
  0x0300: "COMBINING GRAVE ACCENT", 0x0301: "COMBINING ACUTE ACCENT", 0x0302: "COMBINING CIRCUMFLEX ACCENT", 0x0303: "COMBINING TILDE", 0x0308: "COMBINING DIAERESIS", 0x030a: "COMBINING RING ABOVE", 0x0327: "COMBINING CEDILLA", 0x034f: "COMBINING GRAPHEME JOINER",
  0x0131: "LATIN SMALL LETTER DOTLESS I", 0x0130: "LATIN CAPITAL LETTER I WITH DOT ABOVE", 0x0152: "LATIN CAPITAL LIGATURE OE", 0x0153: "LATIN SMALL LIGATURE OE", 0x0141: "LATIN CAPITAL LETTER L WITH STROKE", 0x0142: "LATIN SMALL LETTER L WITH STROKE",
  0x03c2: "GREEK SMALL LETTER FINAL SIGMA", 0x0401: "CYRILLIC CAPITAL LETTER IO", 0x0451: "CYRILLIC SMALL LETTER IO", 0x0406: "CYRILLIC CAPITAL LETTER BYELORUSSIAN-UKRAINIAN I", 0x0456: "CYRILLIC SMALL LETTER BYELORUSSIAN-UKRAINIAN I",
  0x0408: "CYRILLIC CAPITAL LETTER JE", 0x0458: "CYRILLIC SMALL LETTER JE", 0x0405: "CYRILLIC CAPITAL LETTER DZE", 0x0455: "CYRILLIC SMALL LETTER DZE", 0x04bb: "CYRILLIC SMALL LETTER SHHA",
  0x061c: "ARABIC LETTER MARK", 0x1680: "OGHAM SPACE MARK", 0x180e: "MONGOLIAN VOWEL SEPARATOR",
  0x2000: "EN QUAD", 0x2001: "EM QUAD", 0x2002: "EN SPACE", 0x2003: "EM SPACE", 0x2004: "THREE-PER-EM SPACE", 0x2005: "FOUR-PER-EM SPACE", 0x2006: "SIX-PER-EM SPACE", 0x2007: "FIGURE SPACE", 0x2008: "PUNCTUATION SPACE", 0x2009: "THIN SPACE", 0x200a: "HAIR SPACE",
  0x200b: "ZERO WIDTH SPACE", 0x200c: "ZERO WIDTH NON-JOINER", 0x200d: "ZERO WIDTH JOINER", 0x200e: "LEFT-TO-RIGHT MARK", 0x200f: "RIGHT-TO-LEFT MARK",
  0x2010: "HYPHEN", 0x2011: "NON-BREAKING HYPHEN", 0x2012: "FIGURE DASH", 0x2013: "EN DASH", 0x2014: "EM DASH", 0x2015: "HORIZONTAL BAR", 0x2018: "LEFT SINGLE QUOTATION MARK", 0x2019: "RIGHT SINGLE QUOTATION MARK", 0x201a: "SINGLE LOW-9 QUOTATION MARK",
  0x201c: "LEFT DOUBLE QUOTATION MARK", 0x201d: "RIGHT DOUBLE QUOTATION MARK", 0x201e: "DOUBLE LOW-9 QUOTATION MARK", 0x2020: "DAGGER", 0x2021: "DOUBLE DAGGER", 0x2022: "BULLET", 0x2026: "HORIZONTAL ELLIPSIS",
  0x2028: "LINE SEPARATOR", 0x2029: "PARAGRAPH SEPARATOR", 0x202a: "LEFT-TO-RIGHT EMBEDDING", 0x202b: "RIGHT-TO-LEFT EMBEDDING", 0x202c: "POP DIRECTIONAL FORMATTING", 0x202d: "LEFT-TO-RIGHT OVERRIDE", 0x202e: "RIGHT-TO-LEFT OVERRIDE", 0x202f: "NARROW NO-BREAK SPACE",
  0x2030: "PER MILLE SIGN", 0x2032: "PRIME", 0x2033: "DOUBLE PRIME", 0x2039: "SINGLE LEFT-POINTING ANGLE QUOTATION MARK", 0x203a: "SINGLE RIGHT-POINTING ANGLE QUOTATION MARK", 0x205f: "MEDIUM MATHEMATICAL SPACE", 0x2060: "WORD JOINER",
  0x2066: "LEFT-TO-RIGHT ISOLATE", 0x2067: "RIGHT-TO-LEFT ISOLATE", 0x2068: "FIRST STRONG ISOLATE", 0x2069: "POP DIRECTIONAL ISOLATE",
  0x20ac: "EURO SIGN", 0x20b9: "INDIAN RUPEE SIGN", 0x20bd: "RUBLE SIGN", 0x20a9: "WON SIGN", 0x2116: "NUMERO SIGN", 0x2122: "TRADE MARK SIGN", 0x2190: "LEFTWARDS ARROW", 0x2191: "UPWARDS ARROW", 0x2192: "RIGHTWARDS ARROW", 0x2193: "DOWNWARDS ARROW",
  0x2212: "MINUS SIGN", 0x221e: "INFINITY", 0x2260: "NOT EQUAL TO", 0x2264: "LESS-THAN OR EQUAL TO", 0x2265: "GREATER-THAN OR EQUAL TO", 0x2713: "CHECK MARK", 0x2764: "HEAVY BLACK HEART",
  0x3000: "IDEOGRAPHIC SPACE", 0x3001: "IDEOGRAPHIC COMMA", 0x3002: "IDEOGRAPHIC FULL STOP", 0xfeff: "ZERO WIDTH NO-BREAK SPACE", 0xfffd: "REPLACEMENT CHARACTER", 0xfffc: "OBJECT REPLACEMENT CHARACTER", 0x20e3: "COMBINING ENCLOSING KEYCAP",
};

const L_JAMO = ["G", "GG", "N", "D", "DD", "R", "M", "B", "BB", "S", "SS", "", "J", "JJ", "C", "K", "T", "P", "H"];
const V_JAMO = ["A", "AE", "YA", "YAE", "EO", "E", "YEO", "YE", "O", "WA", "WAE", "OE", "YO", "U", "WEO", "WE", "WI", "YU", "EU", "YI", "I"];
const T_JAMO = ["", "G", "GG", "GS", "N", "NJ", "NH", "D", "L", "LG", "LM", "LB", "LS", "LT", "LP", "LH", "M", "B", "BS", "S", "SS", "NG", "J", "C", "K", "T", "P", "H"];
const FITZPATRICK = ["TYPE-1-2", "TYPE-3", "TYPE-4", "TYPE-5", "TYPE-6"];
const UNIFIED_IDEOGRAPH = /^\p{Unified_Ideograph}$/u;

function asciiName(cp: number): string | null {
  if (cp >= 0x30 && cp <= 0x39) return `DIGIT ${DIGITS[cp - 0x30]}`;
  if (cp >= 0x41 && cp <= 0x5a) return `LATIN CAPITAL LETTER ${String.fromCharCode(cp)}`;
  if (cp >= 0x61 && cp <= 0x7a) return `LATIN SMALL LETTER ${String.fromCharCode(cp - 32)}`;
  return ASCII_PUNCT[cp] ?? null;
}

/**
 * The Unicode character name, or the control-code alias (marked `alias`), or
 * null when it can't be derived without the full Unicode name list.
 */
export function charName(cp: number): { name: string; alias?: boolean } | null {
  if (cp < 0x20) return { name: C0[cp], alias: true };
  if (cp === 0x7f) return { name: "DELETE", alias: true };
  if (cp < 0x7f) return { name: asciiName(cp)! };
  if (cp >= 0x80 && cp <= 0x9f) return cp === 0x85 ? { name: "NEXT LINE", alias: true } : null;
  if (cp >= 0xa0 && cp <= 0xbf) return { name: LATIN1_SYMBOLS[cp - 0xa0] };
  if (cp === 0xd7) return { name: "MULTIPLICATION SIGN" };
  if (cp === 0xf7) return { name: "DIVISION SIGN" };
  if (cp === 0xdf) return { name: "LATIN SMALL LETTER SHARP S" };
  if (cp === 0xff) return { name: "LATIN SMALL LETTER Y WITH DIAERESIS" };
  if (cp >= 0xc0 && cp <= 0xde) return { name: `LATIN CAPITAL LETTER ${LATIN1_LETTERS[cp - 0xc0]}` };
  if (cp >= 0xe0 && cp <= 0xfe) return { name: `LATIN SMALL LETTER ${LATIN1_LETTERS[cp - 0xe0]}` };
  if (SPECIAL_NAMES[cp]) return { name: SPECIAL_NAMES[cp] };
  if (cp >= 0x391 && cp <= 0x3a9 && GREEK[cp - 0x391]) return { name: `GREEK CAPITAL LETTER ${GREEK[cp - 0x391]}` };
  if (cp >= 0x3b1 && cp <= 0x3c9 && GREEK[cp - 0x3b1]) return { name: `GREEK SMALL LETTER ${GREEK[cp - 0x3b1]}` };
  if (cp >= 0x410 && cp <= 0x42f) return { name: `CYRILLIC CAPITAL LETTER ${CYRILLIC[cp - 0x410]}` };
  if (cp >= 0x430 && cp <= 0x44f) return { name: `CYRILLIC SMALL LETTER ${CYRILLIC[cp - 0x430]}` };
  if (cp >= 0xac00 && cp <= 0xd7a3) {
    const s = cp - 0xac00;
    return { name: `HANGUL SYLLABLE ${L_JAMO[Math.floor(s / 588)]}${V_JAMO[Math.floor((s % 588) / 28)]}${T_JAMO[s % 28]}` };
  }
  const hex = cp.toString(16).toUpperCase().padStart(4, "0");
  if ((cp >= 0xf900 && cp <= 0xfaff) || (cp >= 0x2f800 && cp <= 0x2fa1f)) {
    return /^\p{L}$/u.test(String.fromCodePoint(cp)) ? { name: `CJK COMPATIBILITY IDEOGRAPH-${hex}` } : null;
  }
  if (UNIFIED_IDEOGRAPH.test(String.fromCodePoint(cp))) return { name: `CJK UNIFIED IDEOGRAPH-${hex}` };
  if (cp >= 0xff01 && cp <= 0xff5e) return { name: `FULLWIDTH ${asciiName(cp - 0xfee0)}` };
  if (cp >= 0xfe00 && cp <= 0xfe0f) return { name: `VARIATION SELECTOR-${cp - 0xfe00 + 1}` };
  if (cp >= 0xe0100 && cp <= 0xe01ef) return { name: `VARIATION SELECTOR-${cp - 0xe0100 + 17}` };
  if (cp >= 0x1f1e6 && cp <= 0x1f1ff) return { name: `REGIONAL INDICATOR SYMBOL LETTER ${String.fromCharCode(65 + cp - 0x1f1e6)}` };
  if (cp >= 0x1f3fb && cp <= 0x1f3ff) return { name: `EMOJI MODIFIER FITZPATRICK ${FITZPATRICK[cp - 0x1f3fb]}` };
  if (cp === 0xe0001) return { name: "LANGUAGE TAG" };
  if (cp === 0xe007f) return { name: "CANCEL TAG" };
  if (cp >= 0xe0020 && cp <= 0xe007e) return { name: `TAG ${asciiName(cp - 0xe0000)}` };
  return null;
}

/** Characters that look like Latin letters and are used for spoofing. */
export const CONFUSABLES: Record<number, string> = {
  0x430: "a", 0x435: "e", 0x43e: "o", 0x440: "p", 0x441: "c", 0x443: "y", 0x445: "x", 0x456: "i", 0x458: "j", 0x455: "s", 0x4bb: "h", 0x501: "d", 0x51b: "q", 0x51d: "w",
  0x410: "A", 0x412: "B", 0x415: "E", 0x41a: "K", 0x41c: "M", 0x41d: "H", 0x41e: "O", 0x420: "P", 0x421: "C", 0x422: "T", 0x425: "X", 0x423: "Y", 0x405: "S", 0x406: "I", 0x408: "J",
  0x391: "A", 0x392: "B", 0x395: "E", 0x396: "Z", 0x397: "H", 0x399: "I", 0x39a: "K", 0x39c: "M", 0x39d: "N", 0x39f: "O", 0x3a1: "P", 0x3a4: "T", 0x3a5: "Y", 0x3a7: "X",
  0x3bf: "o", 0x3bd: "v", 0x3c1: "p", 0x3b9: "i",
};

const BIDI = new Set([0x200e, 0x200f, 0x061c, 0x202a, 0x202b, 0x202c, 0x202d, 0x202e, 0x2066, 0x2067, 0x2068, 0x2069]);

export type CodePointInfo = {
  char: string;
  cp: number;
  hex: string;
  name: string | null;
  alias: boolean;
  category: string;
  categoryLabel: string;
  script: string | null;
  utf8: string;
  utf16: string;
  html: string;
  js: string;
  flags: string[];
};

export type Grapheme = { text: string; index: number; codePoints: CodePointInfo[] };

export type Inspection = {
  graphemes: Grapheme[];
  totals: { graphemes: number; codePoints: number; utf16: number; utf8: number };
  truncated: boolean;
  /** Words mixing Latin with Cyrillic or Greek letters, a classic spoofing sign. */
  mixedScriptWords: string[];
  flagged: number;
};

const hex2 = (n: number) => n.toString(16).toUpperCase().padStart(2, "0");

export function utf8Bytes(ch: string): number[] {
  return Array.from(new TextEncoder().encode(ch));
}

export function describeCodePoint(ch: string, latinContext: boolean): CodePointInfo {
  const cp = ch.codePointAt(0)!;
  const hex = cp.toString(16).toUpperCase().padStart(4, "0");
  const cat = category(ch);
  const n = charName(cp);
  const flags: string[] = [];
  if (BIDI.has(cp)) flags.push("Bidirectional control: can reorder how text is displayed (Trojan Source)");
  else if (cp === 0x200b || cp === 0x200c || cp === 0x200d || cp === 0x2060 || cp === 0xfeff || cp === 0x180e) flags.push("Invisible: zero width");
  else if (cat.code === "Cf") flags.push("Invisible format character");
  if ((cat.code === "Zs" && cp !== 0x20) || cp === 0x85 || cp === 0x2028 || cp === 0x2029) flags.push("Non-standard space or line break");
  if (cat.code === "Cc" && cp !== 0x09 && cp !== 0x0a && cp !== 0x0d) flags.push("Control character");
  if (latinContext && CONFUSABLES[cp]) flags.push(`Looks like Latin "${CONFUSABLES[cp]}"`);
  if (cp >= 0xff01 && cp <= 0xff5e) flags.push("Fullwidth form of an ASCII character");
  if (cp >= 0x1d400 && cp <= 0x1d7ff) flags.push("Styled maths letter, not a normal letter");
  if (cat.code === "Cs") flags.push("Lone surrogate: invalid in UTF-8");
  if (cat.code === "Co") flags.push("Private use: meaning depends on the font");
  if (cat.code === "Cn") flags.push("Unassigned in this browser's Unicode version");
  const units = Array.from({ length: ch.length }, (_, i) => ch.charCodeAt(i).toString(16).toUpperCase().padStart(4, "0"));
  return {
    char: ch,
    cp,
    hex,
    name: n?.name ?? null,
    alias: !!n?.alias,
    category: cat.code,
    categoryLabel: cat.label,
    script: script(ch),
    utf8: cat.code === "Cs" ? "EF BF BD (replaced)" : utf8Bytes(ch).map(hex2).join(" "),
    utf16: units.join(" "),
    html: `&#x${hex};`,
    js: cp > 0xffff ? `\\u{${hex}}` : `\\u${hex}`,
    flags,
  };
}

export function splitGraphemes(text: string): string[] {
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    const seg = new Intl.Segmenter(undefined, { granularity: "grapheme" });
    return Array.from(seg.segment(text), (s) => s.segment);
  }
  return Array.from(text);
}

const LATIN = /\p{Script=Latin}/u;
const PICTO = /\p{Extended_Pictographic}/u;
const CYR_GREEK = /[\p{Script=Cyrillic}\p{Script=Greek}]/u;

/** Inspects up to `limit` code points (totals always cover the whole text). */
export function inspect(text: string, limit = 2000): Inspection {
  const latinContext = LATIN.test(text);
  const all = splitGraphemes(text);
  const graphemes: Grapheme[] = [];
  let used = 0;
  let flagged = 0;
  for (let i = 0; i < all.length && used < limit; i++) {
    const cps = Array.from(all[i]).map((c) => describeCodePoint(c, latinContext));
    // A joiner inside an emoji sequence is how the emoji is built, not a hidden character.
    if (PICTO.test(all[i])) for (const c of cps) if (c.cp === 0x200d) c.flags = [];
    used += cps.length;
    flagged += cps.filter((c) => c.flags.length).length;
    graphemes.push({ text: all[i], index: i, codePoints: cps });
  }
  const words = text.match(/[\p{L}\p{M}]+/gu) ?? [];
  const mixedScriptWords = Array.from(new Set(words.filter((w) => LATIN.test(w) && CYR_GREEK.test(w)))).slice(0, 20);
  return {
    graphemes,
    totals: { graphemes: all.length, codePoints: Array.from(text).length, utf16: text.length, utf8: new TextEncoder().encode(text).length },
    truncated: used < Array.from(text).length,
    mixedScriptWords,
    flagged,
  };
}
