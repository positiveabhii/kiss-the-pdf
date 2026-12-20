/**
 * AI actions on a video's transcript (bring your own key, through ai-kit).
 * Only the caption text, with its timestamps, is sent; never the video.
 */

import type { ReactNode } from "react";
import { AiInputError, asArray, asNumber, asObject, asString, asStringArray, dataBlock, defineAiAction, optString } from "../../ai-kit/core";
import type { CaptionCue } from "../engine/model";
import { transcriptText } from "../engine/captions";

const needCues = (cues: CaptionCue[]) => {
  if (!cues.length) throw new AiInputError("Make or import captions first: these actions work from the transcript.");
};

export interface VideoMeta {
  titles: string[];
  description: string;
  tags: string[];
}

export function suggestMeta(getCues: () => CaptionCue[], render?: (r: VideoMeta) => ReactNode) {
  return defineAiAction<VideoMeta>({
    id: "video-meta",
    label: "Title & description",
    description: "Sends the transcript text (not the video) and gets title ideas, a description and tags.",
    input: { label: "Anything to keep in mind (optional)", placeholder: "e.g. YouTube tutorial for beginners, friendly tone", examples: ["YouTube tutorial", "Instagram Reel, short and punchy", "Podcast episode"] },
    system: "You write titles, descriptions and tags for online videos from their transcript. Titles under 70 characters, accurate to what is actually said, no clickbait claims the transcript doesn't support. The description is 2–4 short paragraphs in plain text. 8–15 tags, lowercase. Write in the transcript's language.",
    prompt: (input) => {
      const cues = getCues();
      needCues(cues);
      return `${input.trim() ? `Context: ${input.trim()}\n\n` : ""}${dataBlock("transcript", transcriptText(cues))}`;
    },
    output: {
      schema: {
        type: "object",
        properties: { titles: { type: "array", items: { type: "string" } }, description: { type: "string" }, tags: { type: "array", items: { type: "string" } } },
        required: ["titles", "description", "tags"],
      },
      parse: (v) => {
        const o = asObject(v);
        const titles = asStringArray(o.titles, "title ideas").map((t) => t.trim()).filter(Boolean).slice(0, 8);
        if (!titles.length) throw new Error("No title ideas came back.");
        return { titles, description: asString(o.description, "a description").trim(), tags: asStringArray(o.tags, "tags").map((t) => t.trim().replace(/^#/, "")).filter(Boolean).slice(0, 20) };
      },
    },
    render,
  });
}

export interface Chapter {
  time: number;
  title: string;
}

/** Validates chapters: sorted, inside the video, the first at 0:00 (as YouTube requires), at least 10 s apart. */
export function cleanChapters(list: Chapter[], duration: number): Chapter[] {
  const sorted = list
    .filter((c) => Number.isFinite(c.time) && c.title.trim())
    .map((c) => ({ time: Math.max(0, Math.min(duration, c.time)), title: c.title.trim().slice(0, 100) }))
    .sort((a, b) => a.time - b.time);
  const out: Chapter[] = [];
  for (const c of sorted) if (!out.length || c.time - out[out.length - 1].time >= 10) out.push(c);
  if (out.length) out[0] = { ...out[0], time: 0 };
  return out;
}

export const chapterLine = (c: Chapter) => {
  const t = Math.round(c.time);
  const h = Math.floor(t / 3600);
  const m = Math.floor((t % 3600) / 60);
  const s = String(t % 60).padStart(2, "0");
  return `${h ? `${h}:${String(m).padStart(2, "0")}` : m}:${s} ${c.title}`;
};

export function suggestChapters(getCues: () => CaptionCue[], duration: () => number, apply: (c: Chapter[]) => void, render?: (r: Chapter[]) => ReactNode) {
  return defineAiAction<Chapter[]>({
    id: "video-chapters",
    label: "Chapters",
    description: "Sends the timed transcript text and gets chapter markers you can add to the timeline or paste into a YouTube description.",
    system: "You split a video into chapters from its timed transcript. Each chapter starts where its topic starts (use the [m:ss] stamps), the first at 0 seconds, chapters at least 10 seconds apart, 3–12 chapters, titles of 2–6 words in the transcript's language.",
    prompt: () => {
      const cues = getCues();
      needCues(cues);
      return `Video length: ${Math.round(duration())} seconds.\n\n${dataBlock("transcript", transcriptText(cues))}`;
    },
    output: {
      schema: { type: "object", properties: { chapters: { type: "array", items: { type: "object", properties: { time: { type: "number" }, title: { type: "string" } }, required: ["time", "title"] } } }, required: ["chapters"] },
      parse: (v) => {
        const list = asArray(asObject(v).chapters, "chapters").map((x) => {
          const o = asObject(x);
          return { time: asNumber(o.time, "a chapter time"), title: asString(o.title, "a chapter title") };
        });
        const out = cleanChapters(list, duration());
        if (out.length < 2) throw new Error("The reply didn't contain usable chapters.");
        return out;
      },
    },
    apply,
    applyLabel: (r) => `Add ${r.length} markers`,
    render,
  });
}

export function polishCaptions(getCues: () => CaptionCue[], apply: (lines: string[]) => void) {
  return defineAiAction<string[]>({
    id: "video-captions-polish",
    label: "Fix caption text",
    description: "Sends the caption lines and gets them back with punctuation, capitals and obvious mishearings fixed. Timings don't change.",
    input: { label: "Names or terms to spell correctly (optional)", placeholder: "e.g. KissThePDF, Mediabunny, Priya" },
    system: "You proofread video captions. Fix punctuation, capitalisation and clear speech-recognition mistakes. Keep the speaker's words and language; never summarise, translate or merge lines. Return exactly one output line per input line, in order.",
    prompt: (input) => {
      const cues = getCues();
      needCues(cues);
      const lines = cues.map((c, i) => `${i + 1}. ${c.text.replace(/\n/g, " ")}`).join("\n");
      return `${input.trim() ? `Spell these correctly: ${input.trim()}\n\n` : ""}There are ${cues.length} lines.\n${dataBlock("captions", lines)}`;
    },
    output: {
      schema: { type: "object", properties: { lines: { type: "array", items: { type: "string" } } }, required: ["lines"] },
      parse: (v) => {
        const lines = asStringArray(asObject(v).lines, "caption lines").map((l) => l.replace(/^\d+\.\s*/, "").trim());
        const n = getCues().length;
        if (lines.length !== n) throw new Error(`The reply had ${lines.length} lines for ${n} captions, so it can't be matched up. Try again.`);
        return lines;
      },
    },
    apply,
    applyLabel: (r) => `Update ${r.length} captions`,
  });
}

/** Optional note from a model, trimmed (exported for tests of the helpers). */
export const note = (v: unknown) => optString(v).trim();
