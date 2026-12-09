/**
 * Test helpers for AI features: a mocked `fetch` and an SSE body builder, so
 * prompt building and reply parsing can be tested without a real provider.
 *
 *   mockFetch([sse([{ choices: [{ delta: { content: '{"a":1}' } }] }, "[DONE]"])]);
 *   const res = await runAiAction(action, "input", { provider: "openai", apiKey: "k", model: "m", signal });
 */

import { vi } from "vitest";

/** A `text/event-stream` response whose `data:` lines are the given payloads. */
export function sse(events: (object | string)[]): Response {
  const body = events.map((e) => `data: ${typeof e === "string" ? e : JSON.stringify(e)}\n\n`).join("");
  return new Response(body, { status: 200, headers: { "Content-Type": "text/event-stream" } });
}

/** An OpenAI-compatible stream that replies with `text` (in two chunks). */
export function openAiReply(text: string): Response {
  const mid = Math.ceil(text.length / 2);
  return sse([{ choices: [{ delta: { content: text.slice(0, mid) } }] }, { choices: [{ delta: { content: text.slice(mid) }, finish_reason: "stop" }] }, "[DONE]"]);
}

/** Replace global fetch with one that returns `responses` in order. Returns the mock to inspect calls. */
export function mockFetch(responses: Response[]) {
  const queue = [...responses];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- test double for fetch(url, init)
  const fn = vi.fn(async (url: string, init?: any) => {
    void url;
    void init;
    const next = queue.shift();
    if (!next) throw new Error("Unexpected fetch");
    return next;
  });
  vi.stubGlobal("fetch", fn);
  return fn;
}

/** Run an action against a mocked OpenAI-compatible reply and return the parsed value. */
export async function runWithReply<R>(
  action: import("./core").AiAction<R>,
  reply: string,
  input = ""
): Promise<{ value: R; body: { messages: { role: string; content: string }[] } }> {
  const { runAiAction } = await import("./core");
  const fetch = mockFetch([openAiReply(reply)]);
  const res = await runAiAction(action, input, { provider: "openai", apiKey: "test", model: "test-model", signal: new AbortController().signal });
  const body = JSON.parse(fetch.mock.calls[0][1].body as string);
  vi.unstubAllGlobals();
  return { value: res.value, body };
}
