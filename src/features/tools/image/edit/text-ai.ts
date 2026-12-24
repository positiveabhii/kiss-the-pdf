/**
 * Optional AI action for Add Text to Image: short text options for a picture
 * the person describes. Only the description and the current text are sent;
 * the image itself never is.
 */

import { AiInputError, asArray, asObject, dataBlock, defineAiAction, optString } from "../../ai-kit/core";
import { AiError } from "../../ai-kit/providers";
import { msg } from "@/i18n/msg";

export function parseTextOptions(v: unknown): string[] {
  const o = asObject(v, "text options");
  const list = asArray(o.options, "a list of text options")
    .map((x) => (typeof x === "string" ? x : optString(asObject(x, "an option").text)))
    .map((s) => s.replace(/\r/g, "").trim())
    .filter(Boolean);
  if (!list.length) throw new AiError(msg("The model didn't return any text. Try again with more detail."), "format");
  return [...new Set(list)].slice(0, 6);
}

export function suggestTextAction(current: string, apply: (text: string) => void) {
  return defineAiAction<string[]>({
    id: "suggest-text",
    label: msg("Suggest text"),
    description: msg("Describe the picture and what the text is for; you get short options to place on it. The image is not sent."),
    input: {
      label: msg("Picture and purpose"),
      required: true,
      placeholder: msg("e.g. sunset over a beach; a caption for our holiday album"),
      examples: ["Bakery counter photo; text for a weekend offer", "Mountain trail; an inspiring quote for a poster", "Team at a desk; a short welcome line for new hires"],
    },
    system: [
      "You write short text that will be placed on top of a photo.",
      "Give 4 to 6 options. Each is at most 60 characters; use a line break (\\n) only when a second short line clearly helps.",
      "Concrete and readable at a glance. No hashtags, no emoji, no quotation marks around the text. Do not attribute invented quotes to real people.",
      "Match the language of the request.",
    ].join(" "),
    prompt: (input) => {
      if (!input.trim()) throw new AiInputError(msg("Describe the picture and what the text is for."));
      return [`Suggest text for this picture: ${dataBlock("description", input, 2000)}`, current.trim() ? `The current text is: ${dataBlock("current text", current, 1000)}` : ""].filter(Boolean).join("\n\n");
    },
    output: {
      schema: { type: "object", properties: { options: { type: "array", items: { type: "string" } } }, required: ["options"] },
      parse: parseTextOptions,
    },
    apply: (list) => list[0] && apply(list[0]),
    applyLabel: msg("Use the first option"),
    maxOutput: 600,
  });
}
