/**
 * AI assist for PDF forms and metadata.
 *
 * - Fill PDF Forms: the model gets the field names, types and options plus the
 *   details the person types, and suggests values. Only fields the details
 *   actually cover are kept; every value is checked against the field (option
 *   lists, max length) and, for text, against the details themselves, so a
 *   value the model made up is dropped. The person reviews before applying.
 * - Edit PDF Metadata: title, subject and keywords written from the first
 *   pages' text.
 */

import { AiInputError, asArray, asObject, dataBlock, defineAiAction, optString } from "../ai-kit/core";
import { AiError } from "../ai-kit/providers";
import type { FieldInfo, FieldValue } from "./ops/form-fields";
import { makeTranslate, type Translate } from "@/i18n/format";
import { msg } from "@/i18n/msg";

// ---------------------------------------------------------------- form filling

/** The fields worth sending: editable, fillable ones. */
export function fillableFields(fields: FieldInfo[]): FieldInfo[] {
  return fields.filter((f) => !f.readOnly && f.kind !== "signature" && f.kind !== "button");
}

/** One line per field: name, type and the allowed options. */
export function describeFields(fields: FieldInfo[]): string {
  return fields
    .map((f) => {
      const bits = [`"${f.name}"`, f.kind];
      if (f.kind === "checkbox") bits.push("true or false");
      if (f.options.length) bits.push(`options: ${f.options.map((o) => JSON.stringify(o)).join(", ")}${f.editable ? " (or free text)" : ""}`);
      if (f.kind === "optionlist" && f.multiSelect) bits.push("several allowed");
      if (f.maxLength) bits.push(`max ${f.maxLength} characters`);
      if (f.multiline) bits.push("multi-line");
      if (f.required) bits.push("required");
      return `- ${bits.join(" · ")}`;
    })
    .join("\n");
}

const norm = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "");
const tokens = (s: string) => norm(s).match(/[\p{L}\p{N}]+/gu) ?? [];

/**
 * A text value is grounded when its substance comes from the details: every
 * number in it appears in the details (digits only, so "98765 43210" matches
 * "9876543210"), and at least one word of 3+ letters does too, unless the
 * value is only numbers.
 */
export function isGrounded(value: string, details: string): boolean {
  const d = norm(details);
  const dDigits = d.replace(/\D/g, "");
  const dWords = new Set(tokens(details));
  const vt = tokens(value);
  if (!vt.length) return false;
  const nums = vt.filter((t) => /^\d+$/.test(t));
  if (nums.some((n) => !dDigits.includes(n))) return false;
  const words = vt.filter((t) => !/^\d+$/.test(t) && t.length >= 3);
  if (!words.length) return nums.length > 0 || vt.every((t) => dWords.has(t));
  return words.some((w) => dWords.has(w));
}

/** Coerce one suggested value to what the field accepts, or undefined to drop it. */
export function coerceValue(f: FieldInfo, raw: unknown, details: string): FieldValue | undefined {
  const pick = (s: string) => f.options.find((o) => norm(o) === norm(s.trim()));
  switch (f.kind) {
    case "checkbox":
      if (typeof raw === "boolean") return raw;
      if (typeof raw === "string" && /^(true|yes|checked|on)$/i.test(raw.trim())) return true;
      if (typeof raw === "string" && /^(false|no|unchecked|off)$/i.test(raw.trim())) return false;
      return undefined;
    case "radio":
    case "dropdown": {
      if (typeof raw !== "string" || !raw.trim()) return undefined;
      const o = pick(raw);
      if (o) return o;
      return f.kind === "dropdown" && f.editable && isGrounded(raw, details) ? raw.trim() : undefined;
    }
    case "optionlist": {
      const list = (Array.isArray(raw) ? raw : typeof raw === "string" ? [raw] : []).map((x) => (typeof x === "string" ? pick(x) : undefined)).filter((x): x is string => !!x);
      const out = f.multiSelect ? [...new Set(list)] : list.slice(0, 1);
      return out.length ? out : undefined;
    }
    case "text": {
      const s = typeof raw === "number" ? String(raw) : typeof raw === "string" ? raw.trim() : "";
      if (!s || !isGrounded(s, details)) return undefined;
      const v = f.multiline ? s : s.replace(/\s*\n\s*/g, " ");
      return f.maxLength ? v.slice(0, f.maxLength) : v;
    }
    default:
      return undefined;
  }
}

export interface FillSuggestion {
  values: Record<string, FieldValue>;
  /** Field names the model suggested that were dropped (unknown, read-only, not allowed or not in the details). */
  dropped: string[];
}

export function parseFill(v: unknown, fields: FieldInfo[], details: string): FillSuggestion {
  const byName = new Map(fillableFields(fields).map((f) => [f.name, f]));
  const values: Record<string, FieldValue> = {};
  const dropped: string[] = [];
  for (const item of asArray(asObject(v, "the field values").values, "the field values")) {
    if (!item || typeof item !== "object") continue;
    const o = item as Record<string, unknown>;
    const name = optString(o.field);
    const f = byName.get(name);
    const value = f ? coerceValue(f, o.value, details) : undefined;
    if (f && value !== undefined) values[name] = value;
    else if (name) dropped.push(name);
  }
  return { values, dropped };
}

export function fillFormAction(fields: FieldInfo[], apply: (values: Record<string, FieldValue>) => void, t: Translate = makeTranslate(undefined)) {
  const fillable = fillableFields(fields);
  let details = "";
  return defineAiAction({
    id: "fill",
    label: msg("Suggest values"),
    description:
      msg("Type the details to use. The field names and options plus your details are sent to your AI provider (not the PDF itself). Fields your details don't cover are left alone, and you check every value before saving."),
    input: {
      label: msg("Your details"),
      required: true,
      placeholder: msg("e.g. Name: Priya Sharma, born 4 March 1992, email priya@example.com, phone +91 98765 43210, 12 MG Road, Pune 411001. Not married."),
      examples: ["Name, date of birth, email, phone and address", "Company name, GSTIN, contact person and address"],
    },
    system: [
      "You fill in PDF form fields from details the user provides.",
      "Use only information present in the details. If a field is not covered by the details, leave it out: never guess or invent names, numbers, dates or addresses.",
      "For choice fields use one of the listed options exactly. For checkboxes use true or false. Format dates and numbers the way the field name suggests.",
    ].join(" "),
    prompt: (input) => {
      if (!fillable.length) throw new AiInputError(msg("This form has no fields that can be filled."));
      details = input;
      return [
        "Form fields:",
        describeFields(fillable),
        "",
        dataBlock("Details from the user", input, 12000),
        "",
        'Return {"values": [{"field": "<exact field name>", "value": <string | true | false | [strings]>}]} with only the fields the details cover.',
      ].join("\n");
    },
    output: {
      schema: {
        type: "object",
        properties: {
          values: {
            type: "array",
            items: { type: "object", properties: { field: { type: "string" }, value: {} }, required: ["field", "value"] },
          },
        },
        required: ["values"],
      },
      parse: (v) => parseFill(v, fields, details),
    },
    apply: (r) => apply(r.values),
    applyLabel: (r) => {
      const count = Object.keys(r.values).length;
      return count === 1 ? t("Fill 1 field") : t("Fill {count} fields", { count });
    },
    maxOutput: 4000,
  });
}

// ---------------------------------------------------------------- metadata

export interface MetadataSuggestion {
  title: string;
  subject: string;
  keywords: string;
}

export function parseMetadata(v: unknown): MetadataSuggestion {
  const o = asObject(v, "the title, subject and keywords");
  const clean = (s: string, max: number) => s.replace(/\s+/g, " ").trim().slice(0, max);
  const kw = Array.isArray(o.keywords) ? o.keywords.map((k) => optString(k)) : optString(o.keywords).split(/[,;]/);
  const keywords = [...new Set(kw.map((k) => clean(k, 60)).filter(Boolean))].slice(0, 12).join(", ");
  const out = { title: clean(optString(o.title), 200), subject: clean(optString(o.subject), 400), keywords };
  if (!out.title && !out.subject && !out.keywords) throw new AiError(msg("The model returned no metadata. Try again."), "format");
  return out;
}

/** `text` is the text of the document's first pages (read locally when the file was opened). */
export function metadataAction(text: string, apply: (m: MetadataSuggestion) => void) {
  return defineAiAction({
    id: "metadata",
    label: msg("Write metadata"),
    description: msg("Writes a title, a one-sentence subject and keywords from the first pages' text, which is sent to your AI provider. Author, dates and the rest are not touched."),
    system:
      "You write PDF document properties. Title: the document's real title, or a short descriptive one (under 80 characters). Subject: one plain sentence on what the document is. Keywords: 4 to 10 short search terms. Use the document's language. Don't invent facts.",
    prompt: () => {
      if (!text.trim()) throw new AiInputError(msg("No text was found on the first pages (the PDF may be scanned). Run OCR PDF first, or type the values yourself."));
      return `Write the title, subject and keywords for this document.\n\n${dataBlock("Opening pages", text, 12000)}`;
    },
    output: {
      schema: {
        type: "object",
        properties: { title: { type: "string" }, subject: { type: "string" }, keywords: { type: "array", items: { type: "string" } } },
        required: ["title", "subject", "keywords"],
      },
      parse: parseMetadata,
    },
    apply,
    applyLabel: msg("Use these values"),
    maxOutput: 1000,
  });
}
