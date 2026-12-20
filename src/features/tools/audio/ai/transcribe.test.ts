import { afterEach, describe, expect, it, vi } from "vitest";
import { mockFetch } from "@/features/tools/ai-kit/test-utils";
import { AiError } from "@/features/tools/ai-kit/providers";
import {
  estimatePieces,
  geminiTranscriptionBody,
  openAiTranscriptionRequest,
  parseGeminiTranscript,
  quietestCut,
  SAMPLE_RATE_16K,
  transcribe,
  transcriptionSupport,
} from "./transcribe";

afterEach(() => vi.unstubAllGlobals());

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

const whisper = (words: [string, number, number][]) => ({
  language: "english",
  text: words.map((w) => w[0]).join(" "),
  segments: [{ id: 0, start: words[0][1], end: words[words.length - 1][2], text: ` ${words.map((w) => w[0]).join(" ")}.` }],
  words: words.map(([word, start, end]) => ({ word, start, end })),
});

/** Loud noise with silent stretches at the given timeline seconds (±0.2 s). */
function audio(quietAt: number[] = []) {
  return async (start: number, end: number) => {
    const n = Math.round((end - start) * SAMPLE_RATE_16K);
    const out = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const t = start + i / SAMPLE_RATE_16K;
      out[i] = quietAt.some((q) => Math.abs(t - q) < 0.2) ? 0 : Math.sin(i * 0.3) * 0.5;
    }
    return out;
  };
}

describe("transcriptionSupport", () => {
  it("supports OpenAI with whisper-1 and a price", () => {
    const s = transcriptionSupport({ provider: "openai", apiKey: "k" });
    expect(s).toMatchObject({ ok: true, model: "whisper-1", host: "api.openai.com", maxSec: 600, usdPerMinute: 0.006 });
  });

  it("detects Groq on the custom endpoint", () => {
    const s = transcriptionSupport({ provider: "custom", apiKey: "k", baseUrl: "https://api.groq.com/openai/v1" });
    expect(s).toMatchObject({ ok: true, model: "whisper-large-v3-turbo", name: "Groq", host: "api.groq.com" });
    if (s.ok) expect(s.usdPerMinute! * 60).toBeCloseTo(0.04);
  });

  it("lets custom endpoints override the model", () => {
    expect(transcriptionSupport({ provider: "custom", apiKey: "", baseUrl: "http://localhost:8000/v1" }, { model: "Systran/faster-whisper-small" })).toMatchObject({
      ok: true,
      model: "Systran/faster-whisper-small",
      host: "localhost:8000",
    });
  });

  it("uses the chosen Gemini model with approximate times and smaller pieces", () => {
    expect(transcriptionSupport({ provider: "gemini", apiKey: "k" }, { chatModel: "gemini-3-flash" })).toMatchObject({ ok: true, model: "gemini-3-flash", approximateTimes: true, maxSec: 300 });
    expect(transcriptionSupport({ provider: "gemini", apiKey: "k" }).ok).toBe(false);
  });

  it("explains why Claude, DeepSeek and OpenRouter can't transcribe", () => {
    for (const provider of ["anthropic", "deepseek", "openrouter"] as const) {
      const s = transcriptionSupport({ provider, apiKey: "k" });
      expect(s.ok).toBe(false);
      if (!s.ok) expect(s.reason).toMatch(/OpenAI, Groq or Gemini.*import a transcript/);
    }
    expect(transcriptionSupport(null).ok).toBe(false);
  });
});

describe("pieces", () => {
  it("cuts at the quietest moment near the end", () => {
    const sr = 1000;
    const s = new Float32Array(20 * sr).map((_, i) => Math.sin(i) * 0.5);
    for (let i = 12 * sr; i < 12 * sr + 100; i++) s[i] = 0;
    const cut = quietestCut(s, sr, 15);
    expect(cut / sr).toBeGreaterThan(12);
    expect(cut / sr).toBeLessThan(12.1);
  });

  it("estimates the piece count", () => {
    expect(estimatePieces(300, 600)).toBe(1);
    expect(estimatePieces(604, 600)).toBe(1);
    expect(estimatePieces(1500, 600)).toBe(3);
  });
});

describe("OpenAI-compatible requests", () => {
  it("builds the multipart form", async () => {
    const r = openAiTranscriptionRequest({ provider: "openai", apiKey: "sk-test" }, "whisper-1", new Uint8Array([1, 2, 3]), "hi");
    expect(r.url).toBe("https://api.openai.com/v1/audio/transcriptions");
    expect(r.headers).toEqual({ Authorization: "Bearer sk-test" });
    expect(r.form.get("model")).toBe("whisper-1");
    expect(r.form.get("response_format")).toBe("verbose_json");
    expect(r.form.getAll("timestamp_granularities[]")).toEqual(["word", "segment"]);
    expect(r.form.get("language")).toBe("hi");
    const file = r.form.get("file") as File;
    expect(file.name).toBe("audio.wav");
    expect(file.type).toBe("audio/wav");
    expect(file.size).toBe(3);
  });

  it("omits Authorization for keyless local servers", () => {
    expect(openAiTranscriptionRequest({ provider: "custom", apiKey: "", baseUrl: "localhost:9000/v1/" }, "m", new Uint8Array(1)).headers).toEqual({});
    expect(openAiTranscriptionRequest({ provider: "custom", apiKey: "", baseUrl: "localhost:9000/v1/" }, "m", new Uint8Array(1)).url).toBe("http://localhost:9000/v1/audio/transcriptions");
  });

  it("transcribes short audio in one piece as 16 kHz mono WAV", async () => {
    const fetch = mockFetch([json(whisper([["Hello", 0.1, 0.5], ["there", 0.6, 1.0]]))]);
    const progress: string[] = [];
    const t = await transcribe({
      cfg: { provider: "openai", apiKey: "sk-test" },
      getAudio16k: audio(),
      duration: 30,
      signal: new AbortController().signal,
      onProgress: (p) => progress.push(`${p.piece}/${p.pieces} ${p.phase}`),
    });
    expect(fetch).toHaveBeenCalledTimes(1);
    const [url, init] = fetch.mock.calls[0];
    expect(url).toBe("https://api.openai.com/v1/audio/transcriptions");
    expect(init.headers).toEqual({ Authorization: "Bearer sk-test" });
    const file = (init.body as FormData).get("file") as File;
    // 44-byte header + 30 s × 16,000 samples × 2 bytes.
    expect(file.size).toBe(44 + 30 * 16000 * 2);
    const head = new DataView(await file.arrayBuffer());
    expect(head.getUint16(22, true)).toBe(1); // mono
    expect(head.getUint32(24, true)).toBe(16000);
    expect(head.getUint16(34, true)).toBe(16);
    expect(t.words.map((w) => w.text)).toEqual(["Hello", "there."]);
    expect(t).toMatchObject({ provider: "openai", model: "whisper-1", approximateTimes: false });
    expect(progress).toEqual(["1/1 preparing", "1/1 sending", "1/1 done"]);
  });

  it("splits long audio at quiet points and merges with offsets", async () => {
    const fetch = mockFetch([json(whisper([["first", 1, 2]])), json(whisper([["second", 3, 4]])), json(whisper([["third", 0.5, 1]]))]);
    const calls: [number, number][] = [];
    const get = audio([592, 1185]);
    const t = await transcribe({
      cfg: { provider: "custom", apiKey: "gsk", baseUrl: "https://api.groq.com/openai/v1" },
      getAudio16k: async (a, b) => {
        calls.push([a, b]);
        return get(a, b);
      },
      duration: 1300,
      signal: new AbortController().signal,
    });
    expect(fetch).toHaveBeenCalledTimes(3);
    expect(fetch.mock.calls[0][0]).toBe("https://api.groq.com/openai/v1/audio/transcriptions");
    expect((fetch.mock.calls[0][1].body as FormData).get("model")).toBe("whisper-large-v3-turbo");
    expect(calls[0]).toEqual([0, 600]);
    expect(calls[1][0]).toBeCloseTo(592, 0);
    expect(calls[2][0]).toBeCloseTo(1185, 0);
    expect(calls[2][1]).toBe(1300);
    expect(t.words.map((w) => w.text)).toEqual(["first.", "second.", "third."]);
    expect(t.words[1].start).toBeCloseTo(592 + 3, 0);
    expect(t.words[2].start).toBeCloseTo(1185.5, 0);
    expect(t.provider).toBe("groq");
  });

  it("turns HTTP errors into actionable AiErrors", async () => {
    mockFetch([json({ error: { message: "Incorrect API key" } }, 401)]);
    const err = await transcribe({ cfg: { provider: "openai", apiKey: "bad" }, getAudio16k: audio(), duration: 2, signal: new AbortController().signal }).catch((e) => e);
    expect(err).toBeInstanceOf(AiError);
    expect(err.kind).toBe("auth");
    expect(err.message).toMatch(/OpenAI rejected the API key/);
  });

  it("explains a custom endpoint without speech-to-text", async () => {
    mockFetch([new Response("Not found", { status: 404 })]);
    const err = await transcribe({ cfg: { provider: "custom", apiKey: "", baseUrl: "http://localhost:11434/v1" }, getAudio16k: audio(), duration: 2, signal: new AbortController().signal }).catch((e) => e);
    expect(err).toBeInstanceOf(AiError);
    expect(err.message).toMatch(/has no speech-to-text endpoint \(http:\/\/localhost:11434\/v1\/audio\/transcriptions returned 404\)/);
  });

  it("marks segment-only replies as approximate", async () => {
    mockFetch([json({ text: "Hi there", segments: [{ start: 0, end: 1, text: "Hi there" }] })]);
    const t = await transcribe({ cfg: { provider: "openai", apiKey: "k" }, getAudio16k: audio(), duration: 2, signal: new AbortController().signal });
    expect(t.approximateTimes).toBe(true);
    expect(t.words).toHaveLength(2);
  });

  it("refuses unsupported providers without sending anything", async () => {
    const fetch = mockFetch([]);
    const err = await transcribe({ cfg: { provider: "anthropic", apiKey: "k" }, getAudio16k: audio(), duration: 2, signal: new AbortController().signal }).catch((e) => e);
    expect(err).toBeInstanceOf(AiError);
    expect(err.message).toMatch(/^Claude can't take audio/);
    expect(fetch).not.toHaveBeenCalled();
  });

  it("stops when cancelled", async () => {
    const ac = new AbortController();
    const fetch = mockFetch([]);
    ac.abort();
    const err = await transcribe({ cfg: { provider: "openai", apiKey: "k" }, getAudio16k: audio(), duration: 2, signal: ac.signal }).catch((e) => e);
    expect(err.name).toBe("AbortError");
    expect(fetch).not.toHaveBeenCalled();
  });
});

describe("Gemini", () => {
  it("sends the audio inline with a JSON prompt", () => {
    const body = geminiTranscriptionBody(new Uint8Array([82, 73, 70, 70]), 12.5, "hi") as {
      contents: { parts: ({ inlineData: { mimeType: string; data: string } } | { text: string })[] }[];
      generationConfig: { responseMimeType: string };
    };
    const [audioPart, textPart] = body.contents[0].parts;
    expect(audioPart).toEqual({ inlineData: { mimeType: "audio/wav", data: "UklGRg==" } });
    expect((textPart as { text: string }).text).toMatch(/12\.5 seconds long/);
    expect((textPart as { text: string }).text).toMatch(/expected: hi/);
    expect(body.generationConfig.responseMimeType).toBe("application/json");
  });

  it("parses segments, clamping and ordering times", () => {
    const t = parseGeminiTranscript('```json\n{"language":"en","segments":[{"start":"0:01.5","end":3,"text":"Hello there"},{"start":2,"end":99,"text":"Bye"}]}\n```', 10, "gemini-x");
    expect(t.segments.map((s) => [s.start, s.end, s.text])).toEqual([
      [1.5, 3, "Hello there"],
      [3, 10, "Bye"],
    ]);
    expect(t.approximateTimes).toBe(true);
    expect(t.words).toHaveLength(3);
  });

  it("transcribes through generateContent", async () => {
    const fetch = mockFetch([json({ candidates: [{ content: { parts: [{ text: '{"segments":[{"start":0,"end":1.5,"text":"Namaste"}]}' }] }, finishReason: "STOP" }] })]);
    const t = await transcribe({ cfg: { provider: "gemini", apiKey: "AIza" }, chatModel: "gemini-3-flash", getAudio16k: audio(), duration: 3, signal: new AbortController().signal });
    const [url, init] = fetch.mock.calls[0];
    expect(url).toBe("https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash:generateContent");
    expect(init.headers).toMatchObject({ "x-goog-api-key": "AIza" });
    expect(t.words.map((w) => w.text)).toEqual(["Namaste"]);
    expect(t).toMatchObject({ provider: "gemini", approximateTimes: true });
  });

  it("reports a cut-off reply", async () => {
    mockFetch([json({ candidates: [{ content: { parts: [{ text: '{"segments":[' }] }, finishReason: "MAX_TOKENS" }] })]);
    const err = await transcribe({ cfg: { provider: "gemini", apiKey: "k" }, chatModel: "g", getAudio16k: audio(), duration: 3, signal: new AbortController().signal }).catch((e) => e);
    expect(err).toBeInstanceOf(AiError);
    expect(err.message).toMatch(/length limit/);
  });
});
