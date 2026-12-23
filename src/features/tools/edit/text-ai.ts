/**
 * AI assist for a text box in the PDF editor (Edit PDF, Add Text): rewrite
 * the selected box, or write new text for it. Only the box's text and the
 * instruction are sent; the result replaces the box's text when the person
 * clicks Apply (and Undo brings the old text back).
 */

import { msg } from "@/i18n/msg";
import { AiInputError, asObject, asString, dataBlock, defineAiAction } from "../ai-kit/core";
import { AiError } from "../ai-kit/providers";

const SCHEMA = {
  type: "object" as const,
  properties: { text: { type: "string", description: "The new text for the box. Use \\n for line breaks." } },
  required: ["text"],
};

/** A reply → the new box text (no surrounding quotes, Windows line breaks normalized). */
export function parseBoxText(v: unknown): string {
  const text = asString(asObject(v, "the new text").text, "the new text")
    .replace(/\r\n?/g, "\n")
    .replace(/^["“]([\s\S]*)["”]$/, "$1")
    .trim();
  if (!text) throw new AiError(msg("The model returned empty text. Try again."), "format");
  return text;
}

const RULES =
  "The text goes into a text box placed on a PDF page, drawn in a plain font: return plain text only (no Markdown, no emoji), keep it about the same length unless asked otherwise, and keep the line breaks where they help the layout.";

export function rewriteTextAction(current: string, setText: (t: string) => void) {
  return defineAiAction({
    id: "rewrite",
    label: msg("Rewrite"),
    description: msg("Rewrites the selected text box. Only its text and your instruction are sent to your AI provider."),
    input: {
      label: msg("How to rewrite it"),
      required: true,
      placeholder: msg("e.g. shorter and more formal"),
      examples: ["Make it shorter", "Make it clearer", "More formal", "Friendlier", "Fix grammar and spelling"],
    },
    system: `You edit short pieces of text on documents. Keep the meaning, names, numbers and dates exactly. ${RULES}`,
    prompt: (how) => {
      if (!current.trim()) throw new AiInputError(msg("This text box is empty. Use Write instead, or type something first."));
      return `Rewrite the text below: ${how}\n\n${dataBlock("Text box", current, 8000)}`;
    },
    output: { schema: SCHEMA, parse: parseBoxText },
    apply: setText,
    applyLabel: msg("Replace the box's text"),
    maxOutput: 2000,
  });
}

export function writeTextAction(current: string, setText: (t: string) => void) {
  return defineAiAction({
    id: "write",
    label: msg("Write"),
    description: msg("Writes new text for the selected box from your description. Your description (and the box's current text, if any) is sent to your AI provider."),
    input: {
      label: msg("What should it say?"),
      required: true,
      placeholder: msg("e.g. a polite note asking to sign and return page 3 by Friday"),
      examples: ["A short approval note", "A caption for the chart on this page", "A disclaimer that figures are estimates"],
    },
    system: `You write short, clear text for documents. Do not invent facts, names, amounts or dates that the user did not give; use a placeholder like [date] instead. ${RULES}`,
    prompt: (what) =>
      `Write text for a text box: ${what}${current.trim() ? `\n\nThe box currently says (replace it):\n${dataBlock("Current text", current, 8000)}` : ""}`,
    output: { schema: SCHEMA, parse: parseBoxText },
    apply: setText,
    applyLabel: msg("Put it in the box"),
    maxOutput: 2000,
  });
}
