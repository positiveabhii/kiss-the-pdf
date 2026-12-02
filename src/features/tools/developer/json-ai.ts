import { AiError } from "../ai-kit/providers";
import { AiInputError, asObject, asString, dataBlock, defineAiAction, optString } from "../ai-kit/core";

/** The model's repaired JSON, re-checked to parse here. */
export interface AiJsonFix {
  json: string;
  changes: string;
}

/** Validate a `{ json, changes }` reply. The repaired text must be valid JSON. */
export function parseJsonFix(v: unknown): AiJsonFix {
  const o = asObject(v, "the repaired JSON");
  const raw = o.json;
  // Some models return the value itself instead of a string.
  const json = typeof raw === "string" ? raw.trim() : raw !== undefined && raw !== null ? JSON.stringify(raw, null, 2) : asString(raw, "the repaired JSON");
  try {
    JSON.parse(json);
  } catch {
    throw new AiError("The model's repaired JSON is still invalid. Try again, or pick a more capable model.", "format");
  }
  return { json, changes: optString(o.changes).trim() };
}

/** "Fix invalid JSON": repairs syntax only, keeping every value. */
export function fixJsonAction(opts: { input: string; error?: string; apply: (fixed: string) => void }) {
  return defineAiAction<AiJsonFix>({
    id: "fix",
    label: "Fix JSON",
    description: "Repairs syntax (quotes, commas, brackets, comments) without changing values. The fixed JSON replaces your input when you apply it.",
    system: [
      "You repair invalid JSON. Fix syntax only: quotes, trailing or missing commas, unbalanced brackets, comments, single quotes, unquoted keys, NaN/undefined (use null).",
      "Never add, remove, rename or change data values. In `changes`, list each fix in one short line.",
    ].join(" "),
    prompt: () => {
      if (!opts.input.trim()) throw new AiInputError("Paste some JSON first.");
      return [opts.error ? `The parser reports: ${opts.error}` : "Make this valid JSON.", dataBlock("JSON", opts.input)].join("\n\n");
    },
    output: {
      schema: {
        type: "object",
        properties: { json: { type: "string", description: "The repaired JSON text" }, changes: { type: "string", description: "What was fixed, one line per fix" } },
        required: ["json", "changes"],
      },
      parse: parseJsonFix,
    },
    apply: (r) => opts.apply(r.json),
    applyLabel: "Replace my JSON",
    maxOutput: 16000,
  });
}

/** "Explain JSON": what the document represents, its structure and notable values. */
export function explainJsonAction(input: string) {
  return defineAiAction({
    id: "explain",
    label: "Explain JSON",
    description: "What this JSON represents, its structure and fields, and anything unusual.",
    system:
      "You explain JSON documents to developers. Say what the data most likely represents, describe the structure (top-level shape, arrays of objects, nesting), list the main fields with their types and meaning, and flag oddities (mixed types, nulls, suspicious values, likely secrets). Be concise.",
    prompt: () => {
      if (!input.trim()) throw new AiInputError("Paste some JSON first.");
      return `Explain this JSON:\n${dataBlock("JSON", input)}`;
    },
    maxOutput: 2500,
  });
}
