"use client";

import { useEffect, useState } from "react";
import { FileDown, Loader2 } from "lucide-react";
import { Checkbox, ColorInput, Field, NumberInput, Select, TextInput } from "@/features/tools/core/ui";
import { Panel, downloadFile } from "@/features/tools/kit/ui";
import { bytes as fmtBytes } from "@/features/tools/kit/format";
import { PAGE_SIZES, type PageSize } from "./pdf-layout";
import { DEFAULT_TEXT_PDF, PDF_FONTS, buildTextPdf, type PdfFont, type PdfFooter, type PdfHeader, type TextPdfOptions, type TextPdfResult } from "./text-pdf";
import { TEXT_PDF_STYLES, TEXT_PDF_STYLE_BY_ID, applyTextPdfStyle, matchTextPdfStyle } from "./text-pdf-styles";
import { FontFaces, TemplateDrawer, TemplateGallery, TextPdfThumb } from "./template-ui";
import { InputPanel, Notice, paneHeight, useUndoableText } from "./shell";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const SAMPLE = `Shopping list and notes — week 49

1. Rice, 5 kg
2. Olive oil
3. Coffee beans (medium roast)

Reminder: café meeting on Friday at 10:00 with Zoë and Łukasz.
Prices went up by about 8% compared with last month (€42.50 → €45.90).

This tool wraps long lines automatically, so you can paste a whole article, a log file or a transcript and get a clean, paginated PDF with page numbers.`;

const HEADERS: { value: PdfHeader; label: string }[] = [
  { value: "plain", label: msg("Plain") },
  { value: "rule", label: msg("Bold + rule") },
  { value: "band", label: msg("Colour band") },
  { value: "center", label: msg("Centred") },
];
const FOOTERS: { value: PdfFooter; label: string }[] = [
  { value: "center", label: msg("1 / 3 centred") },
  { value: "page-of", label: msg("Page 1 of 3") },
  { value: "right", label: msg("1 at right") },
  { value: "dash", label: msg("- 1 - centred") },
];
const STYLE_FONTS = [...new Set(TEXT_PDF_STYLES.map((s) => s.options.font))];

const SIZES = (Object.keys(PAGE_SIZES) as PageSize[]).map((k) => ({
  value: k,
  label: PAGE_SIZES[k].label,
}));

/** Turn plain text into a paginated PDF: page size, margins, font, line numbers and page numbers. */
export default function TextToPdf() {
  const t = useT();
  const input = useUndoableText();
  const [o, setO] = useState<TextPdfOptions>(DEFAULT_TEXT_PDF);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<(TextPdfResult & { url: string; key: string }) | null>(null);
  const set = <K extends keyof TextPdfOptions>(k: K, v: TextPdfOptions[K]) => setO((p) => ({ ...p, [k]: v }));
  const key = JSON.stringify([input.text, o]);
  const stale = result && result.key !== key;

  useEffect(
    () => () => {
      if (result) URL.revokeObjectURL(result.url);
    },
    [result]
  );

  const name = `${
    (o.title || "text")
      .replace(/[^\p{L}\p{N}]+/gu, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 60) || "text"
  }.pdf`;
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
  const styleId = matchTextPdfStyle(o);
  return (
    <div className="w-full space-y-3 text-left">
      <TemplateDrawer label={msg("Page styles")} current={styleId ? TEXT_PDF_STYLE_BY_ID[styleId] : undefined} hint={msg("Custom settings")}>
        <FontFaces fonts={STYLE_FONTS} />
        <TemplateGallery
          title={msg("Pick a page style")}
          templates={TEXT_PDF_STYLES}
          selectedId={styleId}
          onSelect={(st) => setO((p) => applyTextPdfStyle(p, st))}
          renderPreview={(st) => <TextPdfThumb style={st} title={o.title.trim() || "Project notes"} />}
          previewClassName="aspect-[4/5]"
          columns="grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6"
        />
      </TemplateDrawer>
      <div className="grid w-full gap-3 lg:grid-cols-2">
        <InputPanel
          value={input.text}
          onChange={input.set}
          sample={SAMPLE}
          canUndo={input.canUndo}
          onUndo={input.undo}
          placeholder={msg("Paste or type the text for your PDF, or open a .txt file…")}
          id="tp-input"
        />
        <Panel title={msg("PDF settings")} className={paneHeight} bodyClassName="kp-scroll overflow-auto space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <Field label={msg("Page size")} htmlFor="tp-size">
              <Select id="tp-size" value={o.size} onChange={(v) => set("size", v)} options={SIZES} />
            </Field>
            <Field label={msg("Font")} htmlFor="tp-font">
              <Select id="tp-font" value={o.font} onChange={(v: PdfFont) => set("font", v)} options={PDF_FONTS} />
            </Field>
            <Field label={msg("Font size (pt)")} htmlFor="tp-fs">
              <NumberInput id="tp-fs" value={o.fontSize} onChange={(v) => set("fontSize", v)} min={6} max={36} step={0.5} />
            </Field>
            <Field label={msg("Margin (mm)")} htmlFor="tp-margin">
              <NumberInput id="tp-margin" value={o.margin} onChange={(v) => set("margin", v)} min={5} max={60} step={1} />
            </Field>
            <Field label={msg("Line spacing")} htmlFor="tp-lh">
              <NumberInput id="tp-lh" value={o.lineHeight} onChange={(v) => set("lineHeight", v)} min={1} max={3} step={0.1} />
            </Field>
            <Field label={msg("Title (header)")} htmlFor="tp-title">
              <TextInput id="tp-title" value={o.title} onChange={(e) => set("title", e.target.value)} placeholder={t("Optional")} />
            </Field>
            <Field label={msg("Title style")} htmlFor="tp-header">
              <Select id="tp-header" value={o.header} onChange={(v) => set("header", v)} options={HEADERS} />
            </Field>
            <Field label={msg("Number style")} htmlFor="tp-footer">
              <Select id="tp-footer" value={o.footer} onChange={(v) => set("footer", v)} options={FOOTERS} />
            </Field>
            <Field label={msg("Accent colour")} htmlFor="tp-accent">
              <ColorInput id="tp-accent" value={o.accent} onChange={(v) => set("accent", v)} />
            </Field>
            <Field label={msg("Paragraph indent")} htmlFor="tp-indent">
              <NumberInput id="tp-indent" value={o.indent} onChange={(v) => set("indent", v)} min={0} max={12} step={1} />
            </Field>
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-2">
            <Checkbox id="tp-land" label={msg("Landscape")} checked={o.landscape} onChange={(v) => set("landscape", v)} />
            <Checkbox id="tp-pn" label={msg("Page numbers")} checked={o.pageNumbers} onChange={(v) => set("pageNumbers", v)} />
            <Checkbox id="tp-ln" label={msg("Line numbers")} checked={o.lineNumbers} onChange={(v) => set("lineNumbers", v)} />
            <Checkbox id="tp-ruled" label={msg("Ruled lines")} checked={o.ruled} onChange={(v) => set("ruled", v)} />
            <Checkbox id="tp-frame" label={msg("Page border")} checked={o.frame} onChange={(v) => set("frame", v)} />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={create}
              disabled={!input.text.trim() || busy}
              className="inline-flex items-center gap-2 rounded-xl border-2 border-ink bg-violet px-4 py-2 font-display text-sm font-bold text-white shadow-chunky-sm transition-transform hover:-translate-x-px hover:-translate-y-px disabled:opacity-40"
            >
              {busy ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <FileDown size={16} aria-hidden="true" />}
              {result && !stale ? t("Download again") : t("Create PDF")}
            </button>
            {result && (
              <span className="text-xs font-semibold text-ink-soft" aria-live="polite">
                {stale ? t("Settings changed: create the PDF again.") : `${result.pages === 1 ? t("1 page") : t("{count} pages", { count: result.pages })} · ${fmtBytes(result.bytes.length)}`}
              </span>
            )}
          </div>
          {error && <Notice tone="error">{t(error)}</Notice>}
          {result && result.replaced > 0 && (
            <Notice tone="warning">
              {result.replaced === 1
                ? t("1 character ({list}) isn\'t in this font and was replaced with “?”.", { list: result.missing.join(" ") })
                : t("{count} characters ({list}) aren\'t in this font and were replaced with “?”.", { count: result.replaced, list: result.missing.join(" ") })}{" "}
              {o.font !== "noto"
                ? t("Switch to Noto Sans for accented and Cyrillic or Greek letters.")
                : t("For Hindi, Chinese, Arabic or emoji, use Markdown to PDF, which prints with your system fonts.")}
            </Notice>
          )}
          {result && !stale && <iframe title={t("PDF preview")} src={result.url} className="h-64 w-full rounded-lg border-2 border-ink bg-white" />}
        </Panel>
      </div>
    </div>
  );
}
