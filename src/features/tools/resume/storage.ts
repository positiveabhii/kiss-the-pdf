import { normalizeResume, type Resume } from "./model";
import { msg } from "@/i18n/msg";

/**
 * Saved resumes live in this browser's localStorage only. Nothing is uploaded.
 */

export type Saved = { id: string; name: string; updatedAt: number; data: Resume };
export type Store = { current: string; items: Saved[] };

const KEY = "kp-resume-maker:v1";

export function savedLabel(r: Resume): string {
  return [r.contact.name.trim() || msg("Untitled resume"), r.contact.title.trim().split("·")[0].trim()].filter(Boolean).join(" · ");
}

export function loadStore(): Store {
  try {
    const raw = typeof localStorage !== "undefined" ? localStorage.getItem(KEY) : null;
    if (!raw) return { current: "", items: [] };
    const o = JSON.parse(raw) as { current?: unknown; items?: unknown };
    const items: Saved[] = (Array.isArray(o.items) ? o.items : []).flatMap((it): Saved[] => {
      try {
        const x = it as Saved;
        return [{ id: String(x.id), name: String(x.name ?? ""), updatedAt: Number(x.updatedAt) || 0, data: normalizeResume(x.data) }];
      } catch {
        return [];
      }
    });
    const current = typeof o.current === "string" && items.some((i) => i.id === o.current) ? o.current : (items[0]?.id ?? "");
    return { current, items };
  } catch {
    return { current: "", items: [] };
  }
}

/** Writes the store; returns an error message when the browser refuses (full or blocked). */
export function writeStore(s: Store): string | null {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
    return null;
  } catch (e) {
    const full = e instanceof DOMException && (e.name === "QuotaExceededError" || e.code === 22);
    return full ? msg("This browser's storage is full, so the latest changes weren't saved. Remove the photo or delete an old resume, or save a JSON copy.") : msg("This browser blocks local storage (private mode?), so changes aren't saved. Download a JSON copy to keep your work.");
  }
}

export function upsert(s: Store, id: string, data: Resume): Store {
  const item: Saved = { id, name: savedLabel(data), updatedAt: Date.now(), data };
  const exists = s.items.some((i) => i.id === id);
  return { current: id, items: exists ? s.items.map((i) => (i.id === id ? item : i)) : [item, ...s.items] };
}

export function remove(s: Store, id: string): Store {
  const items = s.items.filter((i) => i.id !== id);
  return { current: s.current === id ? (items[0]?.id ?? "") : s.current, items };
}
