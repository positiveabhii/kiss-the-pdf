"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { FileText, LayoutTemplate, Loader2 } from "lucide-react";

import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { inferTableTypes, swapExt } from "@/features/tools/data/csv/csv-core";
import { CsvFileBar, CsvOpen, useCsvSource } from "@/features/tools/data/csv/CsvSource";
import { num } from "@/features/tools/kit/format";
import { TemplateGallery } from "@/features/tools/kit/templates/TemplateGallery";
import { downloadFile, Panel } from "@/features/tools/kit/ui";
import { cn } from "@/lib/utils";
import { openPdfJs, releaseCanvas, renderPageToCanvas } from "../core/pdfjs";
import { Checkbox, Field, Notice, PrimaryButton, Select, TextInput } from "../core/ui";
import { buildCsvPdf, MAX_PDF_ROWS, PAGE_SIZES_PT, type CsvPdfOptions, type CsvPdfResult, type PageSizeKey } from "./ops/csv-pdf";
import { DEFAULT_REPORT_TEMPLATE, REPORT_TEMPLATES, type ReportTemplate } from "./templates/csv-report-templates";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import type { Translate } from "@/i18n/format";

const PREVIEW_ROWS = 80;
const rowCountText = (t: Translate, n: number) => (n === 1 ? t("1 row") : t("{count} rows", { count: n }));
const columnCountText = (t: Translate, n: number) => (n === 1 ? t("1 column") : t("{count} columns", { count: n }));

/** A small drawing of a report style: title, header row and striped rows in its colours. */
function StyleThumb({ template }: { template: ReportTemplate }) {
  const s = template.style;
  const font = s.font === "times" ? "Georgia, 'Times New Roman', serif" : s.font === "courier" ? "'Courier New', monospace" : "system-ui, sans-serif";
  const line = s.borders === "none" ? "transparent" : s.rule;
  return (
    <div className="flex h-full w-full flex-col gap-[3px] p-2" style={{ background: s.paper, fontFamily: font }} aria-hidden="true">
      <div className={cn("-mx-2 -mt-2 px-2 pt-2", s.band ? "pb-1.5" : "")} style={{ background: s.band ? s.headBg : "transparent" }}>
        <div className="h-[6px] w-1/2 rounded-sm" style={{ background: s.band ? s.headInk : s.titleColor, marginLeft: s.titleAlign === "center" ? "25%" : 0 }} />
        <div className="mt-[3px] h-[3px] w-1/3 rounded-sm opacity-60" style={{ background: s.band ? s.headInk : s.muted, marginLeft: s.titleAlign === "center" ? "33%" : 0 }} />
      </div>
      {s.accent && !s.band && <div className="h-px w-full" style={{ background: s.accent }} />}
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden" style={{ border: s.borders === "grid" || s.borders === "outer" ? `1px solid ${line}` : undefined }}>
        <div className="flex h-[10px] shrink-0 items-center gap-1 px-1" style={{ background: s.headBg, borderBottom: s.headBg.toLowerCase() === s.paper.toLowerCase() ? `1px solid ${s.headInk}` : undefined }}>
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-[3px] flex-1 rounded-sm" style={{ background: s.headInk }} />
          ))}
        </div>
        {Array.from({ length: 6 }, (_, r) => (
          <div
            key={r}
            className="flex min-h-0 flex-1 items-center gap-1 px-1"
            style={{ background: s.zebra && r % 2 === 1 ? s.zebra : "transparent", borderBottom: s.borders === "rows" || s.borders === "grid" ? `1px solid ${line}` : undefined }}
          >
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-[2px] flex-1 rounded-sm opacity-70" style={{ background: s.ink }} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function PagePreview({ bytes }: { bytes: Uint8Array | null }) {
  const t = useT();
  const [src, setSrc] = useState<string | null>(null);
  useEffect(() => {
    if (!bytes) return;
    let cancelled = false;
    (async () => {
      const doc = await openPdfJs(bytes);
      try {
        const page = await doc.getPage(1);
        const canvas = await renderPageToCanvas(page, 1.4);
        if (!cancelled) setSrc(canvas.toDataURL("image/png"));
        releaseCanvas(canvas);
        page.cleanup();
      } finally {
        void doc.loadingTask.destroy();
      }
    })().catch(() => !cancelled && setSrc(null));
    return () => {
      cancelled = true;
    };
  }, [bytes]);
  if (!src) return <div className="flex h-full items-center justify-center text-xs text-ink-muted">{t("Drawing the preview…")}</div>;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={t("Preview of the first page of the PDF report")} className="mx-auto h-auto max-h-full w-auto max-w-full border border-ink/20 bg-white shadow-sm" />;
}

export default function CsvToPdf() {
  const src = useCsvSource();
  if (!src.data) {
    return (
      <CsvOpen
        src={src}
        title={msg("Drop a CSV file to turn it into a PDF")}
        hint={msg("Pick the columns, page size and a report style; the PDF is built in your browser and the CSV is never uploaded.")}
      />
    );
  }
  return <Editor key={`${src.data.fileName}:${src.data.size}`} src={src} />;
}

function Editor({ src }: { src: ReturnType<typeof useCsvSource> }) {
  const t = useT();
  const data = src.data!;
  const header = src.opts.header !== false;
  const [title, setTitle] = useState(() => data.fileName.replace(/\.(csv|tsv|tab|txt|psv)$/i, ""));
  const [subtitle, setSubtitle] = useState(() => `${num(data.rows.length, 0)} ${data.rows.length === 1 ? "row" : "rows"} · ${new Date().toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" })}`);
  const [selected, setSelected] = useState<boolean[]>(() => data.headers.map(() => true));
  const [pageSize, setPageSize] = useState<PageSizeKey>("a4");
  const [orientation, setOrientation] = useState<"portrait" | "landscape">(() => (data.headers.length > 6 ? "landscape" : "portrait"));
  const [repeatHeader, setRepeatHeader] = useState(true);
  const [fitWidth, setFitWidth] = useState(true);
  const [pageNumbers, setPageNumbers] = useState(true);
  const [alignNumbers, setAlignNumbers] = useState(true);
  const [template, setTemplate] = useState<ReportTemplate>(DEFAULT_REPORT_TEMPLATE);
  const [view, setView] = useState<"preview" | "styles">("preview");
  const [preview, setPreview] = useState<Uint8Array | null>(null);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ key: string; res: CsvPdfResult } | null>(null);
  const [error, setError] = useState<string | null>(null);

  // The header row may have been switched on or off since the selection was made.
  const columns = useMemo(() => data.headers.map((_, i) => i).filter((i) => selected[i] ?? true), [data.headers, selected]);
  const types = useMemo(() => inferTableTypes(data), [data]);

  const options = useMemo((): CsvPdfOptions => {
    return {
      title: title.trim(),
      subtitle: subtitle.trim(),
      headers: columns.map((c) => data.headers[c]),
      rows: data.rows.map((r) => columns.map((c) => r[c] ?? "")),
      showHeader: header,
      align: columns.map((c) => (alignNumbers && (types[c] === "integer" || types[c] === "number") ? "right" : "left")),
      pageSize,
      landscape: orientation === "landscape",
      margin: 15,
      repeatHeader,
      fitWidth,
      pageNumbers,
      style: template.style,
    };
  }, [title, subtitle, columns, data, header, alignNumbers, types, pageSize, orientation, repeatHeader, fitWidth, pageNumbers, template]);
  const key = useMemo(() => JSON.stringify({ ...options, rows: options.rows.length, at: data.fileName }), [options, data.fileName]);

  // Live preview: the real renderer on the first rows, page 1 drawn by pdf.js.
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => {
    clearTimeout(timer.current);
    if (!columns.length) return;
    let cancelled = false;
    timer.current = setTimeout(() => {
      buildCsvPdf({ ...options, rows: options.rows.slice(0, PREVIEW_ROWS), pageNumbers: false })
        .then((r) => {
          if (cancelled) return;
          setPreview(r.bytes);
          setPreviewError(null);
        })
        .catch((e) => !cancelled && setPreviewError(e instanceof Error ? e.message : String(e)));
    }, 350);
    return () => {
      cancelled = true;
      clearTimeout(timer.current);
    };
  }, [options, columns.length]);

  const create = async () => {
    setBusy(true);
    setError(null);
    try {
      const res = await buildCsvPdf(options);
      setResult({ key, res });
      downloadFile(res.bytes, swapExt(data.fileName, "pdf"), "application/pdf");
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  const current = result && result.key === key ? result.res : null;
  const sel = "w-full rounded-lg border-2 border-ink bg-white px-2 py-1.5 text-sm text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-violet";

  return (
    <div className="w-full space-y-3 text-left">
      <CsvFileBar src={src} />
      <div className="grid gap-3 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)]">
        <div className="space-y-3 rounded-xl border-2 border-ink bg-white p-3 shadow-chunky-sm">
          <button
            type="button"
            onClick={() => setView(view === "styles" ? "preview" : "styles")}
            className="flex w-full items-center gap-2 rounded-lg border-2 border-ink bg-butter-soft px-2.5 py-2 text-left text-xs font-bold text-ink hover:bg-butter"
          >
            <LayoutTemplate size={15} aria-hidden="true" />
            <span className="min-w-0 flex-1 truncate">{t("Style: {name}", { name: template.name })}</span>
            <span className="shrink-0 text-[11px] font-semibold opacity-90">{view === "styles" ? t("Close") : t("Browse {count}", { count: REPORT_TEMPLATES.length })}</span>
          </button>
          <Field label={msg("Title")} htmlFor="c2p-title">
            <TextInput id="c2p-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder={t("No title")} />
          </Field>
          <Field label={msg("Subtitle")} htmlFor="c2p-sub">
            <TextInput id="c2p-sub" value={subtitle} onChange={(e) => setSubtitle(e.target.value)} placeholder={t("No subtitle")} />
          </Field>
          <fieldset>
            <legend className="mb-1 flex w-full items-center font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ink-soft">
              <span className="flex-1">
                {t("Columns · {count} of {total}", { count: columns.length, total: data.headers.length })}
              </span>
              <button type="button" className="px-1 text-[11px] font-bold normal-case tracking-normal text-violet hover:underline" onClick={() => setSelected(data.headers.map(() => true))}>
                {t("All")}
              </button>
              <button type="button" className="px-1 text-[11px] font-bold normal-case tracking-normal text-violet hover:underline" onClick={() => setSelected(data.headers.map(() => false))}>
                {t("None")}
              </button>
            </legend>
            <div className="kp-scroll max-h-[160px] space-y-0.5 overflow-auto rounded-lg border-2 border-ink p-1.5">
              {data.headers.map((h, i) => (
                <label key={i} className="flex cursor-pointer items-center gap-2 rounded px-1 text-xs text-ink hover:bg-cream">
                  <input
                    type="checkbox"
                    className="accent-violet"
                    checked={selected[i] ?? true}
                    onChange={(e) => setSelected((s) => data.headers.map((_, j) => (j === i ? e.target.checked : (s[j] ?? true))))}
                  />
                  <span className="truncate">{h}</span>
                  <span className="ml-auto shrink-0 font-mono text-[10px] text-ink-muted">{types[i]}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className="grid grid-cols-2 gap-2">
            <Field label={msg("Page size")} htmlFor="c2p-size">
              <select id="c2p-size" className={sel} value={pageSize} onChange={(e) => setPageSize(e.target.value as PageSizeKey)}>
                {(Object.keys(PAGE_SIZES_PT) as PageSizeKey[]).map((k) => (
                  <option key={k} value={k}>
                    {t(PAGE_SIZES_PT[k].label)}
                  </option>
                ))}
              </select>
            </Field>
            <Field label={msg("Style font")} htmlFor="c2p-font">
              <Select
                id="c2p-font"
                value={template.style.font}
                onChange={(v) => setTemplate((prev) => ({ ...prev, style: { ...prev.style, font: v } }))}
                options={[
                  { value: "noto", label: "Noto Sans" },
                  { value: "times", label: msg("Times (serif)") },
                  { value: "courier", label: msg("Courier (mono)") },
                ]}
              />
            </Field>
          </div>
          <SegmentedControl
            label={msg("Orientation")}
            size="sm"
            value={orientation}
            onChange={setOrientation}
            options={[
              { value: "portrait", label: msg("Portrait") },
              { value: "landscape", label: msg("Landscape") },
            ]}
          />
          <div className="flex flex-col gap-1.5">
            <Checkbox id="c2p-header" label={msg("First row is the header")} checked={header} onChange={(v) => src.updateOptions({ header: v })} />
            <Checkbox id="c2p-repeat" label={msg("Repeat the header row on every page")} checked={repeatHeader && header} onChange={setRepeatHeader} />
            <Checkbox id="c2p-fit" label={msg("Fit to page width (shrinks the text if needed)")} checked={fitWidth} onChange={setFitWidth} />
            <Checkbox id="c2p-align" label={msg("Right-align number columns")} checked={alignNumbers} onChange={setAlignNumbers} />
            <Checkbox id="c2p-pages" label={msg("Page numbers (Page 1 of N)")} checked={pageNumbers} onChange={setPageNumbers} />
          </div>
          <PrimaryButton onClick={create} disabled={busy || !columns.length}>
            {busy ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <FileText size={16} aria-hidden="true" />}
            {busy ? t("Building the PDF…") : t("Create PDF")}
          </PrimaryButton>
          {!columns.length && <p className="text-xs text-red-600">{t("Choose at least one column.")}</p>}
          {error && <Notice tone="error">{t("The PDF could not be made: {error}", { error: t(error) })}</Notice>}
        </div>

        <div className="space-y-3">
          {current && (
            <Notice>
              <strong>{t("PDF downloaded:")}</strong>{" "}
              {t("{pages}, {rows} × {columns}, text at {size} pt.", {
                pages: current.pages === 1 ? t("1 page") : t("{count} pages", { count: current.pages }),
                rows: rowCountText(t, Math.min(data.rows.length, MAX_PDF_ROWS)),
                columns: columnCountText(t, columns.length),
                size: current.fontSize.toFixed(1).replace(/\.0$/, ""),
              })}{" "}
              <button type="button" className="font-bold underline" onClick={() => downloadFile(current.bytes, swapExt(data.fileName, "pdf"), "application/pdf")}>
                {t("Download again")}
              </button>
            </Notice>
          )}
          {current && current.replaced > 0 && (
            <Notice tone="warning">
              {current.replaced === 1
                ? t("1 character the font can't draw was replaced with “?” (for example {examples}).", { examples: current.missing.slice(0, 6).join(" ") })
                : t("{count} characters the font can't draw were replaced with “?” (for example {examples}).", { count: current.replaced, examples: current.missing.slice(0, 6).join(" ") })}{" "}
              {t("Noto Sans covers Latin, Greek and Cyrillic; Chinese, Japanese, Korean, emoji and scripts that need joining such as Hindi or Arabic aren't supported here yet.")}
              {template.style.font !== "noto" && ` ${t("The Times and Courier styles cover Western European letters only: switch the style font to Noto Sans for more.")}`}
            </Notice>
          )}
          {current && current.truncatedCells > 0 && (
            <Notice tone="warning">
              {current.truncatedCells === 1
                ? t("1 cell held more text than fits on one page and was cut, marked with “…”.")
                : t("{count} cells held more text than fits on one page and were cut, marked with “…”.", { count: current.truncatedCells })}
            </Notice>
          )}
          {data.rows.length > MAX_PDF_ROWS && (
            <Notice tone="warning">
              {t("This file has {count} rows. One PDF holds the first {max}; split the CSV to print the rest.", { count: data.rows.length, max: MAX_PDF_ROWS })}
            </Notice>
          )}
          {current && current.fontSize < (template.style.fontSize ?? 9) - 0.05 && (
            <Notice>{t("To fit every column across the page, the text was shrunk to {size} pt. Choose fewer columns or landscape for larger text.", { size: current.fontSize.toFixed(1) })}</Notice>
          )}
          <Panel
            title={view === "styles" ? msg("Report styles") : t("Preview · page 1 · {size} {orientation}", { size: t(PAGE_SIZES_PT[pageSize].label), orientation: orientation === "portrait" ? t("portrait") : t("landscape") })}
            className="lg:h-[clamp(420px,calc(100dvh-230px),1000px)]"
            bodyClassName="flex min-h-0 flex-col"
            actions={
              <SegmentedControl
                size="sm"
                value={view}
                onChange={setView}
                options={[
                  { value: "preview", label: msg("Preview") },
                  { value: "styles", label: msg("Styles") },
                ]}
              />
            }
          >
            {view === "styles" ? (
              <div className="kp-scroll min-h-0 flex-1 overflow-auto pr-1">
                <TemplateGallery
                  title={msg("Report styles")}
                  templates={REPORT_TEMPLATES}
                  selectedId={template.id}
                  onSelect={(tpl) => {
                    setTemplate(tpl);
                    setView("preview");
                  }}
                  columns="grid-cols-2 md:grid-cols-3 xl:grid-cols-4"
                  previewClassName="aspect-[4/3]"
                  renderPreview={(tpl) => <StyleThumb template={tpl} />}
                />
              </div>
            ) : (
              <div className="flex min-h-[320px] flex-1 items-start justify-center overflow-auto bg-cream/60 p-2">
                {previewError ? <Notice tone="error">{t(previewError)}</Notice> : <PagePreview bytes={preview} />}
              </div>
            )}
          </Panel>
          <p className="text-[11px] text-ink-muted">
            {t("The preview draws the first page with the same code that builds the PDF. The text in the PDF is real text you can select and search. Very wide tables are shrunk or wrapped to fit the page, not split across pages sideways.")}
          </p>
        </div>
      </div>
    </div>
  );
}
