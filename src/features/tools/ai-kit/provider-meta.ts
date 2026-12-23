/**
 * What the site knows about each bring-your-own-key AI provider. Plain data,
 * no SDKs, so the header button and settings store can import it cheaply.
 *
 * Browser support was checked against each API with a CORS preflight from a
 * kissthepdf.space origin (Dec 2026): all of the hosted APIs below answer with
 * Access-Control-Allow-Origin, so the browser can call them directly with the
 * user's key. A custom endpoint only works if that server allows it too.
 */

import { msg } from "@/i18n/msg";

export type ProviderId = "anthropic" | "openai" | "gemini" | "deepseek" | "openrouter" | "custom";

export interface ProviderMeta {
  id: ProviderId;
  /** Short name on buttons ("Claude"). */
  label: string;
  company: string;
  keyHint: string;
  /** Where to create a key; null for a custom endpoint. */
  keyUrl: string | null;
  /** The provider's privacy policy / API data terms. */
  privacyUrl: string | null;
  /** OpenAI-compatible base URL (chat/completions and models live under it). */
  baseUrl?: string;
  /** Used when the account's model list doesn't decide (empty = first listed). */
  defaultModel: string;
  /** Reads PDFs natively (pages as images + text); others get extracted text. */
  nativePdf: boolean;
  /** One plain line shown under the provider in the settings panel. */
  blurb: string;
  /** An honest caveat about data handling or setup, when there is one. */
  note?: string;
  /** A key is optional (local servers). */
  keyOptional?: boolean;
}

export const PROVIDERS: Record<ProviderId, ProviderMeta> = {
  anthropic: {
    id: "anthropic",
    label: "Claude",
    company: "Anthropic",
    keyHint: "sk-ant-…",
    keyUrl: "https://console.anthropic.com/settings/keys",
    privacyUrl: "https://www.anthropic.com/legal/privacy",
    defaultModel: "claude-opus-5-5",
    nativePdf: true,
    blurb: msg("Claude models. Reads PDFs, including scans, directly."),
  },
  openai: {
    id: "openai",
    label: "OpenAI",
    company: "OpenAI",
    keyHint: "sk-…",
    keyUrl: "https://platform.openai.com/api-keys",
    privacyUrl: "https://openai.com/policies/privacy-policy/",
    defaultModel: "",
    nativePdf: false,
    blurb: msg("GPT models. PDFs are sent as extracted text."),
  },
  gemini: {
    id: "gemini",
    label: "Gemini",
    company: "Google",
    keyHint: "AIza…",
    keyUrl: "https://aistudio.google.com/apikey",
    privacyUrl: "https://ai.google.dev/gemini-api/terms",
    defaultModel: "",
    nativePdf: true,
    blurb: msg("Gemini models. Reads PDFs, including scans, directly."),
    note: msg("On Google's free tier, Google may use what you send to improve its products. A paid (billing-enabled) key is not used that way."),
  },
  deepseek: {
    id: "deepseek",
    label: "DeepSeek",
    company: "DeepSeek",
    keyHint: "sk-…",
    keyUrl: "https://platform.deepseek.com/api_keys",
    privacyUrl: "https://cdn.deepseek.com/policies/en-US/deepseek-privacy-policy.html",
    baseUrl: "https://api.deepseek.com",
    defaultModel: "deepseek-chat",
    nativePdf: false,
    blurb: msg("Low-cost DeepSeek models. Text only."),
    note: msg("DeepSeek's privacy policy says it stores data on servers in the People's Republic of China."),
  },
  openrouter: {
    id: "openrouter",
    label: "OpenRouter",
    company: "OpenRouter",
    keyHint: "sk-or-…",
    keyUrl: "https://openrouter.ai/settings/keys",
    privacyUrl: "https://openrouter.ai/privacy",
    baseUrl: "https://openrouter.ai/api/v1",
    defaultModel: "openrouter/auto",
    nativePdf: false,
    blurb: msg("One key for hundreds of models: DeepSeek, Llama, Mistral, Qwen, Claude, GPT and more."),
    note: msg("OpenRouter forwards your request to the company that runs the model you pick, so that company's policy applies too. You can limit logging and providers in your OpenRouter privacy settings."),
  },
  custom: {
    id: "custom",
    label: "Custom",
    company: msg("OpenAI-compatible endpoint"),
    keyHint: msg("Key, if the server needs one"),
    keyUrl: null,
    privacyUrl: null,
    defaultModel: "",
    nativePdf: false,
    keyOptional: true,
    blurb: msg("Groq, Together, Mistral, Fireworks, or a local Ollama / LM Studio server."),
    note: msg("The server must allow browser requests (CORS). Ollama: start it with OLLAMA_ORIGINS set to this site's address. LM Studio: turn on Enable CORS. Safari blocks http://localhost from an https page; use Chrome, Edge or Firefox for local servers."),
  },
};

export const PROVIDER_IDS = Object.keys(PROVIDERS) as ProviderId[];

/** Base URLs offered as one-click presets for the custom endpoint. */
export const CUSTOM_PRESETS: { label: string; url: string }[] = [
  { label: msg("Ollama (local)"), url: "http://localhost:11434/v1" },
  { label: msg("LM Studio (local)"), url: "http://localhost:1234/v1" },
  { label: "Groq", url: "https://api.groq.com/openai/v1" },
  { label: "Together", url: "https://api.together.xyz/v1" },
  { label: "Mistral", url: "https://api.mistral.ai/v1" },
  { label: "Fireworks", url: "https://api.fireworks.ai/inference/v1" },
];

/** "https://x/v1/" → "https://x/v1". Adds https:// when no scheme was typed. */
export function normalizeBaseUrl(url: string): string {
  let u = url.trim().replace(/\/+$/, "");
  if (!u) return "";
  if (!/^https?:\/\//i.test(u)) u = `${/^(localhost|127\.|\[::1\])/.test(u) ? "http" : "https"}://${u}`;
  return u.replace(/\/chat\/completions$/, "");
}
