"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { Field, Select } from "@/features/tools/core/ui";
import { DELIMITERS, type QuoteStyle } from "../csv/csv-core";
import { readDelimiter } from "./reformat";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const known = (d: string) => DELIMITERS.some((x) => x.value === d);

/**
 * Delimiter dropdown with an optional "Detect" entry and a custom box.
 * `value` "" means detect.
 */
export function DelimiterPicker({
  id,
  label,
  value,
  onChange,
  allowAuto = false,
  allowSame = false,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  allowAuto?: boolean;
  /** Adds a "Same as input" entry, stored as "same". */
  allowSame?: boolean;
}) {
  const t = useT();
  const [custom, setCustom] = useState(!!value && value !== "same" && !known(value));
  const selectValue = custom ? "custom" : value === "" ? "auto" : value;
  const options = [
    ...(allowAuto ? [{ value: "auto", label: msg("Detect") }] : []),
    ...(allowSame ? [{ value: "same", label: msg("Same as input") }] : []),
    ...DELIMITERS.map((d) => ({ value: d.value, label: d.label })),
    { value: "custom", label: msg("Custom…") },
  ];
  return (
    <Field label={label} htmlFor={id}>
      <div className="flex items-center gap-1.5">
        <Select
          id={id}
          value={selectValue}
          onChange={(v) => {
            if (v === "custom") {
              setCustom(true);
              onChange(known(value) || !value || value === "same" ? "~" : value);
            } else {
              setCustom(false);
              onChange(v === "auto" ? "" : v);
            }
          }}
          options={options}
        />
        {custom && (
          <input
            aria-label={t("{label}: custom character", { label: t(label) })}
            value={value === "\t" ? "\\t" : value}
            maxLength={4}
            onChange={(e) => onChange(readDelimiter(e.target.value))}
            className="w-14 shrink-0 rounded-lg border-2 border-ink bg-white px-2 py-2 text-center font-mono text-sm text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-violet"
          />
        )}
      </div>
    </Field>
  );
}

export const QUOTE_OPTIONS: { value: QuoteStyle; label: string }[] = [
  { value: "minimal", label: msg("Only when needed") },
  { value: "all", label: msg("Every cell") },
  { value: "nonnumeric", label: msg("Non-numeric cells") },
];

export function QuotePicker({ id, value, onChange }: { id: string; value: QuoteStyle; onChange: (v: QuoteStyle) => void }) {
  return (
    <Field label={msg("Quotes")} htmlFor={id}>
      <Select id={id} value={value} onChange={onChange} options={QUOTE_OPTIONS} />
    </Field>
  );
}

/** A compact dropdown of checkboxes (column picker). */
export function ColumnPicker({
  columns,
  excluded,
  onChange,
}: {
  columns: string[];
  excluded: Set<string>;
  onChange: (excluded: Set<string>) => void;
}) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);
  const included = columns.filter((c) => !excluded.has(c)).length;
  return (
    <div ref={ref} className="relative min-w-0">
      <span className="mb-1.5 block font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ink-soft">{t("Columns")}</span>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        disabled={!columns.length}
        className="inline-flex items-center gap-2 rounded-lg border-2 border-ink bg-white px-3 py-2 text-sm text-ink disabled:opacity-50"
      >
        {columns.length ? t("{included} of {total}", { included, total: columns.length }) : t("Paste JSON first")}
        <ChevronDown size={14} />
      </button>
      {open && (
        <div className="absolute left-0 top-full z-30 mt-1 w-[min(300px,80vw)] rounded-xl border-2 border-ink bg-white p-2 shadow-chunky">
          <div className="mb-1 flex gap-2 border-b border-ink/15 pb-1.5">
            <button type="button" className="rounded px-2 py-0.5 text-xs font-bold hover:bg-butter-soft" onClick={() => onChange(new Set())}>
              {t("All")}
            </button>
            <button type="button" className="rounded px-2 py-0.5 text-xs font-bold hover:bg-butter-soft" onClick={() => onChange(new Set(columns))}>
              {t("None")}
            </button>
          </div>
          <ul className="kp-scroll max-h-64 space-y-0.5 overflow-auto">
            {columns.map((c, i) => (
              <li key={c}>
                <label htmlFor={`col-pick-${i}`} className="flex cursor-pointer items-center gap-2 rounded px-1.5 py-1 text-sm text-ink hover:bg-cream">
                  <input
                    id={`col-pick-${i}`}
                    type="checkbox"
                    checked={!excluded.has(c)}
                    onChange={(e) => {
                      const next = new Set(excluded);
                      if (e.target.checked) next.delete(c);
                      else next.add(c);
                      onChange(next);
                    }}
                    className="h-4 w-4 accent-violet"
                  />
                  <span className="truncate font-mono text-[12.5px]">{c}</span>
                </label>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

