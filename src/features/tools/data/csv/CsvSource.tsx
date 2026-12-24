"use client";

import Link from "@/i18n/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronDown, FileSpreadsheet, Loader2, Settings2, Sparkles, X } from "lucide-react";
import { Checkbox, Field, Notice, Select } from "@/features/tools/core/ui";
import { FileDropZone } from "@/features/tools/core/FileDropZone";
import { bytes, num } from "@/features/tools/kit/format";
import { Panel } from "@/features/tools/kit/ui";
import { cn } from "@/lib/utils";
import { DELIMITERS, delimiterName } from "./csv-core";
import { loadCsvFile, loadCsvText, type LoadedCsv, type LoadOptions } from "./load";
import { sampleOrdersCsv } from "./sample";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import { rich } from "@/i18n/rich";

/**
 * Where a CSV tool's data comes from: a dropped/picked file, pasted text or
 * the built-in sample. Re-reads the source when import settings change.
 */

type Source = { kind: "file"; file: File } | { kind: "text"; text: string; name: string };

export function useCsvSource() {
  const t = useT();
  const [data, setData] = useState<LoadedCsv | null>(null);
  const [source, setSource] = useState<Source | null>(null);
  const [opts, setOpts] = useState<LoadOptions>({ delimiter: "", header: true, encoding: "auto" });
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const run = useRef(0);

  const load = useCallback(async (src: Source, o: LoadOptions) => {
    const id = ++run.current;
    setLoading(true);
    setProgress(0);
    setError(null);
    try {
      const res = src.kind === "file" ? await loadCsvFile(src.file, o, (p) => id === run.current && setProgress(p), t) : await loadCsvText(src.text, o, src.name);
      if (id !== run.current) return;
      if (!res.headers.length) throw new Error(msg("This file is empty. Check that it is a CSV or TSV file with at least one line."));
      setData(res);
      setSource(src);
    } catch (e) {
      if (id === run.current) setError(e instanceof Error ? e.message : String(e));
    } finally {
      if (id === run.current) setLoading(false);
    }
  }, [t]);

  const openFile = useCallback((file: File) => void load({ kind: "file", file }, opts), [load, opts]);
  const openText = useCallback((text: string, name = "pasted.csv") => void load({ kind: "text", text, name }, opts), [load, opts]);
  const openSample = useCallback(() => void load({ kind: "text", text: sampleOrdersCsv(), name: "sample-orders.csv" }, opts), [load, opts]);
  const updateOptions = useCallback(
    (patch: Partial<LoadOptions>) => {
      const next = { ...opts, ...patch };
      setOpts(next);
      if (source) void load(source, next);
    },
    [opts, source, load]
  );
  const close = useCallback(() => {
    run.current++;
    setData(null);
    setSource(null);
    setError(null);
    setLoading(false);
  }, []);

  return { data, opts, loading, progress, error, openFile, openText, openSample, updateOptions, close, isFile: source?.kind === "file" };
}

export type CsvSourceState = ReturnType<typeof useCsvSource>;

const ACCEPT = ".csv,.tsv,.tab,.txt,.psv,text/csv,text/tab-separated-values,text/plain,application/vnd.ms-excel";

/** The "open a CSV" screen: drop zone, paste box and sample. */
export function CsvOpen({ src, title = msg("Drop a CSV file here"), hint }: { src: CsvSourceState; title?: string; hint?: React.ReactNode }) {
  const t = useT();
  const [text, setText] = useState("");
  return (
    <div className="w-full space-y-3 text-left">
      <div className="grid gap-3 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <div className="min-w-0">
          <FileDropZone
            accept={ACCEPT}
            onFiles={(files) => files[0] && src.openFile(files[0])}
            title={title}
            subtitle={msg("CSV, TSV or TXT · comma, semicolon, tab or pipe detected automatically")}
            formatsLabel={msg("Read on your device · never uploaded")}
            disabled={src.loading}
          />
        </div>
        <Panel
          title={msg("Or paste data")}
          bodyClassName="flex flex-col gap-2"
          actions={
            <button type="button" onClick={src.openSample} className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-bold text-ink hover:bg-butter-soft">
              <Sparkles size={13} /> {t("Try sample data")}
            </button>
          }
        >
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            aria-label={t("Paste CSV or spreadsheet cells")}
            placeholder={t("Paste CSV text, or copy cells from Excel or Google Sheets and paste here.\n\nname,email,city\nAda,ada@example.com,London")}
            spellCheck={false}
            className="kp-scroll min-h-[150px] w-full flex-1 resize-none rounded-lg border-2 border-ink bg-white p-2.5 font-mono text-[12.5px] text-ink placeholder:text-ink-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-violet"
          />
          <button
            type="button"
            disabled={!text.trim() || src.loading}
            onClick={() => src.openText(text)}
            className="inline-flex items-center justify-center gap-2 rounded-xl border-2 border-ink bg-violet px-4 py-2 font-display text-sm font-bold text-white shadow-chunky-sm transition-transform hover:-translate-x-px hover:-translate-y-px active:translate-x-0.5 active:translate-y-0.5 active:shadow-none disabled:cursor-not-allowed disabled:opacity-40"
          >
            {t("Open pasted data")}
          </button>
        </Panel>
      </div>
      {src.loading && <LoadingBar progress={src.progress} />}
      {src.error && <Notice tone="error">{t(src.error)}</Notice>}
      {hint && !src.error && <Notice>{typeof hint === "string" ? t(hint) : hint}</Notice>}
    </div>
  );
}

function LoadingBar({ progress }: { progress: number }) {
  const t = useT();
  return (
    <div className="flex items-center gap-3 rounded-xl border-2 border-ink bg-white px-3 py-2" role="status">
      <Loader2 size={16} className="animate-spin text-violet" aria-hidden="true" />
      <span className="text-xs font-bold text-ink">{progress > 0 ? t("Reading file · {percent}%", { percent: Math.round(progress * 100) }) : t("Reading file…")}</span>
      <span className="h-2 flex-1 overflow-hidden rounded-full border border-ink/30 bg-cream">
        <span className="block h-full bg-violet transition-[width]" style={{ width: `${Math.max(5, progress * 100)}%` }} />
      </span>
    </div>
  );
}

/** A small dropdown built on <details> (closes on outside click and Escape). */
export function Popover({ label, icon, children, align = "left", className }: { label: React.ReactNode; icon?: React.ReactNode; children: React.ReactNode; align?: "left" | "right"; className?: string }) {
  const ref = useRef<HTMLDetailsElement>(null);
  const t = useT();
  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (ref.current?.open && !ref.current.contains(e.target as Node)) ref.current.open = false;
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && ref.current?.open) ref.current.open = false;
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, []);
  return (
    <details ref={ref} className={cn("group relative", className)}>
      <summary className="inline-flex cursor-pointer list-none items-center gap-1.5 rounded-lg border-2 border-ink bg-white px-2.5 py-1 text-xs font-bold text-ink shadow-chunky-sm hover:bg-butter-soft [&::-webkit-details-marker]:hidden">
        {icon}
        {typeof label === "string" ? t(label) : label}
        <ChevronDown size={12} className="transition-transform group-open:rotate-180" aria-hidden="true" />
      </summary>
      <div
        className={cn(
          "absolute z-30 mt-1.5 w-[min(300px,calc(100vw-32px))] rounded-xl border-2 border-ink bg-white p-3 shadow-chunky",
          align === "right" ? "right-0" : "left-0"
        )}
      >
        {children}
      </div>
    </details>
  );
}

const ENCODINGS = [
  { value: "auto", label: msg("Detect automatically") },
  { value: "utf-8", label: "UTF-8" },
  { value: "windows-1252", label: msg("Windows-1252 (Western, Excel)") },
  { value: "iso-8859-1", label: msg("ISO-8859-1 (Latin-1)") },
  { value: "iso-8859-15", label: msg("ISO-8859-15 (Latin-9)") },
  { value: "windows-1250", label: msg("Windows-1250 (Central European)") },
  { value: "windows-1251", label: msg("Windows-1251 (Cyrillic)") },
  { value: "shift_jis", label: msg("Shift_JIS (Japanese)") },
  { value: "gbk", label: msg("GBK (Chinese)") },
  { value: "utf-16le", label: "UTF-16 LE" },
];

/** File name, size, shape and import settings for an opened CSV. */
export function CsvFileBar({ src, rows, cols, children }: { src: CsvSourceState; rows?: number; cols?: number; children?: React.ReactNode }) {
  const t = useT();
  const d = src.data;
  if (!d) return null;
  const detected = delimiterName(d.delimiter);
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2 rounded-xl border-2 border-ink bg-white px-3 py-2 shadow-chunky-sm">
        <FileSpreadsheet size={18} className="shrink-0 text-ink" aria-hidden="true" />
        <div className="min-w-[180px] flex-1">
          <p className="truncate font-display text-sm font-bold text-ink" title={d.fileName}>
            {d.fileName}
          </p>
          <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-ink-muted">
            {t("{rows} rows · {columns} columns", { rows: num(rows ?? d.rows.length, 0), columns: num(cols ?? d.headers.length, 0) })} · {bytes(d.size)} · {t(detected)} · {d.encoding}
          </p>
        </div>
        {children}
        <Popover label={msg("Import")} icon={<Settings2 size={13} />} align="right">
          <div className="space-y-3">
            <Field label={msg("Delimiter")} htmlFor="csv-delim">
              <Select
                id="csv-delim"
                value={src.opts.delimiter ?? ""}
                onChange={(v) => src.updateOptions({ delimiter: v })}
                options={[{ value: "", label: t("Detect (found {delimiter})", { delimiter: t(detected) }) }, ...DELIMITERS.map((x) => ({ value: x.value, label: x.label }))]}
              />
            </Field>
            {src.isFile && (
              <Field label={msg("Encoding")} htmlFor="csv-enc" hint={msg("Change this if accents or symbols look garbled (Ã©, �).")}>
                <Select id="csv-enc" value={src.opts.encoding ?? "auto"} onChange={(v) => src.updateOptions({ encoding: v })} options={ENCODINGS} />
              </Field>
            )}
            <Checkbox id="csv-header" label={msg("First row is the header")} checked={src.opts.header !== false} onChange={(v) => src.updateOptions({ header: v })} />
          </div>
        </Popover>
        <button type="button" onClick={src.close} aria-label={t("Close file and open another")} title={t("Open another file")} className="rounded-md p-1.5 text-ink hover:bg-coral-soft">
          <X size={16} />
        </button>
      </div>
      {src.loading && <LoadingBar progress={src.progress} />}
      {src.error && <Notice tone="error">{t(src.error)}</Notice>}
      {(d.ragged > 0 || d.issues.length > 0) && (
        <Notice tone="warning">
          {d.ragged > 0 && <>{d.ragged === 1 ? t("1 row has a different number of cells than the header; short rows were padded with blanks.") : t("{count} rows have a different number of cells than the header; short rows were padded with blanks.", { count: num(d.ragged, 0) })} </>}
          {d.issues.length > 0 && <>{t("Quote problem near row {row}: {message}", { row: d.issues[0].row, message: t(d.issues[0].message) })} </>}
          {rich(t("Check the import delimiter, or run the file through the <a>CSV Validator</a>."), { a: (c) => <Link className="font-bold underline" href="/csv-validator">{c}</Link> })}
        </Notice>
      )}
    </div>
  );
}
