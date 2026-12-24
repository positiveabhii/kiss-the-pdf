/**
 * Git branch names: slugify a ticket title into a valid ref name, and check a
 * name against the rules of `git check-ref-format --branch`.
 */

import { makeTranslate, type Translate } from "@/i18n/format";

const en: Translate = makeTranslate(undefined);
export type BranchOptions = {
  prefix: string; // "feature", "bugfix", … or "" for none
  ticket: string;
  title: string;
  user: string;
  separator: "-" | "_";
  /** Character between prefix/user/rest. */
  prefixSeparator: "/" | "-";
  lowercase: boolean;
  maxLength: number;
  stopWords: boolean;
};

const STOP = new Set(["a", "an", "the", "and", "or", "of", "to", "in", "on", "for", "with", "is", "are", "be", "when", "that", "this", "it", "at", "by", "from"]);

/** "Crème brûlée" → "Creme brulee"; also handles ß, æ, ø, ł and similar. */
export function transliterate(s: string): string {
  const map: Record<string, string> = { ß: "ss", æ: "ae", Æ: "AE", ø: "o", Ø: "O", œ: "oe", Œ: "OE", ł: "l", Ł: "L", đ: "d", Đ: "D", þ: "th", Þ: "TH", ð: "d", "&": " and ", "@": " at " };
  return s
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[ßæÆøØœŒłŁđĐþÞð&@]/g, (c) => map[c] ?? c);
}

export function slugify(text: string, sep: "-" | "_", lowercase = true, dropStopWords = false): string {
  let words = transliterate(text)
    .replace(/['’]/g, "")
    .split(/[^A-Za-z0-9]+/)
    .filter(Boolean);
  if (dropStopWords && words.length > 2) {
    const kept = words.filter((w) => !STOP.has(w.toLowerCase()));
    if (kept.length) words = kept;
  }
  const s = words.join(sep);
  return lowercase ? s.toLowerCase() : s;
}

/** Cuts at a word boundary where possible, never leaving a trailing separator. */
export function truncate(s: string, max: number, sep: string): string {
  if (max <= 0 || s.length <= max) return s;
  const cut = s.slice(0, max);
  const at = cut.lastIndexOf(sep);
  const out = at > max * 0.5 ? cut.slice(0, at) : cut;
  return out.replace(/[-_./]+$/, "");
}

export function buildBranch(o: BranchOptions): string {
  const ticket = o.ticket.trim().replace(/\s+/g, "-").replace(/[^A-Za-z0-9-]/g, "");
  const ticketPart = ticket ? (o.lowercase ? ticket.toLowerCase() : ticket.toUpperCase()) : "";
  const slug = slugify(o.title, o.separator, o.lowercase, o.stopWords);
  const head = [o.user.trim() ? slugify(o.user, "-", true) : "", o.prefix].filter(Boolean);
  const rest = [ticketPart, slug].filter(Boolean).join(o.separator);
  const prefix = head.length ? head.join("/") + o.prefixSeparator : "";
  const budget = o.maxLength > 0 ? Math.max(o.maxLength - prefix.length, ticketPart.length) : 0;
  const body = budget ? truncate(rest, budget, o.separator) : rest;
  return body ? prefix + body : "";
}

/** Reasons a name is rejected by `git check-ref-format --branch`, plus common-sense warnings. */
export function validateBranch(name: string, t: Translate = en): { errors: string[]; warnings: string[] } {
  const errors: string[] = [];
  const warnings: string[] = [];
  if (!name) return { errors: [t("The name is empty.")], warnings };
  if (name.startsWith("-")) errors.push(t("It cannot start with a hyphen (git would read it as an option)."));
  if (name === "@") errors.push(t('It cannot be the single character "@".'));
  if (name === "HEAD") errors.push(t('"HEAD" is reserved.'));
  if (name.includes("..")) errors.push(t('It cannot contain two dots in a row ("..").'));
  if (name.includes("@{")) errors.push(t('It cannot contain "@{".'));
  if (/[\x00-\x20\x7f]/.test(name)) errors.push(t("It cannot contain spaces or control characters."));
  const bad = [...new Set(name.match(/[~^:?*[\\]/g) ?? [])];
  if (bad.length) errors.push(t("It cannot contain {characters}.", { characters: bad.map((c) => `"${c}"`).join(", ") }));
  if (name.startsWith("/") || name.endsWith("/")) errors.push(t("It cannot start or end with a slash."));
  if (name.includes("//")) errors.push(t("It cannot contain consecutive slashes."));
  if (name.endsWith(".")) errors.push(t("It cannot end with a dot."));
  const parts = name.split("/");
  if (parts.some((p) => p.startsWith("."))) errors.push(t("No part between slashes may start with a dot."));
  if (parts.some((p) => p.endsWith(".lock"))) errors.push(t('No part between slashes may end with ".lock".'));
  if (!errors.length) {
    if (/[A-Z]/.test(name)) warnings.push(t("Upper-case letters can clash on case-insensitive file systems (macOS, Windows) if someone creates feature/x and Feature/x."));
    if (/[^\x21-\x7e]/.test(name)) warnings.push(t("Non-ASCII characters are allowed but awkward to type and may break some CI tools."));
    if (name.length > 100) warnings.push(t("At {length} characters it is long; some tools and UIs truncate long branch names.", { length: name.length }));
    if (/^(main|master|develop|trunk)$/.test(name)) warnings.push(t("This is usually a long-lived default branch name."));
  }
  return { errors, warnings };
}
