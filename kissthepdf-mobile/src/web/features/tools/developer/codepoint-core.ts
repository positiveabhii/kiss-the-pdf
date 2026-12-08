// Copied from kissthepdf-web/src/features/tools/developer/codepoint-core.ts by scripts/sync-from-web.mjs (source sha256 30ee041ad279).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
/** Text ⇄ Unicode code points (U+ notation, hex, decimal). Pure; tested in codepoint-core.test.ts. */

export type CodePointFormat = "uplus" | "hex" | "dec";
export type BareNumbers = "dec" | "hex";

export type CodePointInfo = {
  char: string;
  cp: number;
  uplus: string;
  utf8: string;
  utf16: string;
  lone: boolean;
};

export function uplus(cp: number): string {
  return `U+${cp.toString(16).toUpperCase().padStart(4, "0")}`;
}

export function utf8Bytes(cp: number): number[] {
  if (cp < 0x80) return [cp];
  if (cp < 0x800) return [0xc0 | (cp >> 6), 0x80 | (cp & 0x3f)];
  if (cp < 0x10000) return [0xe0 | (cp >> 12), 0x80 | ((cp >> 6) & 0x3f), 0x80 | (cp & 0x3f)];
  return [0xf0 | (cp >> 18), 0x80 | ((cp >> 12) & 0x3f), 0x80 | ((cp >> 6) & 0x3f), 0x80 | (cp & 0x3f)];
}

const h2 = (n: number, w: number) => n.toString(16).toUpperCase().padStart(w, "0");

/** One entry per code point (a lone surrogate counts as one, flagged). */
export function codePoints(text: string): CodePointInfo[] {
  return Array.from(text, (char) => {
    const cp = char.codePointAt(0)!;
    const lone = cp >= 0xd800 && cp <= 0xdfff;
    const u16 = Array.from({ length: char.length }, (_, k) => h2(char.charCodeAt(k), 4));
    return {
      char,
      cp,
      uplus: uplus(cp),
      utf8: lone ? "(invalid)" : utf8Bytes(cp).map((b) => h2(b, 2)).join(" "),
      utf16: u16.join(" "),
      lone,
    };
  });
}

export function formatCodePoints(text: string, format: CodePointFormat, separator = " "): string {
  return codePoints(text)
    .map(({ cp }) => (format === "uplus" ? uplus(cp) : format === "hex" ? `0x${cp.toString(16).toUpperCase()}` : String(cp)))
    .join(separator);
}

/**
 * Parses a list such as "U+0041 U+1F600", "0x41, 0x1F600", "65 128512",
 * "\u{41}" or "&#x41;" back into text. Bare numbers are read as decimal or hex.
 */
export function parseCodePoints(input: string, bare: BareNumbers = "dec"): string {
  const tokens = input
    .replace(/(?=[Uu]\+)/g, " ")
    .split(/[\s,;]+/)
    .filter(Boolean);
  if (!tokens.length) return "";
  const out: number[] = [];
  for (const raw of tokens) {
    const t = raw.replace(/^[[("']+|[\])"']+$/g, "");
    let m: RegExpMatchArray | null;
    let cp: number;
    if ((m = t.match(/^(?:[Uu]\+|0[xX]|\\[uU]\{?|&#[xX])([0-9a-fA-F]+)[};]?$/))) cp = parseInt(m[1], 16);
    else if ((m = t.match(/^&#([0-9]+);?$/))) cp = parseInt(m[1], 10);
    else if (bare === "hex" && /^[0-9a-fA-F]+$/.test(t)) cp = parseInt(t, 16);
    else if (bare === "dec" && /^[0-9]+$/.test(t)) cp = parseInt(t, 10);
    else if (bare === "dec" && /^[0-9a-fA-F]+$/.test(t))
      throw new Error(`"${raw}" contains hex letters. Write it as U+${t.toUpperCase()} or 0x${t}, or set Bare numbers to Hex.`);
    else throw new Error(`"${raw}" is not a code point. Use U+1F600, 0x1F600 or a plain number.`);
    if (!Number.isSafeInteger(cp) || cp > 0x10ffff) throw new Error(`"${raw}" is beyond U+10FFFF, the last Unicode code point.`);
    if (cp >= 0xd800 && cp <= 0xdfff)
      throw new Error(`"${raw}" is a surrogate (U+D800–U+DFFF). Surrogates only exist inside UTF-16 pairs and are not characters on their own.`);
    out.push(cp);
  }
  return String.fromCodePoint(...out);
}
