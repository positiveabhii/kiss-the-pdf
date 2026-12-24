"use client";

import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import Link from "@/i18n/link";
import { Eraser, FileUp, Printer, Sparkles } from "lucide-react";
import { Checkbox, Field, Notice, Select } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { DownloadButton, Panel } from "@/features/tools/kit/ui";
import { AiAssist } from "@/features/tools/ai-kit/AiAssist";
import { writeDocumentHtml } from "./play-ai";
import { DOC_TEMPLATES, type DocTemplate } from "./html-pdf-templates";
import { LazyFrame, TemplatesButton, TemplatesDialog, UndoBar } from "./PlayTemplates";
import { buildPrintDocument, DEFAULT_PAGE, guessTitle, pageSizeMm, sanitizeHtmlString, sanitizeWithDom, type Orientation, type PageOptions, type PageSize } from "./html-pdf-core";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import { rich } from "@/i18n/rich";
import type { Translate } from "@/i18n/format";

const SAMPLE = `<!doctype html>
<html>
<head>
<title>Invoice 1042</title>
<style>
  body { font-family: Georgia, serif; color: #222; }
  h1 { font-size: 28px; margin: 0 0 4px; }
  .muted { color: #666; }
  table { width: 100%; border-collapse: collapse; margin-top: 24px; }
  th, td { padding: 8px 10px; border-bottom: 1px solid #ddd; text-align: left; }
  th { background: #f4efe2; }
  td.num, th.num { text-align: right; }
  .total { font-weight: bold; font-size: 18px; }
</style>
</head>
<body>
  <h1>Invoice 1042</h1>
  <p class="muted">Issued 2 December · Due in 14 days</p>
  <p><strong>Bill to:</strong> Northwind Studio, 12 Harbour Road</p>
  <table>
    <tr><th>Item</th><th class="num">Qty</th><th class="num">Price</th><th class="num">Amount</th></tr>
    <tr><td>Website design</td><td class="num">1</td><td class="num">1,200.00</td><td class="num">1,200.00</td></tr>
    <tr><td>Hosting (12 months)</td><td class="num">12</td><td class="num">15.00</td><td class="num">180.00</td></tr>
    <tr><td colspan="3" class="num total">Total</td><td class="num total">1,380.00</td></tr>
  </table>
  <p class="muted">Thank you for your business.</p>
</body>
</html>`;

const SIZE_OPTIONS: { value: PageSize; label: string }[] = [
  { value: "A4", label: "A4 (210 × 297 mm)" },
  { value: "Letter", label: msg("US Letter (8.5 × 11 in)") },
  { value: "Legal", label: msg("US Legal (8.5 × 14 in)") },
  { value: "A3", label: "A3 (297 × 420 mm)" },
  { value: "A5", label: "A5 (148 × 210 mm)" },
];

const MM_TO_PX = 96 / 25.4;

/** Thumbnail of a template on its own page size, drawn by the same print document the tool builds. */
function DocThumb({ tpl }: { tpl: DocTemplate }) {
  const t = useT();
  const [w, h] = pageSizeMm(tpl.size, tpl.orientation);
  const opts: PageOptions = { ...DEFAULT_PAGE, size: tpl.size, orientation: tpl.orientation, marginMm: tpl.marginMm };
  return (
    <LazyFrame
      title={t("{name} preview", { name: tpl.name })}
      // Same-origin only so the page can use the bundled fonts; scripts stay off (and templates have none).
      sandbox="allow-same-origin"
      pageW={w * MM_TO_PX}
      pageH={h * MM_TO_PX}
      inset={tpl.marginMm * MM_TO_PX}
      srcDoc={() => buildPrintDocument(tpl.html, opts, tpl.name)}
    />
  );
}

/** Sanitises in two passes: strings first, then the parsed DOM. */
function sanitize(html: string, t: Translate): { clean: string; removed: string[] } {
  const first = sanitizeHtmlString(html, t);
  const doc = new DOMParser().parseFromString(first.html, "text/html");
  const extra = sanitizeWithDom(doc);
  const removed = extra ? [...first.removed, extra === 1 ? t("1 more unsafe item") : t("{count} more unsafe items", { count: extra })] : first.removed;
  return { clean: `<!doctype html>\n${doc.documentElement.outerHTML}`, removed };
}

/** Paste HTML, preview it on a page, save it as PDF with the browser's print dialog. */
export default function HtmlToPdf() {
  const t = useT();
  const [html, setHtml] = useState(SAMPLE);
  const deferred = useDeferredValue(html);
  const [opts, setOpts] = useState<PageOptions>(DEFAULT_PAGE);
  const set = <K extends keyof PageOptions>(k: K, v: PageOptions[K]) => setOpts((o) => ({ ...o, [k]: v }));
  const frameRef = useRef<HTMLIFrameElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [printError, setPrintError] = useState<string | null>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 500, h: 400 });
  const [fit, setFit] = useState<"page" | "width">("page");
  const [pickerOpen, setPickerOpen] = useState(false);
  const [templateId, setTemplateId] = useState<string | undefined>();
  const [undo, setUndo] = useState<{ name: string; html: string; opts: PageOptions } | null>(null);
  const closePicker = useCallback(() => setPickerOpen(false), []);

  const applyTemplate = (tpl: DocTemplate) => {
    setUndo({ name: tpl.name, html, opts });
    setHtml(tpl.html);
    setOpts((o) => ({ ...o, size: tpl.size, orientation: tpl.orientation, marginMm: tpl.marginMm, printBackgrounds: true }));
    setTemplateId(tpl.id);
    setPickerOpen(false);
  };

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setBox({ w: el.clientWidth - 24, h: el.clientHeight - 24 }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const title = useMemo(() => guessTitle(deferred), [deferred]);
  const { doc, removed } = useMemo(() => {
    if (!deferred.trim()) return { doc: "", removed: [] as string[] };
    const s = sanitize(deferred, t);
    return { doc: buildPrintDocument(s.clean, opts, title), removed: s.removed };
  }, [deferred, opts, title, t]);

  const [pw, ph] = pageSizeMm(opts.size, opts.orientation);
  const marginMm = Math.max(0, Math.min(50, opts.marginMm || 0));
  const contentWidthPx = Math.round((pw - 2 * marginMm) * MM_TO_PX);
  const contentHeightPx = Math.round((ph - 2 * marginMm) * MM_TO_PX);
  // Lay the page out at its real printable size, then shrink it to fit the panel:
  // "page" shows the whole first page (later pages scroll inside it), "width" fills the width.
  const widthScale = Math.min(1, Math.max(0.2, box.w / contentWidthPx));
  const scale = fit === "page" ? Math.min(widthScale, Math.max(0.15, box.h / contentHeightPx)) : widthScale;
  const frameHeight = fit === "page" ? contentHeightPx : (box.h - 4) / scale;

  const print = () => {
    setPrintError(null);
    const w = frameRef.current?.contentWindow;
    if (!w) return;
    try {
      w.focus();
      w.print();
    } catch {
      setPrintError(msg("Your browser blocked printing from the preview. Download the cleaned .html, open it, and print it with Ctrl/Cmd + P."));
    }
  };

  return (
    <div className="grid w-full gap-4 text-left lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
      <div className="flex min-w-0 flex-col gap-3">
        {undo && (
          <UndoBar
            name={undo.name}
            onUndo={() => {
              setHtml(undo.html);
              setOpts(undo.opts);
              setTemplateId(undefined);
              setUndo(null);
            }}
            onDismiss={() => setUndo(null)}
          />
        )}
        <Panel
          title="HTML"
          bodyClassName="p-0"
          className="h-[clamp(220px,calc(100dvh-520px),460px)]"
          actions={
            <>
              <AiAssist title={msg("AI for HTML to PDF")} className="!px-2 !py-0.5 text-xs !shadow-none" actions={[writeDocumentHtml(() => html, setHtml)]} />
              <TemplatesButton onClick={() => setPickerOpen(true)} count={DOC_TEMPLATES.length} />
              <button type="button" onClick={() => setHtml(SAMPLE)} className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-bold text-ink hover:bg-butter-soft">
                <Sparkles size={13} /> {t("Sample")}
              </button>
              <button type="button" onClick={() => fileRef.current?.click()} className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-bold text-ink hover:bg-butter-soft">
                <FileUp size={13} /> {t("Open")}
              </button>
              <button type="button" onClick={() => setHtml("")} disabled={!html} aria-label={t("Clear HTML")} className="rounded-md p-1.5 text-ink hover:bg-butter-soft disabled:opacity-30">
                <Eraser size={14} />
              </button>
            </>
          }
        >
          <textarea
            value={html}
            onChange={(e) => setHtml(e.target.value)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={async (e) => {
              const f = e.dataTransfer.files?.[0];
              if (f) {
                e.preventDefault();
                setHtml(await f.text());
              }
            }}
            spellCheck={false}
            aria-label={t("HTML to convert")}
            placeholder={t("Paste HTML here: a full page or just a fragment like <h1>Report</h1><p>…</p>")}
            className="kp-scroll h-full w-full resize-none bg-white p-3 font-mono text-[12.5px] leading-relaxed text-ink placeholder:text-ink-muted focus:outline-none"
          />
        </Panel>

        <div className="grid gap-3 rounded-xl border-2 border-ink bg-white p-3 shadow-chunky-sm sm:grid-cols-2">
          <Field label={msg("Page size")} htmlFor="h2p-size">
            <Select id="h2p-size" value={opts.size} onChange={(v) => set("size", v)} options={SIZE_OPTIONS} />
          </Field>
          <SegmentedControl<Orientation>
            label={msg("Orientation")}
            size="sm"
            value={opts.orientation}
            onChange={(v) => set("orientation", v)}
            options={[
              { value: "portrait", label: msg("Portrait") },
              { value: "landscape", label: msg("Landscape") },
            ]}
          />
          <Field label={msg("Margins (mm)")} htmlFor="h2p-margin" hint={msg("0–50 mm on every side")}>
            <input
              id="h2p-margin"
              type="number"
              min={0}
              max={50}
              value={opts.marginMm}
              onChange={(e) => set("marginMm", Math.max(0, Math.min(50, Number(e.target.value) || 0)))}
              className="w-full max-w-[140px] rounded-lg border-2 border-ink bg-white px-3 py-2 font-mono text-sm text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-violet"
            />
          </Field>
          <div className="space-y-2 pt-1">
            <Checkbox id="h2p-bg" label={msg("Print backgrounds and colours")} checked={opts.printBackgrounds} onChange={(v) => set("printBackgrounds", v)} />
            <Checkbox id="h2p-remote" label={msg("Load remote images and CSS")} checked={opts.allowRemote} onChange={(v) => set("allowRemote", v)} />
          </div>
        </div>
      </div>

      <div className="flex min-w-0 flex-col gap-3">
        <Panel
          title={t("Preview · {percent}%", { percent: Math.round(scale * 100) })}
          bodyClassName="p-0"
          className="h-[clamp(260px,calc(100dvh-430px),560px)]"
          actions={
            <>
              <button
                type="button"
                onClick={() => setFit((f) => (f === "page" ? "width" : "page"))}
                aria-label={fit === "page" ? t("Fit preview to width") : t("Show the whole page")}
                className="rounded-md px-2 py-1 text-xs font-bold text-ink hover:bg-butter-soft"
              >
                {fit === "page" ? t("Fit width") : t("Whole page")}
              </button>
              <DownloadButton data={doc} fileName={`${title.replace(/[^\w.-]+/g, "-")}.html`} mime="text/html;charset=utf-8" label={msg("Clean .html")} />
            </>
          }
        >
          <div ref={boxRef} className="h-full overflow-hidden bg-cream p-3">
            {doc ? (
              <div className="mx-auto overflow-hidden border-2 border-ink bg-white shadow-chunky-sm" style={{ width: contentWidthPx * scale + 4, height: fit === "page" ? Math.min(box.h, frameHeight * scale + 4) : box.h }}>
                <iframe
                  ref={frameRef}
                  title={t("Printable preview")}
                  sandbox="allow-same-origin allow-modals"
                  srcDoc={doc}
                  className="block origin-top-left bg-white"
                  style={{ width: contentWidthPx, height: frameHeight, maxWidth: "none", transform: `scale(${scale})` }}
                />
              </div>
            ) : (
              <p className="p-6 text-center text-sm text-ink-muted">{t("Paste some HTML to see the page.")}</p>
            )}
          </div>
        </Panel>

        <button
          type="button"
          onClick={print}
          disabled={!doc}
          className="inline-flex items-center justify-center gap-2 rounded-xl border-2 border-ink bg-violet px-4 py-2.5 font-display text-sm font-bold text-white shadow-chunky-sm transition-transform hover:-translate-x-px hover:-translate-y-px active:translate-x-0.5 active:translate-y-0.5 active:shadow-none disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Printer size={16} /> {t("Save as PDF")}
        </button>
        <Notice>
          {rich(t("This opens your browser's print dialog. Choose <b>Save as PDF</b> (or Microsoft Print to PDF) as the destination. Scripts are removed and never run."), { b: (c) => <strong>{c}</strong> })}{" "}
          {opts.allowRemote ? t("Remote images and stylesheets will load from their servers.") : t("Remote images and stylesheets are blocked, so embed images as data URLs or turn on remote loading.")}{" "}
          {rich(t("Then use <merge>Merge PDF</merge>, <compress>Compress PDF</compress>, <numbers>Page Numbers</numbers> or <watermark>Watermark</watermark> on the result."), {
            merge: (c) => <Link href="/merge-pdf" className="font-bold underline">{c}</Link>,
            compress: (c) => <Link href="/compress-pdf" className="font-bold underline">{c}</Link>,
            numbers: (c) => <Link href="/page-numbers" className="font-bold underline">{c}</Link>,
            watermark: (c) => <Link href="/watermark-pdf" className="font-bold underline">{c}</Link>,
          })}
        </Notice>
        {removed.length > 0 && <Notice tone="warning">{t("Removed for safety: {items}.", { items: removed.join(", ") })}</Notice>}
        {printError && <Notice tone="error">{t(printError)}</Notice>}
      </div>

      <TemplatesDialog
        open={pickerOpen}
        onClose={closePicker}
        title={msg("Document templates")}
        intro={msg("Print-ready pages with sample content. Picking one replaces the HTML and page setup; Undo brings your own back.")}
        templates={DOC_TEMPLATES}
        selectedId={templateId}
        onSelect={applyTemplate}
        renderPreview={(tpl) => <DocThumb tpl={tpl} />}
        previewClassName="aspect-[1/1.2]"
      />

      <input
        ref={fileRef}
        type="file"
        accept=".html,.htm,text/html"
        className="sr-only"
        tabIndex={-1}
        onChange={async (e) => {
          const f = e.target.files?.[0];
          if (f) setHtml(await f.text());
          e.target.value = "";
        }}
      />
    </div>
  );
}
