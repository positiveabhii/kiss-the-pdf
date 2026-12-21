/**
 * Where the reader left off in each book, kept in localStorage on this device.
 * Only the position is stored, never the book: the key is the file's name and
 * size, so the same file opens where it was left.
 */

export type SavedPosition =
  | { kind: "page"; page: number; pages: number; at: number }
  | { kind: "flow"; chapter: number; frac: number; percent: number; label?: string; at: number };

export interface KeyValueStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

const PREFIX = "ktp-book-reader:pos:";
const INDEX = "ktp-book-reader:pos-index";
export const MAX_BOOKS = 60;

export function positionKey(name: string, size: number): string {
  return `${PREFIX}${name}:${size}`;
}

function valid(p: unknown): p is SavedPosition {
  if (!p || typeof p !== "object") return false;
  const o = p as Record<string, unknown>;
  if (o.kind === "page") return Number.isFinite(o.page) && (o.page as number) >= 1 && Number.isFinite(o.pages);
  if (o.kind === "flow") return Number.isInteger(o.chapter) && (o.chapter as number) >= 0 && Number.isFinite(o.frac) && Number.isFinite(o.percent);
  return false;
}

export function loadPosition(store: KeyValueStore | null, key: string): SavedPosition | null {
  if (!store) return null;
  try {
    const raw = store.getItem(key);
    if (!raw) return null;
    const p: unknown = JSON.parse(raw);
    return valid(p) ? p : null;
  } catch {
    return null;
  }
}

/** Save, and forget the oldest books beyond MAX_BOOKS. */
export function savePosition(store: KeyValueStore | null, key: string, pos: SavedPosition): void {
  if (!store) return;
  try {
    store.setItem(key, JSON.stringify(pos));
    let index: string[] = [];
    try {
      const parsed: unknown = JSON.parse(store.getItem(INDEX) ?? "[]");
      if (Array.isArray(parsed)) index = parsed.filter((x): x is string => typeof x === "string");
    } catch {
      index = [];
    }
    index = [key, ...index.filter((k) => k !== key)];
    for (const old of index.slice(MAX_BOOKS)) store.removeItem(old);
    store.setItem(INDEX, JSON.stringify(index.slice(0, MAX_BOOKS)));
  } catch {
    /* storage full or blocked: reading still works */
  }
}

/** Worth offering "continue"? Not for the very start of a book. */
export function worthResuming(p: SavedPosition | null): p is SavedPosition {
  if (!p) return false;
  return p.kind === "page" ? p.page > 1 : p.chapter > 0 || p.frac > 0.02;
}

/** Safe localStorage access (private mode, blocked storage). */
export function browserStore(): KeyValueStore | null {
  try {
    return typeof window !== "undefined" ? window.localStorage : null;
  } catch {
    return null;
  }
}
