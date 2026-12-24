/**
 * AI for the player (the visitor's own key, through ai-kit). Only text is
 * sent for summaries, questions, chapters and translation; for captions from
 * speech only the sound goes, as 16 kHz mono WAV, to a speech-to-text provider.
 */
import { AiInputError, dataBlock, defineAiAction } from "../ai-kit/core";
import { transcriptText } from "../video/engine/captions";
import { STT_RATE } from "../video/ai/transcribe";
import type { Cue } from "./translate";
import { makeTranslate, type Translate } from "@/i18n/format";
import { msg } from "@/i18n/msg";

/** Above this the whole file is decoded in memory to read its sound; warn first. */
export const LARGE_DECODE_BYTES = 700 * 1024 * 1024;

/** The file's sound as 16 kHz mono samples (decodes the whole file in memory). Null if it has no sound. */
export async function fileSpeech(file: File, signal?: AbortSignal): Promise<Float32Array | null> {
  const bytes = await file.arrayBuffer();
  if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
  const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const ctx = new Ctx();
  let buf: AudioBuffer;
  try {
    buf = await ctx.decodeAudioData(bytes);
  } catch {
    throw new Error(msg("This browser can't read the sound in this file (the audio codec may be unsupported, or the video has no sound)."));
  } finally {
    void ctx.close().catch(() => {});
  }
  if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
  if (!buf.length) return null;
  const len = Math.max(1, Math.ceil(buf.duration * STT_RATE));
  const off = new OfflineAudioContext(1, len, STT_RATE);
  const src = off.createBufferSource();
  src.buffer = buf;
  src.connect(off.destination);
  src.start();
  const out = await off.startRendering();
  return out.getChannelData(0);
}

const need = (cues: Cue[]) => {
  if (!cues.length) throw new AiInputError(msg("Load captions first (import an SRT/VTT file or make them from speech): these actions work from the transcript."));
};

export function summarizeAction(getCues: () => Cue[], t: Translate = makeTranslate(undefined)) {
  return defineAiAction({
    id: "player-summary",
    label: msg("Summarize"),
    description: msg("Sends the transcript text (not the video) and gets a summary with the key points and their times."),
    input: { label: msg("Focus (optional)"), placeholder: msg("e.g. just the steps, or the main argument"), examples: [t("Key takeaways"), t("Step-by-step notes"), t("Explain it simply")] },
    system:
      "You summarise a video from its timed transcript. Start with two or three sentences on what it is about, then 4–10 bullet points of key points, each with the [m:ss] time where it is said. Only use what is in the transcript. Write in the transcript's language unless asked otherwise.",
    prompt: (input) => {
      const cues = getCues();
      need(cues);
      return `${input ? `Focus: ${input}\n\n` : ""}${dataBlock("transcript", transcriptText(cues))}`;
    },
  });
}

export function askAction(getCues: () => Cue[]) {
  return defineAiAction({
    id: "player-ask",
    label: msg("Ask about the video"),
    description: msg("Sends your question and the transcript text; the answer points to the [m:ss] times it comes from."),
    input: { label: msg("Your question"), placeholder: msg("e.g. What did they say about pricing?"), required: true },
    system:
      "Answer questions about a video using only its timed transcript. Quote the [m:ss] times your answer comes from. If the transcript doesn't say, answer that it isn't covered.",
    prompt: (input) => {
      const cues = getCues();
      need(cues);
      return `Question: ${input}\n\n${dataBlock("transcript", transcriptText(cues))}`;
    },
  });
}

export function notesAction(getCues: () => Cue[]) {
  return defineAiAction({
    id: "player-notes",
    label: msg("Study notes & quiz"),
    description: msg("Sends the transcript text and gets study notes, key terms and a short quiz to check what you learned."),
    system:
      "You turn a lecture or tutorial transcript into study notes: headings with short bullet notes (with [m:ss] times), a list of key terms with one-line definitions, and 5 quiz questions with answers at the end. Only use what is in the transcript.",
    prompt: () => {
      const cues = getCues();
      need(cues);
      return dataBlock("transcript", transcriptText(cues));
    },
  });
}
