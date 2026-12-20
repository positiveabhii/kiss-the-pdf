/**
 * Text actions on a transcript (any text model, Claude included): chapters
 * with title / summary / show notes, translation that keeps the timing, and
 * a review pass for disfluencies the rule-based filler finder missed.
 * Only transcript text is sent, never audio.
 */

import { AiError } from "@/features/tools/ai-kit/providers";
import { AiInputError, asArray, asObject, asString, dataBlock, defineAiAction, optString, type AiAction } from "@/features/tools/ai-kit/core";
import { joinWords, parseTime, rangesForWords, shortTime, timedText, withSegmentTexts, type Candidate, type Chapter, type Transcript } from "./transcript";

const NEED_TRANSCRIPT = "Transcribe or import a transcript first.";

function requireText(t: Transcript | null): Transcript {
  if (!t || !t.segments.some((s) => s.text.trim())) throw new AiInputError(NEED_TRANSCRIPT);
  return t;
}

const endOf = (t: Transcript) => (t.untimed ? 0 : Math.max(0, ...t.segments.map((s) => s.end)));

// ---------------------------------------------------------------------------
// Chapters, title, summary, show notes
// ---------------------------------------------------------------------------

export interface ChaptersResult {
  title: string;
  summary: string;
  chapters: Chapter[];
  showNotes: string;
}

/** Validate the chapters reply. Times may be seconds or "m:ss"; they are clamped to the transcript and sorted. */
export function parseChapters(v: unknown, t: Transcript): ChaptersResult {
  const o = asObject(v, "a title, summary and chapters");
  const end = endOf(t);
  const chapters: Chapter[] = [];
  for (const c of t.untimed ? [] : asArray(o.chapters ?? [], "a list of chapters")) {
    const co = asObject(c, "chapter times and titles");
    const time = parseTime(co.time ?? co.start);
    const title = optString(co.title).trim();
    if (!Number.isFinite(time) || !title) continue;
    chapters.push({ time: Math.min(Math.max(0, time), end), title });
  }
  chapters.sort((a, b) => a.time - b.time);
  const title = optString(o.title).trim();
  const summary = optString(o.summary).trim();
  if (!title && !summary && !chapters.length) throw new AiError("The model's reply had no title, summary or chapters. Try again.", "format");
  return { title, summary, chapters, showNotes: optString(o.showNotes ?? o.show_notes).trim() };
}

const CHAPTERS_SCHEMA = {
  type: "object" as const,
  properties: {
    title: { type: "string", description: "A short, specific episode or recording title" },
    summary: { type: "string", description: "2–4 sentence summary" },
    chapters: {
      type: "array",
      items: {
        type: "object",
        properties: { time: { type: "number", description: "Chapter start in seconds, taken from the [m:ss] timestamps" }, title: { type: "string" } },
        required: ["time", "title"],
      },
    },
    showNotes: { type: "string", description: "Show notes in Markdown: summary paragraph, key points as a list, and the chapter list with m:ss times" },
  },
  required: ["title", "summary", "chapters", "showNotes"],
};

export function chaptersPrompt(t: Transcript, input: string): string {
  const parts = [
    t.untimed
      ? "Write a title, a summary and show notes for this transcript. It has no timestamps, so return an empty chapters list."
      : `Split this recording (${shortTime(endOf(t))} long) into chapters at real topic changes, and write a title, summary and show notes. The first chapter starts at 0. Use the [m:ss] timestamps in the transcript for chapter times (convert to seconds); never invent times beyond the end.`,
    input ? `Extra instructions: ${input}` : "",
    dataBlock("transcript", timedText(t)),
  ];
  return parts.filter(Boolean).join("\n\n");
}

/** Chapters + title + summary + show notes. `apply` receives the result (the host adds chapter markers). */
export function chaptersAction(transcript: Transcript | null, apply: (r: ChaptersResult) => void): AiAction<ChaptersResult> {
  return defineAiAction<ChaptersResult>({
    id: "chapters",
    label: "Chapters & summary",
    description: "Sends the transcript text (no audio). Returns chapters, a title, a summary and show notes.",
    input: { label: "Anything to focus on (optional)", placeholder: "e.g. 5–8 chapters, podcast tone", examples: ["5 to 8 chapters", "YouTube description style", "Keep it formal"] },
    system: "You structure spoken recordings (podcasts, interviews, lectures). Chapter titles are short (2–6 words) and specific. Show notes are factual and use only what is said.",
    prompt: (input) => chaptersPrompt(requireText(transcript), input),
    output: { schema: CHAPTERS_SCHEMA, parse: (v) => parseChapters(v, requireText(transcript)) },
    apply: transcript?.untimed ? undefined : apply,
    applyLabel: (r) => (r.chapters.length ? `Add ${r.chapters.length} chapter marker${r.chapters.length === 1 ? "" : "s"}` : "Done"),
    maxOutput: 6000,
  });
}

// ---------------------------------------------------------------------------
// Translation (same timing)
// ---------------------------------------------------------------------------

/** A (possibly partial) translation: one text per segment, null where not translated yet. */
export interface Translation {
  language: string;
  texts: (string | null)[];
}

/** Characters of source text sent per request, so the reply fits in the output limit. */
export const TRANSLATE_BATCH_CHARS = 12_000;

/** Segment indexes to send next: the first untranslated ones, up to the character budget. */
export function translationBatch(t: Transcript, partial: Translation | null, language: string, budget = TRANSLATE_BATCH_CHARS): number[] {
  const same = partial && partial.language.toLowerCase() === language.toLowerCase() && partial.texts.length === t.segments.length;
  const out: number[] = [];
  let used = 0;
  for (let i = 0; i < t.segments.length; i++) {
    if (same && partial.texts[i] !== null) continue;
    const text = t.segments[i].text.trim();
    if (!text) continue;
    if (out.length && used + text.length > budget) break;
    out.push(i);
    used += text.length + 12;
  }
  return out;
}

export function translatePrompt(t: Transcript, ids: number[], language: string): string {
  const lines = ids.map((i) => JSON.stringify({ id: i, text: t.segments[i].text.trim() })).join("\n");
  return [
    `Translate each segment into ${language}. Keep every id and return exactly ${ids.length} segments, one per id, in the same order. Translate each segment on its own (subtitles are shown with the original timing), naturally and concisely; keep names, numbers and technical terms.`,
    dataBlock("segments (JSON lines)", lines, 200_000),
  ].join("\n\n");
}

/** Validate a translation reply: every sent id must come back exactly once with text. */
export function parseTranslation(v: unknown, ids: readonly number[]): Map<number, string> {
  const o = asObject(v, "the translated segments");
  const segs = asArray(o.segments, "the translated segments");
  const want = new Set(ids);
  const got = new Map<number, string>();
  for (const s of segs) {
    const so = asObject(s, "segment ids and text");
    const id = Number(so.id);
    const text = asString(so.text, "segment text").trim();
    if (want.has(id) && text && !got.has(id)) got.set(id, text);
  }
  if (got.size !== want.size) {
    throw new AiError(`The translation came back with ${got.size} of ${want.size} segments. Try again, or pick a more capable model.`, "format");
  }
  return got;
}

/** Merge a batch into the partial translation (starting over when the language changed). */
export function mergeTranslation(t: Transcript, partial: Translation | null, language: string, batch: Map<number, string>): Translation {
  const same = partial && partial.language.toLowerCase() === language.toLowerCase() && partial.texts.length === t.segments.length;
  const texts = same ? [...partial.texts] : t.segments.map(() => null as string | null);
  for (const [i, text] of batch) texts[i] = text;
  // Segments with no text to translate count as done.
  t.segments.forEach((s, i) => {
    if (!s.text.trim()) texts[i] = "";
  });
  return { language, texts };
}

export const translationDone = (tr: Translation) => tr.texts.filter((x) => x !== null).length;

/** The translated transcript (original timing; untranslated segments keep the original text). */
export function translatedTranscript(t: Transcript, tr: Translation): Transcript {
  return withSegmentTexts(t, tr.texts, tr.language);
}

export interface TranslateResult {
  translation: Translation;
  /** Segments in this batch. */
  count: number;
  first: number;
  last: number;
  done: number;
  total: number;
}

/** Translate the transcript in batches that keep segment timing. `setTranslated` stores the merged state. */
export function translateAction(transcript: Transcript | null, partial: Translation | null, setTranslated: (tr: Translation) => void): AiAction<TranslateResult> {
  let sent: number[] = [];
  let lang = "";
  return defineAiAction<TranslateResult>({
    id: "translate",
    label: "Translate",
    description: "Sends the transcript text (no audio). Returns it in another language with the same timing, ready as SRT/VTT subtitles.",
    input: { label: "Translate to", placeholder: "Language, e.g. Hindi", required: true, examples: ["English", "Hindi", "Spanish", "French", "German", "Japanese"] },
    system: "You translate subtitle segments. You return one translation per input segment, with the same id, never merging or splitting segments.",
    prompt: (input) => {
      const t = requireText(transcript);
      lang = input.trim();
      sent = translationBatch(t, partial, lang);
      if (!sent.length) throw new AiInputError(`Everything is already translated to ${lang}.`);
      return translatePrompt(t, sent, lang);
    },
    output: {
      schema: {
        type: "object",
        properties: { segments: { type: "array", items: { type: "object", properties: { id: { type: "integer" }, text: { type: "string" } }, required: ["id", "text"] } } },
        required: ["segments"],
      },
      parse: (v) => {
        const t = requireText(transcript);
        const batch = parseTranslation(v, sent);
        const translation = mergeTranslation(t, partial, lang, batch);
        return { translation, count: sent.length, first: sent[0], last: sent[sent.length - 1], done: translationDone(translation), total: t.segments.length };
      },
    },
    apply: (r) => setTranslated(r.translation),
    applyLabel: (r) => (r.done < r.total ? `Keep (${r.done} of ${r.total} segments; run again for the rest)` : "Use translation"),
    maxOutput: 16_000,
  });
}

// ---------------------------------------------------------------------------
// Disfluency review (suggestions only)
// ---------------------------------------------------------------------------

/** Words sent for the disfluency review (about 40 minutes of speech). */
export const REVIEW_WORD_LIMIT = 6000;

export function fillerReviewPrompt(t: Transcript, already: readonly Candidate[]): string {
  const n = Math.min(t.words.length, REVIEW_WORD_LIMIT);
  const flagged = new Set(already.flatMap((c) => c.wordIndexes));
  const words = t.words
    .slice(0, n)
    .map((w, i) => `${i}:${w.text}${flagged.has(i) ? "*" : ""}`)
    .join(" ");
  return [
    "Find disfluencies a careful editor would cut: filler words used as fillers (\"like\", \"you know\", \"I mean\", \"so\" at a restart), stutters, repeated words or phrases, and false starts that the speaker abandons and restates.",
    "Each word is given as index:word. Words marked * are already flagged; don't repeat them. Only flag words whose removal keeps the sentence grammatical and the meaning intact. When unsure, leave it out.",
    'Return spans of word indexes (inclusive), e.g. {"flags": [{"from": 12, "to": 14, "reason": "false start"}]}. Return {"flags": []} if there is nothing to add.',
    n < t.words.length ? `Only the first ${n} of ${t.words.length} words are included.` : "",
    dataBlock("words", words, 200_000),
  ]
    .filter(Boolean)
    .join("\n\n");
}

/** Validate flagged spans into review candidates (never pre-selected). */
export function parseFillerReview(v: unknown, t: Transcript, already: readonly Candidate[]): Candidate[] {
  const o = asObject(v, "a list of flags");
  const limit = Math.min(t.words.length, REVIEW_WORD_LIMIT);
  const taken = new Set(already.flatMap((c) => c.wordIndexes));
  const out: Candidate[] = [];
  for (const f of asArray(o.flags ?? [], "a list of flags")) {
    const fo = asObject(f, "word indexes");
    const from = Number(fo.from ?? fo.index);
    const to = Number(fo.to ?? fo.from ?? fo.index);
    if (!Number.isInteger(from) || !Number.isInteger(to) || from < 0 || to < from || to >= limit || to - from > 12) continue;
    const idx = Array.from({ length: to - from + 1 }, (_, k) => from + k).filter((i) => !taken.has(i));
    if (!idx.length) continue;
    idx.forEach((i) => taken.add(i));
    // Non-contiguous after removing already-flagged words: one candidate per run.
    for (const r of rangesForWords(t, idx)) {
      const runIdx = idx.filter((i) => t.words[i].start >= r.start - 1e-6 && t.words[i].end <= r.end + 1e-6);
      if (!runIdx.length) continue;
      const reason = optString(fo.reason).trim();
      out.push({
        kind: /repeat|stutter/i.test(reason) ? "repeat" : "filler",
        start: r.start,
        end: r.end,
        text: joinWords(runIdx.map((i) => t.words[i])),
        selected: false,
        wordIndexes: runIdx,
        source: "ai",
        note: reason || undefined,
      });
    }
  }
  return out.sort((a, b) => a.start - b.start);
}

/** Ask the model for disfluencies the rules missed; `addCandidates` puts them in the review list unselected. */
export function fillerReviewAction(transcript: Transcript | null, already: readonly Candidate[], addCandidates: (c: Candidate[]) => void): AiAction<Candidate[]> {
  return defineAiAction<Candidate[]>({
    id: "fillers",
    label: "Find more fillers",
    description: "Sends the transcript words (no audio). Suggests false starts and fillers to review; nothing is cut until you choose.",
    system: "You are a careful dialogue editor. You suggest only cuts that keep the speaker's meaning and grammar.",
    prompt: () => {
      const t = requireText(transcript);
      if (t.untimed) throw new AiInputError("This transcript has no word times (plain text), so words can't be cut. Transcribe the audio or import SRT/VTT/JSON.");
      return fillerReviewPrompt(t, already);
    },
    output: {
      schema: {
        type: "object",
        properties: { flags: { type: "array", items: { type: "object", properties: { from: { type: "integer" }, to: { type: "integer" }, reason: { type: "string" } }, required: ["from", "to"] } } },
        required: ["flags"],
      },
      parse: (v) => parseFillerReview(v, requireText(transcript), already),
    },
    apply: addCandidates,
    applyLabel: (r) => (r.length ? `Add ${r.length} to the review list` : "Nothing to add"),
    maxOutput: 4000,
  });
}
