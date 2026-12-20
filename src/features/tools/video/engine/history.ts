/**
 * Undo/redo as a bounded stack of immutable snapshots. Consecutive edits with
 * the same `key` (e.g. dragging a slider) merge into one step. Pure.
 */

export interface History<T> {
  past: T[];
  present: T;
  future: T[];
  /** Key of the last edit, for merging. */
  lastKey?: string;
  lastAt?: number;
}

export const HISTORY_LIMIT = 100;
/** Edits with the same key within this many ms merge into one undo step. */
export const MERGE_MS = 800;

export function initHistory<T>(present: T): History<T> {
  return { past: [], present, future: [] };
}

export function commit<T>(h: History<T>, next: T, key?: string, now = Date.now()): History<T> {
  if (next === h.present) return h;
  const merge = key !== undefined && key === h.lastKey && h.lastAt !== undefined && now - h.lastAt < MERGE_MS;
  if (merge) return { ...h, present: next, future: [], lastAt: now };
  const past = [...h.past, h.present];
  if (past.length > HISTORY_LIMIT) past.splice(0, past.length - HISTORY_LIMIT);
  return { past, present: next, future: [], lastKey: key, lastAt: now };
}

export function undo<T>(h: History<T>): History<T> {
  if (!h.past.length) return h;
  const prev = h.past[h.past.length - 1];
  return { past: h.past.slice(0, -1), present: prev, future: [h.present, ...h.future], lastKey: undefined };
}

export function redo<T>(h: History<T>): History<T> {
  if (!h.future.length) return h;
  const [next, ...rest] = h.future;
  return { past: [...h.past, h.present], present: next, future: rest, lastKey: undefined };
}

/** Replaces the present without an undo step (e.g. filling in probed metadata). */
export function replacePresent<T>(h: History<T>, next: T): History<T> {
  return { ...h, present: next };
}
