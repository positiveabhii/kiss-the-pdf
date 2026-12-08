// Copied from kissthepdf-web/src/features/tools/text/repeat-core.ts by scripts/sync-from-web.mjs (source sha256 36b5b25c234f).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
/**
 * Repetition finder for writers and editors: accidental doubled words
 * ("the the"), overused words, words echoed close together, and phrases used
 * more than once.
 */

import { STOP_WORDS } from "@web/features/tools/everyday/text-core";

export type Token = { word: string; lower: string; index: number; sentence: number };

/** Words with their offsets; `sentence` increments at . ! ? and blank lines. */
export function tokenize(text: string): Token[] {
  const out: Token[] = [];
  const re = /[\p{L}\p{N}\p{M}]+(?:['’][\p{L}\p{M}]+)*|[.!?;:]+|\n\s*\n/gu;
  let sentence = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (/^[.!?;:\n]/.test(m[0])) {
      sentence++;
      continue;
    }
    out.push({ word: m[0], lower: m[0].toLocaleLowerCase().replace(/’/g, "'"), index: m.index, sentence });
  }
  return out;
}

const lineOf = (text: string, index: number) => text.slice(0, index).split("\n").length;

export type Doubled = { word: string; index: number; length: number; line: number };

/** Words written twice in a row ("the the", "is is"), across line breaks too. */
export function doubledWords(text: string): Doubled[] {
  const out: Doubled[] = [];
  const re = /(?<![\p{L}\p{N}])([\p{L}\p{M}]+)(\s+)\1(?![\p{L}\p{N}])/giu;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (/^\d+$/.test(m[1])) continue;
    out.push({ word: m[0], index: m.index, length: m[0].length, line: lineOf(text, m.index) });
    re.lastIndex = m.index + m[1].length; // allow "the the the"
  }
  return out;
}

/** Doubles that are often correct ("had had", "that that"), so the UI can mark them as "check". */
export const OFTEN_INTENDED = new Set(["had", "that", "is", "do", "very", "so", "no", "bye", "now", "yeah", "really", "far", "again"]);

export type WordCount = { word: string; count: number; density: number };

export function overusedWords(tokens: Token[], o: { skipStopWords: boolean; minLength: number; minCount: number }): WordCount[] {
  const counts = new Map<string, number>();
  for (const t of tokens) {
    if (o.skipStopWords && STOP_WORDS.has(t.lower)) continue;
    if ([...t.lower].length < o.minLength || /^\d+$/.test(t.lower)) continue;
    counts.set(t.lower, (counts.get(t.lower) ?? 0) + 1);
  }
  const total = tokens.length || 1;
  return [...counts.entries()]
    .filter(([, c]) => c >= o.minCount)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([word, count]) => ({ word, count, density: count / total }));
}

export type Echo = { word: string; first: number; second: number; gap: number };

/** The same (non-stop) word used again within `window` words, e.g. "The results show… the results". */
export function echoes(tokens: Token[], window = 12, minLength = 4): Echo[] {
  const last = new Map<string, number>();
  const out: Echo[] = [];
  tokens.forEach((t, i) => {
    if (STOP_WORDS.has(t.lower) || [...t.lower].length < minLength || /^\d+$/.test(t.lower)) return;
    const prev = last.get(t.lower);
    if (prev !== undefined && i - prev <= window && i - prev > 1) out.push({ word: t.lower, first: tokens[prev].index, second: t.index, gap: i - prev - 1 });
    last.set(t.lower, i);
  });
  return out;
}

export type Phrase = { phrase: string; words: number; count: number; firstIndex: number };

/**
 * Phrases of `min`–`max` words that occur at least twice, inside sentences.
 * Shorter phrases that only ever occur as part of a longer repeated phrase
 * are dropped, so "at the end of the day" isn't also listed as "the end of".
 */
export function repeatedPhrases(tokens: Token[], o: { min: number; max: number; skipStopOnly: boolean; limit?: number }): Phrase[] {
  const min = Math.max(2, Math.min(o.min, o.max));
  const max = Math.max(min, Math.min(12, o.max));
  const found = new Map<string, Phrase>();
  for (let n = max; n >= min; n--) {
    for (let i = 0; i + n <= tokens.length; i++) {
      const slice = tokens.slice(i, i + n);
      if (slice[0].sentence !== slice[n - 1].sentence) continue;
      const lowers = slice.map((t) => t.lower);
      if (o.skipStopOnly && lowers.every((w) => STOP_WORDS.has(w))) continue;
      if (o.skipStopOnly && (STOP_WORDS.has(lowers[0]) && STOP_WORDS.has(lowers[n - 1])) && n <= 2) continue;
      const key = lowers.join(" ");
      const hit = found.get(key);
      if (hit) hit.count++;
      else found.set(key, { phrase: key, words: n, count: 1, firstIndex: slice[0].index });
    }
  }
  const repeated = [...found.values()].filter((p) => p.count >= 2);
  const longer = repeated.filter((p) => p.words > min);
  const kept = repeated.filter((p) => !longer.some((l) => l.words > p.words && l.count >= p.count && ` ${l.phrase} `.includes(` ${p.phrase} `)));
  return kept.sort((a, b) => b.count * b.words - a.count * a.words || b.words - a.words || a.firstIndex - b.firstIndex).slice(0, o.limit ?? 300);
}

/** Remove one copy of each doubled word. */
export function fixDoubled(text: string): string {
  return text.replace(/(?<![\p{L}\p{N}])([\p{L}\p{M}]+)(\s+)\1(?![\p{L}\p{N}])/giu, (all, a: string) => (OFTEN_INTENDED.has(a.toLocaleLowerCase()) ? all : a));
}
