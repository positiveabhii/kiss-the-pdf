/**
 * "Fill this template for…": one AI action the Social text tools share. It
 * sends the current text (a template with `[placeholders]`) and what it's for,
 * and gets the same structure back with every placeholder replaced.
 */

import { AiError } from "../ai-kit/providers";
import { AiInputError, asObject, asString, dataBlock, defineAiAction } from "../ai-kit/core";
import { placeholdersIn } from "./template-core";
import { msg } from "@/i18n/msg";

export type FillTarget = {
  /** "Instagram caption", "YouTube description", "X thread". */
  label: string;
  limit?: number;
  /** Extra rule for this format, e.g. keeping `---` post breaks. */
  rule?: string;
};

/** Validates `{ text }` and strips wrapping quotes. */
export function parseFilled(v: unknown): string {
  const t = asString(asObject(v, "the filled template").text, "the filled template")
    .trim()
    .replace(/^["“]([\s\S]*)["”]$/, "$1")
    .trim();
  if (!t) throw new AiError(msg("The model returned an empty text. Try again."), "format");
  return t;
}

export function fillTemplateAction(opts: { text: string; target: FillTarget; apply: (text: string) => void }) {
  return defineAiAction<string>({
    id: "fill-template",
    label: msg("Fill this template"),
    description: msg("Sends the template in the editor and what it's for; you get it back with every [placeholder] written for you."),
    input: {
      label: msg("Fill this template for…"),
      required: true,
      placeholder: msg("e.g. a bakery in Pune launching a new sourdough"),
      examples: ["A yoga studio's first anniversary", "A freelance designer looking for clients", "A budget travel channel's Goa video"],
    },
    system: [
      "You fill in social media templates.",
      "Keep the template's structure, order, line breaks and section labels; replace every [bracketed placeholder] with specific, natural wording for the brief.",
      "Use only facts from the brief; where a fact is unknown (a price, date, link or name), keep a short [placeholder] for it instead of inventing one.",
      "Write in the language of the brief. No hashtags unless the template has them.",
    ].join(" "),
    prompt: (brief) => {
      if (!opts.text.trim()) throw new AiInputError(msg("Pick a template first."));
      if (!placeholdersIn(opts.text).length) throw new AiInputError(msg("This text has no [placeholders] left to fill. Pick a template first."));
      return [
        `Fill this ${opts.target.label} template for: ${brief}`,
        opts.target.limit ? `Stay within ${opts.target.limit.toLocaleString("en-US")} characters.` : "",
        opts.target.rule ?? "",
        dataBlock("Template", opts.text, 8_000),
      ]
        .filter(Boolean)
        .join("\n\n");
    },
    output: { schema: { type: "object", properties: { text: { type: "string", description: "The filled template, plain text with line breaks" } }, required: ["text"] }, parse: parseFilled },
    apply: opts.apply,
    applyLabel: msg("Use the filled template"),
    render: (r) => <p className="whitespace-pre-wrap text-[13px] leading-relaxed text-ink">{r}</p>,
    maxOutput: 3000,
  });
}
