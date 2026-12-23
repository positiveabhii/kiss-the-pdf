"use client";

import { Chip } from "@/features/tools/kit/ui";
import { useT } from "@/i18n/client";

/** A row of mode chips above a calculator; each mode swaps the field set. */
export function ModeSwitch<T extends string>({ value, onChange, options, label }: { value: T; onChange: (v: T) => void; options: { value: T; label: string }[]; label: string }) {
  const t = useT();
  return (
    <div className="mb-3 flex flex-wrap items-center gap-2" role="group" aria-label={t(label)}>
      <span className="font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ink-soft">{t(label)}</span>
      {options.map((o) => (
        <Chip key={o.value} active={value === o.value} onClick={() => onChange(o.value)}>
          {t(o.label)}
        </Chip>
      ))}
    </div>
  );
}
