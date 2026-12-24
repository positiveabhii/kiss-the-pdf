/**
 * Caption translation in batches with the visitor's own AI key. Timings stay
 * as they are: only the text of each cue is sent, numbered, and the reply must
 * have exactly one line per cue.
 */
import { AiInputError, asObject, asStringArray, dataBlock, defineAiAction } from "../ai-kit/core";
import { makeTranslate, type Translate } from "@/i18n/format";
import { msg } from "@/i18n/msg";

export interface Cue {
  id: string;
  start: number;
  end: number;
  text: string;
}

/** Split cues into batches of at most `maxCues` cues and `maxChars` characters. */
export function batchCues<T extends { text: string }>(cues: T[], maxCues = 80, maxChars = 6000): T[][] {
  const out: T[][] = [];
  let cur: T[] = [];
  let chars = 0;
  for (const c of cues) {
    const len = c.text.length + 8;
    if (cur.length && (cur.length >= maxCues || chars + len > maxChars)) {
      out.push(cur);
      cur = [];
      chars = 0;
    }
    cur.push(c);
    chars += len;
  }
  if (cur.length) out.push(cur);
  return out;
}

/** "1. Hello\n2. Second line" (line breaks inside a cue become " / "). */
export function numberedLines(cues: { text: string }[]): string {
  return cues.map((c, i) => `${i + 1}. ${c.text.replace(/\s*\n\s*/g, " / ")}`).join("\n");
}

/** Parse the model's lines back: strip numbering, restore " / " to line breaks; must match the count. */
export function parseTranslatedLines(lines: string[], expected: number, t: Translate = makeTranslate(undefined)): string[] {
  const clean = lines.map((l) => l.replace(/^\s*\d+[.)]\s*/, "").replace(/\s+\/\s+/g, "\n").trim());
  if (clean.length !== expected) throw new Error(t("The reply had {got} lines for {expected} captions, so it can't be matched up. Try again.", { got: clean.length, expected }));
  return clean;
}

/** New cues with translated text and the original timings. */
export function applyTranslation<T extends Cue>(cues: T[], lines: string[]): Cue[] {
  return cues.map((c, i) => ({ id: `${c.id}-tr`, start: c.start, end: c.end, text: lines[i] ?? c.text }));
}

export const LANGUAGES = [
  msg("English"), msg("Hindi"), msg("Spanish"), msg("French"), msg("German"), msg("Portuguese"), msg("Italian"), msg("Japanese"), msg("Korean"), msg("Chinese (Simplified)"),
  msg("Arabic"), msg("Russian"), msg("Bengali"), msg("Tamil"), msg("Telugu"), msg("Marathi"), msg("Gujarati"), msg("Kannada"), msg("Malayalam"), msg("Punjabi"), msg("Urdu"),
  msg("Indonesian"), msg("Turkish"), msg("Vietnamese"), msg("Thai"), msg("Dutch"), msg("Polish"), msg("Ukrainian"), msg("Swedish"),
] as const;

/** One batch's translation request (structured: { lines: string[] }). */
export function translateAction(batch: { text: string }[], language: string, t: Translate = makeTranslate(undefined)) {
  return defineAiAction<string[]>({
    id: "player-translate",
    label: msg("Translate captions"),
    system: `You translate video captions into ${language}. Translate each numbered line on its own, keeping meaning, tone and names; keep it short enough to read as a subtitle. Never merge, split, skip or reorder lines. Keep " / " where it appears. Return exactly one output line per input line, in order, without the numbers.`,
    prompt: () => {
      if (!batch.length) throw new AiInputError(msg("There are no captions to translate."));
      return `Translate these ${batch.length} caption lines into ${language}.\n${dataBlock("captions", numberedLines(batch))}`;
    },
    output: {
      schema: { type: "object", properties: { lines: { type: "array", items: { type: "string" } } }, required: ["lines"] },
      parse: (v) => parseTranslatedLines(asStringArray(asObject(v).lines, "translated lines"), batch.length, t),
    },
    maxOutput: 8000,
  });
}
