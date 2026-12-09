"use client";

import { Plus, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Row } from "./request-form";

let nextId = 1;
/** A new editable row with a unique id. */
export function newRow(key = "", value = "", extra: Partial<Row> = {}): Row {
  return { id: nextId++, key, value, ...extra };
}

const cell =
  "w-full min-w-0 rounded-md border-2 border-ink bg-white px-2 py-1 font-mono text-[12.5px] text-ink placeholder:text-ink-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-violet";

/**
 * Editable key/value list (query params, headers, form fields). Rows can be
 * switched off without deleting them, and optionally marked as files.
 */
export function KeyValueRows({
  rows,
  onChange,
  keyLabel = "Key",
  valueLabel = "Value",
  addLabel = "Add row",
  idPrefix,
  toggle = true,
  fileToggle = false,
  keyPlaceholder,
  valuePlaceholder,
}: {
  rows: Row[];
  onChange: (rows: Row[]) => void;
  keyLabel?: string;
  valueLabel?: string;
  addLabel?: string;
  idPrefix: string;
  toggle?: boolean;
  fileToggle?: boolean;
  keyPlaceholder?: string;
  valuePlaceholder?: string;
}) {
  const update = (id: number, patch: Partial<Row>) => onChange(rows.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  return (
    <div className="space-y-1.5">
      {rows.map((r, i) => (
        <div key={r.id} className={cn("flex items-center gap-1.5", r.enabled === false && "opacity-50")}>
          {toggle && (
            <input
              type="checkbox"
              checked={r.enabled !== false}
              onChange={(e) => update(r.id, { enabled: e.target.checked })}
              aria-label={`Include row ${i + 1}`}
              className="h-4 w-4 shrink-0 cursor-pointer accent-violet"
            />
          )}
          <input
            id={`${idPrefix}-k-${r.id}`}
            value={r.key}
            onChange={(e) => update(r.id, { key: e.target.value })}
            placeholder={keyPlaceholder ?? keyLabel}
            aria-label={`${keyLabel} ${i + 1}`}
            spellCheck={false}
            className={cn(cell, "flex-[0.8]")}
          />
          <input
            value={r.value}
            onChange={(e) => update(r.id, { value: e.target.value })}
            placeholder={r.file ? "path/to/file.png" : (valuePlaceholder ?? valueLabel)}
            aria-label={`${valueLabel} ${i + 1}`}
            spellCheck={false}
            className={cn(cell, "flex-1")}
          />
          {fileToggle && (
            <label className="inline-flex shrink-0 cursor-pointer items-center gap-1 text-[11px] font-bold text-ink-soft">
              <input type="checkbox" checked={!!r.file} onChange={(e) => update(r.id, { file: e.target.checked })} className="h-3.5 w-3.5 accent-violet" />
              File
            </label>
          )}
          <button
            type="button"
            onClick={() => onChange(rows.filter((x) => x.id !== r.id))}
            aria-label={`Remove row ${i + 1}`}
            className="shrink-0 rounded-md p-1 text-ink hover:bg-coral-soft"
          >
            <X size={14} />
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() => onChange([...rows, newRow()])}
        className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-xs font-bold text-ink hover:bg-butter-soft"
      >
        <Plus size={13} /> {addLabel}
      </button>
    </div>
  );
}
