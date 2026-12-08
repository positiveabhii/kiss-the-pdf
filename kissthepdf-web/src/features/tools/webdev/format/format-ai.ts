/**
 * AI actions for the code formatters (SQL, YAML, XML, HTML, CSS, JavaScript).
 * Pure factories: the component passes how to read the current input and how
 * to replace it. Tested in format-ai.test.ts with mocked provider replies.
 */

import { AiError } from "@/features/tools/ai-kit/providers";
import { AiInputError, asObject, asString, asStringArray, dataBlock, defineAiAction } from "@/features/tools/ai-kit/core";

export type CodeLang = "sql" | "yaml" | "xml" | "html" | "css" | "js";

export const LANG_NAMES: Record<CodeLang, string> = {
  sql: "SQL",
  yaml: "YAML",
  xml: "XML",
  html: "HTML",
  css: "CSS",
  js: "JavaScript",
};

export interface CodeSource {
  lang: CodeLang;
  /** The text currently in the tool's input. */
  getText: () => string;
  /** Extra context, e.g. the SQL dialect ("PostgreSQL"). */
  dialect?: string;
  /** The formatter's own error for the current input, if any. */
  getError?: () => string | null;
}

function codeOrThrow(src: CodeSource): string {
  const text = src.getText();
  if (!text.trim()) throw new AiInputError(`Paste some ${LANG_NAMES[src.lang]} first`);
  return text;
}

const langLabel = (src: CodeSource) => `${LANG_NAMES[src.lang]}${src.dialect ? ` (${src.dialect})` : ""}`;

/** "Explain": a plain-language walkthrough of the code. Text output. */
export function explainCode(src: CodeSource, opts: { label?: string; focus?: string } = {}) {
  const name = langLabel(src);
  return defineAiAction({
    id: "explain",
    label: opts.label ?? "Explain",
    description: `Sends the ${LANG_NAMES[src.lang]} in the input and returns a plain-language explanation.`,
    input: { label: "Anything specific to explain?", placeholder: "e.g. why is this join needed?" },
    system: [
      `You explain ${name} to a developer who wants to understand it quickly.`,
      "Start with one sentence on what it does overall, then walk through the important parts in order with short bullet points.",
      opts.focus ?? "",
      "Mention anything surprising, risky or likely to be a mistake. Do not rewrite the whole input.",
    ]
      .filter(Boolean)
      .join(" "),
    prompt: (question) =>
      [`Explain this ${name}.`, question ? `The user especially wants to know: ${question}` : "", dataBlock(name, codeOrThrow(src))].filter(Boolean).join("\n\n"),
    maxOutput: 3000,
  });
}

export interface FixResult {
  fixed: string;
  changes: string[];
}

/** Validate a `{ fixed, changes }` reply. */
export function parseFix(v: unknown): FixResult {
  const o = asObject(v, "the fixed code");
  const fixed = asString(o.fixed, "the fixed code");
  if (!fixed.trim()) throw new AiError("The model returned empty code. Try again, or pick a more capable model.", "format");
  return { fixed, changes: Array.isArray(o.changes) ? asStringArray(o.changes) : [] };
}

/** "Fix": repair syntax errors with minimal changes. JSON output, applied by replacing the input. */
export function fixCode(src: CodeSource, apply: (fixed: string) => void) {
  const name = langLabel(src);
  return defineAiAction({
    id: "fix",
    label: `Fix ${LANG_NAMES[src.lang]}`,
    description: `Sends the ${LANG_NAMES[src.lang]} (and the formatter's error, if any) and returns a corrected version you can put back in the input.`,
    input: { label: "What should it do? (optional)", placeholder: "e.g. it should return one row per customer" },
    system: [
      `You repair invalid or broken ${name}.`,
      "Make the smallest changes that make it valid and correct; keep the author's names, values, comments and intent.",
      "Do not reformat for style, add features or translate it. If it is already valid, return it unchanged with an empty changes list.",
      "`fixed` is the complete corrected text. `changes` lists each change in one short sentence.",
    ].join(" "),
    prompt: (intent) => {
      const text = codeOrThrow(src);
      const error = src.getError?.();
      return [
        `Fix this ${name}.`,
        error ? `The formatter reports: ${error}` : "",
        intent ? `The author says it should: ${intent}` : "",
        dataBlock(name, text),
      ]
        .filter(Boolean)
        .join("\n\n");
    },
    output: {
      schema: {
        type: "object",
        properties: { fixed: { type: "string" }, changes: { type: "array", items: { type: "string" } } },
        required: ["fixed", "changes"],
      },
      parse: parseFix,
    },
    apply: (r) => apply(r.fixed),
    applyLabel: (r) => (r.changes.length ? `Replace input (${r.changes.length} fix${r.changes.length === 1 ? "" : "es"})` : "Replace input"),
    maxOutput: 8000,
  });
}

/** "Find bugs" for JavaScript: likely bugs and risky patterns. Text output. */
export function reviewJs(src: CodeSource) {
  return defineAiAction({
    id: "bugs",
    label: "Find likely bugs",
    description: "Sends the JavaScript in the input and returns likely bugs and risky patterns, most serious first.",
    system: [
      "You review JavaScript for bugs: logic errors, wrong comparisons, unhandled promises, off-by-one errors, this-binding mistakes, mutation surprises, security issues such as injection or eval.",
      "List findings most serious first. For each: the line or snippet, what goes wrong, and a one-line fix.",
      "Do not comment on formatting or style. If you find nothing likely to be a bug, say so.",
    ].join(" "),
    prompt: () => ["Review this JavaScript for likely bugs.", dataBlock("JavaScript", codeOrThrow(src))].join("\n\n"),
    maxOutput: 3000,
  });
}
