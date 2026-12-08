// Copied from kissthepdf-web/src/features/tools/developer/whitespace-core.ts by scripts/sync-from-web.mjs (source sha256 f7a0bada10fc).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
/** Finds and cleans invisible, non-standard and inconsistent whitespace. */

export type WsKind = "space" | "tab" | "nbsp" | "unicode-space" | "zero-width" | "bidi" | "soft-hyphen" | "bom" | "eol";

export type SpecialChar = { cp: number; name: string; short: string; kind: WsKind };

/** Every character this tool reveals, with a short badge label. */
export const SPECIALS: SpecialChar[] = [
  { cp: 0x20, name: "Space", short: "·", kind: "space" },
  { cp: 0x09, name: "Tab", short: "→", kind: "tab" },
  { cp: 0xa0, name: "No-break space", short: "NBSP", kind: "nbsp" },
  { cp: 0x202f, name: "Narrow no-break space", short: "NNBSP", kind: "nbsp" },
  { cp: 0x2007, name: "Figure space", short: "FSP", kind: "nbsp" },
  { cp: 0x1680, name: "Ogham space mark", short: "OGSP", kind: "unicode-space" },
  { cp: 0x2000, name: "En quad", short: "NQSP", kind: "unicode-space" },
  { cp: 0x2001, name: "Em quad", short: "MQSP", kind: "unicode-space" },
  { cp: 0x2002, name: "En space", short: "ENSP", kind: "unicode-space" },
  { cp: 0x2003, name: "Em space", short: "EMSP", kind: "unicode-space" },
  { cp: 0x2004, name: "Three-per-em space", short: "3/MSP", kind: "unicode-space" },
  { cp: 0x2005, name: "Four-per-em space", short: "4/MSP", kind: "unicode-space" },
  { cp: 0x2006, name: "Six-per-em space", short: "6/MSP", kind: "unicode-space" },
  { cp: 0x2008, name: "Punctuation space", short: "PSP", kind: "unicode-space" },
  { cp: 0x2009, name: "Thin space", short: "THSP", kind: "unicode-space" },
  { cp: 0x200a, name: "Hair space", short: "HSP", kind: "unicode-space" },
  { cp: 0x205f, name: "Medium mathematical space", short: "MMSP", kind: "unicode-space" },
  { cp: 0x3000, name: "Ideographic space", short: "IDSP", kind: "unicode-space" },
  { cp: 0x0b, name: "Vertical tab", short: "VT", kind: "unicode-space" },
  { cp: 0x0c, name: "Form feed", short: "FF", kind: "unicode-space" },
  { cp: 0x85, name: "Next line (NEL)", short: "NEL", kind: "unicode-space" },
  { cp: 0x2028, name: "Line separator", short: "LSEP", kind: "unicode-space" },
  { cp: 0x2029, name: "Paragraph separator", short: "PSEP", kind: "unicode-space" },
  { cp: 0x200b, name: "Zero-width space", short: "ZWSP", kind: "zero-width" },
  { cp: 0x200c, name: "Zero-width non-joiner", short: "ZWNJ", kind: "zero-width" },
  { cp: 0x200d, name: "Zero-width joiner", short: "ZWJ", kind: "zero-width" },
  { cp: 0x2060, name: "Word joiner", short: "WJ", kind: "zero-width" },
  { cp: 0x180e, name: "Mongolian vowel separator", short: "MVS", kind: "zero-width" },
  { cp: 0xfeff, name: "Byte order mark / zero-width no-break space", short: "BOM", kind: "bom" },
  { cp: 0xad, name: "Soft hyphen", short: "SHY", kind: "soft-hyphen" },
  { cp: 0x200e, name: "Left-to-right mark", short: "LRM", kind: "bidi" },
  { cp: 0x200f, name: "Right-to-left mark", short: "RLM", kind: "bidi" },
  { cp: 0x061c, name: "Arabic letter mark", short: "ALM", kind: "bidi" },
  { cp: 0x202a, name: "Left-to-right embedding", short: "LRE", kind: "bidi" },
  { cp: 0x202b, name: "Right-to-left embedding", short: "RLE", kind: "bidi" },
  { cp: 0x202c, name: "Pop directional formatting", short: "PDF", kind: "bidi" },
  { cp: 0x202d, name: "Left-to-right override", short: "LRO", kind: "bidi" },
  { cp: 0x202e, name: "Right-to-left override", short: "RLO", kind: "bidi" },
  { cp: 0x2066, name: "Left-to-right isolate", short: "LRI", kind: "bidi" },
  { cp: 0x2067, name: "Right-to-left isolate", short: "RLI", kind: "bidi" },
  { cp: 0x2068, name: "First strong isolate", short: "FSI", kind: "bidi" },
  { cp: 0x2069, name: "Pop directional isolate", short: "PDI", kind: "bidi" },
];

const BY_CP = new Map(SPECIALS.map((s) => [s.cp, s]));

export type Segment =
  | { type: "text"; text: string }
  | { type: "special"; text: string; char: SpecialChar; count: number }
  | { type: "eol"; text: string; ending: "LF" | "CRLF" | "CR"; trailing: boolean };

/** Splits text into plain runs, runs of one special character, and line endings. */
export function segment(input: string): Segment[] {
  const out: Segment[] = [];
  let buf = "";
  const flush = () => {
    if (buf) out.push({ type: "text", text: buf });
    buf = "";
  };
  const chars = Array.from(input);
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    if (ch === "\r" || ch === "\n") {
      flush();
      const ending = ch === "\r" && chars[i + 1] === "\n" ? "CRLF" : ch === "\r" ? "CR" : "LF";
      if (ending === "CRLF") i++;
      const prev = out[out.length - 1];
      const trailing = !!prev && prev.type === "special" && (prev.char.kind === "space" || prev.char.kind === "tab" || prev.char.kind === "nbsp" || prev.char.kind === "unicode-space");
      out.push({ type: "eol", text: ending === "CRLF" ? "\r\n" : ch, ending, trailing });
      continue;
    }
    const sp = BY_CP.get(ch.codePointAt(0)!);
    if (!sp) {
      buf += ch;
      continue;
    }
    flush();
    const prev = out[out.length - 1];
    if (prev && prev.type === "special" && prev.char.cp === sp.cp) {
      prev.text += ch;
      prev.count++;
    } else out.push({ type: "special", text: ch, char: sp, count: 1 });
  }
  flush();
  return out;
}

export type WsReport = {
  counts: Map<number, number>;
  lineEndings: { LF: number; CRLF: number; CR: number };
  mixedLineEndings: boolean;
  trailingLines: number;
  mixedIndentLines: number;
  lines: number;
};

export function analyse(input: string): WsReport {
  const counts = new Map<number, number>();
  for (const ch of input) {
    const cp = ch.codePointAt(0)!;
    if (BY_CP.has(cp)) counts.set(cp, (counts.get(cp) ?? 0) + 1);
  }
  const crlf = (input.match(/\r\n/g) ?? []).length;
  const cr = (input.match(/\r(?!\n)/g) ?? []).length;
  const lf = (input.match(/(?<!\r)\n/g) ?? []).length;
  const lines = input ? input.split(/\r\n|\r|\n/) : [];
  return {
    counts,
    lineEndings: { LF: lf, CRLF: crlf, CR: cr },
    mixedLineEndings: [lf, crlf, cr].filter((n) => n > 0).length > 1,
    trailingLines: lines.filter((l) => /[ \t\u00a0\u2000-\u200a\u202f\u205f\u3000]+$/.test(l)).length,
    mixedIndentLines: lines.filter((l) => /^(?: +\t|\t+ )/.test(l)).length,
    lines: lines.length,
  };
}

export type CleanOptions = {
  /** Remove zero-width characters, BOM and soft hyphens (joiners inside emoji are kept). */
  invisible: boolean;
  /** Remove bidirectional control characters. */
  bidi: boolean;
  /** NBSP and other Unicode spaces → regular space. */
  unicodeSpaces: boolean;
  lineEndings: "keep" | "lf" | "crlf";
  trimTrailing: boolean;
  tabs: "keep" | "to-spaces" | "to-tabs";
  tabWidth: number;
  /** Runs of spaces inside a line → one space (indentation is kept). */
  collapse: boolean;
};

export const DEFAULT_CLEAN: CleanOptions = {
  invisible: true,
  bidi: true,
  unicodeSpaces: true,
  lineEndings: "keep",
  trimTrailing: true,
  tabs: "keep",
  tabWidth: 4,
  collapse: false,
};

const PICTO = /\p{Extended_Pictographic}/u;

/** Expands tabs to the next tab stop, so columns line up as they did in the editor. */
export function expandTabs(line: string, width: number): string {
  let col = 0;
  let out = "";
  for (const ch of line) {
    if (ch === "\t") {
      const n = width - (col % width);
      out += " ".repeat(n);
      col += n;
    } else {
      out += ch;
      col++;
    }
  }
  return out;
}

export function clean(input: string, o: CleanOptions): string {
  let s = input;
  if (o.invisible) {
    const chars = Array.from(s);
    s = chars
      .filter((ch, i) => {
        const cp = ch.codePointAt(0)!;
        if (cp === 0x200d) {
          // Keep ZWJ that glues an emoji sequence together (family, profession, flag emoji).
          const before = chars[i - 1] === "\ufe0f" || /\p{Emoji_Modifier}/u.test(chars[i - 1] ?? "") ? chars[i - 2] : chars[i - 1];
          return !!before && PICTO.test(before) && PICTO.test(chars[i + 1] ?? "");
        }
        return !(cp === 0x200b || cp === 0x200c || cp === 0x2060 || cp === 0x180e || cp === 0xfeff || cp === 0xad);
      })
      .join("");
  }
  if (o.bidi) s = s.replace(/[\u200e\u200f\u061c\u202a-\u202e\u2066-\u2069]/g, "");
  if (o.unicodeSpaces) s = s.replace(/[\u00a0\u202f\u2007\u1680\u2000-\u2006\u2008-\u200a\u205f\u3000\u000b\u000c]/g, " ").replace(/[\u0085\u2028\u2029]/g, "\n");
  const eol = o.lineEndings === "crlf" ? "\r\n" : o.lineEndings === "lf" ? "\n" : null;
  const parts = s.split(/(\r\n|\r|\n)/);
  for (let i = 0; i < parts.length; i += 2) {
    let line = parts[i];
    if (o.tabs === "to-spaces") line = expandTabs(line, o.tabWidth);
    else if (o.tabs === "to-tabs") {
      const m = line.match(/^[ \t]+/);
      if (m) {
        const width = expandTabs(m[0], o.tabWidth).length;
        line = "\t".repeat(Math.floor(width / o.tabWidth)) + " ".repeat(width % o.tabWidth) + line.slice(m[0].length);
      }
    }
    if (o.collapse) {
      const indent = line.match(/^[ \t]*/)![0];
      line = indent + line.slice(indent.length).replace(/ {2,}/g, " ");
    }
    if (o.trimTrailing) line = line.replace(/[ \t\u00a0\u2000-\u200a\u202f\u205f\u3000]+$/, "");
    parts[i] = line;
    if (eol && i + 1 < parts.length) parts[i + 1] = eol;
  }
  return parts.join("");
}
