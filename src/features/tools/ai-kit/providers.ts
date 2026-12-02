/**
 * Bring-your-own-key AI providers, called directly from the browser.
 *
 * There is no KissThePDF backend in this path: requests go from the user's
 * browser straight to the provider they chose, authenticated with their own
 * key. Claude uses the official Anthropic SDK (loaded on demand); OpenAI,
 * DeepSeek, OpenRouter and custom endpoints share the OpenAI-compatible chat
 * completions protocol; Gemini uses its REST streaming endpoint.
 */

import { normalizeBaseUrl, PROVIDERS, type ProviderId } from "./provider-meta";

export { PROVIDERS, type ProviderId } from "./provider-meta";

export interface ModelOption {
  id: string;
  label: string;
  /** Output-token cap, when the provider reports it. */
  maxOutput?: number;
  /** Unix seconds, when the provider reports it (used to sort newest first). */
  created?: number;
  /** USD per token, when the provider publishes it (OpenRouter). */
  price?: { input: number; output: number };
}

/** Where to send a request: provider, key, and the base URL for custom endpoints. */
export interface ProviderConfig {
  provider: ProviderId;
  apiKey: string;
  /** Only for `custom`. */
  baseUrl?: string;
}

/** A PDF prepared for the model: raw bytes for native PDF input, and page text as a fallback. */
export interface AiDocument {
  name: string;
  bytes: Uint8Array;
  pages: string[];
  /** Pages that yielded no text (likely scanned images). */
  emptyPages: number;
  /**
   * Original page numbers of `pages` when only some pages are in context.
   * `bytes` then holds just those pages, and citations use these numbers.
   */
  pageNumbers?: number[];
}

/** An image attached to the first user turn (base64, no data: prefix). */
export interface AiImage {
  mediaType: "image/png" | "image/jpeg" | "image/webp" | "image/gif";
  data: string;
}

/** Original page number of the i-th page in a (possibly partial) document. */
const pageNo = (d: AiDocument, i: number) => d.pageNumbers?.[i] ?? i + 1;
const isSubset = (d: AiDocument) => Boolean(d.pageNumbers);
const subsetNote = (d: AiDocument) =>
  `"${d.name}" here contains only original pages ${d.pageNumbers!.join(", ")}, in that order. Cite those original page numbers.`;

export interface Turn {
  role: "user" | "assistant";
  text: string;
}

export interface StreamRequest extends ProviderConfig {
  model: string;
  maxOutput?: number;
  system: string;
  /** Conversation so far; documents and images are attached to the first user turn. */
  turns: Turn[];
  documents?: AiDocument[];
  images?: AiImage[];
  /** Text used to pick the most relevant pages when a document is too long to send whole. */
  focusQuery?: string;
  /** Ask the provider for a JSON-only reply where it has a JSON mode. */
  json?: boolean;
  /** Reasoning depth for models that support it (Claude effort). */
  effort?: "low" | "medium" | "high";
  signal: AbortSignal;
  onText: (delta: string) => void;
}

export interface Usage {
  input?: number;
  output?: number;
}

export interface StreamResult {
  /** Shown under the answer, e.g. that only part of a long PDF was sent. */
  notices: string[];
  usage?: Usage;
}

/** What went wrong, so the UI can offer the right fix (open settings, retry, wait). */
export type AiErrorKind = "no-key" | "auth" | "quota" | "model" | "network" | "format" | "input" | "refused" | "other";

export class AiError extends Error {
  kind: AiErrorKind;
  /** A replacement model the provider named in its error, e.g. when a model was retired. */
  suggestedModel?: string;
  constructor(message: string, kind: AiErrorKind = "other", suggestedModel?: string) {
    super(message);
    this.name = "AiError";
    this.kind = kind;
    this.suggestedModel = suggestedModel;
  }
}

/** "…use models/gemini-3.8-flash…" → "gemini-3.8-flash". */
export function suggestedModelIn(detail: string): string | undefined {
  if (!/(no longer available|not found|deprecated|retired|discontinued|not supported)/i.test(detail)) return undefined;
  return /\buse\s+(?:the\s+)?(?:model\s+)?[`'"]?(?:models\/)?([a-z0-9][\w.-]*[a-z0-9])/i.exec(detail)?.[1];
}

/**
 * Newest first: `*-latest` aliases, then by version number (3.8 before 2.5),
 * stable before preview/experimental builds. Providers list retired models that
 * new accounts can no longer call, so the first entry is the safest default.
 */
export function byNewest(a: string, b: string): number {
  const rank = (id: string) => {
    const v = /(\d+(?:\.\d+)?)/.exec(id.replace(/^(gpt|gemini|o)-?/, ""))?.[1];
    return {
      alias: /-latest$/.test(id) ? 0 : 1,
      version: v ? parseFloat(v) : 0,
      unstable: /(preview|exp|experimental|\d{4}-\d{2}-\d{2}|\d{2}-\d{2})/.test(id) ? 1 : 0,
    };
  };
  const ra = rank(a);
  const rb = rank(b);
  return ra.alias - rb.alias || rb.version - ra.version || ra.unstable - rb.unstable || a.localeCompare(b);
}

/** Sort by `created` (newest first) when every model has it, else by version in the id. */
export function sortNewest(models: ModelOption[]): ModelOption[] {
  const dated = models.every((m) => typeof m.created === "number");
  return [...models].sort((a, b) => (dated ? b.created! - a.created! || a.id.localeCompare(b.id) : byNewest(a.id, b.id)));
}

// ---------------------------------------------------------------------------
// Document payload helpers
// ---------------------------------------------------------------------------

/** Rough budget for document text sent as plain text (~150k tokens). */
const TEXT_BUDGET_CHARS = 600_000;

export function toBase64(bytes: Uint8Array): string {
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

const words = (s: string) => s.toLowerCase().match(/[\p{L}\p{N}]{3,}/gu) ?? [];

/**
 * The document as "[Page N]"-tagged text. When it exceeds the budget, keep the
 * pages that best match `focusQuery` (plus the first pages for context) and
 * report it, rather than silently cutting the end off.
 */
export function pagedText(doc: AiDocument, budget: number, focusQuery: string): { text: string; notice?: string } {
  const tagged = doc.pages.map((t, i) => `[Page ${pageNo(doc, i)}]\n${t.trim()}`);
  const total = tagged.reduce((n, p) => n + p.length, 0);
  if (total <= budget) return { text: tagged.join("\n\n") };

  const query = new Set(words(focusQuery));
  const scored = tagged.map((p, i) => {
    let score = i < 2 ? 1e6 - i : 0; // always keep the opening pages
    if (query.size) for (const w of words(p)) if (query.has(w)) score++;
    return { i, p, score };
  });
  const keep = new Set<number>();
  let used = 0;
  for (const s of [...scored].sort((a, b) => b.score - a.score || a.i - b.i)) {
    if (used + s.p.length > budget) continue;
    keep.add(s.i);
    used += s.p.length;
  }
  const text = tagged.filter((_, i) => keep.has(i)).join("\n\n");
  return {
    text,
    notice: `"${doc.name}" is too long to send whole, so ${keep.size} of ${doc.pages.length} pages in context were sent (the opening pages plus those most relevant to your request).`,
  };
}

// ---------------------------------------------------------------------------
// HTTP helpers
// ---------------------------------------------------------------------------

/** Base URL for an OpenAI-compatible provider. */
export function openAiBase(cfg: ProviderConfig): string {
  if (cfg.provider === "openai") return "https://api.openai.com/v1";
  if (cfg.provider === "custom") return normalizeBaseUrl(cfg.baseUrl ?? "");
  return PROVIDERS[cfg.provider].baseUrl!;
}

function openAiHeaders(cfg: ProviderConfig, json = false): Record<string, string> {
  return {
    ...(json ? { "Content-Type": "application/json" } : {}),
    ...(cfg.apiKey ? { Authorization: `Bearer ${cfg.apiKey}` } : {}),
    // OpenRouter shows this app name on the user's own activity page.
    ...(cfg.provider === "openrouter" ? { "X-Title": "KissThePDF" } : {}),
  };
}

function providerName(cfg: ProviderConfig): string {
  if (cfg.provider !== "custom") return PROVIDERS[cfg.provider].company;
  try {
    return new URL(normalizeBaseUrl(cfg.baseUrl ?? "")).host || "The endpoint";
  } catch {
    return "The endpoint";
  }
}

/** A fetch failure before any HTTP status: offline, DNS, or (most often for custom endpoints) CORS. */
function networkError(cfg: ProviderConfig, e: unknown): AiError {
  if (typeof navigator !== "undefined" && !navigator.onLine) {
    return new AiError("You're offline. AI features need a connection to reach your AI provider.", "network");
  }
  const name = providerName(cfg);
  if (cfg.provider === "custom") {
    return new AiError(
      `Couldn't reach ${name} from the browser. Check the base URL and that the server is running and allows browser requests (CORS). For Ollama, set OLLAMA_ORIGINS; for LM Studio, enable CORS.`,
      "network"
    );
  }
  return new AiError(`Couldn't reach ${name}${e instanceof Error && e.message ? ` (${e.message})` : ""}. Check your connection and retry.`, "network");
}

export async function restError(res: Response, name: string): Promise<AiError> {
  let detail = "";
  try {
    const body = await res.json();
    detail = (typeof body?.error === "string" ? body.error : body?.error?.message) ?? body?.message ?? "";
  } catch {
    /* not JSON */
  }
  if (res.status === 401 || res.status === 403) {
    return new AiError(`${name} rejected the API key${detail ? `: ${detail}` : "."} Check it in AI settings.`, "auth");
  }
  if (res.status === 402) {
    return new AiError(`${name} says the account has no credit left${detail ? `: ${detail}` : "."} Add credit with ${name}, or switch provider.`, "quota");
  }
  if (res.status === 429) {
    return new AiError(`${name} rate limit or quota reached${detail ? `: ${detail}` : "."} Wait a moment, or check your plan and spending limit with ${name}.`, "quota");
  }
  const suggestion = suggestedModelIn(detail);
  if (res.status === 404 || suggestion) {
    return new AiError(`${name} can't use this model${detail ? `: ${detail}` : "."} Pick another model in AI settings.`, "model", suggestion);
  }
  return new AiError(`${name} error ${res.status}${detail ? `: ${detail}` : ""}`);
}

/** Read a `text/event-stream` body and hand each `data:` payload to `onData`. */
export async function readSse(body: ReadableStream<Uint8Array>, onData: (data: string) => void) {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  const flush = (line: string) => {
    const l = line.trimEnd();
    if (l.startsWith("data:")) onData(l.slice(5).trim());
  };
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    let nl: number;
    while ((nl = buffer.indexOf("\n")) >= 0) {
      flush(buffer.slice(0, nl));
      buffer = buffer.slice(nl + 1);
    }
  }
  if (buffer) flush(buffer);
}

async function get(cfg: ProviderConfig, url: string, headers: Record<string, string>): Promise<Response> {
  let res: Response;
  try {
    res = await fetch(url, { headers });
  } catch (e) {
    throw networkError(cfg, e);
  }
  if (!res.ok) throw await restError(res, providerName(cfg));
  return res;
}

// ---------------------------------------------------------------------------
// Model lists
// ---------------------------------------------------------------------------

/** Models that can't write text answers (audio, images, embeddings…). */
const NON_CHAT = /(audio|realtime|tts|transcribe|whisper|dall-e|image|embedding|embed|moderation|search|instruct|rerank|guard)/i;

export async function listModels(cfg: ProviderConfig): Promise<ModelOption[]> {
  const { provider, apiKey } = cfg;
  if (provider === "anthropic") {
    const { default: Anthropic } = await import("@anthropic-ai/sdk");
    const client = anthropicClient(Anthropic, apiKey);
    const out: ModelOption[] = [];
    try {
      // The API lists newest models first.
      for await (const m of client.models.list()) {
        out.push({ id: m.id, label: m.display_name || m.id, maxOutput: m.max_tokens ?? undefined });
      }
    } catch (e) {
      throw anthropicError(Anthropic, e);
    }
    return out;
  }

  if (provider === "gemini") {
    const res = await get(cfg, "https://generativelanguage.googleapis.com/v1beta/models?pageSize=200", { "x-goog-api-key": apiKey });
    const data = (await res.json()) as {
      models: { name: string; displayName?: string; outputTokenLimit?: number; supportedGenerationMethods?: string[] }[];
    };
    return data.models
      .filter((m) => m.supportedGenerationMethods?.includes("generateContent") && /gemini/.test(m.name) && !NON_CHAT.test(m.name))
      .map((m) => ({ id: m.name.replace(/^models\//, ""), label: m.displayName || m.name, maxOutput: m.outputTokenLimit }))
      .sort((a, b) => byNewest(a.id, b.id));
  }

  // OpenAI-compatible: GET {base}/models.
  const res = await get(cfg, `${openAiBase(cfg)}/models`, openAiHeaders(cfg));
  const data = (await res.json()) as {
    data?: {
      id: string;
      name?: string;
      created?: number;
      context_length?: number;
      pricing?: { prompt?: string; completion?: string };
      top_provider?: { max_completion_tokens?: number | null };
      architecture?: { output_modalities?: string[] };
    }[];
  };
  let models = (data.data ?? []).map<ModelOption>((m) => {
    const input = Number(m.pricing?.prompt);
    const output = Number(m.pricing?.completion);
    return {
      id: m.id,
      label: m.name || m.id,
      ...(typeof m.created === "number" ? { created: m.created } : {}),
      ...(m.top_provider?.max_completion_tokens ? { maxOutput: m.top_provider.max_completion_tokens } : {}),
      ...(Number.isFinite(input) && Number.isFinite(output) && input >= 0 && output >= 0 ? { price: { input, output } } : {}),
    };
  });
  if (provider === "openai") models = models.filter((m) => /^(gpt|o\d|chatgpt)/.test(m.id) && !NON_CHAT.test(m.id));
  else models = models.filter((m) => !NON_CHAT.test(m.id));
  const sorted = sortNewest(models);
  // OpenRouter's auto router picks a suitable model per request; keep it at the top.
  if (provider === "openrouter" && !sorted.some((m) => m.id === "openrouter/auto")) {
    sorted.unshift({ id: "openrouter/auto", label: "Auto (OpenRouter picks the model)" });
  }
  return sorted;
}

// ---------------------------------------------------------------------------
// Streaming
// ---------------------------------------------------------------------------

export function streamAnswer(req: StreamRequest): Promise<StreamResult> {
  const meta = PROVIDERS[req.provider];
  if (!req.apiKey.trim() && !meta.keyOptional) {
    return Promise.reject(new AiError(`Add your ${meta.company} API key in AI settings first.`, "no-key"));
  }
  if (req.provider === "custom" && !normalizeBaseUrl(req.baseUrl ?? "")) {
    return Promise.reject(new AiError("Add the endpoint's base URL in AI settings first.", "no-key"));
  }
  if (!req.model.trim()) return Promise.reject(new AiError("Choose a model in AI settings first.", "no-key"));
  if (req.provider === "anthropic") return streamAnthropic(req);
  if (req.provider === "gemini") return streamGemini(req);
  return streamOpenAiCompatible(req);
}

// --- Claude -----------------------------------------------------------------

type AnthropicModule = typeof import("@anthropic-ai/sdk");
type AnthropicCtor = AnthropicModule["default"];

function anthropicClient(Anthropic: AnthropicCtor, apiKey: string) {
  // Bring-your-own-key in the browser: the key belongs to the user and is only
  // ever sent to api.anthropic.com, so client-side use is intended here.
  return new Anthropic({ apiKey, dangerouslyAllowBrowser: true, maxRetries: 2 });
}

/** Models that accept server-side refusal fallbacks (`fallbacks: "default"`). */
const FALLBACK_MODELS = /^claude-(fable-5-[12]|opus-5-5|opus-5|sonnet-5-5)$/;
/** Models that accept `output_config.effort`. */
const EFFORT_MODELS = /^claude-((fable|mythos|opus|sonnet|haiku)-5|opus-4-[5-8]|sonnet-4-6)/;
/** Native PDF input is billed per page as text + image; above this, plain text is cheaper and safer. */
const CLAUDE_NATIVE_PDF_MAX_PAGES = 100;
const CLAUDE_NATIVE_PDF_MAX_BYTES = 30 * 1024 * 1024;

function anthropicError(Anthropic: AnthropicCtor, e: unknown): AiError {
  if (e instanceof Anthropic.AuthenticationError) return new AiError("Anthropic rejected the API key. Check it in AI settings.", "auth");
  if (e instanceof Anthropic.PermissionDeniedError) return new AiError("This API key doesn't have access to that model.", "auth");
  if (e instanceof Anthropic.NotFoundError) return new AiError(`That model isn't available: ${e.message}`, "model", suggestedModelIn(e.message));
  if (e instanceof Anthropic.RateLimitError) {
    return new AiError("Rate limit reached on your Anthropic account. Wait a moment and retry, or check your usage limits in the Anthropic Console.", "quota");
  }
  if (e instanceof Anthropic.BadRequestError) {
    const credit = /credit balance/i.test(e.message);
    return new AiError(
      credit ? "Your Anthropic credit balance is too low. Add credit in the Anthropic Console, or switch provider." : `Anthropic couldn't process the request: ${e.message}`,
      credit ? "quota" : "other"
    );
  }
  if (e instanceof Anthropic.APIConnectionError) return new AiError("Couldn't reach Anthropic. Check your connection and retry.", "network");
  if (e instanceof Anthropic.APIError) return new AiError(`Anthropic error${e.status ? ` ${e.status}` : ""}: ${e.message}`);
  return new AiError(e instanceof Error ? e.message : "Couldn't reach Anthropic.", "network");
}

async function streamAnthropic(req: StreamRequest): Promise<StreamResult> {
  const { default: Anthropic } = await import("@anthropic-ai/sdk");
  const notices: string[] = [];
  const docBlocks: import("@anthropic-ai/sdk").default.Beta.BetaContentBlockParam[] = (req.documents ?? []).map((d) => {
    const scanned = d.emptyPages === d.pages.length;
    // A page subset goes as tagged text (exact original page numbers) unless it has no text at all.
    const native =
      d.bytes.length <= CLAUDE_NATIVE_PDF_MAX_BYTES &&
      (isSubset(d) ? scanned : d.pages.length <= CLAUDE_NATIVE_PDF_MAX_PAGES || scanned);
    if (native) {
      return {
        type: "document",
        title: d.name,
        ...(isSubset(d) ? { context: subsetNote(d) } : {}),
        source: { type: "base64", media_type: "application/pdf", data: toBase64(d.bytes) },
      };
    }
    const { text, notice } = pagedText(d, TEXT_BUDGET_CHARS, req.focusQuery ?? "");
    if (notice) notices.push(notice);
    return { type: "document", title: d.name, source: { type: "text", media_type: "text/plain", data: text } };
  });
  const imageBlocks: import("@anthropic-ai/sdk").default.Beta.BetaContentBlockParam[] = (req.images ?? []).map((img) => ({
    type: "image",
    source: { type: "base64", media_type: img.mediaType, data: img.data },
  }));
  const attachments = [...docBlocks, ...imageBlocks];

  const messages: import("@anthropic-ai/sdk").default.Beta.BetaMessageParam[] = req.turns.map((t, i) =>
    i === 0 && t.role === "user" && attachments.length
      ? { role: "user", content: [...attachments, { type: "text", text: t.text }] }
      : { role: t.role, content: t.text }
  );

  const useFallbacks = FALLBACK_MODELS.test(req.model);
  const client = anthropicClient(Anthropic, req.apiKey);
  try {
    const stream = client.beta.messages.stream(
      {
        model: req.model,
        max_tokens: Math.min(64000, req.maxOutput ?? 64000),
        system: req.system,
        // Cache the document prefix so follow-up questions don't pay for it again.
        cache_control: { type: "ephemeral" },
        messages,
        ...(req.effort && EFFORT_MODELS.test(req.model) ? { output_config: { effort: req.effort } } : {}),
        ...(useFallbacks ? { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" as const } : {}),
      },
      { signal: req.signal }
    );
    stream.on("text", (delta) => req.onText(delta));
    const final = await stream.finalMessage();
    if (final.stop_reason === "refusal") {
      notices.push("Claude declined to answer this request.");
    } else if (final.stop_reason === "max_tokens") {
      notices.push("The answer hit the model's length limit and was cut off.");
    }
    const u = final.usage;
    const input = (u.input_tokens ?? 0) + (u.cache_read_input_tokens ?? 0) + (u.cache_creation_input_tokens ?? 0);
    return { notices, usage: { input, output: u.output_tokens } };
  } catch (e) {
    if (req.signal.aborted) return { notices };
    throw anthropicError(Anthropic, e);
  }
}

// --- OpenAI-compatible (OpenAI, DeepSeek, OpenRouter, custom) ---------------

type OpenAiContent = string | ({ type: "text"; text: string } | { type: "image_url"; image_url: { url: string } })[];

/** The request body for an OpenAI-compatible chat completion. Exported for tests. */
export function openAiBody(req: StreamRequest, notices: string[] = []): Record<string, unknown> {
  const name = PROVIDERS[req.provider].label;
  const parts = (req.documents ?? []).map((d) => {
    const { text, notice } = pagedText(d, TEXT_BUDGET_CHARS, req.focusQuery ?? "");
    if (notice) notices.push(notice);
    if (d.emptyPages === d.pages.length) {
      notices.push(`"${d.name}" has no extractable text (it may be scanned), so ${name} could only see an empty document. Claude or Gemini can read scanned PDFs directly, or run OCR PDF first.`);
    }
    return `<document name="${d.name}">\n${text}\n</document>`;
  });

  const messages: { role: string; content: OpenAiContent }[] = [
    { role: "system", content: req.system },
    ...req.turns.map((t, i) => {
      if (i !== 0 || t.role !== "user") return { role: t.role, content: t.text };
      const text = parts.length ? `${parts.join("\n\n")}\n\n${t.text}` : t.text;
      if (!req.images?.length) return { role: t.role, content: text };
      return {
        role: t.role,
        content: [
          ...req.images.map((img) => ({ type: "image_url" as const, image_url: { url: `data:${img.mediaType};base64,${img.data}` } })),
          { type: "text" as const, text },
        ],
      };
    }),
  ];

  // Only send extensions the provider is known to accept; custom servers vary.
  const known = req.provider !== "custom";
  return {
    model: req.model,
    stream: true,
    messages,
    ...(known ? { stream_options: { include_usage: true } } : {}),
    ...(req.json && (req.provider === "openai" || req.provider === "deepseek") ? { response_format: { type: "json_object" } } : {}),
  };
}

/** Handle one SSE payload of an OpenAI-compatible stream. Exported for tests. */
export function openAiChunk(data: string, onText: (d: string) => void, state: { finish: string | null; usage?: Usage }) {
  if (data === "[DONE]" || !data) return;
  let json: {
    choices?: { delta?: { content?: string | null }; finish_reason?: string | null }[];
    usage?: { prompt_tokens?: number; completion_tokens?: number } | null;
    error?: { message?: string };
  };
  try {
    json = JSON.parse(data);
  } catch {
    return; // keep-alive comments and partial lines are not JSON
  }
  if (json.error?.message) throw new AiError(json.error.message);
  const choice = json.choices?.[0];
  if (choice?.delta?.content) onText(choice.delta.content);
  if (choice?.finish_reason) state.finish = choice.finish_reason;
  if (json.usage) state.usage = { input: json.usage.prompt_tokens, output: json.usage.completion_tokens };
}

async function streamOpenAiCompatible(req: StreamRequest): Promise<StreamResult> {
  const notices: string[] = [];
  const name = providerName(req);
  const body = openAiBody(req, notices);

  let res: Response;
  try {
    res = await fetch(`${openAiBase(req)}/chat/completions`, {
      method: "POST",
      headers: openAiHeaders(req, true),
      body: JSON.stringify(body),
      signal: req.signal,
    });
  } catch (e) {
    if (req.signal.aborted) return { notices };
    throw networkError(req, e);
  }
  if (!res.ok) throw await restError(res, name);
  if (!res.body) throw new AiError(`${name} sent an empty response.`);

  const state: { finish: string | null; usage?: Usage } = { finish: null };
  try {
    await readSse(res.body, (data) => openAiChunk(data, req.onText, state));
  } catch (e) {
    if (req.signal.aborted) return { notices, usage: state.usage };
    if (e instanceof AiError) throw e;
    throw new AiError(e instanceof Error ? e.message : `The ${name} stream was interrupted.`, "network");
  }
  if (state.finish === "length") notices.push("The answer hit the model's length limit and was cut off.");
  if (state.finish === "content_filter") notices.push(`${name}'s content filter stopped this answer.`);
  return { notices, usage: state.usage };
}

// --- Gemini -----------------------------------------------------------------

/** Gemini inline data is limited by total request size (~20 MB). */
const GEMINI_INLINE_MAX_BYTES = 14 * 1024 * 1024;

/** The request body for Gemini's streamGenerateContent. Exported for tests. */
export function geminiBody(req: StreamRequest, notices: string[] = []): Record<string, unknown> {
  const docs = req.documents ?? [];
  const docParts = docs.map((d) => {
    const scanned = d.emptyPages === d.pages.length;
    if (d.bytes.length <= GEMINI_INLINE_MAX_BYTES && (!isSubset(d) || scanned)) {
      return { inlineData: { mimeType: "application/pdf", data: toBase64(d.bytes) } };
    }
    const { text, notice } = pagedText(d, TEXT_BUDGET_CHARS, req.focusQuery ?? "");
    if (notice) notices.push(notice);
    return { text: `<document name="${d.name}">\n${text}\n</document>` };
  });
  const imageParts = (req.images ?? []).map((img) => ({ inlineData: { mimeType: img.mediaType, data: img.data } }));

  const contents = req.turns.map((t, i) => ({
    role: t.role === "assistant" ? "model" : "user",
    parts:
      i === 0 && t.role === "user"
        ? [...docs.map((d) => ({ text: isSubset(d) ? subsetNote(d) : `Document: ${d.name}` })), ...docParts, ...imageParts, { text: t.text }]
        : [{ text: t.text }],
  }));
  return {
    systemInstruction: { parts: [{ text: req.system }] },
    contents,
    ...(req.json ? { generationConfig: { responseMimeType: "application/json" } } : {}),
  };
}

async function streamGemini(req: StreamRequest): Promise<StreamResult> {
  const notices: string[] = [];
  const body = geminiBody(req, notices);

  let res: Response;
  try {
    res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(req.model)}:streamGenerateContent?alt=sse`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": req.apiKey },
        body: JSON.stringify(body),
        signal: req.signal,
      }
    );
  } catch (e) {
    if (req.signal.aborted) return { notices };
    throw networkError(req, e);
  }
  if (!res.ok) throw await restError(res, "Gemini");
  if (!res.body) throw new AiError("Gemini sent an empty response.");

  let finish: string | undefined;
  let usage: Usage | undefined;
  try {
    await readSse(res.body, (data) => {
      let json: {
        candidates?: { content?: { parts?: { text?: string; thought?: boolean }[] }; finishReason?: string }[];
        promptFeedback?: { blockReason?: string };
        usageMetadata?: { promptTokenCount?: number; candidatesTokenCount?: number; thoughtsTokenCount?: number };
      };
      try {
        json = JSON.parse(data);
      } catch {
        return;
      }
      if (json.promptFeedback?.blockReason) notices.push(`Gemini blocked this request (${json.promptFeedback.blockReason}).`);
      const cand = json.candidates?.[0];
      for (const p of cand?.content?.parts ?? []) if (p.text && !p.thought) req.onText(p.text);
      if (cand?.finishReason) finish = cand.finishReason;
      const u = json.usageMetadata;
      if (u) usage = { input: u.promptTokenCount, output: (u.candidatesTokenCount ?? 0) + (u.thoughtsTokenCount ?? 0) };
    });
  } catch (e) {
    if (req.signal.aborted) return { notices, usage };
    throw new AiError(e instanceof Error ? e.message : "The Gemini stream was interrupted.", "network");
  }
  if (finish === "MAX_TOKENS") notices.push("The answer hit the model's length limit and was cut off.");
  if (finish === "SAFETY") notices.push("Gemini's safety filter stopped this answer.");
  return { notices, usage };
}
