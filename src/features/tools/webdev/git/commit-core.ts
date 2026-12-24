/**
 * Conventional Commits 1.0.0 message builder and linter, plus safe shell
 * quoting for the matching `git commit` command.
 */

import { makeTranslate, type Translate } from "@/i18n/format";
import { msg } from "@/i18n/msg";

const en: Translate = makeTranslate(undefined);
export const COMMIT_TYPES: { type: string; desc: string; bump: string }[] = [
  { type: "feat", desc: msg("A new feature for users"), bump: "minor" },
  { type: "fix", desc: msg("A bug fix for users"), bump: "patch" },
  { type: "docs", desc: msg("Documentation only"), bump: "none" },
  { type: "style", desc: msg("Formatting, whitespace, semicolons; no code change"), bump: "none" },
  { type: "refactor", desc: msg("Code change that neither fixes a bug nor adds a feature"), bump: "none" },
  { type: "perf", desc: msg("A change that improves performance"), bump: "patch" },
  { type: "test", desc: msg("Adding or correcting tests"), bump: "none" },
  { type: "build", desc: msg("Build system or dependencies (npm, webpack, Gradle)"), bump: "none" },
  { type: "ci", desc: msg("CI configuration and scripts (GitHub Actions, CircleCI)"), bump: "none" },
  { type: "chore", desc: msg("Maintenance that doesn't touch src or tests"), bump: "none" },
  { type: "revert", desc: msg("Reverts a previous commit"), bump: "patch" },
];

export type CommitInput = {
  type: string;
  scope: string;
  subject: string;
  body: string;
  breaking: boolean;
  /** Text for the BREAKING CHANGE footer; empty = only the "!" marker. */
  breakingNote: string;
  issues: string;
  /** "Closes" | "Fixes" | "Refs" */
  issueKeyword: string;
  coAuthors: string;
  wrap: number;
};

/** Greedy word wrap that keeps long words (URLs) intact and preserves paragraphs and list items. */
export function wrapText(text: string, width: number): string {
  if (!width) return text.trim();
  return text
    .replace(/\r\n?/g, "\n")
    .trim()
    .split(/\n{2,}/)
    .map((para) => {
      const lines = para.split("\n");
      // Keep bullet lists line by line; wrap each item with a hanging indent.
      const isList = lines.every((l) => /^\s*([-*]|\d+\.)\s/.test(l) || /^\s{2,}\S/.test(l));
      const items = isList ? lines : [lines.join(" ")];
      return items
        .map((item) => {
          const m = /^(\s*(?:[-*]|\d+\.)\s+)/.exec(item);
          const indent = m ? " ".repeat(m[1].length) : "";
          const words = item.trim().split(/\s+/);
          const out: string[] = [];
          let line = "";
          for (const w of words) {
            if (!line) line = (out.length ? indent : "") + w;
            else if ((line + " " + w).length <= width) line += " " + w;
            else {
              out.push(line);
              line = indent + w;
            }
          }
          if (line) out.push(line);
          return out.join("\n");
        })
        .join("\n");
    })
    .join("\n\n");
}

export function header(c: Pick<CommitInput, "type" | "scope" | "subject" | "breaking">): string {
  const scope = c.scope.trim() ? `(${c.scope.trim()})` : "";
  return `${c.type}${scope}${c.breaking ? "!" : ""}: ${c.subject.trim()}`;
}

export function footers(c: CommitInput): string[] {
  const out: string[] = [];
  if (c.breaking && c.breakingNote.trim()) out.push(`BREAKING CHANGE: ${c.breakingNote.trim().replace(/\s*\n\s*/g, " ")}`);
  const issues = c.issues
    .split(/[\s,]+/)
    .map((s) => s.trim())
    .filter(Boolean)
    .map((s) => (/^\d+$/.test(s) ? `#${s}` : s));
  if (issues.length) {
    // "Closes #1, #2" is not parsed by every tool; one footer per issue is safest.
    if (c.issueKeyword === "Refs") out.push(`Refs: ${issues.join(", ")}`);
    else for (const i of issues) out.push(`${c.issueKeyword} ${i}`);
  }
  for (const line of c.coAuthors.split("\n").map((s) => s.trim()).filter(Boolean)) out.push(`Co-authored-by: ${line}`);
  return out;
}

export function buildMessage(c: CommitInput): { header: string; body: string; footer: string; full: string } {
  const h = header(c);
  const body = c.body.trim() ? wrapText(c.body, c.wrap) : "";
  const footer = footers(c).join("\n");
  return { header: h, body, footer, full: [h, body, footer].filter(Boolean).join("\n\n") };
}

/** POSIX shell single-quoting: works in bash, zsh, sh and Git Bash. */
export function shellQuote(s: string): string {
  return `'${s.replace(/'/g, `'\\''`)}'`;
}

/** `git commit -m … -m …`: each -m becomes its own paragraph, exactly like the message. */
export function gitCommand(m: { header: string; body: string; footer: string }): string {
  return ["git commit", ...[m.header, m.body, m.footer].filter(Boolean).map((p) => `-m ${shellQuote(p)}`)].join(" ");
}

const NOT_IMPERATIVE = /^(added|adds|adding|fixed|fixes|fixing|updated|updates|updating|changed|changes|changing|removed|removes|removing|implemented|implements|created|creates|improved|improves|refactored|renamed|deleted|moved|bumped|merged)\b/i;

export type Lint = { level: "error" | "warning"; message: string };

export function lint(c: CommitInput, t: Translate = en): Lint[] {
  const out: Lint[] = [];
  const subject = c.subject.trim();
  const h = header(c);
  if (!c.type) out.push({ level: "error", message: t("Pick a type.") });
  if (!subject) out.push({ level: "error", message: t("Write a short description (the subject).") });
  if (c.scope.trim() && !/^[\w./-]+(?:,[\w./-]+)*$/.test(c.scope.trim())) out.push({ level: "warning", message: t("Scopes are usually a single word or path, like api or auth/session (no spaces).") });
  if (subject && /[.。]$/.test(subject)) out.push({ level: "warning", message: t("Drop the full stop at the end of the subject.") });
  if (subject && /^[A-Z][a-z]/.test(subject)) out.push({ level: "warning", message: t("Most projects (and commitlint's default) start the subject in lower case.") });
  if (subject && NOT_IMPERATIVE.test(subject)) out.push({ level: "warning", message: t("Use the imperative mood (\"add\", \"fix\", \"update\") rather than \"{word}\": the subject should complete \"If applied, this commit will…\".", { word: subject.split(/\s/)[0] }) });
  if (h.length > 100) out.push({ level: "error", message: t("The header is {length} characters; commitlint rejects headers over 100.", { length: h.length }) });
  else if (h.length > 72) out.push({ level: "warning", message: t("The header is {length} characters. Keep it to 72 or fewer so it isn't cut off in git log and on GitHub.", { length: h.length }) });
  if (c.breaking && !c.breakingNote.trim()) out.push({ level: "warning", message: t("Add a BREAKING CHANGE note that tells users what to change.") });
  if (c.coAuthors.trim()) {
    for (const line of c.coAuthors.split("\n").map((s) => s.trim()).filter(Boolean)) {
      if (!/^.+\s<[^<>\s]+@[^<>\s]+>$/.test(line)) out.push({ level: "warning", message: t("Co-author \"{line}\" should look like: Name <email@example.com>.", { line }) });
    }
  }
  return out;
}

/** The version bump this commit implies under semantic-release rules. */
export function impliedBump(c: Pick<CommitInput, "type" | "breaking">): string {
  if (c.breaking) return "major";
  return COMMIT_TYPES.find((t) => t.type === c.type)?.bump ?? "none";
}
