"use client";

import { AlertCircle, Info, AlertTriangle } from "lucide-react";
import { useT } from "@/i18n/client";

/**
 * Small form primitives in the toolkit's visual language: cream paper, 2px
 * ink outlines, hard offset shadows, violet focus and primary actions. Use
 * these instead of hand-styling so every tool looks like one product. For
 * choice-of-few use the `SegmentedControl` from features/pdf/components/shared.
 *
 * Text props (title, label, hint, option labels) are passed through t(), so a
 * caller can mark its English strings with msg() and they show translated.
 */

export function OptionsPanel({ children, title }: { children: React.ReactNode; title?: string }) {
  const t = useT();
  return (
    <div className="space-y-4 rounded-xl border-2 border-ink bg-white p-4 shadow-chunky-sm">
      {title && <h3 className="font-display text-[12px] font-bold uppercase tracking-[0.1em] text-ink">{t(title)}</h3>}
      {children}
    </div>
  );
}

export function Field({
  label,
  hint,
  htmlFor,
  children,
}: {
  label: string;
  hint?: string;
  htmlFor?: string;
  children: React.ReactNode;
}) {
  const t = useT();
  return (
    <div className="min-w-0 space-y-1.5">
      <label htmlFor={htmlFor} className="block font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ink-soft">
        {t(label)}
      </label>
      {children}
      {hint && <p className="text-[11px] text-ink-muted">{t(hint)}</p>}
    </div>
  );
}

const inputClass =
  "w-full rounded-lg border-2 border-ink bg-white px-3 py-2 text-sm text-ink placeholder:text-ink-muted transition-shadow focus:outline-none focus-visible:ring-2 focus-visible:ring-violet focus-visible:ring-offset-1 disabled:opacity-50";

export function TextInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input type="text" {...props} className={`${inputClass} ${props.className ?? ""}`} />;
}

export function TextArea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={`${inputClass} min-h-[80px] ${props.className ?? ""}`} />;
}

export function NumberInput({
  value,
  onChange,
  min,
  max,
  step,
  id,
  suffix,
  disabled,
}: {
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  step?: number;
  id?: string;
  suffix?: string;
  disabled?: boolean;
}) {
  return (
    <div className="flex items-center gap-2">
      <input
        id={id}
        type="number"
        inputMode="decimal"
        value={Number.isFinite(value) ? value : ""}
        min={min}
        max={max}
        step={step}
        disabled={disabled}
        onChange={(e) => {
          const v = parseFloat(e.target.value);
          if (!Number.isNaN(v)) onChange(v);
        }}
        className={`${inputClass} max-w-[140px] font-mono`}
      />
      {suffix && <span className="text-xs font-semibold text-ink-muted">{suffix}</span>}
    </div>
  );
}

export function Select<T extends string>({
  value,
  onChange,
  options,
  id,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string }[];
  id?: string;
}) {
  const t = useT();
  return (
    <select id={id} value={value} onChange={(e) => onChange(e.target.value as T)} className={`${inputClass} max-w-xs cursor-pointer`}>
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {t(o.label)}
        </option>
      ))}
    </select>
  );
}

export function ColorInput({
  value,
  onChange,
  id,
}: {
  value: string;
  onChange: (v: string) => void;
  id?: string;
}) {
  return (
    <div className="flex items-center gap-2">
      <input
        id={id}
        type="color"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-9 w-12 cursor-pointer rounded-lg border-2 border-ink bg-white p-0.5"
      />
      <span className="font-mono text-xs text-ink-muted">{value}</span>
    </div>
  );
}

export function Checkbox({
  checked,
  onChange,
  label,
  id,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  id?: string;
}) {
  const t = useT();
  return (
    <label htmlFor={id} className="inline-flex cursor-pointer items-center gap-2 text-sm text-ink">
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-4 w-4 cursor-pointer rounded border-2 border-ink accent-violet"
      />
      {t(label)}
    </label>
  );
}

export function RangeInput({
  value,
  onChange,
  min,
  max,
  step = 1,
  id,
  format,
}: {
  value: number;
  onChange: (v: number) => void;
  min: number;
  max: number;
  step?: number;
  id?: string;
  format?: (v: number) => string;
}) {
  return (
    <div className="flex items-center gap-3">
      <input
        id={id}
        type="range"
        value={value}
        min={min}
        max={max}
        step={step}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="flex-1 accent-violet"
      />
      <span className="w-14 rounded-md border-2 border-ink bg-white py-0.5 text-center font-mono text-xs font-semibold text-ink">
        {format ? format(value) : value}
      </span>
    </div>
  );
}

type NoticeTone = "info" | "warning" | "error";

export function Notice({ tone = "info", children }: { tone?: NoticeTone; children: React.ReactNode }) {
  const styles: Record<NoticeTone, string> = {
    info: "bg-sky-soft",
    warning: "bg-butter-soft",
    error: "bg-coral-soft",
  };
  const Icon = tone === "error" ? AlertCircle : tone === "warning" ? AlertTriangle : Info;
  return (
    <div className={`flex items-start gap-2 rounded-lg border-2 border-ink p-3 text-xs text-ink ${styles[tone]}`} role={tone === "error" ? "alert" : undefined}>
      <Icon size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
      <div className="min-w-0">{children}</div>
    </div>
  );
}

export function PrimaryButton({
  children,
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      {...rest}
      className={`inline-flex w-full items-center justify-center gap-2 rounded-full border-2 border-ink bg-violet px-5 py-3 font-display text-[15px] font-bold text-white shadow-chunky transition-[transform,box-shadow,background-color] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-violet-deep hover:shadow-chunky-lg active:translate-x-1 active:translate-y-1 active:shadow-none focus:outline-none focus-visible:ring-4 focus-visible:ring-lilac disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:translate-x-0 disabled:hover:translate-y-0 disabled:hover:shadow-chunky ${rest.className ?? ""}`}
    >
      {children}
    </button>
  );
}

export function SecondaryButton({
  children,
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      {...rest}
      className={`inline-flex items-center justify-center gap-1.5 rounded-full border-2 border-ink bg-white px-3.5 py-1.5 text-xs font-bold text-ink shadow-chunky-sm transition-transform hover:-translate-x-px hover:-translate-y-px active:translate-x-0.5 active:translate-y-0.5 active:shadow-none focus:outline-none focus-visible:ring-2 focus-visible:ring-violet disabled:cursor-not-allowed disabled:opacity-40 ${rest.className ?? ""}`}
    >
      {children}
    </button>
  );
}
