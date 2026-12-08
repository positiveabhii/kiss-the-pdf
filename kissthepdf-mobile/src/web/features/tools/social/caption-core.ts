// Copied from kissthepdf-web/src/features/tools/social/caption-core.ts by scripts/sync-from-web.mjs (source sha256 678001113e36).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
/**
 * Caption formatting for Instagram, LinkedIn, TikTok and friends: keep blank
 * lines, tidy spaces, move and de-duplicate hashtags, and count against the
 * platform limit. Pure functions, unit-tested.
 */

import { graphemeCount, xLength } from "../everyday/text-core";
import { HASHTAG_RE } from "./hashtag-core";
import type { TextLimit } from "./platforms";

export type SpacerKind = "braille" | "zwsp" | "dot" | "none";

/** What goes on an empty line so the app keeps it. */
export const SPACERS: Record<SpacerKind, { char: string; label: string; hint: string }> = {
  braille: { char: "\u2800", label: "Invisible (Braille blank)", hint: "U+2800 looks empty but counts as a character, so apps keep the line." },
  zwsp: { char: "\u200B", label: "Zero-width space", hint: "U+200B is fully invisible; a few apps strip it, so test once." },
  dot: { char: ".", label: "Visible dot", hint: "A plain full stop, the old-school way. Works everywhere." },
  none: { char: "", label: "None (plain blank lines)", hint: "Leaves empty lines as they are." },
};

export type CaptionOptions = {
  spacer: SpacerKind;
  /** Remove spaces at the end of lines (a trailing space can make Instagram drop the line break). */
  trimLines: boolean;
  /** Turn runs of blank lines into a single blank line. */
  collapseBlank: boolean;
  /** Gather every hashtag at the end of the caption. */
  hashtagsToEnd: boolean;
  /** Put three spacer lines between the text and the hashtags. */
  hashtagGap: boolean;
  /** Drop repeated hashtags (case-insensitive). */
  dedupeHashtags: boolean;
  /** Keep at most this many hashtags (when moving them to the end). */
  maxHashtags?: number;
};

export const DEFAULT_CAPTION_OPTIONS: CaptionOptions = {
  spacer: "braille",
  trimLines: true,
  collapseBlank: true,
  hashtagsToEnd: false,
  hashtagGap: false,
  dedupeHashtags: true,
};

export type CaptionResult = {
  text: string;
  /** Hashtags in the result, without #. */
  hashtags: string[];
  /** Repeated hashtags removed. */
  duplicates: string[];
  /** Hashtags dropped because of `maxHashtags`. */
  overCap: string[];
  /** Blank lines that received a spacer. */
  spacedLines: number;
};

const isTag = (body: string) => !/^[\p{N}_]+$/u.test(body);
const SPACE_LIKE = /[ \t\u00A0\u2800\u200B]+$/u;

/** Formats a caption. Empty input gives an empty result. */
export function formatCaption(input: string, o: CaptionOptions): CaptionResult {
  const spacer = SPACERS[o.spacer].char;
  let lines = input.replace(/\r\n?/g, "\n").split("\n");
  // Lines that are only an old spacer count as blank, so re-formatting is idempotent.
  lines = lines.map((l) => {
    const t = l.replace(/[\s\u2800\u200B]/gu, "");
    return t === "" || t === "." ? "" : l;
  });
  if (o.trimLines) lines = lines.map((l) => l.replace(SPACE_LIKE, ""));

  const all: string[] = [];
  const duplicates: string[] = [];
  const seen = new Set<string>();
  const keepTag = (body: string) => {
    const k = body.toLocaleLowerCase();
    if (seen.has(k)) {
      duplicates.push(body);
      return false;
    }
    seen.add(k);
    all.push(body);
    return true;
  };

  if (o.hashtagsToEnd) {
    lines = lines.map((line) => {
      if (!/[#＃]/.test(line)) return line;
      const stripped = line.replace(HASHTAG_RE, (m, body: string) => {
        if (!isTag(body)) return m;
        if (!o.dedupeHashtags) all.push(body);
        else keepTag(body);
        return "";
      });
      // A line that only held hashtags disappears; otherwise tidy the gaps they left.
      if (!stripped.trim()) return "\u0000";
      return stripped.replace(/[ \t]{2,}/g, " ").replace(/[ \t]+([.,!?;:])/g, "$1").replace(/[ \t]+$/, "");
    });
    lines = lines.filter((l) => l !== "\u0000");
  } else if (o.dedupeHashtags) {
    lines = lines.map((line) =>
      line.replace(HASHTAG_RE, (m, body: string) => (!isTag(body) || keepTag(body) ? m : "")).replace(/[ \t]{2,}/g, " ").replace(/[ \t]+$/, "")
    );
  } else {
    for (const l of lines) for (const m of l.matchAll(HASHTAG_RE)) if (isTag(m[1])) all.push(m[1]);
  }

  // Trim blank lines at both ends, optionally collapse runs.
  while (lines.length && !lines[0].trim()) lines.shift();
  while (lines.length && !lines[lines.length - 1].trim()) lines.pop();
  if (o.collapseBlank) lines = lines.filter((l, i) => l.trim() || (i > 0 && lines[i - 1].trim()));

  let overCap: string[] = [];
  let tags = all;
  if (o.hashtagsToEnd && o.maxHashtags !== undefined && tags.length > o.maxHashtags) {
    overCap = tags.slice(o.maxHashtags);
    tags = tags.slice(0, o.maxHashtags);
  }

  let spacedLines = 0;
  const fill = (l: string) => {
    if (l.trim()) return l;
    spacedLines++;
    return spacer;
  };
  const body = lines.map(fill);
  if (o.hashtagsToEnd && tags.length) {
    const tagLine = tags.map((t) => `#${t}`).join(" ");
    if (body.length) {
      if (o.hashtagGap) {
        const dot = spacer || ".";
        body.push(dot, dot, dot);
      } else body.push(fill(""));
    }
    body.push(tagLine);
  }
  return { text: body.join("\n"), hashtags: tags, duplicates, overCap, spacedLines };
}

/** Characters as the platform counts them (weighted for X). */
export function countFor(limit: Pick<TextLimit, "weighted">, text: string): number {
  return limit.weighted ? xLength(text) : graphemeCount(text);
}

/**
 * The part of `text` that shows before "more": the first `visible`
 * characters, cut back to the last space so a word isn't split.
 */
export function visiblePart(text: string, visible: number): { shown: string; hidden: string } {
  const chars = Array.from(text);
  if (chars.length <= visible) return { shown: text, hidden: "" };
  let cut = visible;
  const head = chars.slice(0, visible).join("");
  const sp = Math.max(head.lastIndexOf(" "), head.lastIndexOf("\n"));
  if (sp > visible * 0.6) cut = Array.from(head.slice(0, sp)).length;
  return { shown: chars.slice(0, cut).join(""), hidden: chars.slice(cut).join("") };
}
