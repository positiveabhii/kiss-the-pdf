"use client";

import { useCallback, useState } from "react";
import type { Table } from "./csv-core";
import { msg } from "@/i18n/msg";

/**
 * Undo/redo over immutable table snapshots. Operations share untouched rows,
 * so keeping a few dozen steps costs little memory even for large files.
 */
const LIMIT = 40;

type State = { past: { table: Table; label: string }[]; present: Table | null; label: string; future: { table: Table; label: string }[] };

export function useTableHistory() {
  const [s, setS] = useState<State>({ past: [], present: null, label: "", future: [] });

  const reset = useCallback((table: Table | null) => setS({ past: [], present: table, label: msg("Opened file"), future: [] }), []);

  const commit = useCallback(
    (table: Table, label: string) =>
      setS((cur) =>
        cur.present && table !== cur.present
          ? { past: [...cur.past, { table: cur.present, label: cur.label }].slice(-LIMIT), present: table, label, future: [] }
          : cur
      ),
    []
  );

  const undo = useCallback(
    () =>
      setS((cur) => {
        const prev = cur.past[cur.past.length - 1];
        if (!prev || !cur.present) return cur;
        return { past: cur.past.slice(0, -1), present: prev.table, label: prev.label, future: [{ table: cur.present, label: cur.label }, ...cur.future] };
      }),
    []
  );

  const redo = useCallback(
    () =>
      setS((cur) => {
        const next = cur.future[0];
        if (!next || !cur.present) return cur;
        return { past: [...cur.past, { table: cur.present, label: cur.label }], present: next.table, label: next.label, future: cur.future.slice(1) };
      }),
    []
  );

  return {
    table: s.present,
    reset,
    commit,
    undo,
    redo,
    canUndo: s.past.length > 0,
    canRedo: s.future.length > 0,
    /** What the next undo would revert. */
    undoLabel: s.past.length ? s.label : "",
    redoLabel: s.future[0]?.label ?? "",
    steps: s.past.length,
  };
}
