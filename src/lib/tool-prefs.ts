"use client";

import { useSyncExternalStore } from "react";

/**
 * Recently opened and favourite tools, kept in this browser only
 * (localStorage). Only tool ids are stored: never files or file names.
 */

const RECENT_KEY = "kp-recent-tools";
const FAV_KEY = "kp-favorite-tools";
const MAX_RECENT = 8;

type Prefs = { recent: string[]; favorites: string[] };
const EMPTY: Prefs = { recent: [], favorites: [] };

function read(key: string): string[] {
  try {
    const v = JSON.parse(window.localStorage.getItem(key) ?? "[]");
    return Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}
function write(key: string, value: string[]) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage blocked: prefs just won't persist */
  }
}

let state: Prefs | null = null;
const listeners = new Set<() => void>();
const get = () => (state ??= typeof window === "undefined" ? EMPTY : { recent: read(RECENT_KEY), favorites: read(FAV_KEY) });
const set = (next: Prefs) => {
  state = next;
  write(RECENT_KEY, next.recent);
  write(FAV_KEY, next.favorites);
  listeners.forEach((l) => l());
};

export function recordRecentTool(id: string) {
  const cur = get();
  if (cur.recent[0] === id) return;
  set({ ...cur, recent: [id, ...cur.recent.filter((x) => x !== id)].slice(0, MAX_RECENT) });
}

export function toggleFavoriteTool(id: string) {
  const cur = get();
  set({ ...cur, favorites: cur.favorites.includes(id) ? cur.favorites.filter((x) => x !== id) : [id, ...cur.favorites] });
}

export function clearRecentTools() {
  set({ ...get(), recent: [] });
}

export function useToolPrefs(): Prefs {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    get,
    () => EMPTY
  );
}
