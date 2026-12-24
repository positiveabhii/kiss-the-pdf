/**
 * AI actions for the code formatters (SQL, YAML, XML, HTML, CSS, JavaScript).
 * Pure factories: the component passes how to read the current input and how
 * to replace it. Tested in format-ai.test.ts with mocked provider replies.
 */

import { AiError } from "@/features/tools/ai-kit/providers";
import { AiInputError, asObject, asString, asStringArray, dataBlock, defineAiAction } from "@/features/tools/ai-kit/core";
import { makeTranslate, type Translate } from "@/i18n/format";
import { msg } from "@/i18n/msg";

const en: Translate = makeTranslate(undefined);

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
  /** Translates what the person sees; prompts stay English. */
  t?: Translate;
}

function codeOrThrow(src: CodeSource): string {
  const text = src.getText();
  if (!text.trim()) throw new AiInputError((src.t ?? en)("Paste some {language} first", { language: LANG_NAMES[src.lang] }));
  return text;
}

const langLabel = (src: CodeSource) => `${LANG_NAMES[src.lang]}${src.dialect ? ` (${src.dialect})` : ""}`;

/** "Explain": a plain-language walkthrough of the code. Text output. */
export function explainCode(src: CodeSource, opts: { label?: string; focus?: string } = {}) {
  const name = langLabel(src);
  const t = src.t ?? en;
  return defineAiAction({
    id: "explain",
    label: t(opts.label ?? msg("Explain")),
    description: t("Sends the {language} in the input and returns a plain-language explanation.", { language: LANG_NAMES[src.lang] }),
    input: { label: msg("Anything specific to explain?"), placeholder: msg("e.g. why is this join needed?") },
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
  if (!fixed.trim()) throw new AiError(msg("The model returned empty code. Try again, or pick a more capable model."), "format");
  return { fixed, changes: Array.isArray(o.changes) ? asStringArray(o.changes) : [] };
}

/** "Fix": repair syntax errors with minimal changes. JSON output, applied by replacing the input. */
export function fixCode(src: CodeSource, apply: (fixed: string) => void) {
  const name = langLabel(src);
  const t = src.t ?? en;
  return defineAiAction({
    id: "fix",
    label: t("Fix {language}", { language: LANG_NAMES[src.lang] }),
    description: t("Sends the {language} (and the formatter's error, if any) and returns a corrected version you can put back in the input.", { language: LANG_NAMES[src.lang] }),
    input: { label: msg("What should it do? (optional)"), placeholder: msg("e.g. it should return one row per customer") },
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
    applyLabel: (r) => (!r.changes.length ? t("Replace input") : r.changes.length === 1 ? t("Replace input (1 fix)") : t("Replace input ({count} fixes)", { count: r.changes.length })),
    maxOutput: 8000,
  });
}

/** "Find bugs" for JavaScript: likely bugs and risky patterns. Text output. */
export function reviewJs(src: CodeSource) {
  return defineAiAction({
    id: "bugs",
    label: msg("Find likely bugs"),
    description: msg("Sends the JavaScript in the input and returns likely bugs and risky patterns, most serious first."),
    system: [
      "You review JavaScript for bugs: logic errors, wrong comparisons, unhandled promises, off-by-one errors, this-binding mistakes, mutation surprises, security issues such as injection or eval.",
      "List findings most serious first. For each: the line or snippet, what goes wrong, and a one-line fix.",
      "Do not comment on formatting or style. If you find nothing likely to be a bug, say so.",
    ].join(" "),
    prompt: () => ["Review this JavaScript for likely bugs.", dataBlock("JavaScript", codeOrThrow(src))].join("\n\n"),
    maxOutput: 3000,
  });
}
