// Copied from kissthepdf-web/src/features/tools/everyday/text-core.ts by scripts/sync-from-web.mjs (source sha256 5b866a99894d).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
/**
 * Text statistics for the word and character counters, and the Lorem Ipsum
 * generator. Word and character boundaries come from Intl.Segmenter when the
 * browser has it (correct for Chinese, Japanese, Thai, emoji and accents).
 */

type SegmenterLike = { segment: (s: string) => Iterable<{ segment: string; isWordLike?: boolean }> };

function segmenter(granularity: "word" | "grapheme" | "sentence"): SegmenterLike | null {
  const S = (Intl as unknown as { Segmenter?: new (l?: string, o?: { granularity: string }) => SegmenterLike }).Segmenter;
  return S ? new S(undefined, { granularity }) : null;
}

const WORD_FALLBACK = /[\p{L}\p{N}\p{M}]+(?:['’.\-][\p{L}\p{N}\p{M}]+)*/gu;

/** The words in a text. Hyphenated words and contractions count once ("well-known", "don't"). */
export function words(text: string): string[] {
  const seg = segmenter("word");
  if (!seg) return text.match(WORD_FALLBACK) ?? [];
  const out: string[] = [];
  let prevWasWord = false;
  let hyphenAfterWord = false;
  for (const s of seg.segment(text)) {
    if (s.isWordLike) {
      // Keep "well-known" and "e-mail" as one word, like word processors do.
      if (hyphenAfterWord) out[out.length - 1] += `-${s.segment}`;
      else out.push(s.segment);
      prevWasWord = true;
      hyphenAfterWord = false;
    } else {
      hyphenAfterWord = prevWasWord && (s.segment === "-" || s.segment === "\u2010");
      prevWasWord = false;
    }
  }
  return out;
}

/** User-perceived characters (an emoji or "é" made of two code points counts as one). */
export function graphemeCount(text: string): number {
  const seg = segmenter("grapheme");
  if (!seg) return Array.from(text).length;
  return Array.from(seg.segment(text)).length;
}

export function sentenceCount(text: string): number {
  const t = text.trim();
  if (!t) return 0;
  // Split on terminators followed by space/end, but not after common abbreviations or initials.
  const cleaned = t.replace(/\b(?:Mr|Mrs|Ms|Dr|Prof|Sr|Jr|St|vs|etc|e\.g|i\.e|Inc|Ltd|No|Fig|approx)\./gi, (m) => m.replace(/\./g, "§")).replace(/\b([A-Z])\.(?=\s?[A-Z]\.)/g, "$1§");
  // A terminator followed by a lower-case word ("e.g. this") is not a sentence end.
  const parts = cleaned.split(/(?<=[.!?…]+["'”’)\]]?)\s+(?!\p{Ll})|(?<=[。！？])/u).map((s) => s.trim()).filter((s) => /[\p{L}\p{N}]/u.test(s));
  return parts.length;
}

export function paragraphCount(text: string): number {
  return text.split(/\n\s*\n/).filter((p) => p.trim()).length;
}

/** Rough English syllable count (used for readability only). */
export function syllables(word: string): number {
  const w = word.toLowerCase().replace(/[^a-z]/g, "");
  if (!w) return 0;
  if (w.length <= 3) return 1;
  const trimmed = w.replace(/(?:[^laeiouy]es|[^laeiouy]ed|[^laeiouy]e)$/, "").replace(/^y/, "");
  const groups = trimmed.match(/[aeiouy]+/g);
  return Math.max(1, groups ? groups.length : 1);
}

export type TextStats = {
  words: number;
  characters: number;
  charactersNoSpaces: number;
  sentences: number;
  paragraphs: number;
  lines: number;
  uniqueWords: number;
  avgWordLength: number;
  avgSentenceWords: number;
  longestWord: string;
  /** Minutes at the given reading speed. */
  readingMinutes: number;
  speakingMinutes: number;
  /** Flesch Reading Ease (meaningful for English only); null for very short text. */
  flesch: number | null;
  bytesUtf8: number;
};

export function textStats(text: string, wpmRead = 238, wpmSpeak = 140): TextStats {
  const w = words(text);
  const chars = graphemeCount(text);
  const noSpace = graphemeCount(text.replace(/\s+/g, ""));
  const sentences = sentenceCount(text);
  const unique = new Set(w.map((x) => x.toLowerCase())).size;
  const letters = w.reduce((s, x) => s + graphemeCount(x), 0);
  const longest = w.reduce((a, b) => (graphemeCount(b) > graphemeCount(a) ? b : a), "");
  let flesch: number | null = null;
  if (w.length >= 10 && sentences > 0) {
    const syl = w.reduce((s, x) => s + syllables(x), 0);
    flesch = Math.round((206.835 - 1.015 * (w.length / sentences) - 84.6 * (syl / w.length)) * 10) / 10;
  }
  return {
    words: w.length,
    characters: chars,
    charactersNoSpaces: noSpace,
    sentences,
    paragraphs: paragraphCount(text),
    lines: text ? text.split(/\r?\n/).length : 0,
    uniqueWords: unique,
    avgWordLength: w.length ? letters / w.length : 0,
    avgSentenceWords: sentences ? w.length / sentences : 0,
    longestWord: longest,
    readingMinutes: w.length / wpmRead,
    speakingMinutes: w.length / wpmSpeak,
    flesch,
    bytesUtf8: new TextEncoder().encode(text).length,
  };
}

/** Plain-language band for a Flesch Reading Ease score. */
export function fleschLabel(score: number): string {
  if (score >= 90) return "Very easy (age 11)";
  if (score >= 80) return "Easy";
  if (score >= 70) return "Fairly easy";
  if (score >= 60) return "Plain English (age 13–15)";
  if (score >= 50) return "Fairly difficult";
  if (score >= 30) return "Difficult (college)";
  return "Very difficult (graduate)";
}

export const STOP_WORDS = new Set(
  "a about above after again against all am an and any are aren't as at be because been before being below between both but by can can't cannot could couldn't did didn't do does doesn't doing don't down during each few for from further had hadn't has hasn't have haven't having he he'd he'll he's her here here's hers herself him himself his how how's i i'd i'll i'm i've if in into is isn't it it's its itself let's me more most mustn't my myself no nor not of off on once only or other ought our ours ourselves out over own same shan't she she'd she'll she's should shouldn't so some such than that that's the their theirs them themselves then there there's these they they'd they'll they're they've this those through to too under until up very was wasn't we we'd we'll we're we've were weren't what what's when when's where where's which while who who's whom why why's will with won't would wouldn't you you'd you'll you're you've your yours yourself yourselves also just like get got one two may might must us".split(
    " "
  )
);

export type Keyword = { phrase: string; count: number; density: number };

/**
 * Most frequent words or n-word phrases. Density = occurrences × words in
 * phrase ÷ total words (the usual SEO definition). Stop words are skipped for
 * single words, and phrases may not start or end with one.
 */
export function keywordDensity(text: string, n: 1 | 2 | 3 = 1, opts: { skipStopWords?: boolean; limit?: number; minCount?: number } = {}): Keyword[] {
  const { skipStopWords = true, limit = 15, minCount = n === 1 ? 1 : 2 } = opts;
  const w = words(text).map((x) => x.toLowerCase().replace(/’/g, "'"));
  if (!w.length) return [];
  const counts = new Map<string, number>();
  for (let i = 0; i + n <= w.length; i++) {
    const gram = w.slice(i, i + n);
    if (skipStopWords && (STOP_WORDS.has(gram[0]) || STOP_WORDS.has(gram[n - 1]))) continue;
    if (gram.every((g) => /^\d+$/.test(g))) continue;
    const key = gram.join(" ");
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return [...counts.entries()]
    .filter(([, c]) => c >= minCount)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, limit)
    .map(([phrase, count]) => ({ phrase, count, density: (count * n) / w.length }));
}

/* ------------------------------ Character limits ------------------------------ */

const URL_RE = /\bhttps?:\/\/[^\s]+|\b(?:www\.)[^\s]+|\b[a-z0-9-]+\.(?:com|org|net|io|co|in|dev|app|ai|me|uk|us)(?:\/[^\s]*)?/gi;

/**
 * Weighted length as X (Twitter) counts it: most Latin, Cyrillic and
 * punctuation characters count 1, CJK and emoji count 2, every link counts
 * 23. Follows the twitter-text v3 configuration.
 */
export function xLength(text: string): number {
  let n = 0;
  const withoutUrls = text.replace(URL_RE, () => {
    n += 23;
    return "";
  });
  const seg = segmenter("grapheme");
  const graphemes = seg ? Array.from(seg.segment(withoutUrls), (s) => s.segment) : Array.from(withoutUrls);
  for (const g of graphemes) {
    if (/\p{Extended_Pictographic}/u.test(g)) {
      n += 2;
      continue;
    }
    for (const ch of g) {
      const cp = ch.codePointAt(0)!;
      const light = cp <= 4351 || (cp >= 8192 && cp <= 8205) || (cp >= 8208 && cp <= 8223) || (cp >= 8242 && cp <= 8247);
      n += light ? 1 : 2;
    }
  }
  return n;
}

const GSM7 = "@£$¥èéùìòÇ\nØø\rÅåΔ_ΦΓΛΩΠΨΣΘΞÆæßÉ !\"#¤%&'()*+,-./0123456789:;<=>?¡ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÑÜ§¿abcdefghijklmnopqrstuvwxyzäöñüà";
const GSM7_EXT = "^{}\\[~]|€\f";

/** SMS encoding and segment count (GSM-7: 160 / 153 per part; Unicode UCS-2: 70 / 67 per part). */
export function smsInfo(text: string): { encoding: "GSM-7" | "Unicode"; units: number; segments: number; perSegment: number; remaining: number; nonGsm: string[] } {
  let units = 0;
  const nonGsm = new Set<string>();
  for (const ch of text) {
    if (GSM7.includes(ch)) units += 1;
    else if (GSM7_EXT.includes(ch)) units += 2;
    else nonGsm.add(ch);
  }
  if (nonGsm.size) {
    // UCS-2 counts UTF-16 code units: an emoji uses 2.
    const u = text.length;
    const per = u <= 70 ? 70 : 67;
    const segments = u === 0 ? 0 : Math.ceil(u / per);
    return { encoding: "Unicode", units: u, segments, perSegment: per, remaining: segments * per - u, nonGsm: [...nonGsm] };
  }
  const per = units <= 160 ? 160 : 153;
  const segments = units === 0 ? 0 : Math.ceil(units / per);
  return { encoding: "GSM-7", units, segments, perSegment: per, remaining: (segments || 1) * per - units, nonGsm: [] };
}

export type LimitTarget = { id: string; label: string; limit: number; count: (text: string) => number; note: string };

export const LIMITS: LimitTarget[] = [
  { id: "x", label: "X (Twitter) post", limit: 280, count: xLength, note: "Links count as 23; CJK characters and emoji count as 2." },
  { id: "threads", label: "Threads post", limit: 500, count: graphemeCount, note: "500 characters per post." },
  { id: "bluesky", label: "Bluesky post", limit: 300, count: graphemeCount, note: "300 characters (graphemes)." },
  { id: "ig-caption", label: "Instagram caption", limit: 2200, count: graphemeCount, note: "Only about the first 125 characters show before “more”." },
  { id: "ig-bio", label: "Instagram bio", limit: 150, count: graphemeCount, note: "150 characters." },
  { id: "linkedin", label: "LinkedIn post", limit: 3000, count: graphemeCount, note: "About 210 characters show before “see more”." },
  { id: "yt-title", label: "YouTube title", limit: 100, count: graphemeCount, note: "Around 70 characters show in search results." },
  { id: "yt-desc", label: "YouTube description", limit: 5000, count: graphemeCount, note: "5,000 characters." },
  { id: "meta-title", label: "SEO title tag", limit: 60, count: graphemeCount, note: "Google cuts titles at roughly 580 px, about 50–60 characters." },
  { id: "meta-desc", label: "Meta description", limit: 160, count: graphemeCount, note: "Google usually shows 150–160 characters on desktop, fewer on mobile." },
];

/* --------------------------------- Lorem ipsum --------------------------------- */

export const LOREM_CLASSIC = "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.";

const LOREM_WORDS = (
  "lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua enim ad minim veniam quis nostrud exercitation ullamco laboris nisi aliquip ex ea commodo consequat duis aute irure in reprehenderit voluptate velit esse cillum fugiat nulla pariatur excepteur sint occaecat cupidatat non proident sunt culpa qui officia deserunt mollit anim id est laborum " +
  "praesent tristique magna sit amet purus gravida quis blandit turpis cursus mattis molestie a iaculis at erat pellentesque adipiscing commodo vitae ultricies leo integer malesuada nunc vel risus viverra adipiscing at tellus mauris fermentum dui faucibus ornare quam viverra orci sagittis eu volutpat odio facilisis mauris sit amet massa vitae tortor condimentum lacinia quis vel eros donec ac odio tempor orci dapibus ultrices iaculis nunc sed augue lacus viverra vitae congue eu consequat ac felis donec et odio pellentesque diam volutpat commodo sed egestas egestas fringilla phasellus faucibus scelerisque eleifend donec pretium vulputate sapien nec sagittis aliquam malesuada bibendum arcu vitae elementum curabitur vitae nunc sed velit dignissim sodales ut eu sem integer vitae justo eget magna fermentum iaculis eu non diam phasellus vestibulum lorem sed risus ultricies tristique nulla aliquet enim tortor at auctor urna nunc id cursus metus aliquam eleifend mi in nulla posuere sollicitudin aliquam ultrices sagittis orci a scelerisque purus semper eget duis at tellus at urna condimentum mattis pellentesque id nibh tortor id aliquet lectus proin nibh nisl condimentum id venenatis a condimentum vitae sapien pellentesque habitant morbi tristique senectus et netus et malesuada fames ac turpis egestas"
).split(" ");

export type LoremOptions = { unit: "paragraphs" | "sentences" | "words" | "list"; count: number; classicStart: boolean; html: boolean };

/** Lorem Ipsum text. `rand(max)` returns an integer in [0, max). */
export function lorem(o: LoremOptions, rand: (max: number) => number): string {
  const count = Math.max(1, Math.min(o.unit === "words" ? 10000 : 500, Math.trunc(o.count) || 1));
  const between = (a: number, b: number) => a + rand(b - a + 1);
  const word = () => LOREM_WORDS[rand(LOREM_WORDS.length)];
  const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
  const sentence = () => {
    const n = between(6, 16);
    const ws = Array.from({ length: n }, word);
    // An occasional comma, as in real prose.
    if (n > 8 && rand(2)) ws[between(3, n - 4)] += ",";
    return cap(ws.join(" ")) + ".";
  };
  const classic = LOREM_CLASSIC;
  const paragraph = (first: boolean) => {
    const ss = Array.from({ length: between(4, 7) }, sentence);
    if (first && o.classicStart) ss[0] = classic;
    return ss.join(" ");
  };

  if (o.unit === "words") {
    const ws = Array.from({ length: count }, word);
    if (o.classicStart) {
      const c = classic.replace(/[.,]/g, "").toLowerCase().split(" ");
      for (let i = 0; i < Math.min(count, c.length); i++) ws[i] = c[i];
    }
    const text = cap(ws.join(" ")) + ".";
    return o.html ? `<p>${text}</p>` : text;
  }
  if (o.unit === "sentences") {
    const ss = Array.from({ length: count }, sentence);
    if (o.classicStart) ss[0] = classic;
    const text = ss.join(" ");
    return o.html ? `<p>${text}</p>` : text;
  }
  if (o.unit === "list") {
    const items = Array.from({ length: count }, () => {
      const n = between(3, 8);
      return cap(Array.from({ length: n }, word).join(" "));
    });
    if (o.classicStart) items[0] = "Lorem ipsum dolor sit amet";
    return o.html ? `<ul>\n${items.map((i) => `  <li>${i}</li>`).join("\n")}\n</ul>` : items.map((i) => `• ${i}`).join("\n");
  }
  const ps = Array.from({ length: count }, (_, i) => paragraph(i === 0));
  return o.html ? ps.map((p) => `<p>${p}</p>`).join("\n\n") : ps.join("\n\n");
}
