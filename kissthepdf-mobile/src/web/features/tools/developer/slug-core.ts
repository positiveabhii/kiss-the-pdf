// Copied from kissthepdf-web/src/features/tools/developer/slug-core.ts by scripts/sync-from-web.mjs (source sha256 6dc8783488d4).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
/** URL slug generation with transliteration, stop words and word-boundary truncation. */

export type SlugOptions = {
  separator: "-" | "_" | ".";
  lowercase: boolean;
  /** 0 = no limit. */
  maxLength: number;
  removeStopWords: boolean;
  /** ä → ae, ö → oe, ü → ue (German convention) instead of a, o, u. */
  germanUmlauts: boolean;
  /** Keep letters from non-Latin scripts (Hindi, Cyrillic, Chinese…) instead of dropping them. */
  keepUnicode: boolean;
  /** Applied before anything else, e.g. [["&", "and"]]. */
  replacements: [string, string][];
};

export const DEFAULT_SLUG_OPTIONS: SlugOptions = {
  separator: "-",
  lowercase: true,
  maxLength: 0,
  removeStopWords: false,
  germanUmlauts: false,
  keepUnicode: false,
  replacements: [["&", "and"]],
};

export const STOP_WORDS = new Set(
  "a an the and or but nor so yet of to in on at by for from with into onto over as is are was were be been being it its this that these those i you he she we they me my our your their his her what which who whom how when where why than then there here not no do does did can could will would should shall may might must about".split(" ")
);

const SPECIAL: Record<string, string> = {
  ß: "ss", ẞ: "SS", æ: "ae", Æ: "AE", œ: "oe", Œ: "OE", ø: "o", Ø: "O", ł: "l", Ł: "L", đ: "d", Đ: "D", ð: "d", Ð: "D", þ: "th", Þ: "TH", ı: "i", ħ: "h", Ħ: "H", ŧ: "t", Ŧ: "T", ŀ: "l", Ŀ: "L", ĸ: "k",
};
const UMLAUTS: Record<string, string> = { ä: "ae", ö: "oe", ü: "ue", Ä: "Ae", Ö: "Oe", Ü: "Ue" };

/** Parses "& = and, @ = at" or one "from=to" per line into pairs. */
export function parseReplacements(spec: string): [string, string][] {
  return spec
    .split(/[\n,]/)
    .map((p) => p.split("="))
    .filter((p) => p.length === 2 && p[0].trim())
    .map((p) => [p[0].trim(), p[1].trim()] as [string, string]);
}

/** Strips accents from Latin letters only; other scripts keep their combining marks. */
export function transliterate(input: string, germanUmlauts = false): string {
  let s = input;
  if (germanUmlauts) s = s.replace(/[äöüÄÖÜ]/g, (c) => UMLAUTS[c]);
  s = s.replace(/[ßẞæÆœŒøØłŁđĐðÐþÞıħĦŧŦŀĿĸ]/g, (c) => SPECIAL[c]);
  return s
    .normalize("NFKD")
    .replace(/(\p{Script=Latin}|[0-9])\p{M}+/gu, "$1")
    .normalize("NFC");
}

export type SlugResult = { slug: string; dropped: number };

export function slugify(input: string, o: SlugOptions = DEFAULT_SLUG_OPTIONS): SlugResult {
  let s = input;
  for (const [from, to] of o.replacements) if (from) s = s.split(from).join(` ${to} `);
  s = transliterate(s, o.germanUmlauts).replace(/['’]/g, "");
  if (o.lowercase) s = s.toLowerCase();
  const wordRe = o.keepUnicode ? /[\p{L}\p{M}\p{N}]+/gu : /[A-Za-z0-9]+/g;
  const dropped = o.keepUnicode ? 0 : (s.match(/[^\x00-\x7F]/gu) ?? []).filter((c) => /[\p{L}\p{N}]/u.test(c)).length;
  let words: string[] = s.match(wordRe) ?? [];
  if (o.removeStopWords) {
    const kept = words.filter((w) => !STOP_WORDS.has(w.toLowerCase()));
    if (kept.length) words = kept;
  }
  const sep = o.separator;
  let slug = words.join(sep);
  if (o.maxLength > 0 && slug.length > o.maxLength) {
    let out = "";
    for (const w of words) {
      const next = out ? out + sep + w : w;
      if (next.length > o.maxLength) break;
      out = next;
    }
    slug = out || Array.from(words[0] ?? "").slice(0, o.maxLength).join("");
  }
  return { slug, dropped };
}

/** One slug per non-empty line; empty lines stay empty so rows line up. */
export function slugifyLines(input: string, o: SlugOptions): SlugResult {
  let dropped = 0;
  const slug = input
    .split(/\r?\n/)
    .map((line) => {
      const r = slugify(line, o);
      dropped += r.dropped;
      return r.slug;
    })
    .join("\n");
  return { slug, dropped };
}
