"use client";

import { useSyncExternalStore } from "react";
import { PROVIDER_IDS, PROVIDERS, type ProviderId } from "./provider-meta";

/**
 * The one AI setting for the whole site: provider, model and the user's own
 * API keys. Every AI feature (the PDF AI tools and every AI assist button)
 * reads it, so a key is connected once.
 *
 * API keys never leave the browser except in requests to the provider they
 * belong to. By default they live in sessionStorage: kept for this tab only and
 * erased when it closes. "Remember on this device" moves them to localStorage.
 * Nothing here is sent to KissThePDF; there is no server to send it to.
 */

export interface AiSettings {
  provider: ProviderId;
  models: Record<ProviderId, string>;
  keys: Record<ProviderId, string>;
  /** Base URL of the OpenAI-compatible custom endpoint. */
  customBaseUrl: string;
  remember: boolean;
}

const PREFS_KEY = "kp-ai-prefs";
const KEYS_KEY = "kp-ai-keys";
const EMPTY_KEYS = Object.fromEntries(PROVIDER_IDS.map((p) => [p, ""])) as Record<ProviderId, string>;
const DEFAULT_MODELS = Object.fromEntries(PROVIDER_IDS.map((p) => [p, PROVIDERS[p].defaultModel])) as Record<ProviderId, string>;

export const DEFAULT_AI_SETTINGS: AiSettings = {
  provider: "anthropic",
  models: DEFAULT_MODELS,
  keys: EMPTY_KEYS,
  customBaseUrl: "",
  remember: false,
};

function read(storage: Storage | undefined, key: string): unknown {
  try {
    const raw = storage?.getItem(key);
    return raw ? JSON.parse(raw) : undefined;
  } catch {
    return undefined;
  }
}

function write(storage: Storage | undefined, key: string, value: unknown) {
  try {
    if (value === undefined) storage?.removeItem(key);
    else storage?.setItem(key, JSON.stringify(value));
  } catch {
    /* storage blocked (private mode, quota): settings just won't persist */
  }
}

const local = () => (typeof window === "undefined" ? undefined : window.localStorage);
const session = () => (typeof window === "undefined" ? undefined : window.sessionStorage);

const strings = (v: unknown): Record<string, string> =>
  v && typeof v === "object" ? Object.fromEntries(Object.entries(v).filter(([, s]) => typeof s === "string")) : {};

function load(): AiSettings {
  const prefs = (read(local(), PREFS_KEY) ?? {}) as Partial<AiSettings>;
  const remember = prefs.remember === true;
  const keys = strings(read(remember ? local() : session(), KEYS_KEY));
  return {
    provider: prefs.provider && prefs.provider in PROVIDERS ? prefs.provider : DEFAULT_AI_SETTINGS.provider,
    models: { ...DEFAULT_MODELS, ...strings(prefs.models) },
    keys: { ...EMPTY_KEYS, ...keys },
    customBaseUrl: typeof prefs.customBaseUrl === "string" ? prefs.customBaseUrl : "",
    remember,
  };
}

let state: AiSettings | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

function get(): AiSettings {
  if (!state) state = load();
  return state;
}

/** The current settings outside React (e.g. when a request starts). */
export function getAiSettings(): AiSettings {
  return get();
}

function persist(next: AiSettings) {
  write(local(), PREFS_KEY, { provider: next.provider, models: next.models, customBaseUrl: next.customBaseUrl, remember: next.remember });
  // Keys live in exactly one place, so turning "remember" off removes them from disk.
  const hasKeys = Object.values(next.keys).some(Boolean);
  write(next.remember ? local() : session(), KEYS_KEY, hasKeys ? next.keys : undefined);
  write(next.remember ? session() : local(), KEYS_KEY, undefined);
}

export function updateAiSettings(patch: Partial<AiSettings> | ((s: AiSettings) => Partial<AiSettings>)) {
  const current = get();
  const next = { ...current, ...(typeof patch === "function" ? patch(current) : patch) };
  state = next;
  persist(next);
  emit();
}

/** Forget every key, in this tab and on this device. Provider and model choices stay. */
export function forgetAllAiKeys() {
  updateAiSettings({ keys: EMPTY_KEYS, remember: false });
  write(local(), KEYS_KEY, undefined);
  write(session(), KEYS_KEY, undefined);
}

/** True when the chosen provider has what it needs to send a request. */
export function isAiConfigured(s: AiSettings): boolean {
  const p = PROVIDERS[s.provider];
  if (!s.models[s.provider]?.trim()) return false;
  if (s.provider === "custom") return Boolean(s.customBaseUrl.trim());
  return p.keyOptional || Boolean(s.keys[s.provider].trim());
}

function subscribe(l: () => void) {
  listeners.add(l);
  // Another tab changed remembered settings: pick them up.
  const onStorage = (e: StorageEvent) => {
    if (e.key !== PREFS_KEY && e.key !== KEYS_KEY) return;
    state = load();
    emit();
  };
  if (typeof window !== "undefined") window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(l);
    if (typeof window !== "undefined") window.removeEventListener("storage", onStorage);
  };
}

export function useAiSettings(): AiSettings {
  return useSyncExternalStore(subscribe, get, () => DEFAULT_AI_SETTINGS);
}

// ---------------------------------------------------------------------------
// The settings dialog: opened from the header, sidebar, tool bar or any AI feature.
// ---------------------------------------------------------------------------

const OPEN_EVENT = "kp:open-ai-settings";

/** Open the global AI settings dialog (mounted once in the app shell). */
export function openAiSettings() {
  if (typeof window !== "undefined") window.dispatchEvent(new Event(OPEN_EVENT));
}

export function onOpenAiSettings(handler: () => void): () => void {
  window.addEventListener(OPEN_EVENT, handler);
  return () => window.removeEventListener(OPEN_EVENT, handler);
}
