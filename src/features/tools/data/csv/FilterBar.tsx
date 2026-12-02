"use client";

import { Plus, X } from "lucide-react";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { FILTER_OPS, type Filter, type FilterOp } from "./view";

const ctl =
  "min-w-0 rounded-lg border-2 border-ink bg-white px-2 py-1 text-xs text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-violet";

/** Editable list of column filters ("status is Delivered", "total > 100"). */
export function FilterBar({
  headers,
  filters,
  onChange,
  match,
  onMatch,
  error,
}: {
  headers: string[];
  filters: Filter[];
  onChange: (f: Filter[]) => void;
  match: "all" | "any";
  onMatch: (m: "all" | "any") => void;
  error?: string | null;
}) {
  const update = (i: number, patch: Partial<Filter>) => onChange(filters.map((f, j) => (j === i ? { ...f, ...patch } : f)));
  return (
    <div className="space-y-2 rounded-xl border-2 border-ink bg-white p-2.5 shadow-chunky-sm">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ink-soft">Filters</span>
        {filters.length > 1 && (
          <SegmentedControl
            size="sm"
            value={match}
            onChange={onMatch}
            options={[
              { value: "all", label: "Match all" },
              { value: "any", label: "Match any" },
            ]}
          />
        )}
        <button
          type="button"
          onClick={() => onChange([...filters, { col: 0, op: "contains", value: "" }])}
          className="inline-flex items-center gap-1 rounded-lg border-2 border-ink bg-white px-2 py-1 text-xs font-bold text-ink hover:bg-butter-soft"
        >
          <Plus size={12} /> Add filter
        </button>
        {filters.length > 0 && (
          <button type="button" onClick={() => onChange([])} className="text-xs font-bold text-ink-soft underline-offset-2 hover:underline">
            Clear all
          </button>
        )}
      </div>
      {filters.length === 0 && <p className="text-xs text-ink-muted">No filters. Add one to show only the rows you need, then export just those rows.</p>}
      <ul className="kp-scroll max-h-[132px] space-y-1.5 overflow-auto">
        {filters.map((f, i) => {
          const needs = FILTER_OPS.find((o) => o.value === f.op)?.needsValue;
          return (
            <li key={i} className="flex flex-wrap items-center gap-1.5 sm:flex-nowrap">
              <select aria-label={`Filter ${i + 1} column`} value={f.col} onChange={(e) => update(i, { col: Number(e.target.value) })} className={`${ctl} max-w-[200px] flex-1`}>
                {headers.map((h, c) => (
                  <option key={c} value={c}>
                    {h}
                  </option>
                ))}
              </select>
              <select aria-label={`Filter ${i + 1} condition`} value={f.op} onChange={(e) => update(i, { op: e.target.value as FilterOp })} className={`${ctl} w-[140px]`}>
                {FILTER_OPS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
              {needs && (
                <input
                  aria-label={`Filter ${i + 1} value`}
                  value={f.value}
                  onChange={(e) => update(i, { value: e.target.value })}
                  placeholder="Value"
                  className={`${ctl} min-w-[100px] flex-1 font-mono`}
                />
              )}
              <button type="button" aria-label={`Remove filter ${i + 1}`} onClick={() => onChange(filters.filter((_, j) => j !== i))} className="rounded-md p-1 text-ink hover:bg-coral-soft">
                <X size={14} />
              </button>
            </li>
          );
        })}
      </ul>
      {error && <p className="rounded-md bg-coral-soft px-2 py-1 text-xs font-bold text-ink">{error}</p>}
    </div>
  );
}
