/**
 * Speech to text with the user's own key, straight from the browser.
 *
 * The timeline is sent as 16 kHz mono 16-bit WAV pieces (at most 10 minutes,
 * ~19 MB, under the 25 MB upload limits; 5 minutes for Gemini, whose inline
 * requests are capped near 20 MB), each cut at the quietest moment near its
 * end so no word is split, then the pieces are merged back with offsets.
 *
 * - OpenAI: POST https://api.openai.com/v1/audio/transcriptions, `whisper-1`
 *   with `verbose_json` and word + segment timestamps (gpt-4o-transcribe has
 *   no word timestamps, so it is not used here).
 * - Groq and other OpenAI-compatible endpoints (the "Custom" provider): the
 *   same request against their base URL (`whisper-large-v3-turbo` on Groq).
 * - Gemini: generateContent with the audio inline and a prompt asking for
 *   JSON segments; times are the model's estimate (`approximateTimes`).
 * - Claude, DeepSeek, OpenRouter: no audio input here (see `transcriptionSupport`).
 */

import { extractJson } from "@/features/tools/ai-kit/core";
import { normalizeBaseUrl } from "@/features/tools/ai-kit/provider-meta";
import { AiError, openAiBase, restError, toBase64, type ProviderConfig } from "@/features/tools/ai-kit/providers";
import { encodeWav } from "../formats/wav";
import { estimateWords, fromSegments, mergeChunks, parseTime, parseTranscriptJson, type Segment, type Transcript } from "./transcript";

export const SAMPLE_RATE_16K = 16_000;
/** Look this far back from a piece's end for a quiet place to cut. */
export const QUIET_SEARCH_SEC = 15;

export type TranscriptionSupport =
  | {
      ok: true;
      /** Largest upload per piece (bytes). */
      maxBytes: number;
      /** Longest piece (seconds). */
      maxSec: number;
      /** One honest line for the UI (limits, timing quality). */
      note: string;
      /** Model used for transcription. */
      model: string;
      /** Host that receives the audio ("api.openai.com"). */
      host: string;
      /** Provider name for the UI ("OpenAI", "Groq"). */
      name: string;
      /** Approximate list price in USD per audio minute, when known. */
      usdPerMinute?: number;
      /** Word times are the model's estimate. */
      approximateTimes: boolean;
      /** The model can be changed (custom endpoints). */
      modelEditable: boolean;
    }
  | { ok: false; reason: string };

const MB = 1024 * 1024;
const NO_AUDIO =
  "can't take audio here; transcribe with OpenAI, Groq or Gemini (switch provider in AI settings), or import a transcript (SRT, VTT, TXT or JSON). The text actions (chapters, summary, translation) work with any provider.";

function hostOf(url: string): string {
  try {
    return new URL(url).host;
  } catch {
    return "";
  }
}

const isGroq = (cfg: ProviderConfig) => cfg.provider === "custom" && /(^|\.)groq\.com$/i.test(hostOf(normalizeBaseUrl(cfg.baseUrl ?? "")));

/** Default transcription model for an OpenAI-compatible provider. */
export function defaultTranscriptionModel(cfg: ProviderConfig): string {
  return isGroq(cfg) ? "whisper-large-v3-turbo" : "whisper-1";
}

/**
 * Whether the configured provider can transcribe, with its limits.
 * `chatModel` is the model chosen in AI settings (used for Gemini);
 * `model` overrides the transcription model for custom endpoints.
 */
export function transcriptionSupport(cfg: ProviderConfig | null, opts: { chatModel?: string; model?: string } = {}): TranscriptionSupport {
  if (!cfg) return { ok: false, reason: "Connect an AI provider with your own key first (OpenAI, Groq or Gemini can transcribe)." };
  switch (cfg.provider) {
    case "openai":
      return {
        ok: true,
        maxBytes: 25 * MB,
        maxSec: 600,
        model: "whisper-1",
        host: "api.openai.com",
        name: "OpenAI",
        usdPerMinute: 0.006,
        approximateTimes: false,
        modelEditable: false,
        note: "Whisper (whisper-1) with word timestamps. Uploads are limited to 25 MB, so long audio goes in 10-minute pieces.",
      };
    case "custom": {
      const base = normalizeBaseUrl(cfg.baseUrl ?? "");
      if (!base) return { ok: false, reason: "Set the custom endpoint's base URL in AI settings first." };
      const groq = isGroq(cfg);
      return {
        ok: true,
        maxBytes: 25 * MB,
        maxSec: 600,
        model: opts.model?.trim() || defaultTranscriptionModel(cfg),
        host: hostOf(base) || base,
        name: groq ? "Groq" : hostOf(base) || "your endpoint",
        usdPerMinute: groq ? 0.04 / 60 : undefined,
        approximateTimes: false,
        modelEditable: true,
        note: groq
          ? "Groq Whisper (whisper-large-v3-turbo) with word timestamps. Groq bills at least 10 seconds per piece."
          : `Uses ${base}/audio/transcriptions (the OpenAI Whisper API shape). The server must offer that endpoint and allow browser requests.`,
      };
    }
    case "gemini": {
      const model = opts.chatModel?.trim();
      if (!model) return { ok: false, reason: "Pick a Gemini model in AI settings first." };
      return {
        ok: true,
        maxBytes: 14 * MB,
        maxSec: 300,
        model,
        host: "generativelanguage.googleapis.com",
        name: "Google Gemini",
        approximateTimes: true,
        modelEditable: false,
        note: "Gemini listens to the audio and estimates timestamps per sentence; word times are approximate, so cutting by words can be off by a fraction of a second. Sent in 5-minute pieces.",
      };
    }
    case "anthropic":
      return { ok: false, reason: `Claude ${NO_AUDIO}` };
    case "deepseek":
      return { ok: false, reason: `DeepSeek ${NO_AUDIO}` };
    case "openrouter":
      return { ok: false, reason: `OpenRouter ${NO_AUDIO}` };
  }
}

// ---------------------------------------------------------------------------
// Pieces
// ---------------------------------------------------------------------------

/**
 * The quietest 20 ms frame in the last `searchSec` of `samples`; returns the
 * sample index of its middle (where to cut). The very end if it's all loud.
 */
export function quietestCut(samples: Float32Array, sampleRate: number, searchSec = QUIET_SEARCH_SEC): number {
  const frame = Math.max(1, Math.round(sampleRate * 0.02));
  const from = Math.max(0, samples.length - Math.round(searchSec * sampleRate));
  let best = samples.length;
  let bestEnergy = Infinity;
  // Scan backwards so ties prefer the latest quiet frame (longer pieces, fewer requests).
  for (let end = samples.length; end - frame >= from; end -= frame) {
    let e = 0;
    for (let i = end - frame; i < end; i++) e += samples[i] * samples[i];
    if (e < bestEnergy * 0.999) {
      bestEnergy = e;
      best = end - (frame >> 1);
    }
  }
  return best;
}

/** How many pieces `duration` needs (an estimate: real cuts land at quiet points slightly earlier). */
export function estimatePieces(duration: number, maxSec: number): number {
  if (duration <= maxSec + 5) return 1;
  return Math.ceil(duration / (maxSec - QUIET_SEARCH_SEC / 3));
}

// ---------------------------------------------------------------------------
// Requests
// ---------------------------------------------------------------------------

function providerName(cfg: ProviderConfig): string {
  if (cfg.provider === "openai") return "OpenAI";
  if (cfg.provider === "gemini") return "Gemini";
  if (isGroq(cfg)) return "Groq";
  return hostOf(normalizeBaseUrl(cfg.baseUrl ?? "")) || "The endpoint";
}

function networkError(cfg: ProviderConfig, e: unknown): AiError {
  if (typeof navigator !== "undefined" && navigator.onLine === false) return new AiError("You're offline. Transcription needs a connection to your AI provider.", "network");
  const name = providerName(cfg);
  if (cfg.provider === "custom" && !isGroq(cfg)) {
    return new AiError(`Couldn't reach ${name} from the browser. Check the base URL, that the server is running, and that it allows browser requests (CORS).`, "network");
  }
  return new AiError(`Couldn't reach ${name}${e instanceof Error && e.message ? ` (${e.message})` : ""}. Check your connection and retry.`, "network");
}

const isAbort = (e: unknown) => e instanceof Error && e.name === "AbortError";

/** URL, headers and form for one OpenAI-compatible transcription request. Exported for tests. */
export function openAiTranscriptionRequest(cfg: ProviderConfig, model: string, wav: Uint8Array, language?: string): { url: string; headers: Record<string, string>; form: FormData } {
  const form = new FormData();
  form.append("file", new Blob([wav as BlobPart], { type: "audio/wav" }), "audio.wav");
  form.append("model", model);
  form.append("response_format", "verbose_json");
  form.append("timestamp_granularities[]", "word");
  form.append("timestamp_granularities[]", "segment");
  form.append("temperature", "0");
  if (language) form.append("language", language);
  return {
    url: `${openAiBase(cfg)}/audio/transcriptions`,
    headers: cfg.apiKey ? { Authorization: `Bearer ${cfg.apiKey}` } : {},
    form,
  };
}

/** Parse a Whisper `verbose_json` reply. Exported for tests. */
export function parseWhisperResponse(json: unknown, provider: string, model: string): Transcript {
  const t = parseTranscriptJson(json, provider, model);
  // A server that ignored timestamp_granularities returns segments only: word times are then estimated.
  const o = json as { words?: unknown[] };
  const hasWords = Array.isArray(o?.words) && o.words.length > 0;
  return { ...t, provider, model, approximateTimes: t.approximateTimes || !hasWords };
}

async function transcribeOpenAi(cfg: ProviderConfig, model: string, wav: Uint8Array, language: string | undefined, signal: AbortSignal): Promise<Transcript> {
  const req = openAiTranscriptionRequest(cfg, model, wav, language);
  let res: Response;
  try {
    res = await fetch(req.url, { method: "POST", headers: req.headers, body: req.form, signal });
  } catch (e) {
    if (isAbort(e) || signal.aborted) throw e;
    throw networkError(cfg, e);
  }
  const name = providerName(cfg);
  if (res.status === 404 && cfg.provider === "custom") {
    let detail = "";
    try {
      const body = (await res.json()) as { error?: { message?: string } | string };
      detail = typeof body.error === "string" ? body.error : (body.error?.message ?? "");
    } catch {
      /* not JSON */
    }
    if (/model/i.test(detail)) throw new AiError(`${name} doesn't have the model "${model}": ${detail} Change the transcription model and try again.`, "model");
    throw new AiError(
      `${name} has no speech-to-text endpoint (${req.url} returned 404). Use OpenAI, Groq or Gemini to transcribe, or a server that implements the OpenAI /audio/transcriptions API.`,
      "model"
    );
  }
  if (res.status === 413) throw new AiError(`${name} says the audio piece is too large. Try again; if it keeps failing, use another provider.`, "input");
  if (!res.ok) throw await restError(res, name);
  let json: unknown;
  try {
    json = await res.json();
  } catch {
    throw new AiError(`${name} didn't return a JSON transcript. The server may not support verbose_json.`, "format");
  }
  try {
    return parseWhisperResponse(json, cfg.provider === "custom" && isGroq(cfg) ? "groq" : cfg.provider, model);
  } catch (e) {
    throw new AiError(`${name} returned a transcript this tool can't read${e instanceof Error ? ` (${e.message})` : ""}.`, "format");
  }
}

/** The Gemini prompt for one piece. Exported for tests. */
export function geminiTranscriptionBody(wav: Uint8Array, pieceSec: number, language?: string): Record<string, unknown> {
  const prompt = [
    "Transcribe this audio exactly, word for word, in the language spoken" + (language ? ` (expected: ${language})` : "") + ".",
    "Keep filler words (um, uh), repetitions and false starts exactly as spoken; do not clean up or summarize. Do not invent words for silence or music.",
    `The audio is ${pieceSec.toFixed(1)} seconds long. Split it into sentence-length segments and give each segment's start and end time in seconds from the start of this audio (numbers with one decimal).`,
    'Reply with JSON only: {"language": "<ISO 639-1 code>", "segments": [{"start": 0.0, "end": 3.2, "text": "…"}]}. If there is no speech, reply {"segments": []}.',
  ].join("\n");
  return {
    contents: [{ role: "user", parts: [{ inlineData: { mimeType: "audio/wav", data: toBase64(wav) } }, { text: prompt }] }],
    generationConfig: { responseMimeType: "application/json", temperature: 0, maxOutputTokens: 16_384 },
  };
}

/** Parse Gemini's JSON segments into a transcript with estimated word times. Exported for tests. */
export function parseGeminiTranscript(text: string, pieceSec: number, model: string): Transcript {
  const v = extractJson(text);
  const o = (Array.isArray(v) ? { segments: v } : v) as { language?: unknown; segments?: unknown };
  if (!o || typeof o !== "object" || !Array.isArray(o.segments)) throw new AiError("Gemini's reply had no transcript segments. Try again.", "format");
  const segments: Segment[] = [];
  let last = 0;
  for (const raw of o.segments as Record<string, unknown>[]) {
    if (!raw || typeof raw !== "object") continue;
    const text = String(raw.text ?? "").replace(/\s+/g, " ").trim();
    if (!text) continue;
    let start = parseTime(raw.start);
    let end = parseTime(raw.end);
    if (!Number.isFinite(start)) start = last;
    start = Math.min(Math.max(start, last), pieceSec);
    if (!Number.isFinite(end) || end <= start) end = Math.min(pieceSec, start + Math.max(1, text.length / 15));
    end = Math.min(end, pieceSec);
    last = end;
    segments.push({ start, end, text, words: estimateWords(text, start, end) });
  }
  return fromSegments(segments, { language: typeof o.language === "string" ? o.language : undefined, provider: "gemini", model, approximateTimes: true });
}

async function transcribeGemini(cfg: ProviderConfig, model: string, wav: Uint8Array, pieceSec: number, language: string | undefined, signal: AbortSignal): Promise<Transcript> {
  let res: Response;
  try {
    res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": cfg.apiKey },
      body: JSON.stringify(geminiTranscriptionBody(wav, pieceSec, language)),
      signal,
    });
  } catch (e) {
    if (isAbort(e) || signal.aborted) throw e;
    throw networkError(cfg, e);
  }
  if (!res.ok) throw await restError(res, "Gemini");
  const json = (await res.json()) as {
    candidates?: { content?: { parts?: { text?: string; thought?: boolean }[] }; finishReason?: string }[];
    promptFeedback?: { blockReason?: string };
  };
  if (json.promptFeedback?.blockReason) throw new AiError(`Gemini blocked this request (${json.promptFeedback.blockReason}).`, "refused");
  const cand = json.candidates?.[0];
  const text = (cand?.content?.parts ?? []).filter((p) => !p.thought && p.text).map((p) => p.text).join("");
  if (cand?.finishReason === "SAFETY") throw new AiError("Gemini's safety filter stopped this transcription.", "refused");
  if (!text.trim()) throw new AiError("Gemini returned an empty transcript. Try again or pick another Gemini model.", "format");
  if (cand?.finishReason === "MAX_TOKENS") throw new AiError("Gemini's reply hit its length limit for this piece. Try again, or use OpenAI or Groq for long, dense speech.", "format");
  return parseGeminiTranscript(text, pieceSec, model);
}

// ---------------------------------------------------------------------------
// The whole timeline
// ---------------------------------------------------------------------------

export interface TranscribeProgress {
  /** 1-based piece being sent. */
  piece: number;
  /** Estimated total (may grow by one when quiet cuts land early). */
  pieces: number;
  startSec: number;
  endSec: number;
  phase: "preparing" | "sending" | "done";
}

export interface TranscribeOptions {
  cfg: ProviderConfig;
  /** Model chosen in AI settings (Gemini). */
  chatModel?: string;
  /** Transcription model override (custom endpoints). */
  model?: string;
  getAudio16k: (startSec: number, endSec: number, signal: AbortSignal) => Promise<Float32Array>;
  duration: number;
  signal: AbortSignal;
  onProgress?: (p: TranscribeProgress) => void;
  /** ISO 639-1 code ("en", "hi"); omit to auto-detect. */
  language?: string;
}

/** Transcribe the timeline `[0, duration)` piece by piece and merge the result. */
export async function transcribe(opts: TranscribeOptions): Promise<Transcript> {
  const { cfg, duration, signal } = opts;
  const support = transcriptionSupport(cfg, { chatModel: opts.chatModel, model: opts.model });
  if (!support.ok) throw new AiError(support.reason, cfg.provider === "custom" || cfg.provider === "gemini" ? "model" : "input");
  if (!(duration > 0.1)) throw new AiError("There's no audio to transcribe yet.", "input");
  const { maxSec, model } = support;
  // 16-bit mono: 2 bytes per sample plus a 44-byte header.
  const maxSecByBytes = Math.floor((support.maxBytes - 1024) / (2 * SAMPLE_RATE_16K));
  const pieceSec = Math.min(maxSec, maxSecByBytes);
  const chunks: { offset: number; transcript: Transcript }[] = [];
  let start = 0;
  let piece = 0;
  while (start < duration - 0.05) {
    if (signal.aborted) throw new DOMException("Cancelled", "AbortError");
    piece++;
    const remaining = duration - start;
    // Take the rest in one go if it is only a little longer than a piece.
    const last = remaining <= pieceSec + 5 && remaining * 2 * SAMPLE_RATE_16K < support.maxBytes - 1024;
    const windowEnd = last ? duration : start + pieceSec;
    const pieces = Math.max(piece, piece - 1 + estimatePieces(remaining, pieceSec));
    opts.onProgress?.({ piece, pieces, startSec: start, endSec: windowEnd, phase: "preparing" });
    let samples = await opts.getAudio16k(start, windowEnd, signal);
    let end = windowEnd;
    if (!last) {
      const cut = quietestCut(samples, SAMPLE_RATE_16K);
      // Never cut a piece to less than half (e.g. when the source returned less audio than asked).
      if (cut >= samples.length / 2) samples = samples.subarray(0, cut);
      end = start + samples.length / SAMPLE_RATE_16K;
    }
    const wav = encodeWav([samples], SAMPLE_RATE_16K, 16, true);
    opts.onProgress?.({ piece, pieces, startSec: start, endSec: end, phase: "sending" });
    const len = samples.length / SAMPLE_RATE_16K;
    const t =
      cfg.provider === "gemini"
        ? await transcribeGemini(cfg, model, wav, len, opts.language, signal)
        : await transcribeOpenAi(cfg, model, wav, opts.language, signal);
    chunks.push({ offset: start, transcript: t });
    opts.onProgress?.({ piece, pieces: last ? piece : pieces, startSec: start, endSec: end, phase: "done" });
    if (end <= start) break;
    start = end;
  }
  const merged = mergeChunks(chunks);
  return { ...merged, provider: chunks[0]?.transcript.provider ?? cfg.provider, model, approximateTimes: merged.approximateTimes || support.approximateTimes };
}
