"use client";

import { useEffect, useSyncExternalStore } from "react";
import { normalizeBaseUrl, PROVIDER_IDS, PROVIDERS, type ProviderId } from "./provider-meta";
import { listModels, type ModelOption, type ProviderConfig } from "./providers";
import { updateAiSettings, useAiSettings, type AiSettings } from "./settings";

/**
 * Model lists per provider, loaded once per key (and base URL) and shared by
 * the settings panel, the model switcher and AI assist. Loading a list also
 * proves the key works.
 */

export type ModelState = { status: "loading" | "ok" | "error"; models: ModelOption[]; error?: string };

const cache = new Map<string, ModelState>();
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const cacheKey = (c: ProviderConfig) => `${c.provider}:${c.baseUrl ?? ""}:${c.apiKey}`;

/** The request config for `provider` from the settings, or null when it can't be called yet. */
export function providerConfig(s: AiSettings, provider: ProviderId = s.provider): ProviderConfig | null {
  const apiKey = s.keys[provider].trim();
  if (provider === "custom") {
    const baseUrl = normalizeBaseUrl(s.customBaseUrl);
    return baseUrl ? { provider, apiKey, baseUrl } : null;
  }
  return apiKey ? { provider, apiKey } : null;
}

function load(cfg: ProviderConfig) {
  const k = cacheKey(cfg);
  if (cache.has(k)) return;
  cache.set(k, { status: "loading", models: [] });
  emit();
  listModels(cfg)
    .then((models) => {
      cache.set(k, { status: "ok", models });
      // Choose a model when none is saved, or the saved one isn't offered to this key.
      updateAiSettings((cur) => {
        const p = cfg.provider;
        const chosen = cur.models[p];
        if (!models.length || (chosen && models.some((m) => m.id === chosen))) return {};
        // A custom endpoint may not list every model it serves; keep a typed id.
        if (p === "custom" && chosen) return {};
        const preferred = models.find((m) => m.id === PROVIDERS[p].defaultModel) ?? models[0];
        return { models: { ...cur.models, [p]: preferred.id } };
      });
    })
    .catch((e) => cache.set(k, { status: "error", models: [], error: e instanceof Error ? e.message : String(e) }))
    .finally(emit);
}

let version = 0;
listeners.add(() => version++);
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

/** Model lists for every provider that can be called (null when it has no key yet). */
export function useModelLists(): Record<ProviderId, ModelState | null> {
  const s = useAiSettings();
  useSyncExternalStore(subscribe, () => version, () => 0);

  const configs = PROVIDER_IDS.map((p) => [p, providerConfig(s, p)] as const);
  const signature = configs.map(([, c]) => (c ? cacheKey(c) : "")).join("|");

  useEffect(() => {
    // Debounced so typing a key doesn't fire a request per keystroke.
    const t = window.setTimeout(() => {
      for (const [, c] of configs) if (c) load(c);
    }, 500);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `signature` captures every config
  }, [signature]);

  const out = {} as Record<ProviderId, ModelState | null>;
  for (const [p, c] of configs) out[p] = c ? (cache.get(cacheKey(c)) ?? { status: "loading", models: [] }) : null;
  return out;
}

/** Forget a failed list so the next render retries it (e.g. after fixing a key). */
export function retryModelList(s: AiSettings, provider: ProviderId) {
  const c = providerConfig(s, provider);
  if (!c) return;
  cache.delete(cacheKey(c));
  load(c);
}
