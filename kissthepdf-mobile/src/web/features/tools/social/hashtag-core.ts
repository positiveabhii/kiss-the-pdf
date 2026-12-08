// Copied from kissthepdf-web/src/features/tools/social/hashtag-core.ts by scripts/sync-from-web.mjs (source sha256 36deb810e9ed).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
/**
 * Hashtag and mention logic: turn words into hashtags, pull hashtags and
 * @mentions out of posts, and format lists. Pure functions, unit-tested.
 */

import { keywordDensity } from "../everyday/text-core";

export type TagStyle = "camel" | "lower" | "keep";
export type ListFormat = "space" | "lines" | "comma";

const WORD_CHARS = /[\p{L}\p{M}\p{N}_]+/gu;

/** Removes accents (é → e, ñ → n) but keeps letters from other scripts intact. */
export function stripAccents(s: string): string {
  return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").normalize("NFC");
}

/**
 * One hashtag body (without #) from a word or phrase, or null when nothing
 * valid is left. A hashtag can hold letters, marks, digits and underscores in
 * any script, but can't be digits only, because platforms don't link those.
 */
export function toHashtag(phrase: string, style: TagStyle = "camel", accents = false): string | null {
  let s = phrase.normalize("NFC").replace(/^[#＃\s]+/, "");
  if (accents) s = stripAccents(s);
  const parts = s.match(WORD_CHARS) ?? [];
  if (!parts.length) return null;
  let body: string;
  if (style === "lower") body = parts.join("").toLowerCase();
  else if (style === "camel") body = parts.map((p) => p.charAt(0).toUpperCase() + p.slice(1)).join("");
  else body = parts.join("");
  if (!body || /^[\p{N}_]+$/u.test(body)) return null;
  return body;
}

/** Case-insensitive de-duplication that keeps the first spelling. */
export function dedupe(tags: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const t of tags) {
    const k = t.toLocaleLowerCase();
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(t);
  }
  return out;
}

/** Splits a list typed as lines, commas, semicolons or existing hashtags into phrases. */
export function splitPhrases(text: string): string[] {
  return text
    .split(/[\n,;|]+|(?=[#＃])/)
    .map((p) => p.trim())
    .filter(Boolean);
}

/** Hashtags from a typed list: one hashtag per line / comma-separated phrase. */
export function hashtagsFromList(text: string, style: TagStyle, accents: boolean): string[] {
  return dedupe(splitPhrases(text).map((p) => toHashtag(p, style, accents)).filter((t): t is string => !!t));
}

/**
 * Hashtags picked from free text: the most frequent meaningful words and any
 * two-word phrase that repeats. Stop words and numbers are skipped.
 */
export function hashtagsFromText(text: string, style: TagStyle, accents: boolean, max = 15): string[] {
  const pairs = keywordDensity(text, 2, { limit: 5, minCount: 2 }).map((k) => k.phrase);
  const singles = keywordDensity(text, 1, { limit: max * 2 })
    .filter((k) => [...k.phrase].length >= 3)
    .map((k) => k.phrase);
  return dedupe([...pairs, ...singles].map((p) => toHashtag(p, style, accents)).filter((t): t is string => !!t)).slice(0, max);
}

// A tag starts after a non-word character (so "C#" or "page#2" are not tags) and holds
// letters, marks, digits and underscores in any script.
const HASHTAG_RE = /(?<![\p{L}\p{M}\p{N}_&#＃/])[#＃]([\p{L}\p{M}\p{N}_]+)/gu;
// Handles: letters, digits, underscores and inner dots (Instagram, Bluesky), optionally
// with a server (Mastodon @user@host). Not preceded by a word character, so emails don't match.
const MENTION_RE = /(?<![\p{L}\p{N}_.@/+-])@([A-Za-z0-9_](?:[A-Za-z0-9_.-]*[A-Za-z0-9_])?(?:@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+)?)/gu;

export type Found = { value: string; count: number };

function collect(text: string, re: RegExp, valid: (s: string) => boolean): Found[] {
  const map = new Map<string, Found>();
  for (const m of text.matchAll(re)) {
    const v = m[1];
    if (!valid(v)) continue;
    const k = v.toLocaleLowerCase();
    const cur = map.get(k);
    if (cur) cur.count++;
    else map.set(k, { value: v, count: 1 });
  }
  // Stable sort keeps first-seen order among equal counts.
  return [...map.values()].sort((a, b) => b.count - a.count);
}

/** Every distinct hashtag (without #), most used first. */
export function extractHashtags(text: string): Found[] {
  return collect(text, HASHTAG_RE, (v) => !/^[\p{N}_]+$/u.test(v));
}

/** Every distinct @handle (without @), most used first. Email addresses are ignored. */
export function extractMentions(text: string): Found[] {
  return collect(text, MENTION_RE, (v) => v.length <= 100);
}

/** Total number of hashtag occurrences in a text (for limit checks). */
export function countHashtags(text: string): number {
  let n = 0;
  for (const m of text.matchAll(HASHTAG_RE)) if (!/^[\p{N}_]+$/u.test(m[1])) n++;
  return n;
}

/** A list of tags as text, with `prefix` (# or @) added. */
export function formatList(tags: string[], format: ListFormat, prefix = "#"): string {
  const items = tags.map((t) => `${prefix}${t}`);
  return format === "lines" ? items.join("\n") : format === "comma" ? items.join(", ") : items.join(" ");
}

export { HASHTAG_RE };
