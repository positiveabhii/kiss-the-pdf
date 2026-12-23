/**
 * AI assist for text taken out of a PDF (PDF to TXT, OCR PDF): tidy or clean
 * it up, or summarize it. Pure action factories; the components add `render`
 * and `apply`. Tested in text-ai.test.ts with mocked provider replies.
 */

import { AiInputError, DATA_LIMIT, dataBlock, defineAiAction } from "../ai-kit/core";
import { msg } from "@/i18n/msg";

/** Strip a ``` fence a model sometimes wraps plain text in. */
export function stripFences(text: string): string {
  const t = text.trim();
  const m = /^```[a-zA-Z]*\n([\s\S]*?)\n?```$/.exec(t);
  return m ? m[1] : t;
}

function needText(text: string, message: string): void {
  if (!text.trim()) throw new AiInputError(message);
}

/** Rewriting must cover the whole text, so refuse (instead of silently cutting) text that's too long for one request. */
function needWhole(text: string): void {
  if (text.length > DATA_LIMIT) {
    throw new AiInputError(
      `This text is ${text.length.toLocaleString()} characters, more than one AI request takes (${DATA_LIMIT.toLocaleString()}). Convert fewer pages at a time to clean it up with AI.`
    );
  }
}

const KEEP_RULES =
  "Keep every word of the actual content and its order. Do not summarize, translate, add, or correct facts, names or numbers. Return only the resulting plain text: no Markdown, no code fences, no comments.";

/** PDF to TXT: rejoin hard-wrapped lines, drop running headers/footers and page numbers. */
export function tidyTextAction(text: string) {
  return defineAiAction({
    id: "tidy",
    label: msg("Tidy text"),
    description: msg("Rejoins lines broken by the PDF layout and removes repeated headers, footers and page numbers. The text is sent to your AI provider; your original stays available."),
    system: [
      "You clean up text extracted from a PDF so it reads as continuous prose.",
      "Rejoin sentences split across lines and hyphenated line-end words, keep paragraph breaks, keep lists and headings on their own lines,",
      "and remove running headers, footers, page numbers and page separator lines that repeat on every page.",
      KEEP_RULES,
    ].join(" "),
    prompt: () => {
      needText(text, msg("There is no extracted text to work on."));
      needWhole(text);
      return `Tidy this extracted PDF text.\n\n${dataBlock("Extracted text", text)}`;
    },
    maxOutput: 16000,
  });
}

/** OCR PDF: fix recognition mistakes without changing meaning. */
export function cleanOcrAction(text: string, languages: string[]) {
  return defineAiAction({
    id: "clean",
    label: msg("Clean up text"),
    description: msg("Fixes obvious OCR misreads (such as 0/O, rn/m, broken words) and line breaks. The text is sent to your AI provider; the searchable PDF is not changed and the original text stays available."),
    system: [
      "You correct text produced by OCR (optical character recognition) of scanned pages.",
      "Fix characters the OCR clearly misread (for example 0 for O, 1 for l, rn for m), words split by stray spaces or hyphens, and lines broken mid-sentence.",
      "When you are not sure what a word or number should be, leave it exactly as it is: never guess names, amounts, dates or IDs.",
      KEEP_RULES,
    ].join(" "),
    prompt: () => {
      needText(text, msg("There is no recognised text to work on."));
      needWhole(text);
      return `Languages in the document: ${languages.join(", ") || "unknown"}.\n\nClean up this OCR text.\n\n${dataBlock("OCR text", text)}`;
    },
    maxOutput: 16000,
  });
}

/** Summary of extracted text (read-only result). */
export function summarizeTextAction(text: string) {
  return defineAiAction({
    id: "summarize",
    label: msg("Summarize"),
    description: msg("A short summary of the extracted text. The text is sent to your AI provider."),
    input: {
      label: msg("What to focus on"),
      placeholder: msg("e.g. deadlines and amounts, or leave empty"),
      examples: ["Key points in 5 bullets", "Dates, deadlines and amounts", "Explain it simply"],
    },
    system: "You summarize documents faithfully. Use short bullet points, keep names, numbers and dates exact, and say so if the text is too fragmentary to summarize.",
    prompt: (focus) => {
      needText(text, msg("There is no extracted text to work on."));
      return `${focus ? `Focus: ${focus}\n\n` : ""}Summarize this text from a PDF.\n\n${dataBlock("Extracted text", text)}`;
    },
    maxOutput: 2000,
  });
}
