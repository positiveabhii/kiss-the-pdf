"use client";

import { useEffect, useState } from "react";
import { FileDown, Loader2 } from "lucide-react";
import { Checkbox, Field, NumberInput, Select, TextInput } from "@/features/tools/core/ui";
import { Panel, downloadFile } from "@/features/tools/kit/ui";
import { bytes as fmtBytes } from "@/features/tools/kit/format";
import { PAGE_SIZES, type PageSize } from "./pdf-layout";
import { DEFAULT_TEXT_PDF, PDF_FONTS, buildTextPdf, type PdfFont, type TextPdfOptions, type TextPdfResult } from "./text-pdf";
import { InputPanel, Notice, paneHeight, useUndoableText } from "./shell";

const SAMPLE = `Shopping list and notes — week 49

1. Rice, 5 kg
2. Olive oil
3. Coffee beans (medium roast)

Reminder: café meeting on Friday at 10:00 with Zoë and Łukasz.
Prices went up by about 8% compared with last month (€42.50 → €45.90).

This tool wraps long lines automatically, so you can paste a whole article, a log file or a transcript and get a clean, paginated PDF with page numbers.`;

const SIZES = (Object.keys(PAGE_SIZES) as PageSize[]).map((k) => ({ value: k, label: PAGE_SIZES[k].label }));

/** Turn plain text into a paginated PDF: page size, margins, font, line numbers and page numbers. */
export default function TextToPdf() {
  const input = useUndoableText();
  const [o, setO] = useState<TextPdfOptions>(DEFAULT_TEXT_PDF);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<(TextPdfResult & { url: string; key: string }) | null>(null);
  const set = <K extends keyof TextPdfOptions>(k: K, v: TextPdfOptions[K]) => setO((p) => ({ ...p, [k]: v }));
  const key = JSON.stringify([input.text, o]);
  const stale = result && result.key !== key;

  useEffect(() => () => {
    if (result) URL.revokeObjectURL(result.url);
  }, [result]);

  const name = `${(o.title || "text").replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "").slice(0, 60) || "text"}.pdf`;
  const create = async () => {
    if (result && !stale) {
      downloadFile(result.bytes, name, "application/pdf");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const r = await buildTextPdf(input.text, o);
      const url = URL.createObjectURL(new Blob([r.bytes as BlobPart], { type: "application/pdf" }));
      setResult({ ...r, url, key });
      downloadFile(r.bytes, name, "application/pdf");
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="grid w-full gap-3 text-left lg:grid-cols-2">
      <InputPanel value={input.text} onChange={input.set} sample={SAMPLE} canUndo={input.canUndo} onUndo={input.undo} placeholder="Paste or type the text for your PDF, or open a .txt file…" id="tp-input" />
      <Panel title="PDF settings" className={paneHeight} bodyClassName="kp-scroll overflow-auto space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <Field label="Page size" htmlFor="tp-size">
            <Select id="tp-size" value={o.size} onChange={(v) => set("size", v)} options={SIZES} />
          </Field>
          <Field label="Font" htmlFor="tp-font">
            <Select id="tp-font" value={o.font} onChange={(v: PdfFont) => set("font", v)} options={PDF_FONTS} />
          </Field>
          <Field label="Font size (pt)" htmlFor="tp-fs">
            <NumberInput id="tp-fs" value={o.fontSize} onChange={(v) => set("fontSize", v)} min={6} max={36} step={0.5} />
          </Field>
          <Field label="Margin (mm)" htmlFor="tp-margin">
            <NumberInput id="tp-margin" value={o.margin} onChange={(v) => set("margin", v)} min={5} max={60} step={1} />
          </Field>
          <Field label="Line spacing" htmlFor="tp-lh">
            <NumberInput id="tp-lh" value={o.lineHeight} onChange={(v) => set("lineHeight", v)} min={1} max={3} step={0.1} />
          </Field>
          <Field label="Title (header)" htmlFor="tp-title">
            <TextInput id="tp-title" value={o.title} onChange={(e) => set("title", e.target.value)} placeholder="Optional" />
          </Field>
        </div>
        <div className="flex flex-wrap gap-x-4 gap-y-2">
          <Checkbox id="tp-land" label="Landscape" checked={o.landscape} onChange={(v) => set("landscape", v)} />
          <Checkbox id="tp-pn" label="Page numbers" checked={o.pageNumbers} onChange={(v) => set("pageNumbers", v)} />
          <Checkbox id="tp-ln" label="Line numbers" checked={o.lineNumbers} onChange={(v) => set("lineNumbers", v)} />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={create}
            disabled={!input.text.trim() || busy}
            className="inline-flex items-center gap-2 rounded-xl border-2 border-ink bg-violet px-4 py-2 font-display text-sm font-bold text-white shadow-chunky-sm transition-transform hover:-translate-x-px hover:-translate-y-px disabled:opacity-40"
          >
            {busy ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <FileDown size={16} aria-hidden="true" />}
            {result && !stale ? "Download again" : "Create PDF"}
          </button>
          {result && (
            <span className="text-xs font-semibold text-ink-soft" aria-live="polite">
              {stale ? "Settings changed: create the PDF again." : `${result.pages} page${result.pages === 1 ? "" : "s"} · ${fmtBytes(result.bytes.length)}`}
            </span>
          )}
        </div>
        {error && <Notice tone="error">{error}</Notice>}
        {result && result.replaced > 0 && (
          <Notice tone="warning">
            {result.replaced} character{result.replaced === 1 ? "" : "s"} ({result.missing.join(" ")}) aren&apos;t in this font and were replaced with “?”.{" "}
            {o.font !== "noto" ? "Switch to Noto Sans for accented and Cyrillic or Greek letters." : "For Hindi, Chinese, Arabic or emoji, use Markdown to PDF, which prints with your system fonts."}
          </Notice>
        )}
        {result && !stale && <iframe title="PDF preview" src={result.url} className="h-64 w-full rounded-lg border-2 border-ink bg-white" />}
      </Panel>
    </div>
  );
}
