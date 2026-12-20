import { describe, expect, it } from "vitest";
import { DEFAULT_AI_SETTINGS, type AiSettings } from "../../ai-kit/settings";
import { chunkPlan, encodeWavMono, parseGeminiSegments, parseWhisper, sttRoute } from "./transcribe";

const settings = (patch: Omit<Partial<AiSettings>, "keys"> & { keys?: Partial<AiSettings["keys"]> }): AiSettings => ({
  ...DEFAULT_AI_SETTINGS,
  ...patch,
  keys: { ...DEFAULT_AI_SETTINGS.keys, ...(patch.keys ?? {}) },
});

describe("transcription routing", () => {
  it("uses Whisper with an OpenAI key, Groq for a Groq endpoint, Gemini otherwise", () => {
    expect(sttRoute(settings({ provider: "openai", keys: { openai: "sk" } }))).toMatchObject({ kind: "whisper", model: "whisper-1", base: "https://api.openai.com/v1" });
    expect(sttRoute(settings({ provider: "custom", customBaseUrl: "https://api.groq.com/openai/v1/" }))).toMatchObject({ kind: "whisper", name: "Groq Whisper", model: "whisper-large-v3-turbo", base: "https://api.groq.com/openai/v1" });
    expect(sttRoute(settings({ provider: "gemini", keys: { gemini: "g" } }))).toMatchObject({ kind: "gemini" });
  });

  it("falls back to another saved key, or explains", () => {
    expect(sttRoute(settings({ provider: "anthropic", keys: { anthropic: "a", openai: "o" } }))).toMatchObject({ kind: "whisper", provider: "openai" });
    const none = sttRoute(settings({ provider: "anthropic", keys: { anthropic: "a" } }));
    expect(none.kind).toBe("none");
    expect(none.kind === "none" && none.reason).toMatch(/Claude can't listen to audio/);
  });
});

describe("audio pieces", () => {
  it("writes a valid WAV header", () => {
    const wav = encodeWavMono(new Float32Array([0, 1, -1]));
    const v = new DataView(wav.buffer);
    expect(String.fromCharCode(...wav.subarray(0, 4))).toBe("RIFF");
    expect(v.getUint32(24, true)).toBe(16000);
    expect(v.getUint32(40, true)).toBe(6);
    expect(v.getInt16(46, true)).toBe(32767);
    expect(v.getInt16(48, true)).toBe(-32768);
  });

  it("cuts at a quiet moment", () => {
    const rate = 100;
    const s = new Float32Array(rate * 50).fill(0.5);
    s.fill(0, 27 * rate, 27 * rate + 20);
    const plan = chunkPlan(s, rate, 30);
    expect(plan[0].start).toBe(0);
    expect(plan[0].end).toBeGreaterThanOrEqual(27 * rate);
    expect(plan[0].end).toBeLessThanOrEqual(27 * rate + 20);
    expect(plan[plan.length - 1].end).toBe(s.length);
    expect(chunkPlan(new Float32Array(10), rate, 30)).toEqual([{ start: 0, end: 10 }]);
  });
});

describe("parsing replies", () => {
  it("reads Whisper verbose JSON with words", () => {
    const r = parseWhisper(
      { language: "english", text: "Hi there. Bye.", segments: [{ start: 0, end: 1, text: " Hi there." }, { start: 1.2, end: 2, text: " Bye." }], words: [{ word: "Hi", start: 0, end: 0.3 }, { word: "there.", start: 0.3, end: 0.9 }, { word: "Bye.", start: 1.2, end: 1.8 }] },
      600
    );
    expect(r.language).toBe("english");
    expect(r.segments.map((s) => [s.start, s.text, s.words?.length])).toEqual([[600, "Hi there.", 2], [601.2, "Bye.", 1]]);
    expect(parseWhisper({ text: "" }, 0).segments).toEqual([]);
  });

  it("reads Gemini segments, fenced or with m:ss times", () => {
    const segs = parseGeminiSegments('```json\n{"segments":[{"start":"0:01.5","end":3,"text":"Hello"},{"start":4,"text":"World"},{"text":"bad"}]}\n```', 300, 600);
    expect(segs).toEqual([{ start: 301.5, end: 303, text: "Hello" }, { start: 304, end: 306, text: "World" }]);
    expect(() => parseGeminiSegments("not json", 0, 10)).toThrow(/valid JSON/);
  });
});
