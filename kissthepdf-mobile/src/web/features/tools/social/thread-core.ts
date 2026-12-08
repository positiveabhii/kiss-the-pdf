// Copied from kissthepdf-web/src/features/tools/social/thread-core.ts by scripts/sync-from-web.mjs (source sha256 63edc4b7166a).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
/**
 * Splits long text into a numbered thread of posts that each fit the
 * platform limit, breaking at paragraphs first, then lines, sentences and
 * words. A line containing only "---" forces a new post. Pure, unit-tested.
 */

import { graphemeCount, xLength } from "../everyday/text-core";

export type ThreadPlatform = "x" | "threads" | "bluesky" | "mastodon" | "custom";
export type Numbering = "none" | "slash" | "paren" | "short";

/** Default per-post limits at the time of writing (see platforms.ts for the full table). */
export const THREAD_PLATFORMS: Record<Exclude<ThreadPlatform, "custom">, { label: string; limit: number; weighted: boolean }> = {
  x: { label: "X (Twitter)", limit: 280, weighted: true },
  threads: { label: "Threads", limit: 500, weighted: false },
  bluesky: { label: "Bluesky", limit: 300, weighted: false },
  mastodon: { label: "Mastodon", limit: 500, weighted: false },
};

export type ThreadOptions = {
  limit: number;
  /** X weighting (links 23, CJK and emoji 2) instead of plain characters. */
  weighted: boolean;
  numbering: Numbering;
  position: "start" | "end";
};

export type Post = { text: string; length: number };

export const counter = (weighted: boolean) => (weighted ? xLength : graphemeCount);

/** The counter text for post i of n. */
export function label(style: Numbering, i: number, n: number): string {
  if (style === "slash") return `${i}/${n}`;
  if (style === "paren") return `(${i}/${n})`;
  if (style === "short") return `${i}/`;
  return "";
}

type Unit = { text: string; sep: string; forceBreak: boolean };

const SENTENCE_SPLIT = /(?<=[.!?…。！？]["'”’)\]]?)\s+/u;

function graphemes(s: string): string[] {
  const S = (Intl as unknown as { Segmenter?: new (l?: string, o?: { granularity: string }) => { segment: (s: string) => Iterable<{ segment: string }> } }).Segmenter;
  return S ? Array.from(new S(undefined, { granularity: "grapheme" }).segment(s), (x) => x.segment) : Array.from(s);
}

/** Cuts a word that is longer than a whole post into pieces that fit. */
function hardSplit(word: string, budget: number, count: (s: string) => number): string[] {
  const out: string[] = [];
  let cur = "";
  for (const g of graphemes(word)) {
    if (cur && count(cur + g) > budget) {
      out.push(cur);
      cur = "";
    }
    cur += g;
  }
  if (cur) out.push(cur);
  return out;
}

/** Breaks text into the smallest pieces needed so every piece fits `budget`. */
function units(text: string, budget: number, count: (s: string) => number): Unit[] {
  const out: Unit[] = [];
  const sections = text.replace(/\r\n?/g, "\n").split(/^[ \t]*-{3,}[ \t]*$/m);
  sections.forEach((section, si) => {
    let first = true;
    const push = (t: string, sep: string) => {
      out.push({ text: t, sep, forceBreak: first && si > 0 });
      first = false;
    };
    const paragraphs = section.split(/\n[ \t]*\n+/).map((p) => p.trim()).filter(Boolean);
    for (const para of paragraphs) {
      if (count(para) <= budget) {
        push(para, "\n\n");
        continue;
      }
      let lineSep = "\n\n";
      for (const line of para.split("\n").map((l) => l.trim()).filter(Boolean)) {
        if (count(line) <= budget) {
          push(line, lineSep);
          lineSep = "\n";
          continue;
        }
        let sentSep = lineSep;
        for (const sentence of line.split(SENTENCE_SPLIT).filter(Boolean)) {
          if (count(sentence) <= budget) {
            push(sentence, sentSep);
            sentSep = " ";
            continue;
          }
          let wordSep = sentSep;
          for (const word of sentence.split(/\s+/).filter(Boolean)) {
            const pieces = count(word) <= budget ? [word] : hardSplit(word, budget, count);
            pieces.forEach((p, i) => push(p, i === 0 ? wordSep : ""));
            wordSep = " ";
          }
          sentSep = " ";
        }
        lineSep = "\n";
      }
    }
  });
  return out;
}

function pack(list: Unit[], budget: number, count: (s: string) => number): string[] {
  const posts: string[] = [];
  let cur = "";
  for (const u of list) {
    if (!cur) {
      cur = u.text;
      continue;
    }
    const joined = cur + u.sep + u.text;
    if (!u.forceBreak && count(joined) <= budget) cur = joined;
    else {
      posts.push(cur);
      cur = u.text;
    }
  }
  if (cur) posts.push(cur);
  return posts;
}

/** Splits `text` into posts that each fit `o.limit`, counter included. */
export function splitThread(text: string, o: ThreadOptions): Post[] {
  if (!text.trim()) return [];
  const count = counter(o.weighted);
  const limit = Math.max(20, Math.floor(o.limit));
  let n = 1;
  let posts: string[] = [];
  // The counter's width depends on how many digits the post count has; repeat until it is stable.
  for (let pass = 0; pass < 6; pass++) {
    const reserve = o.numbering === "none" ? 0 : count(label(o.numbering, n, n)) + 1;
    const budget = limit - reserve;
    posts = pack(units(text, budget, count), budget, count);
    if (String(posts.length).length <= String(n).length) break;
    n = posts.length;
  }
  const total = posts.length;
  return posts.map((p, i) => {
    const l = label(o.numbering, i + 1, total);
    const t = !l ? p : o.position === "start" ? `${l} ${p}` : `${p} ${l}`;
    return { text: t, length: count(t) };
  });
}

/** Removes a leading or trailing counter such as "1/5", "(2/5)" or "3/". */
export function stripNumbering(post: string): string {
  return post
    .trim()
    .replace(/^\(?\d{1,3}\s*\/\s*\d{0,3}\)?[.:]?\s+/, "")
    .replace(/\s+\(?\d{1,3}\s*\/\s*\d{0,3}\)?$/, "")
    .trim();
}
