/**
 * AI actions for the JSON tools. Pure: prompts carry only what each tool has
 * on screen (capped by dataBlock), and structured replies are re-checked with
 * the tool's own parser or engine before they can be applied.
 */

import { AiError } from "../../ai-kit/providers";
import { AiInputError, asObject, asString, dataBlock, defineAiAction, optString, type AiAction } from "../../ai-kit/core";
import { diffReport, type DiffEntry } from "./diff";
import { validateJson } from "./validate";
import { msg } from "@/i18n/msg";

const need = (text: string, problem: string) => {
  if (!text.trim()) throw new AiInputError(problem);
};

// ---------------------------------------------------------------- validator

export type JsonFix = { json: string; explanation: string };

/** The model's fixed JSON, accepted only if it really parses; returned pretty-printed. */
export function parseJsonFix(v: unknown): JsonFix {
  const o = asObject(v);
  const raw = o.fixed;
  let text: string;
  if (typeof raw === "string") {
    const check = validateJson(raw);
    if (!check.ok) throw new AiError(msg("The model's corrected JSON still isn't valid. Try again, or use the built-in repair."), "format");
    text = JSON.stringify(check.value, null, 2);
  } else if (raw !== undefined && raw !== null) {
    text = JSON.stringify(raw, null, 2);
  } else throw new AiError(msg("The model's reply was missing the corrected JSON. Try again."), "format");
  return { json: text, explanation: optString(o.explanation) };
}

export function fixJsonAction(text: string, error: string | null, apply: (json: string) => void): AiAction<JsonFix> {
  return defineAiAction({
    id: "fix",
    label: msg("Fix with AI"),
    description: msg("Sends your JSON and the error message. You get corrected JSON (checked here before you can use it) and what was wrong. Try the built-in Fix JSON first: it is exact and needs no key."),
    system:
      "You repair invalid JSON. Keep every key and value the user intended; change only what's needed to make it valid JSON (quotes, commas, brackets, comments, literals). Never invent data. Return the corrected document as a string in `fixed` and a short bullet list of the changes in `explanation`.",
    prompt: () => {
      need(text, msg("Paste some JSON first"));
      return `${error ? `Parser error: ${error}\n\n` : ""}${dataBlock("JSON", text)}`;
    },
    output: {
      schema: {
        type: "object",
        properties: { fixed: { type: "string", description: msg("The corrected JSON document as a string") }, explanation: { type: "string" } },
        required: ["fixed", "explanation"],
      },
      parse: parseJsonFix,
    },
    apply: (r) => apply(r.json),
    applyLabel: msg("Replace with fixed JSON"),
  });
}

// ---------------------------------------------------------------- explain (validator, viewer)

export function explainJsonAction(text: string, id = "explain"): AiAction<string> {
  return defineAiAction({
    id,
    label: msg("Explain this JSON"),
    description: msg("Sends the JSON (up to 60,000 characters) and describes what it contains: the structure, what each part means and anything unusual."),
    input: { label: msg("Anything specific?"), placeholder: msg("e.g. What is the pagination scheme? Which fields identify a user?") },
    system:
      "Explain a JSON document to a developer: what it represents, its structure (top-level keys and nested records, with paths like data.items[].price), likely meaning and units of fields, and anything odd (mixed types, nulls, suspicious values). Be concise; use a Markdown list.",
    prompt: (q) => {
      need(text, msg("Paste some JSON first"));
      return `${dataBlock("JSON", text)}${q ? `\n\nQuestion: ${q}` : ""}`;
    },
  });
}

// ---------------------------------------------------------------- schema / TypeScript refinement

/** Validated, pretty-printed JSON Schema from the model. */
export function parseRefinedSchema(v: unknown): string {
  const o = asObject(v);
  const schema = typeof o.schema === "string" ? (() => {
    const c = validateJson(o.schema as string);
    if (!c.ok) throw new AiError(msg("The refined schema isn't valid JSON. Try again."), "format");
    return c.value;
  })() : o.schema;
  const s = asObject(schema, "the schema");
  if (!("type" in s) && !("properties" in s) && !("$schema" in s) && !("items" in s)) throw new AiError(msg("The reply doesn't look like a JSON Schema. Try again."), "format");
  return JSON.stringify(s, null, 2);
}

export function refineSchemaAction(get: () => { input: string; output: string }): AiAction<string> {
  return defineAiAction({
    id: "schema",
    label: msg("Refine the schema"),
    description: msg("Sends the sample JSON and the generated schema. You get a refined schema with descriptions, formats and sensible constraints, checked to be valid JSON. Copy or download it from here."),
    input: { label: msg("Guidance"), placeholder: msg("e.g. ids are UUIDs, plan is one of free/pro/team, age 0–120") },
    system:
      "You improve a generated JSON Schema (draft 2020-12). Keep its structure and every property. Add a `description` to each property, accurate `format`s, `enum`s only where the values are clearly a closed set, and reasonable min/max constraints only when the meaning is clear. Don't make fields required unless asked. Return the full schema as the `schema` object.",
    prompt: (q) => {
      const { input, output } = get();
      need(input, msg("Paste a JSON sample first"));
      if (!output.trim()) throw new AiInputError(msg("Fix the JSON sample first so a schema can be generated"));
      return `${dataBlock("Sample JSON", input, 30_000)}\n\n${dataBlock("Generated schema", output, 30_000)}${q ? `\n\nGuidance: ${q}` : ""}`;
    },
    output: {
      schema: { type: "object", properties: { schema: { type: "object" } }, required: ["schema"] },
      parse: parseRefinedSchema,
    },
  });
}

export function refineTypesAction(get: () => { input: string; output: string; zod: boolean }): AiAction<string> {
  return defineAiAction({
    id: "types",
    label: msg("Refine the types"),
    description: msg("Sends the sample JSON and the generated code. You get better type names, string-literal unions where values are a closed set, and doc comments. Copy it from here."),
    input: { label: msg("Guidance"), placeholder: msg("e.g. status is pending | shipped | delivered; dates are ISO strings") },
    system:
      "You refine generated TypeScript types (or a Zod schema) for a JSON sample. Keep every field and its optionality. Improve names, use string-literal unions only where the values are clearly a closed set, mark nullable fields correctly, and add short /** */ comments. Reply with only the code in one code block.",
    prompt: (q) => {
      const { input, output, zod } = get();
      need(input, msg("Paste some JSON first"));
      if (!output.trim()) throw new AiInputError(msg("Fix the JSON first so types can be generated"));
      return `${dataBlock("Sample JSON", input, 30_000)}\n\n${dataBlock(zod ? "Generated Zod schema" : "Generated TypeScript", output, 30_000)}${q ? `\n\nGuidance: ${q}` : ""}`;
    },
  });
}

// ---------------------------------------------------------------- diff

export function summarizeDiffAction(entries: DiffEntry[] | null): AiAction<string> {
  return defineAiAction({
    id: "summary",
    label: msg("Summarize the changes"),
    description: msg("Sends the computed list of differences (paths and old → new values), not both documents. You get a plain-English summary grouped by what changed."),
    system:
      "Summarize differences between two JSON documents for a changelog or code review. Group related changes, say what each means in practice, and flag anything risky (removed fields, type changes, changed ids, prices or permissions). Use a short Markdown list.",
    prompt: () => {
      if (!entries) throw new AiInputError(msg("Paste two valid JSON documents first"));
      if (!entries.length) throw new AiInputError(msg("The documents are identical: nothing to summarize"));
      return dataBlock(`${entries.length} differences (+ added, - removed, ~ changed)`, diffReport(entries.slice(0, 800)));
    },
  });
}

// ---------------------------------------------------------------- JSONPath

export type JsonPathSuggestion = { path: string; explanation: string };

export function parseJsonPath(v: unknown): JsonPathSuggestion {
  const o = asObject(v);
  const path = asString(o.path, "a JSONPath expression").trim();
  if (!path.startsWith("$")) throw new AiError(msg("The suggested expression doesn't start with $. Try again."), "format");
  return { path, explanation: optString(o.explanation) };
}

/** Run an expression with the tester's engine (jsonpath-plus, safe eval). */
export async function countJsonPathMatches(json: unknown, path: string): Promise<number> {
  const { JSONPath } = await import("jsonpath-plus");
  const res = JSONPath({ path, json: json as object, resultType: "value", eval: "safe", wrap: true }) as unknown[];
  return res.length;
}

/** A bounded view of the document's shape: keys and the first array items. */
export function jsonOutline(value: unknown, maxChars = 20_000): string {
  const prune = (v: unknown, depth: number): unknown => {
    if (Array.isArray(v)) return depth > 6 ? ["…"] : v.slice(0, 3).map((x) => prune(x, depth + 1)).concat(v.length > 3 ? [`… ${v.length - 3} more items`] : []);
    if (v && typeof v === "object") return depth > 6 ? "{…}" : Object.fromEntries(Object.entries(v).slice(0, 60).map(([k, x]) => [k, prune(x, depth + 1)]));
    return typeof v === "string" && v.length > 80 ? `${v.slice(0, 80)}…` : v;
  };
  const s = JSON.stringify(prune(value, 0), null, 1);
  return s.length > maxChars ? `${s.slice(0, maxChars)}…` : s;
}

export function writeJsonPathAction(doc: unknown | undefined, apply: (path: string) => void): AiAction<JsonPathSuggestion> {
  return defineAiAction({
    id: "jsonpath",
    label: msg("Write JSONPath"),
    description: msg("Describe what to select. Sends an outline of your JSON (keys and the first items of each array), not every value. The expression is run here and the match count shown before you use it."),
    input: {
      label: msg("What should it select?"),
      required: true,
      placeholder: msg("e.g. titles of books cheaper than 10"),
      examples: ["Every price anywhere in the document", "Names of items where in_stock is true", "The last element of each list"],
    },
    system:
      "Write one JSONPath expression (jsonpath-plus dialect: $, ., .., *, [n], [start:end], [?(@.key < 10)], [?(@.key)], ~ for property names) that selects what the user describes from the given JSON. Prefer the simplest correct expression. Explain it in one sentence.",
    prompt: (q) => {
      if (doc === undefined) throw new AiInputError(msg("Paste valid JSON first"));
      return `${dataBlock("JSON outline", jsonOutline(doc))}\n\nSelect: ${q}`;
    },
    output: {
      schema: { type: "object", properties: { path: { type: "string" }, explanation: { type: "string" } }, required: ["path"] },
      parse: parseJsonPath,
    },
    apply: (r) => apply(r.path),
    applyLabel: msg("Use this expression"),
  });
}
