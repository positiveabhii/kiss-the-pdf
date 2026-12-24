/**
 * YouTube metadata rules: tag budget, title and description checks, and
 * chapter (timestamp) parsing and validation. Pure functions, unit-tested in
 * youtube-core.test.ts. Limits come from platforms.ts.
 */

import { makeTranslate, type Translate } from "@/i18n/format";
import { STOP_WORDS, graphemeCount } from "../everyday/text-core";
import { LIMIT_BY_ID } from "./platforms";

export const TITLE_LIMIT = LIMIT_BY_ID.get("youtube-title")!.limit;
export const TITLE_VISIBLE = LIMIT_BY_ID.get("youtube-title")!.visible ?? 70;
export const DESCRIPTION_LIMIT = LIMIT_BY_ID.get("youtube-description")!.limit;
export const DESCRIPTION_VISIBLE = LIMIT_BY_ID.get("youtube-description")!.visible ?? 150;
export const TAGS_LIMIT = LIMIT_BY_ID.get("youtube-tags")!.limit;
/** YouTube ignores every hashtag in a video when there are more than this many. */
export const HASHTAG_MAX = 60;
/** Chapters: at least this many, each at least this long. */
export const MIN_CHAPTERS = 3;
export const MIN_CHAPTER_SECONDS = 10;

/* ------------------------------------------------------------------ Tags */

/** Clean one tag: no angle brackets or commas, single spaces, no leading #. */
export function cleanTag(raw: string): string {
  return raw
    .replace(/[<>,"]/g, " ")
    .replace(/^#+/, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** Split pasted tags (commas, new lines or tabs) into clean, de-duplicated tags. */
export function parseTags(input: string): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const part of input.split(/[,\n\t]+/)) {
    const t = cleanTag(part);
    const key = t.toLocaleLowerCase();
    if (!t || seen.has(key)) continue;
    seen.add(key);
    out.push(t);
  }
  return out;
}

/** Characters one tag uses in YouTube's 500-character budget (a tag with a space is counted with its quotes). */
export function tagCost(tag: string): number {
  return graphemeCount(tag) + (/\s/.test(tag) ? 2 : 0);
}

/** Total characters YouTube counts for a tag list: tag costs plus a comma between tags. */
export function tagsLength(tags: string[]): number {
  if (!tags.length) return 0;
  return tags.reduce((n, t) => n + tagCost(t), 0) + (tags.length - 1);
}

/** Add tags to a list, skipping duplicates and anything that would go over the budget. Returns the list and what didn't fit. */
export function mergeTags(current: string[], add: string[], limit = TAGS_LIMIT): { tags: string[]; skipped: string[] } {
  const tags = [...current];
  const seen = new Set(tags.map((t) => t.toLocaleLowerCase()));
  const skipped: string[] = [];
  for (const raw of add) {
    const t = cleanTag(raw);
    const key = t.toLocaleLowerCase();
    if (!t || seen.has(key)) continue;
    if (tagsLength([...tags, t]) > limit) {
      skipped.push(t);
      continue;
    }
    seen.add(key);
    tags.push(t);
  }
  return { tags, skipped };
}

const wordsOf = (s: string) =>
  s
    .toLocaleLowerCase()
    .replace(/https?:\/\/\S+/g, " ")
    .replace(/[#@]\S+/g, " ")
    .split(/[^\p{L}\p{N}'+]+/u)
    .map((w) => w.replace(/^'+|'+$/g, ""))
    .filter(Boolean);

const useful = (w: string) => w.length > 1 && !STOP_WORDS.has(w) && !/^\d+$/.test(w);

/**
 * Tag ideas from the title and description without AI: the whole title (if
 * short), two- and three-word phrases from the title, then the most frequent
 * meaningful words and phrases of the description.
 */
export function suggestTags(title: string, description: string, max = 20): string[] {
  const out: string[] = [];
  const push = (t: string) => {
    const c = cleanTag(t);
    if (c && graphemeCount(c) <= 60 && !out.some((o) => o.toLocaleLowerCase() === c.toLocaleLowerCase())) out.push(c);
  };
  // Phrases never cross a separator such as ":" or "|" in the title.
  const segments = title
    .split(/\s[|:–—-]+\s|[|:–—]+/)
    .map(wordsOf)
    .filter((w) => w.length);
  const tw = segments.flat();
  if (tw.length >= 2 && tw.length <= 8) push(tw.join(" "));
  for (const n of [3, 2]) {
    for (const seg of segments) {
      for (let i = 0; i + n <= seg.length; i++) {
        const gram = seg.slice(i, i + n);
        if (useful(gram[0]) && useful(gram[n - 1])) push(gram.join(" "));
      }
    }
  }
  // Single words only when the title is short; otherwise the phrases cover them.
  const singles = tw.filter((w) => useful(w) && w.length > 2);
  if (singles.length <= 4) singles.forEach(push);

  const dw = wordsOf(description);
  const counts = new Map<string, number>();
  for (let i = 0; i < dw.length; i++) {
    if (useful(dw[i]) && dw[i].length > 2) counts.set(dw[i], (counts.get(dw[i]) ?? 0) + 1);
    if (i + 1 < dw.length && useful(dw[i]) && useful(dw[i + 1])) {
      const k = `${dw[i]} ${dw[i + 1]}`;
      counts.set(k, (counts.get(k) ?? 0) + 1.5);
    }
  }
  [...counts.entries()]
    .filter(([, c]) => c >= 2)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .forEach(([k]) => push(k));
  return out.slice(0, max);
}

/* ------------------------------------------------------------- Title / description */

export type Check = { level: "ok" | "warn" | "error"; text: string };

/** Readable problems with a title, worst first. */
export function titleChecks(title: string, t: Translate = makeTranslate(undefined)): Check[] {
  const text = title.trim();
  const out: Check[] = [];
  if (!text) return [{ level: "error", text: t("A title is required.") }];
  const n = graphemeCount(text);
  if (n > TITLE_LIMIT) out.push({ level: "error", text: t("{count} characters over YouTube's {limit}-character limit.", { count: n - TITLE_LIMIT, limit: TITLE_LIMIT }) });
  if (/[<>]/.test(text)) out.push({ level: "error", text: t("YouTube doesn't accept < or > in titles.") });
  if (n > TITLE_VISIBLE && n <= TITLE_LIMIT) out.push({ level: "warn", text: t("Search results usually cut titles after about {count} characters; put the key words first.", { count: TITLE_VISIBLE }) });
  const letters = text.replace(/[^\p{L}]/gu, "");
  const upper = text.replace(/[^\p{Lu}]/gu, "");
  if (letters.length >= 12 && upper.length / letters.length > 0.6) out.push({ level: "warn", text: t("Mostly capital letters. All-caps titles read as shouting; capitalise one or two words at most.") });
  if (/([!?])\1{2,}/.test(text)) out.push({ level: "warn", text: t("Repeated punctuation (!!!, ???) looks like clickbait.") });
  const tags = text.match(/#[\p{L}\p{N}_]+/gu) ?? [];
  if (tags.length) out.push({ level: "warn", text: t("Hashtags in the title push the real words out of view; put them in the description.") });
  if (n < 20) out.push({ level: "warn", text: t("Very short. A few more descriptive words help people find the video.") });
  if (!out.length) out.push({ level: "ok", text: t("Length and format look good.") });
  return out;
}

/** Title as shown in a search result: cut at about `visible` characters with an ellipsis. */
export function truncateAt(text: string, visible: number): { shown: string; cut: boolean } {
  const chars = Array.from(text.trim());
  if (chars.length <= visible) return { shown: chars.join(""), cut: false };
  let s = chars.slice(0, visible).join("");
  const sp = s.lastIndexOf(" ");
  if (sp > visible * 0.6) s = s.slice(0, sp);
  return { shown: `${s.trimEnd()}…`, cut: true };
}

/** Hashtags in a description, in order, de-duplicated. */
export function descriptionHashtags(description: string): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const m of description.matchAll(/(^|[^\p{L}\p{N}_&/])#([\p{L}\p{N}_]*\p{L}[\p{L}\p{N}_]*)/gu)) {
    const key = m[2].toLocaleLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(`#${m[2]}`);
  }
  return out;
}

export function descriptionChecks(description: string, t: Translate = makeTranslate(undefined)): Check[] {
  const d = description.trim();
  if (!d) return [{ level: "warn", text: t("No description yet. The first lines appear in search and above “…more”.") }];
  const out: Check[] = [];
  const n = graphemeCount(d);
  if (n > DESCRIPTION_LIMIT) out.push({ level: "error", text: t("{count} characters over YouTube's {limit}-character limit.", { count: n - DESCRIPTION_LIMIT, limit: DESCRIPTION_LIMIT.toLocaleString("en-US") }) });
  if (/[<>]/.test(d)) out.push({ level: "error", text: t("YouTube doesn't accept < or > in descriptions.") });
  const tags = descriptionHashtags(d);
  if (tags.length > HASHTAG_MAX) out.push({ level: "error", text: t("{count} hashtags: with more than {max}, YouTube ignores all of them.", { count: tags.length, max: HASHTAG_MAX }) });
  else if (tags.length > 15) out.push({ level: "warn", text: t("{count} hashtags. A handful of specific ones works better.", { count: tags.length }) });
  const firstLine = d.split("\n")[0];
  if (/https?:\/\//.test(firstLine)) out.push({ level: "warn", text: t("The first line is a link. Start with a sentence about the video; it shows in search.") });
  const chapters = parseChapters(d);
  if (chapters.entries.length) {
    const problems = chapterProblems(chapters.entries, undefined, t);
    out.push(problems.length ? { level: "warn", text: t("Chapters found but YouTube won't use them: {problem}", { problem: problems[0] }) } : { level: "ok", text: t("{count} chapters found; YouTube will show them.", { count: chapters.entries.length }) });
  }
  if (!out.length) out.push({ level: "ok", text: t("Length and format look good.") });
  return out;
}

/* ------------------------------------------------------------------ Chapters */

export type Chapter = { seconds: number; title: string };

/** "1:02:03" / "02:03" / "2:3"? → seconds, or null. Minutes and seconds must be < 60 when an hour or minute part precedes. */
export function parseTime(s: string): number | null {
  const m = /^(?:(\d{1,2}):)?(\d{1,3}):(\d{2})$/.exec(s.trim());
  if (!m) return null;
  const h = m[1] ? Number(m[1]) : 0;
  const min = Number(m[2]);
  const sec = Number(m[3]);
  if (sec >= 60 || (m[1] && min >= 60)) return null;
  return h * 3600 + min * 60 + sec;
}

/** Seconds → "0:00", "12:05" or "1:02:03" (hours shown when `withHours` or needed). */
export function formatTime(total: number, withHours = false): string {
  const t = Math.max(0, Math.round(total));
  const h = Math.floor(t / 3600);
  const m = Math.floor((t % 3600) / 60);
  const s = t % 60;
  const ss = String(s).padStart(2, "0");
  if (h || withHours) return `${h}:${String(m).padStart(2, "0")}:${ss}`;
  return `${m}:${ss}`;
}

const TIME_RE = /(?:\d{1,2}:)?\d{1,3}:\d{2}/;

/**
 * Chapter lines from free text: "0:00 Intro", "Intro - 0:00", "(0:00) Intro",
 * "00:00:00 – Intro". Lines without a timestamp are listed in `ignored`.
 */
export function parseChapters(text: string): { entries: Chapter[]; ignored: string[] } {
  const entries: Chapter[] = [];
  const ignored: string[] = [];
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    const lead = new RegExp(`^[\\[(]?(${TIME_RE.source})[\\])]?\\s*[-–—:|.]?\\s*(.*)$`).exec(line);
    const trail = new RegExp(`^(.*?)\\s*[-–—:|]?\\s*[\\[(]?(${TIME_RE.source})[\\])]?$`).exec(line);
    let time: number | null = null;
    let title = "";
    if (lead && parseTime(lead[1]) !== null) {
      time = parseTime(lead[1]);
      title = lead[2];
    } else if (trail && trail[1] && parseTime(trail[2]) !== null) {
      time = parseTime(trail[2]);
      title = trail[1];
    }
    if (time === null) {
      ignored.push(line);
      continue;
    }
    entries.push({ seconds: time, title: title.replace(/^[-–—:|.\s]+|[-–—:|\s]+$/g, "").trim() });
  }
  return { entries, ignored };
}

/** Why YouTube would ignore these chapters (empty when they're valid). `videoSeconds` checks the last one. */
export function chapterProblems(chapters: Chapter[], videoSeconds?: number, t: Translate = makeTranslate(undefined)): string[] {
  const out: string[] = [];
  if (!chapters.length) return [t("No timestamps found.")];
  if (chapters[0].seconds !== 0) out.push(t("The first chapter must start at 0:00."));
  if (chapters.length < MIN_CHAPTERS) out.push(t("YouTube needs at least {count} chapters.", { count: MIN_CHAPTERS }));
  for (let i = 1; i < chapters.length; i++) {
    const gap = chapters[i].seconds - chapters[i - 1].seconds;
    if (gap <= 0) {
      out.push(t("Timestamps must go up: {time} comes after {previous}.", { time: formatTime(chapters[i].seconds), previous: formatTime(chapters[i - 1].seconds) }));
      break;
    }
    if (gap < MIN_CHAPTER_SECONDS) {
      out.push(t("“{title}” is {gap} s long; each chapter must be at least {min} seconds.", { title: chapters[i - 1].title || formatTime(chapters[i - 1].seconds), gap, min: MIN_CHAPTER_SECONDS }));
      break;
    }
  }
  if (videoSeconds && videoSeconds > 0) {
    const last = chapters[chapters.length - 1];
    if (last.seconds >= videoSeconds) out.push(t("{time} is past the end of the video.", { time: formatTime(last.seconds) }));
    else if (videoSeconds - last.seconds < MIN_CHAPTER_SECONDS) out.push(t("The last chapter is shorter than {count} seconds.", { count: MIN_CHAPTER_SECONDS }));
  }
  if (chapters.some((c) => !c.title)) out.push(t("Every chapter needs a title."));
  return out;
}

/** Chapters as YouTube description lines ("0:00 Intro"); hours are padded consistently when any chapter passes an hour. */
export function formatChapters(chapters: Chapter[]): string {
  const hours = chapters.some((c) => c.seconds >= 3600);
  return chapters.map((c) => `${formatTime(c.seconds, hours)} ${c.title}`.trimEnd()).join("\n");
}

/** Replace an existing chapter block in a description, or append the chapters at the end. */
export function putChaptersInDescription(description: string, chapters: Chapter[]): string {
  const block = formatChapters(chapters);
  const lines = description.split("\n");
  const isChapterLine = (l: string) => parseChapters(l).entries.length === 1;
  const start = lines.findIndex(isChapterLine);
  if (start >= 0) {
    let end = start;
    while (end + 1 < lines.length && (isChapterLine(lines[end + 1]) || (!lines[end + 1].trim() && end + 2 < lines.length && isChapterLine(lines[end + 2])))) end++;
    return [...lines.slice(0, start), block, ...lines.slice(end + 1)].join("\n");
  }
  const base = description.trimEnd();
  return base ? `${base}\n\nChapters\n${block}` : `Chapters\n${block}`;
}

/** A description skeleton with the sections creators usually include. */
export function descriptionTemplate(o: { title: string; tags: string[] }): string {
  const hashtags = o.tags
    .slice(0, 3)
    .map((t) => `#${t.replace(/[^\p{L}\p{N}_]+/gu, "")}`)
    .filter((t) => t.length > 1);
  return [
    o.title.trim() ? `In this video: ${o.title.trim()}.` : "One or two sentences on what this video is about and who it is for.",
    "",
    "What you'll learn:",
    "- First point",
    "- Second point",
    "- Third point",
    "",
    "Chapters",
    "0:00 Intro",
    "",
    "Links mentioned:",
    "- https://example.com",
    "",
    "Subscribe for more videos like this.",
    hashtags.length ? `\n${hashtags.join(" ")}` : "",
  ]
    .join("\n")
    .trimEnd();
}
