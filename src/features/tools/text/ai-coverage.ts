import type { AiCoverage } from "@/features/tools/ai-kit/coverage";
import { NONE } from "@/features/tools/ai-kit/none-reasons";

/** AI coverage for the Text tools (merged into AI_COVERAGE). Every tool id needs an entry. */
export const textAiCoverage: Record<string, AiCoverage> = {
  "text-cleaner": { ai: ["Fix and tidy: correct spelling, grammar, punctuation and broken sentences (or OCR mistakes) without rewording"] },
  "sort-lines": { ai: ["Order by meaning: sort lines by priority, date words, topic or any description, keeping every line exactly"] },
  "text-extractor": { ai: ["Extract anything you describe (dates, prices, company names, addresses), checked against your text"] },
  "find-and-replace": { ai: ["Write a find rule: describe a change and get a tested regex and replacement"] },
  "add-line-numbers": { none: NONE.deterministicFormat },
  "repeated-phrase-finder": { ai: ["Reduce repetition: rewrite only the repetitive sentences", "Suggest alternatives for your most repeated words"] },
  "readability-checker": { ai: ["Simplify the text to a target reading level", "Explain what makes the text hard, with rewrites of the hardest sentences"] },
  "markdown-editor": { ai: ["Draft a Markdown document from a description", "Fill a template's placeholders for your situation", "Improve the writing while keeping the Markdown structure"] },
  "html-to-markdown": { none: "A structural conversion with exact rules; a model could drop or invent content." },
  "markdown-toc-generator": { none: "The table of contents comes straight from your headings and GitHub's anchor rules, which AI can't improve." },
  "markdown-link-extractor": { none: "Lists and checks links exactly from your document; nothing to write or guess." },
  "markdown-formatter": { none: NONE.deterministicFormat },
  "markdown-to-pdf": { none: "A print layout of your own Markdown; write or polish the text in the Markdown Editor, which has AI." },
  "text-to-pdf": { none: "Lays out your text on pages exactly as written; there is nothing for AI to decide." },
  "upside-down-text": { none: NONE.exactConvert },
  "strikethrough-text": { none: NONE.exactConvert },
  "fancy-text-to-plain-text": { none: NONE.exactConvert },
  "image-to-ascii-art": { none: NONE.visualControls },
};
