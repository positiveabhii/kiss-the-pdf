import { afterEach, describe, expect, it, vi } from "vitest";
import { normalizeBaseUrl } from "./provider-meta";
import { geminiBody, listModels, openAiBase, openAiBody, openAiChunk, readSse, sortNewest, streamAnswer, type StreamRequest } from "./providers";
import { mockFetch, sse } from "./test-utils";

afterEach(() => vi.unstubAllGlobals());

const base: StreamRequest = {
  provider: "openai",
  apiKey: "k",
  model: "m",
  system: "sys",
  turns: [{ role: "user", text: "hello" }],
  signal: new AbortController().signal,
  onText: () => {},
};

describe("base URLs", () => {
  it("normalizes custom endpoints", () => {
    expect(normalizeBaseUrl("api.groq.com/openai/v1/")).toBe("https://api.groq.com/openai/v1");
    expect(normalizeBaseUrl("localhost:11434/v1")).toBe("http://localhost:11434/v1");
    expect(normalizeBaseUrl("https://x.ai/v1/chat/completions")).toBe("https://x.ai/v1");
    expect(normalizeBaseUrl("  ")).toBe("");
  });
  it("routes each provider", () => {
    expect(openAiBase({ provider: "openai", apiKey: "" })).toBe("https://api.openai.com/v1");
    expect(openAiBase({ provider: "deepseek", apiKey: "" })).toBe("https://api.deepseek.com");
    expect(openAiBase({ provider: "openrouter", apiKey: "" })).toBe("https://openrouter.ai/api/v1");
    expect(openAiBase({ provider: "custom", apiKey: "", baseUrl: "http://localhost:1234/v1/" })).toBe("http://localhost:1234/v1");
  });
});

describe("request bodies", () => {
  it("doesn't send optional extensions to custom endpoints", () => {
    const body = openAiBody({ ...base, provider: "custom", baseUrl: "http://localhost:11434/v1", json: true });
    expect(body.stream_options).toBeUndefined();
    expect(body.response_format).toBeUndefined();
  });
  it("attaches images as data URLs on the first user turn", () => {
    const body = openAiBody({ ...base, images: [{ mediaType: "image/png", data: "AAAA" }] }) as { messages: { content: unknown }[] };
    expect(body.messages[1].content).toEqual([
      { type: "image_url", image_url: { url: "data:image/png;base64,AAAA" } },
      { type: "text", text: "hello" },
    ]);
  });
  it("asks Gemini for JSON and maps roles", () => {
    const body = geminiBody({ ...base, provider: "gemini", json: true, turns: [{ role: "user", text: "a" }, { role: "assistant", text: "b" }, { role: "user", text: "c" }] }) as {
      contents: { role: string }[];
      generationConfig?: { responseMimeType: string };
    };
    expect(body.contents.map((c) => c.role)).toEqual(["user", "model", "user"]);
    expect(body.generationConfig?.responseMimeType).toBe("application/json");
  });
});

describe("stream parsing", () => {
  it("reads SSE across chunk boundaries and a final line without newline", async () => {
    const enc = new TextEncoder();
    const stream = new ReadableStream<Uint8Array>({
      start(c) {
        c.enqueue(enc.encode('data: {"a":'));
        c.enqueue(enc.encode('1}\n\ndata: {"a":2}'));
        c.close();
      },
    });
    const got: string[] = [];
    await readSse(stream, (d) => got.push(d));
    expect(got).toEqual(['{"a":1}', '{"a":2}']);
  });
  it("surfaces an error event inside the stream", () => {
    expect(() => openAiChunk('{"error":{"message":"Model overloaded"}}', () => {}, { finish: null })).toThrow("Model overloaded");
  });
  it("streams a Gemini reply and its usage", async () => {
    mockFetch([
      sse([
        { candidates: [{ content: { parts: [{ text: "thinking", thought: true }, { text: "Hel" }] } }] },
        { candidates: [{ content: { parts: [{ text: "lo" }] }, finishReason: "STOP" }], usageMetadata: { promptTokenCount: 10, candidatesTokenCount: 2 } },
      ]),
    ]);
    let text = "";
    const res = await streamAnswer({ ...base, provider: "gemini", onText: (d) => (text += d) });
    expect(text).toBe("Hello");
    expect(res.usage).toEqual({ input: 10, output: 2 });
  });
  it("explains a custom endpoint that can't be reached (CORS)", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Promise.reject(new TypeError("Failed to fetch"))));
    await expect(streamAnswer({ ...base, provider: "custom", baseUrl: "http://localhost:11434/v1", apiKey: "" })).rejects.toMatchObject({ kind: "network" });
  });
});

describe("model lists", () => {
  it("lists OpenRouter models newest first with prices and keeps Auto on top", async () => {
    mockFetch([
      new Response(
        JSON.stringify({
          data: [
            { id: "old/model", name: "Old", created: 100, pricing: { prompt: "0.000001", completion: "0.000002" } },
            { id: "deepseek/deepseek-chat", name: "DeepSeek", created: 300, pricing: { prompt: "0.0000003", completion: "0.0000009" } },
            { id: "x/embed-1", name: "Embed", created: 400 },
          ],
        })
      ),
    ]);
    const models = await listModels({ provider: "openrouter", apiKey: "k" });
    expect(models.map((m) => m.id)).toEqual(["openrouter/auto", "deepseek/deepseek-chat", "old/model"]);
    expect(models[1].price).toEqual({ input: 3e-7, output: 9e-7 });
  });
  it("filters OpenAI to chat models", async () => {
    mockFetch([
      new Response(JSON.stringify({ data: [{ id: "gpt-9", created: 9 }, { id: "whisper-1", created: 10 }, { id: "text-embedding-3", created: 11 }, { id: "o7-mini", created: 8 }] })),
    ]);
    const models = await listModels({ provider: "openai", apiKey: "k" });
    expect(models.map((m) => m.id)).toEqual(["gpt-9", "o7-mini"]);
  });
  it("sorts by version when there are no dates", () => {
    expect(sortNewest([{ id: "gemini-2.5-pro", label: "" }, { id: "gemini-3.1-flash", label: "" }]).map((m) => m.id)).toEqual(["gemini-3.1-flash", "gemini-2.5-pro"]);
  });
  it("sends no Authorization header to a keyless local server", async () => {
    const fetch = mockFetch([new Response(JSON.stringify({ data: [{ id: "llama3.2" }] }))]);
    await listModels({ provider: "custom", apiKey: "", baseUrl: "http://localhost:11434/v1" });
    expect(fetch.mock.calls[0][0]).toBe("http://localhost:11434/v1/models");
    expect(fetch.mock.calls[0][1].headers.Authorization).toBeUndefined();
  });
});
