import AsyncStorage from "@react-native-async-storage/async-storage";
import { useSyncExternalStore } from "react";

/**
 * Small on-device preferences: theme, favourite tools, recently used tools.
 * Stored with AsyncStorage on this device only; never synced anywhere.
 */

export type ThemePref = "system" | "light" | "dark";

type Prefs = { theme: ThemePref; favorites: string[]; recent: string[] };

const KEY = "kissthepdf.prefs.v1";
const RECENT_MAX = 12;

let state: Prefs = { theme: "system", favorites: [], recent: [] };
let loaded = false;
const listeners = new Set<() => void>();

function emit() {
  for (const l of listeners) l();
}

function persist() {
  AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => {});
}

export async function loadPrefs(): Promise<void> {
  if (loaded) return;
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (raw) {
      const p = JSON.parse(raw) as Partial<Prefs>;
      state = {
        theme: p.theme === "light" || p.theme === "dark" ? p.theme : "system",
        favorites: Array.isArray(p.favorites) ? p.favorites.filter((x) => typeof x === "string") : [],
        recent: Array.isArray(p.recent) ? p.recent.filter((x) => typeof x === "string").slice(0, RECENT_MAX) : [],
      };
    }
  } catch {
    // Corrupt or unreadable prefs: start fresh rather than crash.
  }
  loaded = true;
  emit();
}

function update(patch: Partial<Prefs>) {
  state = { ...state, ...patch };
  persist();
  emit();
}

export function setTheme(theme: ThemePref) {
  update({ theme });
}

export function toggleFavorite(id: string) {
  update({ favorites: state.favorites.includes(id) ? state.favorites.filter((x) => x !== id) : [id, ...state.favorites] });
}

export function markRecent(id: string) {
  update({ recent: [id, ...state.recent.filter((x) => x !== id)].slice(0, RECENT_MAX) });
}

export function clearRecent() {
  update({ recent: [] });
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function usePrefs(): Prefs {
  return useSyncExternalStore(subscribe, () => state, () => state);
}
