import { AiInputError, dataBlock, defineAiAction } from "../../ai-kit/core";
import { makeTranslate, type Translate } from "@/i18n/format";
import { msg } from "@/i18n/msg";

/** PDF Reader: explain or summarize the page being read. Only that page's text is sent. */
export function explainPageAction(opts: { page: number; pageCount: number; fileName: string; text: string | null }, t: Translate = makeTranslate(undefined)) {
  const pageText = () => {
    if (opts.text === null) throw new AiInputError(t("Still reading this page's text. Try again in a moment."));
    if (!opts.text.trim()) throw new AiInputError(t("Page {page} has no selectable text (it may be a scan or an image), so there is nothing to send. Run OCR PDF first.", { page: opts.page }));
    return dataBlock(`Page ${opts.page} of ${opts.pageCount} of "${opts.fileName}"`, opts.text, 30_000);
  };
  return [
    defineAiAction({
      id: "explain-page",
      label: msg("Explain this page"),
      description: t("Sends the text of page {page} (only this page) to your AI provider and explains it in plain words. Ask a specific question if you like.", { page: opts.page }),
      input: { label: msg("Your question"), placeholder: msg("e.g. what does clause 4.2 mean for me?"), examples: [t("Explain it simply"), t("What are the key terms?"), t("What should I double-check?")] },
      system:
        "You explain one page of a document to a reader in plain, friendly language. Define jargon, point out numbers, dates and obligations, and answer the reader's question if there is one. Work only from the page text; if something depends on other pages, say so. Answer in the reader's language.",
      prompt: (input) => [input ? `Question: ${input}` : "Explain this page in plain words.", pageText()].join("\n\n"),
      maxOutput: 2000,
    }),
    defineAiAction({
      id: "summarize-page",
      label: msg("Summarize this page"),
      description: t("Sends the text of page {page} to your AI provider for a short summary.", { page: opts.page }),
      system: "You summarize one page of a document in 3 to 6 short bullet points, keeping names, numbers and dates exact. Work only from the page text.",
      prompt: () => ["Summarize this page.", pageText()].join("\n\n"),
      maxOutput: 1200,
    }),
  ];
}

/** Compare PDF Text: explain the computed differences. Only the diff report (changed passages with context) is sent. */
export function explainDiffAction(opts: { report: string; changes: number }, t: Translate = makeTranslate(undefined)) {
  return defineAiAction({
    id: "explain-diff",
    label: msg("Explain the changes"),
    description: msg(
      "Sends the comparison report (each changed passage with a little context and its pages, not the whole documents) to your AI provider, which explains what changed and why it may matter."
    ),
    input: { label: msg("Focus"), placeholder: msg("e.g. anything that changes what I owe"), examples: [t("Changes to money and dates"), t("Changes to obligations"), t("Just the important ones")] },
    system: [
      "You explain the differences between two versions of a document, A (original) and B (revised), from a word-level comparison report.",
      "In the report, [-text-] was removed and {+text+} was added. Start with a two-sentence overview, then list the meaningful changes grouped by theme, each with its pages (A p.3 → B p.4) and what it means in practice.",
      "Call out changed numbers, dates, names, obligations and negations. Mention pure formatting or spacing changes only in one closing line. Don't invent changes that aren't in the report.",
    ].join(" "),
    prompt: (input) => {
      if (opts.changes === 0) throw new AiInputError(t("The documents have no differences to explain."));
      return [input ? `Focus on: ${input}` : "", dataBlock("Comparison report", opts.report, 50_000)].filter(Boolean).join("\n\n");
    },
    maxOutput: 3000,
  });
}
