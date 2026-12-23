"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "@/i18n/link";
import { FileText, Loader2, Printer, RotateCcw } from "lucide-react";

import { FileDropZone } from "../core/FileDropZone";
import { readFileBytes } from "../core/pdf-io";
import { Notice, PrimaryButton, SecondaryButton } from "../core/ui";
import { Panel } from "../kit/ui";
import { caveats, inspectDocx, NotADocxError, printCss, sniffWordFile, type Caveat, type DocxInfo } from "./ops/docx-inspect";
import { missingFonts, paginate } from "./word-pages";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import type { Translate } from "@/i18n/format";
import { rich } from "@/i18n/rich";

const MAX_BYTES = 50 * 1024 * 1024;
const ACCEPT =
  ".docx,.docm,.dotx,.doc,.odt,.rtf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/msword,application/vnd.oasis.opendocument.text,application/rtf";

/** The frame's own document: docx-preview draws into #kp-doc, its styles go into #kp-styles. */
const FRAME_HTML = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Document</title>
<style>
html, body { margin: 0; padding: 0; }
#kp-styles { display: none; }
@media screen { body { background: #e7e5e4; } .docx-wrapper { background: #e7e5e4 !important; } }
</style><style id="kp-print"></style></head><body><div id="kp-styles"></div><div id="kp-doc"></div></body></html>`;

const pageCountText = (t: Translate, n: number) => (n === 1 ? t("1 page") : t("{count} pages", { count: n }));

/** Why a file that isn't a .docx can't be converted, and what to do instead. */
const KIND_MESSAGES: Record<string, string> = {
  doc: msg("This is an old Word 97–2003 .doc file, which this tool can't read. Open it in Word, LibreOffice Writer or Google Docs, save it as .docx, and convert that file here."),
  encrypted: msg("This Word document is password-protected, so its content can't be read. Open it in Word, remove the password (File › Info › Protect Document), save, and try again."),
  rtf: msg("This is a Rich Text (.rtf) file, not a .docx. Open it in Word, LibreOffice Writer or Google Docs, save it as .docx, and convert that file here."),
  odt: msg("This is an OpenDocument (.odt) file, not a .docx. In LibreOffice Writer you can export it to PDF directly (File › Export as PDF), or save it as .docx and convert it here."),
  unknown: msg("This file isn't a Word document (.docx)."),
};

type Phase =
  | { kind: "idle" }
  | { kind: "rendering"; file: File }
  | { kind: "ready"; file: File; info: DocxInfo; pages: number; oversize: number; caveats: Caveat[] }
  | { kind: "error"; message: string };

function baseName(name: string) {
  return name.replace(/\.(docx|docm|dotx)$/i, "") || "document";
}

export default function WordToPdf() {
  const t = useT();
  const [phase, setPhase] = useState<Phase>({ kind: "idle" });
  const [printError, setPrintError] = useState<string | null>(null);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const runRef = useRef(0);
  const [view, setView] = useState<{ scale: number; width: number } | null>(null);

  const reset = useCallback(() => {
    runRef.current++;
    setPhase({ kind: "idle" });
    setPrintError(null);
  }, []);

  const open = useCallback((file: File) => {
    setPrintError(null);
    setView(null);
    if (file.size > MAX_BYTES) {
      setPhase({ kind: "error", message: t("This file is {size} MB. Word files up to 50 MB can be converted in the browser.", { size: (file.size / 1048576).toFixed(0) }) });
      return;
    }
    setPhase({ kind: "rendering", file });
  }, [t]);

  // Draw the document once the frame for it is on the page.
  const rendering = phase.kind === "rendering" ? phase.file : null;
  useEffect(() => {
    if (!rendering) return;
    const run = ++runRef.current;
    const stale = () => run !== runRef.current;
    (async () => {
      const bytes = await readFileBytes(rendering);
      const kind = sniffWordFile(bytes);
      if (kind !== "docx") throw new NotADocxError(KIND_MESSAGES[kind] ?? KIND_MESSAGES.unknown);
      const info = await inspectDocx(bytes);
      const frame = frameRef.current;
      const doc = frame?.contentDocument;
      if (!frame || !doc || stale()) return;
      doc.open();
      doc.write(FRAME_HTML);
      doc.close();
      doc.title = baseName(rendering.name);
      const body = doc.getElementById("kp-doc")!;
      const styles = doc.getElementById("kp-styles")!;
      const { renderAsync } = await import("docx-preview");
      await renderAsync(new Blob([bytes as BlobPart]), body, styles, {
        className: "docx",
        inWrapper: true,
        hideWrapperOnPrint: true,
        breakPages: true,
        ignoreLastRenderedPageBreak: true,
        ignoreFonts: false,
        renderHeaders: true,
        renderFooters: true,
        renderFootnotes: true,
        renderEndnotes: true,
        renderChanges: false,
        renderComments: false,
        // Data URLs, so embedded fonts load under the site's font policy and pictures print.
        useBase64URL: true,
      });
      if (stale()) return;
      // Measure only once fonts and pictures have their final size.
      await doc.fonts.ready;
      await Promise.all([...doc.images].map((img) => (img.complete ? null : img.decode().catch(() => null))));
      if (stale()) return;
      const result = paginate(body);
      if (!result.pages) throw new NotADocxError(msg("The document has no pages to convert."));
      const { css, pageNames } = printCss(result.sizes);
      doc.getElementById("kp-print")!.textContent = css;
      doc.querySelectorAll<HTMLElement>("section.docx").forEach((s, i) => s.style.setProperty("page", pageNames[i]));
      // Shrink the preview with a transform on the frame, never inside it: zooming the document would change its line breaks.
      const widest = Math.max(...result.sizes.map((s) => (s.width * 96) / 72)) + 64;
      const boxWidth = boxRef.current?.clientWidth ?? widest;
      setView({ scale: Math.min(1, Math.max(0.2, boxWidth / widest)), width: Math.max(widest, boxWidth) });
      const missing = missingFonts(doc, info.fonts, info.embeddedFonts);
      const notes = caveats(info, missing, t);
      if (result.oversize) {
        notes.unshift({
          tone: "info",
          text:
            result.oversize === 1
              ? t("1 block (a picture, table row or paragraph) is taller than a page and is split where the page ends.")
              : t("{count} blocks (a picture, table row or paragraph) are taller than a page and are split where the page ends.", { count: result.oversize }),
        });
      }
      setPhase({ kind: "ready", file: rendering, info, pages: result.pages, oversize: result.oversize, caveats: notes });
    })().catch((err) => {
      if (stale()) return;
      if (!(err instanceof NotADocxError)) console.error(err);
      const message =
        err instanceof NotADocxError
          ? t(err.message)
          : t("This document couldn't be read. It may be damaged, or use a feature the converter doesn't understand. Try opening it in Word or LibreOffice and saving it again as .docx.");
      setPhase({ kind: "error", message });
    });
  }, [rendering, t]);

  const print = () => {
    setPrintError(null);
    const w = frameRef.current?.contentWindow;
    if (!w) return;
    try {
      w.focus();
      w.print();
    } catch {
      setPrintError(t("Your browser blocked printing from the preview. Try another browser, such as Chrome, Edge, Firefox or Safari on a computer."));
    }
  };

  const showFrame = phase.kind === "rendering" || phase.kind === "ready";

  return (
    <div className="w-full space-y-3 text-left">
      {(phase.kind === "idle" || phase.kind === "error") && (
        <>
          <FileDropZone
            accept={ACCEPT}
            onFiles={(files) => files[0] && open(files[0])}
            title={msg("Drop a Word document (.docx) here")}
            subtitle={msg("Word 2007 or newer (.docx) · up to 50 MB")}
            formatsLabel={msg("Read on your device · never uploaded")}
          />
          {phase.kind === "error" && <Notice tone="error">{phase.message}</Notice>}
          <Notice>
            {t("The document is drawn on this page from the .docx itself (no Microsoft Office or upload needed), then saved as a PDF by your browser's print engine, so the text in the PDF stays selectable. Simple documents (text, headings, lists, tables, pictures, headers and footers) convert well; complex layouts are approximated. Old .doc files need saving as .docx first.")}
          </Notice>
        </>
      )}

      {showFrame && (
        <div className="grid gap-3 lg:grid-cols-[minmax(0,300px)_minmax(0,1fr)]">
          <div className="space-y-3">
            <div className="flex items-center gap-2 rounded-xl border-2 border-ink bg-white px-3 py-2 shadow-chunky-sm">
              <FileText size={18} className="shrink-0 text-ink" aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-display text-sm font-bold text-ink" title={phase.file.name}>
                  {phase.file.name}
                </p>
                <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                  {phase.kind === "ready" ? `${pageCountText(t, phase.pages)} · ${phase.info.words === 1 ? t("1 word") : t("{count} words", { count: phase.info.words })}` : t("Reading…")}
                </p>
              </div>
            </div>
            {phase.kind === "ready" ? (
              <>
                <PrimaryButton onClick={print}>
                  <Printer size={16} aria-hidden="true" /> {t("Save as PDF")}
                </PrimaryButton>
                <Notice>
                  {rich(t("This opens your browser's print dialog with the page sizes already set. Choose <b>Save as PDF</b> (or Microsoft Print to PDF) as the printer and save. On a phone, use Print, then Share or Save as PDF."), {
                    b: (c) => <strong>{c}</strong>,
                  })}
                </Notice>
                {printError && <Notice tone="error">{printError}</Notice>}
                {phase.caveats.map((c, i) => (
                  <Notice key={i} tone={c.tone}>
                    {c.text}
                  </Notice>
                ))}
                <Notice>
                  {rich(t("Pages are laid out by your browser, so a page can end a few lines earlier or later than in Word. Compare the preview with the original before you send it. To shrink or combine the PDF afterwards, use <compress>Compress PDF</compress> or <merge>Merge PDF</merge>."), {
                    compress: (c) => (
                      <Link href="/compress-pdf" className="font-medium underline">
                        {c}
                      </Link>
                    ),
                    merge: (c) => (
                      <Link href="/merge-pdf" className="font-medium underline">
                        {c}
                      </Link>
                    ),
                  })}
                </Notice>
                <SecondaryButton onClick={reset}>
                  <RotateCcw size={13} aria-hidden="true" /> {t("Convert another document")}
                </SecondaryButton>
              </>
            ) : (
              <div className="flex items-center gap-2 rounded-xl border-2 border-ink bg-white px-3 py-2 text-xs font-bold text-ink" role="status">
                <Loader2 size={16} className="animate-spin text-violet" aria-hidden="true" /> {t("Laying out the pages…")}
              </div>
            )}
          </div>
          <Panel title={phase.kind === "ready" ? t("Preview · {pages}", { pages: pageCountText(t, phase.pages) }) : msg("Preview")} bodyClassName="p-0">
            <div ref={boxRef} className="relative h-[min(78vh,1100px)] w-full overflow-hidden bg-stone-200">
              <iframe
                ref={frameRef}
                title={t("Preview of the PDF pages")}
                // No src: the frame's initial blank document is same-origin and the pages are drawn into it by script.
                className="absolute left-0 top-0 block border-0"
                style={
                  view
                    ? { width: view.width, height: `calc(100% / ${view.scale})`, transform: `scale(${view.scale})`, transformOrigin: "0 0" }
                    : { width: "100%", height: "100%", visibility: phase.kind === "ready" ? "visible" : "hidden" }
                }
              />
            </div>
          </Panel>
        </div>
      )}
    </div>
  );
}
