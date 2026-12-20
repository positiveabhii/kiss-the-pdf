/**
 * Undo/redo as a stack of immutable snapshots. `push` with the same
 * `coalesce` key as the previous push replaces the top instead of adding a
 * step, so a drag or a slider makes one undo step, not hundreds.
 */
export interface History<T> {
  past: T[];
  present: T;
  future: T[];
  /** Key of the last push, for coalescing. */
  lastKey?: string;
  /** Short description of each past step (for "Undo split" tooltips). */
  labels: string[];
}

export const HISTORY_LIMIT = 200;

export function createHistory<T>(present: T): History<T> {
  return { past: [], present, future: [], labels: [] };
}

export function push<T>(h: History<T>, next: T, label = "Edit", coalesce?: string): History<T> {
  if (next === h.present) return h;
  if (coalesce && h.lastKey === coalesce && h.past.length > 0) {
    return { ...h, present: next, future: [] };
  }
  const past = [...h.past, h.present];
  const labels = [...h.labels, label];
  while (past.length > HISTORY_LIMIT) {
    past.shift();
    labels.shift();
  }
  return { past, present: next, future: [], lastKey: coalesce, labels };
}

export const canUndo = <T>(h: History<T>) => h.past.length > 0;
export const canRedo = <T>(h: History<T>) => h.future.length > 0;

export function undo<T>(h: History<T>): History<T> {
  if (!canUndo(h)) return h;
  return {
    past: h.past.slice(0, -1),
    present: h.past[h.past.length - 1],
    future: [h.present, ...h.future],
    labels: h.labels.slice(0, -1),
    lastKey: undefined,
  };
}

export function redo<T>(h: History<T>): History<T> {
  if (!canRedo(h)) return h;
  return {
    past: [...h.past, h.present],
    present: h.future[0],
    future: h.future.slice(1),
    labels: [...h.labels, "Redo"],
    lastKey: undefined,
  };
}

/** Ends coalescing (call on pointer up) so the next change is its own step. */
export function seal<T>(h: History<T>): History<T> {
  return h.lastKey ? { ...h, lastKey: undefined } : h;
}
