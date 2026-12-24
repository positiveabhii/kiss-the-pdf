/**
 * AI actions for the text tools (Word Counter, Lorem Ipsum Generator).
 * Pure: the components pass in the current text/options and what to do with
 * the result.
 */

import { AiError } from "../ai-kit/providers";
import { AiInputError, asArray, asObject, asString, dataBlock, defineAiAction, optString } from "../ai-kit/core";
import type { LoremOptions } from "./text-core";
import { msg } from "@/i18n/msg";
import { makeTranslate } from "@/i18n/format";
import type { Translate } from "@/i18n/format";

// --- Word counter -------------------------------------------------------------

export function rewriteAction(text: string, apply: (rewritten: string) => void) {
  return defineAiAction({
    id: "rewrite",
    label: msg("Rewrite"),
    description: msg("Rewrites the whole text in the box. You see the result first; Apply replaces your text (Undo puts it back)."),
    input: {
      label: msg("How to rewrite it"),
      placeholder: msg("e.g. shorter, under 150 words, friendly tone"),
      examples: ["Make it shorter", "Clearer and simpler", "More formal", "Friendlier tone", "Fix grammar and spelling only"],
    },
    system:
      "You are a careful editor. Rewrite the user's text as instructed. Keep the meaning, facts, names and numbers, keep the original language, and keep paragraph breaks unless asked otherwise. If no instruction is given, make it clearer and more concise. Return only the rewritten text.",
    prompt: (how) => {
      if (!text.trim()) throw new AiInputError(msg("Type or paste some text first."));
      return `Instruction: ${how || "Make it clearer and more concise."}\n\n${dataBlock("Text", text)}`;
    },
    output: {
      schema: { type: "object", properties: { text: { type: "string", description: "The rewritten text" } }, required: ["text"] },
      parse: (v) => {
        const out = asString(asObject(v).text, "the rewritten text").trim();
        if (!out) throw new AiError(msg("The model returned empty text. Try again."), "format");
        return out;
      },
    },
    apply,
    applyLabel: msg("Replace my text"),
  });
}

export function summarizeAction(text: string) {
  return defineAiAction({
    id: "summarize",
    label: msg("Summarize"),
    description: msg("A short summary of the text in the box. Your text isn't changed."),
    input: { label: msg("Length or focus"), placeholder: msg("e.g. 3 bullet points, or one sentence"), examples: ["3 bullet points", "One sentence", "A short paragraph for a meta description"] },
    system: "Summarize the user's text accurately in its own language. Do not add facts that aren't in it.",
    prompt: (how) => {
      if (!text.trim()) throw new AiInputError(msg("Type or paste some text first."));
      return `Summary format: ${how || "a short paragraph"}\n\n${dataBlock("Text", text)}`;
    },
  });
}

// --- Lorem ipsum: realistic placeholder copy -------------------------------------

const UNIT_WORD: Record<LoremOptions["unit"], string> = { paragraphs: msg("paragraphs"), sentences: msg("sentences"), words: msg("words"), list: msg("list items") };

/** How many entries the model should return for the options (words come back as one string). */
export function placeholderSpec(o: LoremOptions): string {
  const n = Math.max(1, Math.trunc(o.count) || 1);
  if (o.unit === "words") return `Return "items" with exactly one string of about ${n} words (one or more sentences).`;
  if (o.unit === "paragraphs") return `Return "items" with exactly ${n} paragraphs of 3 to 6 sentences each.`;
  if (o.unit === "sentences") return `Return "items" with exactly ${n} sentences.`;
  return `Return "items" with exactly ${n} short list items (3 to 8 words each, no bullets or numbering).`;
}

const escapeHtml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Lay the model's items out the way the generator would (plain or HTML). */
export function formatPlaceholder(items: string[], o: LoremOptions): string {
  const clean = items
    .map((s) => s.replace(/\s+/g, " ").trim())
    .map((s) => (o.unit === "list" ? s.replace(/^(?:[-•*]|\d+[.)])\s+/, "") : s))
    .filter(Boolean);
  const n = Math.max(1, Math.trunc(o.count) || 1);
  if (o.unit === "words") {
    const words = clean.join(" ").split(" ").filter(Boolean).slice(0, n);
    let text = words.join(" ");
    if (text && !/[.!?]$/.test(text)) text = `${text.replace(/[,;:]$/, "")}.`;
    return o.html ? `<p>${escapeHtml(text)}</p>` : text;
  }
  const list = clean.slice(0, n);
  if (o.unit === "sentences") {
    const text = list.join(" ");
    return o.html ? `<p>${escapeHtml(text)}</p>` : text;
  }
  if (o.unit === "list") {
    return o.html ? `<ul>\n${list.map((i) => `  <li>${escapeHtml(i)}</li>`).join("\n")}\n</ul>` : list.map((i) => `• ${i}`).join("\n");
  }
  return o.html ? list.map((p) => `<p>${escapeHtml(p)}</p>`).join("\n\n") : list.join("\n\n");
}

export function placeholderAction(o: LoremOptions, apply: (text: string) => void, t: Translate = makeTranslate(undefined)) {
  return defineAiAction({
    id: "placeholder",
    label: msg("Write realistic copy"),
    description: t("Writes {count} {unit} of believable copy about your topic instead of Latin, using the settings on the left.", { count: String(o.count), unit: t(UNIT_WORD[o.unit]) }),
    input: {
      label: msg("Topic or page"),
      required: true,
      placeholder: msg("e.g. an about page for a small Jaipur pottery studio"),
      examples: ["SaaS pricing page", "Restaurant menu descriptions", "Real-estate listing", "Product reviews for headphones"],
    },
    system:
      "You write realistic placeholder copy for designs and mock-ups. It must read like genuine website or app text for the topic, but invent no real people's names, real company claims, prices or contact details. No headings, no Markdown.",
    prompt: (topic) => `Topic: ${topic}\n${placeholderSpec(o)}`,
    maxOutput: o.unit === "words" ? Math.min(8000, o.count * 3 + 200) : 6000,
    output: {
      schema: { type: "object", properties: { items: { type: "array", items: { type: "string" } } }, required: ["items"] },
      parse: (v) => {
        const items = asArray(asObject(v).items, "the generated text").map((x) => optString(x)).filter((s) => s.trim());
        if (!items.length) throw new AiError(msg("The model returned no text. Try again."), "format");
        return formatPlaceholder(items, o);
      },
    },
    apply,
    applyLabel: msg("Use this text"),
  });
}
