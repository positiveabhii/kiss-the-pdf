/**
 * Speech to text for captions, with the visitor's own AI key (ai-kit
 * settings). Only the sound is sent, as 16 kHz mono WAV pieces, straight from
 * the browser to the provider the person chose, and only when they click.
 *
 * - OpenAI and OpenAI-compatible endpoints (e.g. Groq) use Whisper's
 *   /audio/transcriptions with word timestamps.
 * - Gemini listens to the audio and returns timed segments (its timings are
 *   approximate: about half a second).
 * - Claude, DeepSeek and OpenRouter have no speech-to-text API; another key
 *   saved in AI settings is used if there is one.
 *
 * TODO(audio): the Audio tools are adding their own transcription module
 * (src/features/tools/audio/); share one implementation once it lands.
 */

import type { AiSettings } from "../../ai-kit/settings";
import { PROVIDERS, type ProviderId } from "../../ai-kit/provider-meta";
import type { Segment } from "../engine/captions";

export type SttRoute =
  | { kind: "whisper"; provider: ProviderId; name: string; base: string; key: string; model: string }
  | { kind: "gemini"; provider: "gemini"; name: string; key: string; model: string }
  | { kind: "none"; reason: string };

export const STT_RATE = 16_000;
/** Seconds of audio per request (Whisper: 25 MB file limit; Gemini: 20 MB inline request). */
export const CHUNK_SECONDS: Record<"whisper" | "gemini", number> = { whisper: 600, gemini: 300 };

const trimSlash = (s: string) => s.trim().replace(/\/+$/, "");

/** Which provider will transcribe, given the AI settings. Prefers the selected provider. */
export function sttRoute(s: AiSettings): SttRoute {
  const order: ProviderId[] = [s.provider, "openai", "custom", "gemini"];
  for (const p of order) {
    const key = s.keys[p]?.trim() ?? "";
    if (p === "openai" && key) return { kind: "whisper", provider: p, name: "OpenAI Whisper", base: "https://api.openai.com/v1", key, model: "whisper-1" };
    if (p === "custom" && s.customBaseUrl.trim()) {
      const base = trimSlash(s.customBaseUrl);
      const groq = /groq\.com/i.test(base);
      return { kind: "whisper", provider: p, name: groq ? "Groq Whisper" : new URL(base.startsWith("http") ? base : `https://${base}`).host, base, key, model: groq ? "whisper-large-v3-turbo" : "whisper-1" };
    }
    if (p === "gemini" && key) return { kind: "gemini", provider: "gemini", name: "Google Gemini", key, model: s.models.gemini?.trim() || "gemini-2.5-flash" };
  }
  const chosen = PROVIDERS[s.provider]?.label ?? s.provider;
  return {
    kind: "none",
    reason: `${chosen} can't listen to audio. Add an OpenAI key, a Groq (OpenAI-compatible) endpoint or a Gemini key in AI settings to make captions from speech, or import an SRT or VTT file instead.`,
  };
}

/** 16-bit PCM WAV of mono samples. */
export function encodeWavMono(samples: Float32Array, rate = STT_RATE): Uint8Array {
  const out = new Uint8Array(44 + samples.length * 2);
  const v = new DataView(out.buffer);
  const str = (o: number, s: string) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  str(0, "RIFF");
  v.setUint32(4, 36 + samples.length * 2, true);
  str(8, "WAVE");
  str(12, "fmt ");
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, 1, true);
  v.setUint32(24, rate, true);
  v.setUint32(28, rate * 2, true);
  v.setUint16(32, 2, true);
  v.setUint16(34, 16, true);
  str(36, "data");
  v.setUint32(40, samples.length * 2, true);
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    v.setInt16(44 + i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true);
  }
  return out;
}

/**
 * Cuts audio into request-sized pieces, preferring a quiet moment within the
 * last 15 seconds of each piece so a word isn't cut in half.
 */
export function chunkPlan(samples: Float32Array, rate: number, maxSeconds: number): { start: number; end: number }[] {
  const max = Math.floor(maxSeconds * rate);
  const out: { start: number; end: number }[] = [];
  let start = 0;
  while (start < samples.length) {
    let end = Math.min(samples.length, start + max);
    if (end < samples.length) {
      const win = Math.floor(0.05 * rate);
      let best = end;
      let bestE = Infinity;
      for (let e = end - 15 * rate; e < end - win; e += win) {
        let sum = 0;
        for (let i = e; i < e + win; i++) sum += samples[i] * samples[i];
        if (sum < bestE) {
          bestE = sum;
          best = e + Math.floor(win / 2);
        }
      }
      end = best;
    }
    out.push({ start, end });
    start = end;
  }
  return out;
}

interface WhisperJson {
  text?: string;
  language?: string;
  segments?: { start: number; end: number; text: string }[];
  words?: { word: string; start: number; end: number }[];
}

/** Whisper verbose_json → segments with words, shifted by `offset` seconds. */
export function parseWhisper(json: unknown, offset: number): { segments: Segment[]; language?: string } {
  const o = (json ?? {}) as WhisperJson;
  const words = (o.words ?? []).filter((w) => typeof w.word === "string" && Number.isFinite(w.start)).map((w) => ({ text: w.word.trim(), start: w.start + offset, end: w.end + offset }));
  const segs = (o.segments ?? []).filter((s) => typeof s.text === "string" && Number.isFinite(s.start));
  let segments: Segment[];
  if (segs.length) {
    segments = segs.map((s) => ({
      start: s.start + offset,
      end: s.end + offset,
      text: s.text.trim(),
      words: words.filter((w) => w.start >= s.start + offset - 0.01 && w.start < s.end + offset - 0.01),
    }));
    // Words that fell between segments still belong somewhere.
    if (words.length && segments.every((s) => !s.words?.length)) segments = [{ start: words[0].start, end: words[words.length - 1].end, text: o.text ?? "", words }];
  } else if (words.length) {
    segments = [{ start: words[0].start, end: words[words.length - 1].end, text: o.text ?? "", words }];
  } else if (o.text?.trim()) {
    segments = [{ start: offset, end: offset, text: o.text.trim() }];
  } else segments = [];
  return { segments: segments.filter((s) => s.text.trim() || s.words?.length), language: o.language };
}

/** Gemini's JSON reply → segments. Accepts the JSON in a code fence too. */
export function parseGeminiSegments(text: string, offset: number, chunkEnd: number): Segment[] {
  const m = /```(?:json)?\s*([\s\S]*?)```/.exec(text);
  const raw = (m ? m[1] : text).trim();
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    throw new Error("Gemini's reply wasn't valid JSON. Try again.");
  }
  const list = Array.isArray(json) ? json : ((json as { segments?: unknown[] })?.segments ?? []);
  const segs: Segment[] = [];
  for (const it of list as { start?: unknown; end?: unknown; text?: unknown }[]) {
    const start = toSeconds(it.start);
    const end = toSeconds(it.end);
    if (start == null || typeof it.text !== "string" || !it.text.trim()) continue;
    const e = end != null && end > start ? end : start + 2;
    segs.push({ start: Math.min(start, chunkEnd - offset) + offset, end: Math.min(e, chunkEnd - offset) + offset, text: it.text.trim() });
  }
  return segs;
}

/** Seconds from a number or "m:ss(.s)" / "h:mm:ss". */
function toSeconds(v: unknown): number | null {
  if (typeof v === "number" && Number.isFinite(v)) return v;
  if (typeof v !== "string") return null;
  const parts = v.trim().split(":").map(Number);
  if (parts.some((x) => !Number.isFinite(x))) return null;
  return parts.reduce((acc, x) => acc * 60 + x, 0);
}

export const GEMINI_PROMPT =
  'Transcribe the speech in this audio exactly, in its original language. Return only JSON: {"segments":[{"start":seconds,"end":seconds,"text":"..."}]} with one segment per sentence or short phrase (at most about 8 seconds), times in seconds from the start of this audio as numbers. Leave out music and silence. Do not translate, summarise or add anything.';

function b64(bytes: Uint8Array): string {
  let s = "";
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}

async function errorText(res: Response, name: string): Promise<string> {
  let detail = "";
  try {
    const body = await res.json();
    detail = body?.error?.message ?? body?.message ?? "";
  } catch {
    /* not JSON */
  }
  if (res.status === 401 || res.status === 403) return `${name} rejected the API key${detail ? `: ${detail}` : ""}. Check it in AI settings.`;
  if (res.status === 429) return `${name} rate limit or quota reached${detail ? `: ${detail}` : ""}. Wait a moment or check your plan.`;
  if (res.status === 404) return `${name} doesn't offer this transcription model${detail ? `: ${detail}` : ""}.`;
  if (res.status === 413) return `${name} says the audio piece is too large.`;
  return `${name} error ${res.status}${detail ? `: ${detail}` : ""}`;
}

/**
 * Transcribes mono 16 kHz samples. Calls `onProgress(done, total)` per piece.
 * Throws Error with a message for people.
 */
export async function transcribeSamples(
  samples: Float32Array,
  route: Exclude<SttRoute, { kind: "none" }>,
  opts: { language?: string; signal?: AbortSignal; onProgress?: (done: number, total: number) => void } = {}
): Promise<{ segments: Segment[]; language?: string }> {
  const plan = chunkPlan(samples, STT_RATE, CHUNK_SECONDS[route.kind]);
  const segments: Segment[] = [];
  let language: string | undefined;
  for (let i = 0; i < plan.length; i++) {
    opts.onProgress?.(i, plan.length);
    const { start, end } = plan[i];
    const wav = encodeWavMono(samples.subarray(start, end));
    const offset = start / STT_RATE;
    let res: Response;
    try {
      if (route.kind === "whisper") {
        const form = new FormData();
        form.append("file", new Blob([wav as Uint8Array<ArrayBuffer>], { type: "audio/wav" }), `part-${i + 1}.wav`);
        form.append("model", route.model);
        form.append("response_format", "verbose_json");
        form.append("timestamp_granularities[]", "word");
        form.append("timestamp_granularities[]", "segment");
        if (opts.language) form.append("language", opts.language);
        res = await fetch(`${route.base}/audio/transcriptions`, { method: "POST", headers: route.key ? { Authorization: `Bearer ${route.key}` } : {}, body: form, signal: opts.signal });
      } else {
        const body = {
          contents: [{ role: "user", parts: [{ inline_data: { mime_type: "audio/wav", data: b64(wav) } }, { text: opts.language ? `${GEMINI_PROMPT} The language is ${opts.language}.` : GEMINI_PROMPT }] }],
          generationConfig: { responseMimeType: "application/json", temperature: 0 },
        };
        res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(route.model)}:generateContent`, {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-goog-api-key": route.key },
          body: JSON.stringify(body),
          signal: opts.signal,
        });
      }
    } catch (e) {
      if (opts.signal?.aborted) throw e;
      throw new Error(`Couldn't reach ${route.name}. Check your connection${route.provider === "custom" ? " and that the endpoint allows browser requests (CORS)" : ""}.`);
    }
    if (!res.ok) throw new Error(await errorText(res, route.name));
    const json = await res.json();
    if (route.kind === "whisper") {
      const r = parseWhisper(json, offset);
      language ??= r.language;
      segments.push(...r.segments);
    } else {
      const text: string = json?.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text ?? "").join("") ?? "";
      if (!text) throw new Error("Gemini returned no transcript for this audio. It may have been blocked or silent.");
      segments.push(...parseGeminiSegments(text, offset, end / STT_RATE));
    }
  }
  opts.onProgress?.(plan.length, plan.length);
  return { segments, language };
}
