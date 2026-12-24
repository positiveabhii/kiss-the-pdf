import { msg } from "@/i18n/msg";
import { makeTranslate, type Translate } from "@/i18n/format";
import { asArray, asObject, AiInputError, dataBlock, defineAiAction, optNumber, optString } from "../../ai-kit/core";
import { taggedPages } from "../../reading/ops/page-texts";

/**
 * AI suggestions for Bookmarks and Table of Contents: read the [Page N]-tagged
 * text of the opening pages and propose an outline (title, page, level) from
 * the document's headings. Pages are validated against the document; the
 * person edits the list before anything is written to the PDF.
 */

export interface OutlineSuggestion {
  title: string;
  /** 1-based page in the original document. */
  page: number;
  /** 0 = top level. */
  level: number;
}

/** Characters of page text sent at most (about 15k tokens). */
export const OUTLINE_AI_BUDGET = 60_000;
export const OUTLINE_MAX_ENTRIES = 150;

export function parseOutlineReply(value: unknown, pageCount: number, maxLevel = 2): OutlineSuggestion[] {
  const o = asObject(value);
  const out: OutlineSuggestion[] = [];
  for (const raw of asArray(o.entries ?? [], "a list of entries")) {
    if (!raw || typeof raw !== "object") continue;
    const r = raw as Record<string, unknown>;
    const title = optString(r.title).replace(/\s+/g, " ").trim().slice(0, 200);
    const page = Math.round(optNumber(r.page, NaN));
    if (!title || !Number.isFinite(page) || page < 1 || page > pageCount) continue;
    const level = Math.min(maxLevel, Math.max(0, Math.round(optNumber(r.level, 0))));
    out.push({ title, page, level });
    if (out.length >= OUTLINE_MAX_ENTRIES) break;
  }
  // Reading order, and a child can't be more than one level deeper than the entry above it.
  out.sort((a, b) => a.page - b.page);
  for (let i = 0; i < out.length; i++) out[i].level = i === 0 ? 0 : Math.min(out[i].level, out[i - 1].level + 1);
  return out;
}

export function suggestOutlineAction(opts: {
  kind: "bookmarks" | "toc";
  pageTexts: string[] | null;
  pageCount: number;
  apply: (entries: OutlineSuggestion[]) => void;
  /** For the strings the panel shows as they are. */
  t?: Translate;
}) {
  const t = opts.t ?? makeTranslate(undefined);
  const noun = opts.kind === "bookmarks" ? "bookmarks" : "table of contents entries";
  return defineAiAction({
    id: `suggest-${opts.kind}`,
    label: opts.kind === "bookmarks" ? msg("Suggest bookmarks") : msg("Suggest entries"),
    description:
      opts.kind === "bookmarks"
        ? msg("The text of the PDF's opening pages is sent to your AI provider, which proposes bookmarks from the document's headings. They replace the list below, where you can edit them before saving.")
        : msg("The text of the PDF's opening pages is sent to your AI provider, which proposes table of contents entries from the document's headings. They replace the list below, where you can edit them before saving."),
    input: {
      label: msg("Guidance"),
      placeholder: msg("e.g. chapters only, or include numbered sections"),
      examples: [t("Chapters only"), t("Chapters and sections"), t("Every numbered heading")],
    },
    system: [
      `You build a PDF outline (${noun}) from the document's own headings: chapter titles, section headings, appendices.`,
      "Use the heading text as it appears (fix only obvious spacing), the page number from the [Page N] tag where the heading appears, and level 0 for top-level headings, 1 for sections, 2 for subsections.",
      "Skip running headers and footers, page numbers, and an existing printed table of contents (use the pages where the headings actually start).",
      "If the text shows no real headings, return an empty list rather than inventing titles.",
    ].join(" "),
    prompt: (input) => {
      if (!opts.pageTexts) throw new AiInputError(msg("Still reading the PDF's text. Try again in a moment."));
      const { text, included } = taggedPages(opts.pageTexts, OUTLINE_AI_BUDGET);
      if (!included.length) throw new AiInputError(msg("This PDF has no text layer (it looks scanned), so AI can't find its headings. Run OCR PDF first."));
      const last = included[included.length - 1];
      return [
        input ? `Guidance from the user: ${input}` : "",
        `The document has ${opts.pageCount} pages.${last < opts.pageCount ? ` Only the text of pages 1–${last} fits in this request, so only headings up to page ${last} can be found.` : ""}`,
        dataBlock("PDF page text", text),
      ]
        .filter(Boolean)
        .join("\n\n");
    },
    output: {
      schema: {
        type: "object",
        properties: {
          entries: {
            type: "array",
            items: {
              type: "object",
              properties: { title: { type: "string" }, page: { type: "integer" }, level: { type: "integer", minimum: 0, maximum: 2 } },
              required: ["title", "page", "level"],
            },
          },
        },
        required: ["entries"],
      },
      parse: (v) => parseOutlineReply(v, opts.pageCount),
    },
    apply: (entries) => opts.apply(entries),
    applyLabel: (entries) => (entries.length ? t("Use these {count} entries", { count: entries.length }) : t("Nothing to add")),
    maxOutput: 6000,
  });
}
