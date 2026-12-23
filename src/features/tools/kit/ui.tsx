"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Check, Copy, Download } from "lucide-react";
import { cn } from "@/lib/utils";
import { useT } from "@/i18n/client";

/**
 * Building blocks for the non-PDF tools (design, developer, data, business,
 * utilities, security kit). Same visual language as core/ui.tsx: cream paper,
 * 2px ink outlines, hard shadows. Form inputs (TextInput, NumberInput, Select,
 * Checkbox, RangeInput, ColorInput, Field, Notice) come from core/ui.tsx and
 * SegmentedControl from features/pdf/components/shared.
 *
 * String labels and titles are passed through t(): callers mark their English
 * text with msg() and it shows in the page's language.
 */

/** The tool's outer frame: full width of the editor canvas, left-aligned content. */
export function Workbench({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("w-full space-y-4 text-left", className)}>{children}</div>;
}

/** A titled white card. `actions` sit at the right of the title row. */
export function Panel({
  title,
  actions,
  children,
  className,
  bodyClassName,
}: {
  title?: React.ReactNode;
  actions?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  const t = useT();
  return (
    <section className={cn("flex min-w-0 flex-col overflow-hidden rounded-xl border-2 border-ink bg-white shadow-chunky-sm", className)}>
      {(title || actions) && (
        <header className="flex min-h-[44px] items-center gap-2 border-b-2 border-ink bg-cream px-3 py-1.5">
          {title && <h2 className="min-w-0 flex-1 truncate font-display text-[12px] font-bold uppercase tracking-[0.1em] text-ink">{typeof title === "string" ? t(title) : title}</h2>}
          {actions && <div className="ml-auto flex shrink-0 items-center gap-1.5">{actions}</div>}
        </header>
      )}
      <div className={cn("min-h-0 flex-1 p-3", bodyClassName)}>{children}</div>
    </section>
  );
}

/** Copies `text` (or the result of calling it) to the clipboard and confirms. */
export function CopyButton({
  text,
  label: labelProp,
  className,
  size = "sm",
}: {
  text: string | (() => string);
  label?: string;
  className?: string;
  size?: "sm" | "icon";
}) {
  const t = useT();
  const label = labelProp ? t(labelProp) : t("Copy");
  const [done, setDone] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = useCallback(async () => {
    const value = typeof text === "function" ? text() : text;
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // Older browsers / insecure contexts: fall back to a hidden textarea.
      const ta = document.createElement("textarea");
      ta.value = value;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setDone(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setDone(false), 1400);
  }, [text]);

  const disabled = typeof text === "string" && !text;
  if (size === "icon") {
    return (
      <button
        type="button"
        onClick={copy}
        disabled={disabled}
        aria-label={done ? t("Copied") : label}
        title={label}
        className={cn("rounded-md p-1.5 text-ink transition-colors hover:bg-butter-soft disabled:opacity-40", className)}
      >
        {done ? <Check size={15} /> : <Copy size={15} />}
      </button>
    );
  }
  return (
    <button
      type="button"
      onClick={copy}
      disabled={disabled}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-lg border-2 border-ink bg-white px-2.5 py-1 text-xs font-bold text-ink shadow-chunky-sm transition-transform hover:-translate-x-px hover:-translate-y-px active:translate-x-0.5 active:translate-y-0.5 active:shadow-none disabled:cursor-not-allowed disabled:opacity-40",
        done && "bg-mint",
        className
      )}
    >
      {done ? <Check size={13} /> : <Copy size={13} />}
      {done ? t("Copied") : label}
    </button>
  );
}

/** Saves a Blob, string or bytes as a file. */
export function downloadFile(data: Blob | string | Uint8Array, fileName: string, mime = "text/plain;charset=utf-8") {
  const blob = data instanceof Blob ? data : new Blob([data as BlobPart], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export function DownloadButton({
  data,
  fileName,
  mime,
  label,
  className,
  primary,
}: {
  data: Blob | string | Uint8Array | (() => Blob | string | Uint8Array | Promise<Blob | string | Uint8Array>);
  fileName: string;
  mime?: string;
  label?: string;
  className?: string;
  /** Violet call-to-action style instead of the small outline button. */
  primary?: boolean;
}) {
  const t = useT();
  const [busy, setBusy] = useState(false);
  const empty = typeof data === "string" && !data;
  return (
    <button
      type="button"
      disabled={empty || busy}
      onClick={async () => {
        setBusy(true);
        try {
          const value = typeof data === "function" ? await data() : data;
          downloadFile(value, fileName, mime);
        } finally {
          setBusy(false);
        }
      }}
      className={cn(
        primary
          ? "inline-flex items-center justify-center gap-2 rounded-xl border-2 border-ink bg-violet px-4 py-2 font-display text-sm font-bold text-white shadow-chunky-sm transition-transform hover:-translate-x-px hover:-translate-y-px active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
          : "inline-flex items-center gap-1.5 rounded-lg border-2 border-ink bg-white px-2.5 py-1 text-xs font-bold text-ink shadow-chunky-sm transition-transform hover:-translate-x-px hover:-translate-y-px active:translate-x-0.5 active:translate-y-0.5 active:shadow-none",
        "disabled:cursor-not-allowed disabled:opacity-40",
        className
      )}
    >
      <Download size={primary ? 16 : 13} />
      {label ? t(label) : t("Download")}
    </button>
  );
}

/** Read-only monospaced output with copy (and optional download). */
export function CodeOutput({
  code,
  title,
  fileName,
  mime,
  className,
  wrap = false,
}: {
  code: string;
  title?: string;
  fileName?: string;
  mime?: string;
  className?: string;
  wrap?: boolean;
}) {
  const t = useT();
  return (
    <Panel
      title={title ?? t("Output")}
      className={className}
      bodyClassName="p-0"
      actions={
        <>
          {fileName && <DownloadButton data={code} fileName={fileName} mime={mime} />}
          <CopyButton text={code} />
        </>
      }
    >
      <pre
        className={cn(
          "kp-scroll h-full max-h-[50vh] overflow-auto bg-white p-3 font-mono text-[12.5px] leading-relaxed text-ink",
          wrap ? "whitespace-pre-wrap break-words" : "whitespace-pre"
        )}
      >
        {code || <span className="text-ink-muted">{t("Nothing yet.")}</span>}
      </pre>
    </Panel>
  );
}

/** Big headline result (the number people came for). */
export function ResultHero({ label, value, sub, tone = "bg-butter" }: { label: string; value: React.ReactNode; sub?: React.ReactNode; tone?: string }) {
  const t = useT();
  return (
    <div className={cn("relative overflow-hidden rounded-xl border-2 border-ink p-4 shadow-chunky-sm", tone)}>
      <div className="kp-dot-grid pointer-events-none absolute inset-0" aria-hidden="true" />
      <p className="relative font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-ink">{t(label)}</p>
      <p className="relative mt-1 break-words font-display text-[clamp(1.6rem,4vw,2.6rem)] font-extrabold leading-none tracking-tight text-ink" aria-live="polite">
        {value}
      </p>
      {sub && <p className="relative mt-2 text-sm font-semibold text-ink-soft">{sub}</p>}
    </div>
  );
}

/** A grid of labelled values, each copyable. */
export function StatGrid({
  items,
  columns = 2,
}: {
  items: { label: string; value: string; hint?: string; copy?: boolean }[];
  columns?: 2 | 3 | 4;
}) {
  const t = useT();
  const cols = columns === 4 ? "sm:grid-cols-2 lg:grid-cols-4" : columns === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2";
  return (
    <dl className={cn("grid gap-2", cols)}>
      {items.map((it) => (
        // Only <dt>/<dd> inside each group (valid <dl>); the copy button sits in its own <dd>, pinned top-right.
        <div key={it.label} className={cn("group relative min-w-0 rounded-lg border-2 border-ink bg-white px-3 py-2", it.copy !== false && "pr-11")}>
          <dt className="font-mono text-[10.5px] font-bold uppercase tracking-[0.12em] text-ink-muted">{t(it.label)}</dt>
          <dd className="mt-0.5 break-words [overflow-wrap:anywhere] font-display text-[17px] font-extrabold text-ink">{it.value}</dd>
          {it.hint && <dd className="text-[11px] text-ink-muted">{t(it.hint)}</dd>}
          {it.copy !== false && (
            <dd className="absolute right-2 top-2">
              <CopyButton text={it.value} size="icon" label={t("Copy {label}", { label: t(it.label) })} className="opacity-60 group-hover:opacity-100" />
            </dd>
          )}
        </div>
      ))}
    </dl>
  );
}

/** Horizontal proportion bar with a legend (e.g. principal vs interest). */
export function BreakdownBar({ parts }: { parts: { label: string; value: number; display?: string; tone?: string }[] }) {
  const t = useT();
  const total = parts.reduce((s, p) => s + Math.max(0, p.value), 0) || 1;
  const tones = ["bg-violet", "bg-butter", "bg-mint", "bg-coral", "bg-sky", "bg-pink"];
  return (
    <div className="space-y-2">
      <div className="flex h-5 overflow-hidden rounded-full border-2 border-ink bg-white" role="img" aria-label={parts.map((p) => `${t(p.label)} ${Math.round((p.value / total) * 100)}%`).join(", ")}>
        {parts.map((p, i) => (
          <span key={p.label} className={cn("h-full border-ink [&:not(:last-child)]:border-r-2", p.tone ?? tones[i % tones.length])} style={{ width: `${(Math.max(0, p.value) / total) * 100}%` }} />
        ))}
      </div>
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs font-semibold text-ink">
        {parts.map((p, i) => (
          <li key={p.label} className="flex items-center gap-1.5">
            <span className={cn("h-3 w-3 rounded-sm border-2 border-ink", p.tone ?? tones[i % tones.length])} aria-hidden="true" />
            {t(p.label)} <span className="text-ink-muted">{p.display ?? `${Math.round((p.value / total) * 100)}%`}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Scrollable data table (schedules, parsed rows) with an optional CSV download. */
export function DataTable({
  columns,
  rows,
  caption,
  csvName,
  maxHeight = "45vh",
}: {
  columns: string[];
  rows: (string | number)[][];
  caption?: string;
  csvName?: string;
  maxHeight?: string;
}) {
  const t = useT();
  const csv = () =>
    [columns, ...rows].map((r) => r.map((c) => (/[",\n]/.test(String(c)) ? `"${String(c).replace(/"/g, '""')}"` : String(c))).join(",")).join("\n");
  return (
    <Panel title={caption ? t(caption) : t("{count} rows", { count: rows.length })} bodyClassName="p-0" actions={csvName ? <DownloadButton data={csv} fileName={csvName} mime="text/csv;charset=utf-8" label="CSV" /> : undefined}>
      <div role="region" aria-label={caption ? t(caption) : t("Results table")} tabIndex={0} className="kp-scroll overflow-auto" style={{ maxHeight }}>
        <table className="w-full border-collapse text-left text-[12.5px]">
          <thead className="sticky top-0 z-10 bg-butter-soft">
            <tr>
              {columns.map((c) => (
                <th key={c} scope="col" className="whitespace-nowrap border-b-2 border-ink px-3 py-2 font-display text-[11px] font-bold uppercase tracking-wide text-ink">
                  {t(c)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i} className="border-b border-ink/10 odd:bg-white even:bg-cream/60">
                {r.map((c, j) => (
                  <td key={j} className="whitespace-nowrap px-3 py-1.5 font-mono text-ink">
                    {c}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Panel>
  );
}

/** Small pill toggle row used for tool modes when SegmentedControl is too heavy. */
export function Chip({ active, onClick, children }: { active?: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "rounded-full border-2 border-ink px-3 py-1 text-xs font-bold transition-colors",
        active ? "bg-ink text-white" : "bg-white text-ink hover:bg-butter-soft"
      )}
    >
      {children}
    </button>
  );
}

/** Reads a text file the user picked or dropped. */
export async function readTextFile(file: File): Promise<string> {
  return await file.text();
}
