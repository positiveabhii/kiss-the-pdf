/**
 * AI actions for the Text tools. Pure factories: components pass the current
 * state and what to do with the result; tests run them against a mocked
 * provider (see text-ai.test.ts). The deterministic tool always works without
 * them.
 */

import { AiError } from "../ai-kit/providers";
import { AiInputError, asArray, asObject, asString, asStringArray, dataBlock, defineAiAction, optString } from "../ai-kit/core";
import { buildPattern, DEFAULT_REPLACE_OPTIONS } from "./replace-core";
import { msg } from "@/i18n/msg";
import { makeTranslate } from "@/i18n/format";
import type { Translate } from "@/i18n/format";

const needText = (text: string, what: string = msg("Type or paste some text first.")) => {
  if (!text.trim()) throw new AiInputError(what);
};

const textSchema = { type: "object" as const, properties: { text: { type: "string" }, notes: { type: "string" } }, required: ["text"] };

function parseText(v: unknown): { text: string; notes: string } {
  const o = asObject(v);
  const text = asString(o.text, "the rewritten text");
  if (!text.trim()) throw new AiError(msg("The model returned empty text. Try again."), "format");
  return { text, notes: optString(o.notes) };
}

/** A rewrite of the whole text that the person can apply (and undo). */
export function rewriteTextAction(opts: {
  id: string;
  label: string;
  description: string;
  system: string;
  text: string;
  apply: (text: string) => void;
  inputLabel: string;
  placeholder?: string;
  examples: string[];
  defaultInstruction: string;
  applyLabel?: string;
  extra?: string;
}) {
  return defineAiAction({
    id: opts.id,
    label: opts.label,
    description: opts.description,
    input: { label: opts.inputLabel, placeholder: opts.placeholder, examples: opts.examples },
    system: `${opts.system} Keep the original language unless asked to translate. Return the full result in "text" and, in "notes", one short line on what you changed.`,
    prompt: (how) => {
      needText(opts.text);
      return [`Instruction: ${how || opts.defaultInstruction}`, opts.extra ?? "", dataBlock("Text", opts.text)].filter(Boolean).join("\n\n");
    },
    output: { schema: textSchema, parse: parseText },
    apply: (r) => opts.apply(r.text),
    applyLabel: opts.applyLabel ?? msg("Replace my text"),
    maxOutput: 8000,
  });
}

// --- Text Cleaner ---------------------------------------------------------------

export function tidyTextAction(text: string, apply: (t: string) => void) {
  return rewriteTextAction({
    id: "tidy",
    label: msg("Fix and tidy"),
    description: msg("Fixes spelling, grammar, punctuation and broken sentences without rewording. You review it before it replaces your text."),
    system:
      "You are a careful copy editor. Fix spelling, grammar, punctuation, capitalisation and broken or run-together sentences. Do not reword, shorten, add or remove content, and keep line and paragraph structure unless the instruction says otherwise.",
    text,
    apply,
    inputLabel: msg("Anything specific?"),
    placeholder: msg("e.g. fix OCR mistakes, remove timestamps, British spelling"),
    examples: ["Fix grammar and spelling only", "Fix OCR misreads (rn → m, 0 → O)", "Remove timestamps and speaker names", "Use British spelling", "Translate to English"],
    defaultInstruction: "Fix spelling, grammar and punctuation only.",
  });
}

// --- Sort Lines -------------------------------------------------------------------

/**
 * Order lines by meaning ("by priority", "chronologically", "group by topic").
 * The reply must be a reordering of the same lines: unknown lines are dropped
 * and any the model missed are appended, so nothing is lost or invented.
 */
export function orderLinesAction(lines: string[], apply: (lines: string[]) => void, t: Translate = makeTranslate(undefined)) {
  return defineAiAction({
    id: "order",
    label: msg("Order by meaning"),
    description: msg("Sorts your lines by something only a reader understands, like priority, date words or topic. Every line is kept exactly as written."),
    input: { label: msg("How should they be ordered?"), required: true, examples: ["Group by topic", "Most urgent first", "Chronological order", "By country, then city", "Easiest to hardest"] },
    system:
      'You reorder lists. Return every input line exactly once, character for character, in the requested order. Never edit, merge, add or drop lines. If you group, put group names in "groups" but keep "lines" as the flat ordered list.',
    prompt: (how) => {
      if (lines.length < 2) throw new AiInputError(msg("Add at least two lines to order."));
      if (lines.length > 2000) throw new AiInputError(msg("That's more than 2,000 lines; split the list and order it in parts."));
      return `Order: ${how}\n\n${dataBlock("Lines (one per line)", lines.join("\n"))}`;
    },
    output: {
      schema: {
        type: "object",
        properties: {
          lines: { type: "array", items: { type: "string" } },
          groups: { type: "array", items: { type: "object", properties: { name: { type: "string" }, count: { type: "number" } } } },
        },
        required: ["lines"],
      },
      parse: (v) => {
        const o = asObject(v);
        const got = asArray(o.lines, "the ordered lines").map((x) => optString(x));
        return reconcileLines(lines, got);
      },
    },
    apply: (r) => apply(r.lines),
    applyLabel: (r) => (r.missing ? t("Use this order ({count} kept at the end)", { count: r.missing }) : t("Use this order")),
    render: (r) => (
      <div className="space-y-2">
        {(r.missing > 0 || r.unknown > 0) && (
          <p className="text-xs text-ink-muted">
            {r.missing > 0 && `${t("{count} line(s) the model skipped were added at the end.", { count: r.missing })} `}
            {r.unknown > 0 && t("{count} line(s) not in your list were ignored.", { count: r.unknown })}
          </p>
        )}
        <ol className="kp-scroll max-h-72 list-decimal overflow-auto pl-6 font-mono text-[12px] text-ink">
          {r.lines.map((l, i) => (
            <li key={i}>{l}</li>
          ))}
        </ol>
      </div>
    ),
    maxOutput: 8000,
  });
}

/** Keep only lines from `original` (respecting duplicates), append the ones the model left out. */
export function reconcileLines(original: string[], proposed: string[]): { lines: string[]; missing: number; unknown: number } {
  const pool = new Map<string, number>();
  for (const l of original) pool.set(l, (pool.get(l) ?? 0) + 1);
  const trimmedPool = new Map<string, string>();
  for (const l of original) trimmedPool.set(l.trim(), l);
  const lines: string[] = [];
  let unknown = 0;
  for (const p of proposed) {
    const key = pool.get(p) ? p : trimmedPool.get(p.trim());
    if (key !== undefined && (pool.get(key) ?? 0) > 0) {
      lines.push(key);
      pool.set(key, pool.get(key)! - 1);
    } else unknown++;
  }
  let missing = 0;
  for (const l of original) {
    if ((pool.get(l) ?? 0) > 0) {
      lines.push(l);
      pool.set(l, pool.get(l)! - 1);
      missing++;
    }
  }
  return { lines, missing, unknown };
}

// --- Text Extractor -----------------------------------------------------------------

/** Extract anything describable ("dates", "company names"). Only items found verbatim in the text are kept. */
export function extractWithAiAction(text: string, apply: (items: string[], what: string) => void, t: Translate = makeTranslate(undefined)) {
  let lastWhat = "";
  return defineAiAction({
    id: "extract",
    label: msg("Extract anything"),
    description: msg("Describe what to pull out, such as dates, prices or company names. Results are checked against your text, so nothing invented gets through."),
    input: { label: msg("What should be extracted?"), required: true, examples: ["Dates", "Prices with currency", "Company and organisation names", "Street addresses", "Product codes", "People's names"] },
    system:
      'You extract items from text. Return each matching item exactly as it appears in the text (same spelling and characters), in order of appearance, without duplicates. Do not normalise, translate or invent items. If nothing matches, return an empty list.',
    prompt: (what) => {
      needText(text);
      lastWhat = what;
      return `Extract: ${what}\n\n${dataBlock("Text", text)}`;
    },
    output: {
      schema: { type: "object", properties: { items: { type: "array", items: { type: "string" } } }, required: ["items"] },
      parse: (v) => verifyItems(text, asStringArray(asObject(v).items, "the list of items")),
    },
    apply: (r) => apply(r.items, lastWhat),
    applyLabel: (r) => (r.items.length === 1 ? t("Show 1 item") : t("Show {count} items", { count: r.items.length })),
    render: (r) => (
      <div className="space-y-2">
        {r.dropped > 0 && <p className="text-xs text-ink-muted">{t("{count} item(s) the model returned aren't in your text and were left out.", { count: r.dropped })}</p>}
        {r.items.length ? (
          <ul className="kp-scroll max-h-72 list-disc overflow-auto pl-5 font-mono text-[12px] text-ink">
            {r.items.map((x, i) => (
              <li key={i}>{x}</li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-ink">{t("Nothing matching was found.")}</p>
        )}
      </div>
    ),
    maxOutput: 6000,
  });
}

/** Keep items that occur in the text (whitespace- and case-tolerant), de-duplicated. */
export function verifyItems(text: string, items: string[]): { items: string[]; dropped: number } {
  const norm = (s: string) => s.replace(/\s+/g, " ").trim().toLocaleLowerCase();
  const hay = norm(text);
  const seen = new Set<string>();
  const out: string[] = [];
  let dropped = 0;
  for (const it of items) {
    const n = norm(it);
    if (!n || !hay.includes(n)) {
      dropped++;
      continue;
    }
    if (seen.has(n)) continue;
    seen.add(n);
    out.push(it.trim());
  }
  return { items: out, dropped };
}

// --- Find and Replace -----------------------------------------------------------------

export type PatternSuggestion = { find: string; replace: string; explanation: string };

export function writeFindPatternAction(sampleText: string, apply: (s: PatternSuggestion) => void, t: Translate = makeTranslate(undefined)) {
  return defineAiAction({
    id: "pattern",
    label: msg("Write a find rule"),
    description: msg("Describe the change in words; you get a regular expression and replacement to test on your text before anything is replaced."),
    input: {
      label: msg("Describe the change"),
      required: true,
      examples: ["Swap first and last names (Smith, John → John Smith)", "Change dates from 2026-12-03 to 03/12/2026", "Remove everything in square brackets", "Wrap every URL in < >", "Put a comma after every number at line end"],
    },
    system:
      "You write JavaScript regular expressions (ECMAScript, unicode mode) for a find-and-replace tool. The tool applies the pattern globally, multiline, case-insensitive unless the pattern needs case. Use $1, $2 or $<name> for groups in the replacement, and \\n for a newline. Prefer simple, linear-time patterns. Explain the rule in one or two sentences.",
    prompt: (what) => {
      const sample = sampleText.trim() ? `\n\n${dataBlock("Sample of the user's text", sampleText.slice(0, 4000))}` : "";
      return `Change wanted: ${what}${sample}`;
    },
    output: {
      schema: { type: "object", properties: { find: { type: "string" }, replace: { type: "string" }, explanation: { type: "string" } }, required: ["find", "replace"] },
      parse: (v): PatternSuggestion => {
        const o = asObject(v);
        let find = asString(o.find, "a pattern");
        const lit = /^\/([\s\S]+)\/[a-z]*$/.exec(find);
        if (lit) find = lit[1];
        if (!find) throw new AiError(msg("The model returned an empty pattern. Try again."), "format");
        try {
          buildPattern(find, { ...DEFAULT_REPLACE_OPTIONS, regex: true });
        } catch (e) {
          throw new AiError(`The suggested pattern doesn't work in JavaScript (${(e as Error).message}). Try again or rephrase.`, "format");
        }
        return { find, replace: optString(o.replace), explanation: optString(o.explanation) };
      },
    },
    apply,
    applyLabel: msg("Use this rule"),
    render: (r) => (
      <div className="space-y-2 text-sm text-ink">
        <p>
          <span className="font-bold">{t("Find:")}</span> <code className="break-all rounded bg-paper px-1 font-mono text-[12px]">{r.find}</code>
        </p>
        <p>
          <span className="font-bold">{t("Replace with:")}</span> <code className="break-all rounded bg-paper px-1 font-mono text-[12px]">{r.replace || t("(nothing)")}</code>
        </p>
        {r.explanation && <p className="text-ink-soft">{r.explanation}</p>}
      </div>
    ),
  });
}

// --- Markdown -------------------------------------------------------------------------

export function draftMarkdownAction(current: string, apply: (md: string) => void) {
  return defineAiAction({
    id: "draft",
    label: msg("Draft a document"),
    description: msg("Writes a Markdown document from your description: README, notes, blog outline, documentation page."),
    input: { label: msg("What should it be?"), required: true, examples: ["README for a CLI tool that renames photos by date", "Meeting notes template with action items", "Blog post outline about saving money on groceries", "Changelog for version 2.1"] },
    system:
      "You write clean GitHub-flavoured Markdown: one # title, ## sections, short paragraphs, lists, tables and fenced code blocks with a language where useful. No raw HTML. Use placeholders like <your-name> only where real details are unknown.",
    prompt: (what) => [`Write: ${what}`, current.trim() ? `For reference, the current document (the result will replace it):\n${dataBlock("Current Markdown", current, 8000)}` : ""].filter(Boolean).join("\n\n"),
    output: { schema: textSchema, parse: parseText },
    apply: (r) => apply(r.text),
    applyLabel: msg("Put it in the editor"),
    render: (r) => <pre className="kp-scroll max-h-80 overflow-auto whitespace-pre-wrap rounded-md bg-cream p-2.5 font-mono text-[12px] text-ink">{r.text}</pre>,
    maxOutput: 8000,
    effort: "medium",
  });
}

/** Fill the [placeholders] of a template (or any document) for a described situation, keeping its structure. */
export function fillTemplateAction(md: string, apply: (md: string) => void) {
  return defineAiAction({
    id: "fill",
    label: msg("Fill this template"),
    description: msg("Replaces the [bracketed placeholders] with content for your situation and keeps every heading, table and list."),
    input: { label: msg("Who or what is it for?"), required: true, examples: ["A Python CLI called photosort that renames photos by date", "Senior UX designer applying to a fintech startup", "Weekly report for a 5-person support team", "3-day trip to Lisbon for two"] },
    system:
      "You fill in Markdown templates. Replace every [bracketed placeholder] with specific, realistic content for the situation described. Keep the template's headings, order, tables, lists and checkboxes. Never invent facts the person must supply themselves (real names, prices, dates, contact details, account numbers): leave those as clear [placeholders]. No raw HTML.",
    prompt: (what) => {
      needText(md, msg("Pick a template or write a document first."));
      return [`Fill this template for: ${what}`, dataBlock("Template", md, 12000)].join("\n\n");
    },
    output: { schema: textSchema, parse: parseText },
    apply: (r) => apply(r.text),
    applyLabel: msg("Replace the document"),
    render: (r) => <pre className="kp-scroll max-h-80 overflow-auto whitespace-pre-wrap rounded-md bg-cream p-2.5 font-mono text-[12px] text-ink">{r.text}</pre>,
    maxOutput: 8000,
    effort: "medium",
  });
}

export function improveMarkdownAction(md: string, apply: (md: string) => void) {
  return rewriteTextAction({
    id: "improve",
    label: msg("Improve writing"),
    description: msg("Edits the whole document as you ask while keeping its Markdown structure, links and code blocks."),
    system:
      "You edit Markdown documents. Keep headings, lists, tables, links, images and code blocks intact (never change code inside fences or backticks). Improve only the prose as instructed.",
    text: md,
    apply,
    inputLabel: msg("How should it change?"),
    placeholder: msg("e.g. clearer and shorter, friendlier tone"),
    examples: ["Clearer and more concise", "Fix grammar and spelling", "Friendlier tone", "More formal", "Add a short summary at the top"],
    defaultInstruction: "Make it clearer and more concise, and fix any grammar mistakes.",
    applyLabel: msg("Replace the document"),
  });
}

// --- Readability ------------------------------------------------------------------------

export function simplifyAction(text: string, grade: number | null, apply: (t: string) => void) {
  return rewriteTextAction({
    id: "simplify",
    label: msg("Simplify"),
    description: msg("Rewrites for an easier reading level: shorter sentences, everyday words, active voice. Facts and meaning stay the same."),
    system:
      "You rewrite text for readability. Use short sentences (about 15 words on average), common words, active voice and concrete phrasing. Keep every fact, number, name and the original meaning. Keep paragraph breaks.",
    text,
    apply,
    inputLabel: msg("Target reading level"),
    placeholder: msg("e.g. grade 8, or plain English for a general audience"),
    examples: ["Grade 6: very easy", "Grade 8: plain English", "Grade 10: general business", "Keep technical terms, just shorter sentences"],
    defaultInstruction: "Plain English at about US grade 8.",
    extra: grade !== null ? `The text currently scores about US grade ${grade}.` : "",
  });
}

export function explainReadabilityAction(text: string, hardSentences: string[], grade: number | null) {
  return defineAiAction({
    id: "explain",
    label: msg("What makes it hard?"),
    description: msg("Explains what is pulling the score down and how to fix it, quoting your hardest sentences. Your text isn't changed."),
    input: { label: msg("Audience (optional)"), placeholder: msg("e.g. customers on a help page"), examples: ["General public", "Customers on a help page", "Students aged 12–14", "Busy executives"] },
    system:
      "You are a plain-language editor. Explain briefly why the text is hard to read (sentence length, jargon, passive voice, nominalisations, structure), then give a numbered list of the most useful fixes. For up to five of the hardest sentences, show a simpler rewrite. Be specific and concise.",
    prompt: (aud) => {
      needText(text);
      return [
        aud ? `Audience: ${aud}` : "",
        grade !== null ? `Measured average grade level: ${grade}` : "",
        hardSentences.length ? dataBlock("Hardest sentences", hardSentences.slice(0, 8).join("\n")) : "",
        dataBlock("Full text", text, 20000),
      ]
        .filter(Boolean)
        .join("\n\n");
    },
    maxOutput: 2500,
  });
}

// --- Repeated phrases ------------------------------------------------------------------

export function varyWordingAction(text: string, overused: string[], apply: (t: string) => void) {
  return rewriteTextAction({
    id: "vary",
    label: msg("Reduce repetition"),
    description: msg("Rewrites only where words or phrases repeat, using natural alternatives. Everything else stays as written."),
    system:
      "You are an editor removing repetition. Change only sentences where a word or phrase is repeated close together or overused; replace repeats with natural synonyms, pronouns or restructured sentences. Do not change meaning, facts, names, terminology that must stay consistent, or any other sentences.",
    text,
    apply,
    inputLabel: msg("Anything to keep?"),
    placeholder: msg("e.g. keep the product name and 'customer' as they are"),
    examples: ["Keep technical terms unchanged", "Light touch: only the worst repeats", "Also remove doubled words"],
    defaultInstruction: "Reduce the repetition with a light touch.",
    extra: overused.length ? `Most repeated: ${overused.slice(0, 15).join(", ")}` : "",
  });
}

export function synonymsAction(words: string[], context: string) {
  return defineAiAction({
    id: "synonyms",
    label: msg("Suggest alternatives"),
    description: msg("Alternatives for your most repeated words and phrases that fit how you use them. Your text isn't changed."),
    system:
      "For each word or phrase, suggest 3 to 6 alternatives that fit the way it is used in the text, as a Markdown list: **word**: alt, alt, alt. Add a short note when a term should stay the same (names, defined terms).",
    prompt: () => {
      if (!words.length) throw new AiInputError(msg("Paste a longer text first: nothing is repeated yet."));
      return `Words and phrases: ${words.slice(0, 20).join(", ")}\n\n${dataBlock("Text for context", context, 15000)}`;
    },
    maxOutput: 2000,
  });
}
