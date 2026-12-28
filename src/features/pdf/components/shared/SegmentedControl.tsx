"use client";

import { useT } from "@/i18n/client";

interface SegmentedControlOption<T extends string | number> {
  value: T;
  label: string;
  icon?: React.ReactNode;
}

interface SegmentedControlProps<T extends string | number> {
  options: SegmentedControlOption<T>[];
  value: T;
  onChange: (value: T) => void;
  label?: string;
  size?: "sm" | "md";
}

export function SegmentedControl<T extends string | number>({
  options,
  value,
  onChange,
  label,
  size = "md",
}: SegmentedControlProps<T>) {
  const t = useT();
  const padding = size === "sm" ? "px-2 py-1 text-xs" : "px-3 py-1.5 text-xs";

  return (
    <div>
      {label && (
        <span className="mb-1.5 block font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ink-soft">
          {t(label)}
        </span>
      )}
      <div
        className="inline-flex flex-wrap gap-1 rounded-xl border-2 border-ink bg-white p-1 shadow-chunky-sm"
        role="group"
        aria-label={label ? t(label) : undefined}
      >
        {options.map((option) => {
          const selected = option.value === value;
          return (
            <button
              key={String(option.value)}
              type="button"
              onClick={() => onChange(option.value)}
              aria-pressed={selected}
              className={`inline-flex items-center gap-1.5 ${padding} rounded-lg font-semibold transition-colors ${
                selected
                  ? "bg-ink text-white"
                  : "text-ink-soft hover:bg-butter-soft hover:text-ink"
              }`}
            >
              {option.icon}
              <span className={selected ? "underline decoration-2 underline-offset-2" : undefined}>{t(option.label)}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
