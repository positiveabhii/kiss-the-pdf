/**
 * AI for the mock data generator: describe a dataset, get the generator's own
 * field definitions. Only field types the generator supports are accepted.
 */

import { AiError } from "../../ai-kit/providers";
import { asArray, asObject, asString, defineAiAction, optNumber, optString, type AiAction } from "../../ai-kit/core";
import { FIELD_TYPES, fieldDef, validateFields, type FieldType, type MockField } from "./mock-core";
import { msg } from "@/i18n/msg";
import { makeTranslate, type Translate } from "@/i18n/format";

/** Fills {placeholders} only; callers pass their `t` to get the page's language. */
const english: Translate = makeTranslate(undefined);

export type MockPlan = { fields: MockField[]; table: string; note: string };

const TYPE_IDS = FIELD_TYPES.map((f) => f.value);

/** Field types with their parameters, as the model's menu. */
export function fieldTypeMenu(): string {
  return FIELD_TYPES.map((f) => `${f.value}: ${f.label}${f.params?.length ? ` [params: ${f.params.join(", ")}]` : ""}`).join("\n");
}

const snake = (s: string) =>
  s
    .trim()
    .replace(/([a-z0-9])([A-Z])/g, "$1_$2")
    .replace(/[^A-Za-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .toLowerCase();

export function parseMockPlan(v: unknown, makeKey: (i: number) => string = (i) => `ai${i + 1}`, t: Translate = english): MockPlan {
  const o = asObject(v);
  const raw = asArray(o.fields, "the list of fields");
  if (!raw.length) throw new AiError(t("The model returned no fields. Describe the dataset in a bit more detail and try again."), "format");
  const fields: MockField[] = raw.slice(0, 40).map((x, i) => {
    const f = asObject(x, "a field");
    const type = asString(f.type, "a field type") as FieldType;
    if (!TYPE_IDS.includes(type)) throw new AiError(t("The model used a field type the generator doesn't have (\"{type}\"). Try again.", { type }), "format");
    const params = fieldDef(type).params ?? [];
    const field: MockField = { key: makeKey(i), name: snake(asString(f.name, "a field name")) || `field_${i + 1}`, type, blankPct: Math.max(0, Math.min(100, Math.round(optNumber(f.blankPct, 0)))) };
    if (params.includes("min")) field.min = optNumber(f.min, 0);
    if (params.includes("max")) field.max = optNumber(f.max, 100);
    if (params.includes("decimals")) field.decimals = Math.max(0, Math.min(6, Math.round(optNumber(f.decimals, 2))));
    if (params.includes("options")) {
      const opts = Array.isArray(f.options) ? f.options.map((s) => optString(s)).filter(Boolean).join(", ") : optString(f.options);
      if (!opts) throw new AiError(t("The \"{name}\" list field has no values. Try again.", { name: field.name }), "format");
      field.options = opts;
    }
    if (params.includes("prefix")) field.prefix = optString(f.prefix);
    if (params.includes("start")) field.start = Math.round(optNumber(f.start, 1));
    if (params.includes("pattern")) {
      field.pattern = optString(f.pattern);
      if (!field.pattern) throw new AiError(t("The \"{name}\" field needs a pattern or formula. Try again.", { name: field.name }), "format");
    }
    if (field.min !== undefined && field.max !== undefined && field.min > field.max) [field.min, field.max] = [field.max, field.min];
    return field;
  });
  // Duplicate names would fail the generator's own check; number them instead.
  const seen = new Map<string, number>();
  for (const f of fields) {
    const n = seen.get(f.name) ?? 0;
    seen.set(f.name, n + 1);
    if (n) f.name = `${f.name}_${n + 1}`;
  }
  const problem = validateFields(fields, t);
  if (problem) throw new AiError(problem, "format");
  return { fields, table: snake(optString(o.table)) || "data", note: optString(o.note) };
}

export function describeDatasetAction(apply: (plan: MockPlan) => void, makeKey?: (i: number) => string, t: Translate = english): AiAction<MockPlan> {
  return defineAiAction({
    id: "dataset",
    label: msg("Describe a dataset"),
    description: msg("Describe the data you need; AI picks matching fields from the generator's own types. Only your description is sent. The rows are still generated here, in your browser."),
    input: {
      label: msg("What data do you need?"),
      required: true,
      placeholder: msg("e.g. Online orders with customer, product, quantity, price in INR, order status and order date"),
      examples: ["Employees with department, salary and start date", "IoT sensor readings with device id, temperature and timestamp", "SaaS users with plan, signup date and monthly spend"],
    },
    system: [
      "You design a fake dataset for a mock data generator. Use only these field types (value: label [params]):",
      fieldTypeMenu(),
      "For each field give a snake_case name, a type from the list, and the params that type takes (min, max, decimals, options as a comma-separated list where value=weight sets how often a value appears, prefix, start, pattern: # digit / ? letter / * either for a pattern, or a * b over earlier field names for a formula). Add blankPct (0–100) only when the user wants missing values.",
      "If something can't be represented exactly, use the closest type (e.g. enum with realistic options) and mention it in note. Also suggest a short table name.",
    ].join("\n"),
    prompt: (q) => `Dataset: ${q}`,
    output: {
      schema: {
        type: "object",
        properties: {
          table: { type: "string" },
          fields: {
            type: "array",
            items: {
              type: "object",
              properties: {
                name: { type: "string" },
                type: { type: "string", enum: TYPE_IDS },
                min: { type: "number" },
                max: { type: "number" },
                decimals: { type: "integer" },
                options: { type: "string" },
                prefix: { type: "string" },
                start: { type: "integer" },
                pattern: { type: "string" },
                blankPct: { type: "number" },
              },
              required: ["name", "type"],
            },
          },
          note: { type: "string" },
        },
        required: ["fields"],
      },
      parse: (v) => parseMockPlan(v, makeKey, t),
    },
    apply,
    applyLabel: (p) => t("Use these {count} fields", { count: p.fields.length }),
  });
}
