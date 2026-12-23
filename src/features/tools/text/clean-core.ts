/**
 * Text Cleaner: a pipeline of tidy-up steps for pasted text. Every step is
 * optional; they always run in the order listed in CLEAN_STEPS so the result
 * is predictable (e.g. lines are trimmed before duplicates are compared).
 */

import { htmlToText } from "./html-parse";
import { makeTranslate } from "@/i18n/format";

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

export function cleanText(input: string, o: CleanOptions, t = makeTranslate(undefined)): CleanReport {
  const num = (n: number) => n.toLocaleString("en");
  const changes: string[] = [];
  let text = input.replace(/\r\n?/g, "\n");

  if (o.stripHtml && /<[a-zA-Z!/][^>]*>|&[#a-zA-Z0-9]+;/.test(text)) {
    const before = text.length;
    text = htmlToText(text, { bullets: true });
    changes.push(before - text.length === 1 ? t("HTML removed ({count} character shorter)", { count: num(before - text.length) }) : t("HTML removed ({count} characters shorter)", { count: num(before - text.length) }));
  }
  if (o.invisible) {
    const n = text.match(INVISIBLE)?.length ?? 0;
    if (n) {
      text = text.replace(INVISIBLE, "");
      changes.push(n === 1 ? t("{count} invisible character removed", { count: num(n) }) : t("{count} invisible characters removed", { count: num(n) }));
    }
  }
  if (o.unicodeSpaces) {
    const n = text.match(UNICODE_SPACES)?.length ?? 0;
    if (n) {
      text = text.replace(UNICODE_SPACES, " ");
      changes.push(n === 1 ? t("{count} non-breaking or special space made normal", { count: num(n) }) : t("{count} non-breaking or special spaces made normal", { count: num(n) }));
    }
  }
  if (o.smartQuotes) {
    let n = 0;
    for (const [re, rep] of QUOTES) text = text.replace(re, () => (n++, rep));
    if (n) changes.push(n === 1 ? t("{count} curly quote straightened", { count: num(n) }) : t("{count} curly quotes straightened", { count: num(n) }));
  }
  if (o.typography) {
    let n = 0;
    for (const [re, rep] of TYPOGRAPHY) text = text.replace(re, () => (n++, rep));
    if (n) changes.push(n === 1 ? t("{count} dash, ellipsis or bullet converted", { count: num(n) }) : t("{count} dashes, ellipses or bullets converted", { count: num(n) }));
  }

  let lines = text.split("\n");

  if (o.collapseSpaces) {
    let n = 0;
    lines = lines.map((l) => {
      const lead = /^[ \t]*/.exec(l)![0];
      const body = l.slice(lead.length).replace(/[ \t]{2,}|\t/g, () => (n++, " "));
      return (o.trim === "both" || o.trim === "start" ? "" : lead) + body;
    });
    if (n) changes.push(n === 1 ? t("{count} run of extra spaces collapsed", { count: num(n) }) : t("{count} runs of extra spaces collapsed", { count: num(n) }));
  }
  if (o.trim !== "none") {
    let n = 0;
    lines = lines.map((l) => {
      const next = o.trim === "both" ? l.trim() : o.trim === "start" ? l.replace(/^\s+/, "") : l.replace(/\s+$/, "");
      if (next !== l) n++;
      return next;
    });
    if (n) changes.push(n === 1 ? t("{count} line trimmed", { count: num(n) }) : t("{count} lines trimmed", { count: num(n) }));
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
    if (before - lines.length) changes.push(before - lines.length === 1 ? t("{count} duplicate line removed", { count: num(before - lines.length) }) : t("{count} duplicate lines removed", { count: num(before - lines.length) }));
  }
  if (o.empty === "remove") {
    const before = lines.length;
    lines = lines.filter((l) => l.trim() !== "");
    if (before - lines.length) changes.push(before - lines.length === 1 ? t("{count} empty line removed", { count: num(before - lines.length) }) : t("{count} empty lines removed", { count: num(before - lines.length) }));
  } else if (o.empty === "collapse") {
    const before = lines.length;
    lines = lines.filter((l, i) => l.trim() !== "" || (i > 0 && lines[i - 1].trim() !== ""));
    while (lines.length && !lines[0].trim()) lines.shift();
    while (lines.length && !lines[lines.length - 1].trim()) lines.pop();
    if (before - lines.length) changes.push(before - lines.length === 1 ? t("{count} extra blank line removed", { count: num(before - lines.length) }) : t("{count} extra blank lines removed", { count: num(before - lines.length) }));
  }

  if (o.join === "all") {
    const parts = lines.map((l) => l.trim()).filter(Boolean);
    if (parts.length > 1) changes.push(t("{count} lines joined into one", { count: num(parts.length) }));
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
    if (joined) changes.push(joined === 1 ? t("{count} line break removed inside paragraphs", { count: num(joined) }) : t("{count} line breaks removed inside paragraphs", { count: num(joined) }));
    return { output: kept.map((p) => joinParts(p, o.joinWith)).join("\n\n"), changes };
  }
  return { output: lines.join("\n"), changes };
}

function joinParts(parts: string[], sep: string): string {
  return parts.join(sep.replace(/\\n/g, "\n").replace(/\\t/g, "\t"));
}
