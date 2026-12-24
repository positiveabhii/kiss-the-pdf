import { asArray, asObject, AiInputError, dataBlock, defineAiAction, optNumber, optString } from "../../ai-kit/core";
import { normalizeForMatch, taggedPages } from "../../reading/ops/page-texts";
import { msg } from "@/i18n/msg";

/**
 * Optional AI pass for Redact PDF. The built-in search and patterns stay the
 * primary detection; this only proposes extra candidates, and only those
 * whose exact text is really on the page they name are kept, so the model
 * can't invent or misplace a redaction. Nothing is applied until the person
 * clicks Apply, and every mark can still be reviewed and deleted.
 */

export interface RedactSuggestion {
  page: number;
  text: string;
  reason: string;
}

/** Characters of page text sent at most (about 12k tokens). */
export const REDACT_AI_BUDGET = 48_000;

const KINDS = "people's names, home or postal addresses, phone numbers, email addresses, dates of birth, national ID, passport, tax, bank account, card and policy numbers, signatures typed as text, and similar personal or confidential identifiers";

/** Keep suggestions that are on a page that was sent and whose text appears there verbatim (whitespace-insensitive). */
export function keepVerbatim(items: RedactSuggestion[], pageTexts: string[], sentPages: number[]): RedactSuggestion[] {
  const sent = new Set(sentPages);
  const seen = new Set<string>();
  const out: RedactSuggestion[] = [];
  for (const it of items) {
    const text = it.text.replace(/\s+/g, " ").trim();
    if (text.length < 2 || !sent.has(it.page)) continue;
    const page = pageTexts[it.page - 1];
    if (!page || !normalizeForMatch(page).includes(normalizeForMatch(text))) continue;
    const key = `${it.page}:${text}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ ...it, text });
  }
  return out;
}

export function parseRedactReply(value: unknown): RedactSuggestion[] {
  const o = asObject(value);
  return asArray(o.items ?? [], "a list of items").flatMap((raw) => {
    if (!raw || typeof raw !== "object") return [];
    const r = raw as Record<string, unknown>;
    const page = Math.round(optNumber(r.page, NaN));
    const text = optString(r.text).trim();
    if (!Number.isFinite(page) || !text) return [];
    return [{ page, text, reason: optString(r.reason).trim() }];
  });
}

/**
 * The "Find more with AI" action. `pageTexts` is the text of each page (index
 * 0 = page 1), `already` the texts the built-in detection has marked, `apply`
 * receives only verified suggestions.
 */
export function findSensitiveAction(opts: { pageTexts: string[] | null; pageCount?: number; already: string[]; apply: (items: RedactSuggestion[]) => void }) {
  return defineAiAction({
    id: "find-sensitive",
    label: msg("Find more sensitive items"),
    description:
      msg("An optional extra pass after Find & redact. The text of the PDF's pages is sent to your AI provider; it suggests more items to remove, and only text found word for word on that page is marked. You review every box before redacting."),
    input: { label: msg("Anything specific to look for"), placeholder: msg("e.g. the tenant's name and the property address"), examples: ["All personal details", "Client names and amounts", "Bank and card numbers"] },
    system: [
      "You help redact a PDF. Find text that should be removed to protect privacy or confidentiality.",
      `Look for ${KINDS}, plus anything the user asks for.`,
      "Copy each item's text exactly as it appears on that page (same spelling, spacing and punctuation), one item per occurrence of a distinct value, and give the page number from the [Page N] tag.",
      "Do not include generic words, headings, company boilerplate or values already listed as marked. If nothing sensitive is left, return an empty list.",
    ].join(" "),
    prompt: (input) => {
      if (!opts.pageTexts) throw new AiInputError(msg("Still reading the PDF's text. Try again in a moment."));
      const { text, included } = taggedPages(opts.pageTexts, REDACT_AI_BUDGET);
      if (!included.length) throw new AiInputError(msg("This PDF has no text layer (it looks scanned), so AI can't read it. Run OCR PDF first, or draw boxes by hand."));
      const total = opts.pageCount ?? opts.pageTexts.length;
      return [
        input ? `What to look for: ${input}` : "Find every sensitive item.",
        opts.already.length ? `Already marked by the built-in search (skip these): ${opts.already.slice(0, 80).join(" | ")}` : "",
        included.length < total ? `Only pages ${included[0]}–${included[included.length - 1]} of ${total} are included.` : "",
        dataBlock("PDF page text", text),
      ]
        .filter(Boolean)
        .join("\n\n");
    },
    output: {
      schema: {
        type: "object",
        properties: {
          items: {
            type: "array",
            items: {
              type: "object",
              properties: { page: { type: "integer" }, text: { type: "string" }, reason: { type: "string", description: "What kind of item it is, e.g. 'person's name'" } },
              required: ["page", "text", "reason"],
            },
          },
        },
        required: ["items"],
      },
      parse: (v) => {
        const texts = opts.pageTexts ?? [];
        return keepVerbatim(parseRedactReply(v), texts, taggedPages(texts, REDACT_AI_BUDGET).included);
      },
    },
    apply: (items) => opts.apply(items),
    applyLabel: (items) => (items.length ? `Mark ${items.length} item${items.length === 1 ? "" : "s"} for review` : msg("Nothing to mark")),
    maxOutput: 4000,
  });
}
