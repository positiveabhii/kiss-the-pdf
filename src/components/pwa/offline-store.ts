"use client";

import { useSyncExternalStore } from "react";
import type { ToolIndex } from "@/config/tool-index";
import { msg } from "@/i18n/msg";

/**
 * "Make all tools available offline": asks the service worker to cache every
 * tool page plus every static file of the current build (tool code, fonts,
 * the pdf.js worker, the engines in /vendor). State lives outside React so
 * progress survives moving between pages.
 */

export interface OfflineSaveState {
  phase: "idle" | "running" | "done";
  done: number;
  total: number;
  /** URLs that could not be saved in the last run. */
  failed: string[];
  /** Set when the run could not start at all. */
  error: string | null;
  /** When everything was last saved without failures (epoch ms). */
  savedAt: number | null;
}

interface PrecacheReply {
  ok: boolean;
  assets?: string[];
}

const STORAGE_KEY = "ktp-offline-saved-at";
const CONCURRENCY = 6;
const ITEM_TIMEOUT_MS = 60_000;

const IDLE: OfflineSaveState = { phase: "idle", done: 0, total: 0, failed: [], error: null, savedAt: null };

let state = IDLE;
let storageRead = false;
const listeners = new Set<() => void>();

function update(patch: Partial<OfflineSaveState>) {
  state = { ...state, ...patch };
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): OfflineSaveState {
  if (!storageRead) {
    storageRead = true;
    try {
      const at = Number(window.localStorage.getItem(STORAGE_KEY));
      if (Number.isFinite(at) && at > 0) state = { ...state, savedAt: at };
    } catch {
      // Storage blocked: the saved date just isn't remembered.
    }
  }
  return state;
}

export function useOfflineSave(): OfflineSaveState {
  return useSyncExternalStore(subscribe, getSnapshot, () => IDLE);
}

/** True in production builds on browsers with service workers; false on the server and during hydration. */
export function useOfflineSupported(): boolean {
  return useSyncExternalStore(
    () => () => {},
    () => process.env.NODE_ENV === "production" && "serviceWorker" in navigator,
    () => false
  );
}

function pageUrls(index: ToolIndex): string[] {
  return ["/tools", "/", ...index.tools.map((t) => t.href), ...index.variantPaths];
}

async function staticAssets(): Promise<string[]> {
  try {
    const response = await fetch("/precache-manifest.json", { cache: "no-store" });
    if (!response.ok) return [];
    const data = (await response.json()) as { assets?: unknown };
    return Array.isArray(data.assets) ? data.assets.filter((a): a is string => typeof a === "string") : [];
  } catch {
    return [];
  }
}

/** Fallback when the asset list is empty: loading each tool makes the browser fetch (and the worker cache) its code. */
async function warmToolCode(index: ToolIndex) {
  const { toolLoaders } = await import("@/features/tools/registry");
  const local = index.tools.map((t) => toolLoaders[t.id]);
  await Promise.all(local.map((load) => load?.().catch(() => undefined)));
}

function precache(worker: ServiceWorker, url: string): Promise<PrecacheReply> {
  return new Promise((resolve) => {
    const channel = new MessageChannel();
    const timer = window.setTimeout(() => resolve({ ok: false }), ITEM_TIMEOUT_MS);
    channel.port1.onmessage = (event: MessageEvent<PrecacheReply>) => {
      window.clearTimeout(timer);
      resolve(event.data);
    };
    worker.postMessage({ type: "PRECACHE", url, refresh: true }, [channel.port2]);
  });
}

/** `index` comes from useToolIndex() in the calling component. */
export async function saveAllForOffline(index: ToolIndex): Promise<void> {
  if (state.phase === "running") return;
  update({ phase: "running", done: 0, total: 0, failed: [], error: null });

  try {
    const registration = await navigator.serviceWorker.ready;
    const worker = registration.active;
    if (!worker) throw new Error("The offline service isn't active yet. Reload the page and try again.");

    const seen = new Set<string>();
    const queue: string[] = [];
    const add = (url: string) => {
      if (seen.has(url)) return;
      seen.add(url);
      queue.push(url);
    };

    const assets = await staticAssets();
    pageUrls(index).forEach(add);
    assets.forEach(add);
    if (assets.length === 0) await warmToolCode(index);

    const failed: string[] = [];
    let done = 0;
    update({ total: seen.size });

    const run = async () => {
      for (let url = queue.shift(); url !== undefined; url = queue.shift()) {
        const reply = await precache(worker, url);
        // Pages report the hashed files they reference; queue any not listed yet.
        if (reply.ok) reply.assets?.forEach(add);
        else failed.push(url);
        done += 1;
        update({ done, total: seen.size, failed: [...failed] });
      }
    };
    do {
      await Promise.all(Array.from({ length: CONCURRENCY }, run));
    } while (queue.length > 0);

    let savedAt = state.savedAt;
    if (failed.length === 0) {
      savedAt = Date.now();
      try {
        window.localStorage.setItem(STORAGE_KEY, String(savedAt));
      } catch {
        // Not remembered across visits; the files are still saved.
      }
    }
    update({ phase: "done", savedAt });
  } catch (e) {
    const offline = typeof navigator !== "undefined" && !navigator.onLine;
    update({
      phase: "done",
      error: offline ? msg("You're offline. Connect to the internet to save the tools.") : e instanceof Error ? e.message : msg("Couldn't save the tools for offline use."),
    });
  }
}
