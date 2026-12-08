// Copied from kissthepdf-web/src/features/tools/text/clean-core.ts by scripts/sync-from-web.mjs (source sha256 05e30cb88b44).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
/**
 * Text Cleaner: a pipeline of tidy-up steps for pasted text. Every step is
 * optional; they always run in the order listed in CLEAN_STEPS so the result
 * is predictable (e.g. lines are trimmed before duplicates are compared).
 */

import { htmlToText } from "./html-parse";

export type TrimMode = "none" | "both" | "start" | "end";
export type EmptyMode = "keep" | "collapse" | "remove";
export type JoinMode = "keep" | "paragraphs" | "all";

export type CleanOptions = {
  stripHtml: boolean;
  invisible: boolean;
  smartQuotes: boolean;
  /** Dashes, ellipsis, bullets and other typographic marks → ASCII. */
  typography: boolean;
  unicodeSpaces: boolean;
  trim: TrimMode;
  collapseSpaces: boolean;
  empty: EmptyMode;
  dedupe: boolean;
  dedupeIgnoreCase: boolean;
  join: JoinMode;
  /** Text placed between joined lines. */
  joinWith: string;
};

export const DEFAULT_CLEAN: CleanOptions = {
  stripHtml: false,
  invisible: true,
  smartQuotes: false,
  typography: false,
  unicodeSpaces: true,
  trim: "end",
  collapseSpaces: false,
  empty: "keep",
  dedupe: false,
  dedupeIgnoreCase: false,
  join: "keep",
  joinWith: " ",
};

/** Presets used by the variant pages (/remove-duplicate-lines …). */
export const CLEAN_PRESETS: Record<string, Partial<CleanOptions>> = {
  default: { collapseSpaces: true, trim: "both", empty: "collapse" },
  "remove-duplicates": { dedupe: true, trim: "both" },
  "remove-empty": { empty: "remove" },
  "remove-spaces": { collapseSpaces: true, trim: "both", empty: "collapse" },
  "remove-line-breaks": { join: "paragraphs", trim: "both", collapseSpaces: true },
  "smart-quotes": { smartQuotes: true, typography: true },
  "strip-html": { stripHtml: true, collapseSpaces: true, trim: "both", empty: "collapse" },
};

export function presetOptions(preset: string | undefined): CleanOptions {
  return { ...DEFAULT_CLEAN, ...(CLEAN_PRESETS[preset ?? "default"] ?? {}) };
}

/** Zero-width and formatting characters people never mean to paste. */
const INVISIBLE = /[​-‍⁠-⁤﻿­᠎͏‎‏‪-‮⁦-⁩]/g;
/** Unicode spaces other than the normal space and tab. */
const UNICODE_SPACES = /[   -   　]/g;

const QUOTES: [RegExp, string][] = [
  [/[‘’‚‛′`´]/g, "'"],
  [/[“”„‟″«»]/g, '"'],
];
const TYPOGRAPHY: [RegExp, string][] = [
  [/[–‒−]/g, "-"],
  [/—|―/g, "--"],
  [/…/g, "..."],
  [/[•●▪‣⁃]/g, "-"],
  [/‹/g, "<"],
  [/›/g, ">"],
];

export type CleanReport = {
  output: string;
  /** Human-readable list of what changed, e.g. ["3 duplicate lines removed"]. */
  changes: string[];
};

const plural = (n: number, one: string, many = `${one}s`) => `${n.toLocaleString("en")} ${n === 1 ? one : many}`;

export function cleanText(input: string, o: CleanOptions): CleanReport {
  const changes: string[] = [];
  let text = input.replace(/\r\n?/g, "\n");

  if (o.stripHtml && /<[a-zA-Z!/][^>]*>|&[#a-zA-Z0-9]+;/.test(text)) {
    const before = text.length;
    text = htmlToText(text, { bullets: true });
    changes.push(`HTML removed (${plural(before - text.length, "character")} shorter)`);
  }
  if (o.invisible) {
    const n = text.match(INVISIBLE)?.length ?? 0;
    if (n) {
      text = text.replace(INVISIBLE, "");
      changes.push(`${plural(n, "invisible character")} removed`);
    }
  }
  if (o.unicodeSpaces) {
    const n = text.match(UNICODE_SPACES)?.length ?? 0;
    if (n) {
      text = text.replace(UNICODE_SPACES, " ");
      changes.push(`${plural(n, "non-breaking or special space")} made normal`);
    }
  }
  if (o.smartQuotes) {
    let n = 0;
    for (const [re, rep] of QUOTES) text = text.replace(re, () => (n++, rep));
    if (n) changes.push(`${plural(n, "curly quote")} straightened`);
  }
  if (o.typography) {
    let n = 0;
    for (const [re, rep] of TYPOGRAPHY) text = text.replace(re, () => (n++, rep));
    if (n) changes.push(`${plural(n, "dash, ellipsis or bullet", "dashes, ellipses or bullets")} converted`);
  }

  let lines = text.split("\n");

  if (o.collapseSpaces) {
    let n = 0;
    lines = lines.map((l) => {
      const lead = /^[ \t]*/.exec(l)![0];
      const body = l.slice(lead.length).replace(/[ \t]{2,}|\t/g, () => (n++, " "));
      return (o.trim === "both" || o.trim === "start" ? "" : lead) + body;
    });
    if (n) changes.push(`${plural(n, "run of extra spaces", "runs of extra spaces")} collapsed`);
  }
  if (o.trim !== "none") {
    let n = 0;
    lines = lines.map((l) => {
      const t = o.trim === "both" ? l.trim() : o.trim === "start" ? l.replace(/^\s+/, "") : l.replace(/\s+$/, "");
      if (t !== l) n++;
      return t;
    });
    if (n) changes.push(`${plural(n, "line")} trimmed`);
  }
  if (o.dedupe) {
    const seen = new Set<string>();
    const before = lines.length;
    lines = lines.filter((l) => {
      if (!l.trim()) return true; // blank lines are handled by the empty-line option
      const key = o.dedupeIgnoreCase ? l.toLocaleLowerCase() : l;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
    if (before - lines.length) changes.push(`${plural(before - lines.length, "duplicate line")} removed`);
  }
  if (o.empty === "remove") {
    const before = lines.length;
    lines = lines.filter((l) => l.trim() !== "");
    if (before - lines.length) changes.push(`${plural(before - lines.length, "empty line")} removed`);
  } else if (o.empty === "collapse") {
    const before = lines.length;
    lines = lines.filter((l, i) => l.trim() !== "" || (i > 0 && lines[i - 1].trim() !== ""));
    while (lines.length && !lines[0].trim()) lines.shift();
    while (lines.length && !lines[lines.length - 1].trim()) lines.pop();
    if (before - lines.length) changes.push(`${plural(before - lines.length, "extra blank line")} removed`);
  }

  if (o.join === "all") {
    const parts = lines.map((l) => l.trim()).filter(Boolean);
    if (parts.length > 1) changes.push(`${plural(parts.length, "line")} joined into one`);
    return { output: joinParts(parts, o.joinWith), changes };
  }
  if (o.join === "paragraphs") {
    const paras: string[][] = [[]];
    for (const l of lines) {
      if (l.trim() === "") {
        if (paras[paras.length - 1].length) paras.push([]);
      } else paras[paras.length - 1].push(l.trim());
    }
    const kept = paras.filter((p) => p.length);
    const joined = kept.reduce((s, p) => s + Math.max(0, p.length - 1), 0);
    if (joined) changes.push(`${plural(joined, "line break")} removed inside paragraphs`);
    return { output: kept.map((p) => joinParts(p, o.joinWith)).join("\n\n"), changes };
  }
  return { output: lines.join("\n"), changes };
}

function joinParts(parts: string[], sep: string): string {
  return parts.join(sep.replace(/\\n/g, "\n").replace(/\\t/g, "\t"));
}
