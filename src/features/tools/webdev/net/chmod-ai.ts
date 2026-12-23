/**
 * AI action for the chmod calculator: a plain-language description becomes a
 * mode, checked with the calculator's own octal parser. Only the description
 * (and whether it's for a file or a directory) is sent.
 */

import { AiError } from "@/features/tools/ai-kit/providers";
import { asObject, asString, dataBlock, defineAiAction, optString } from "@/features/tools/ai-kit/core";
import { makeTranslate, type Translate } from "@/i18n/format";
import { explain, parseOctal, toOctal, toSymbolic } from "./chmod";
import { msg } from "@/i18n/msg";

export type ChmodSuggestion = { mode: number; octal: string; symbolic: string; explanation: string; lines: string[]; warning?: string };

export function parseChmodSuggestion(v: unknown, t: Translate = makeTranslate(undefined)): ChmodSuggestion {
  const o = asObject(v);
  const raw = asString(o.octal, "an octal mode").trim();
  let mode: number;
  try {
    mode = parseOctal(raw);
  } catch (e) {
    throw new AiError(`The suggested mode isn't valid: ${e instanceof Error ? e.message : raw}. Try again.`, "format");
  }
  const worldWritable = (mode & 0o002) !== 0;
  return {
    mode,
    octal: toOctal(mode),
    symbolic: toSymbolic(mode),
    explanation: optString(o.explanation),
    lines: explain(mode, t),
    warning: worldWritable ? msg("Everyone on the system can write to this. That is rarely what you want; consider removing write for others.") : undefined,
  };
}

export const chmodAction = (target: "file" | "dir", apply: (mode: number) => void, t: Translate = makeTranslate(undefined)) =>
  defineAiAction<ChmodSuggestion>({
    id: "chmod-describe",
    label: msg("From a description"),
    description: msg("Say who should be able to read, write or run it; the mode is checked by the calculator before you apply it."),
    input: {
      label: msg("Who can do what?"),
      required: true,
      placeholder: msg("Owner can edit and run it, the group can run it, nobody else can do anything"),
      examples: ["Private SSH key", "Shared upload folder where users can't delete each other's files", "Web page everyone can read, only I can edit"],
    },
    system: [
      "You choose Unix file permissions. Return the mode as 3 or 4 octal digits (special bits first when needed: 4 setuid, 2 setgid, 1 sticky).",
      "Prefer the least access that does the job. Directories need execute (x) to be entered.",
    ].join(" "),
    prompt: (input) => `Target: a ${target === "dir" ? "directory" : "file"}.\nRequirement: ${dataBlock("description", input, 2000)}`,
    output: {
      schema: {
        type: "object",
        properties: { octal: { type: "string", description: "e.g. 640 or 2775" }, explanation: { type: "string" } },
        required: ["octal"],
      },
      parse: (v) => parseChmodSuggestion(v, t),
    },
    apply: (r) => apply(r.mode),
    applyLabel: (r) => t("Set {octal}", { octal: r.octal }),
  });
