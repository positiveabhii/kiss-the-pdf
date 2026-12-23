import { AiInputError, dataBlock, defineAiAction } from "../ai-kit/core";
import { unifiedPatch } from "./diff-core";
import { msg } from "@/i18n/msg";

/**
 * "Summarize changes": the unified diff (not both full texts) is sent, so
 * long documents with few edits stay cheap.
 */
export function summarizeDiffAction(opts: { a: string; b: string; nameA: string; nameB: string }) {
  return defineAiAction({
    id: "summarize",
    label: msg("Summarize changes"),
    description: msg("A plain-English summary of what changed, built from the differences only (unchanged text isn't sent)."),
    input: { label: msg("Focus"), placeholder: msg("e.g. anything that changes behaviour, or prices and dates"), examples: ["Anything that changes meaning", "Numbers, dates and names"] },
    system:
      "You summarize differences between two versions of a text or code file, given as a unified diff (lines starting with - were removed, + were added). Start with a one-sentence overview, then a bulleted list of the meaningful changes grouped by theme. Quote exact old → new values for numbers, dates, names and versions. Mention purely cosmetic changes (whitespace, typos) in one line at the end.",
    prompt: (focus) => {
      if (!opts.a.trim() && !opts.b.trim()) throw new AiInputError(msg("Paste the original and changed text first."));
      if (opts.a === opts.b) throw new AiInputError(msg("The two texts are identical: there's nothing to summarize."));
      const patch = unifiedPatch(opts.a, opts.b, opts.nameA, opts.nameB);
      return [focus ? `Focus on: ${focus}` : "", dataBlock("Unified diff", patch)].filter(Boolean).join("\n\n");
    },
    maxOutput: 2500,
  });
}
