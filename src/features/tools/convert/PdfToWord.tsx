"use client";

import { useCallback, useState } from "react";
import Link from "@/i18n/link";

import { SimplePdfTool } from "../core/SimplePdfTool";
import { openPdfJs } from "../core/pdfjs";
import { outputName, UserFacingError } from "../core/pdf-io";
import { Checkbox, Field, Notice, OptionsPanel, TextInput } from "../core/ui";
import { tryParsePages } from "../organization/ops/ranges";
import { buildDocModel, DOCX_MIME, modelStats, writeDocx, type ModelStats } from "./ops/pdf-docx";
import { readPdfForDocx } from "./pdf-docx-read";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import type { Translate } from "@/i18n/format";
import { rich } from "@/i18n/rich";

const pageCountText = (t: Translate, n: number) => (n === 1 ? t("1 page") : t("{count} pages", { count: n }));
const pageList = (pages: number[]) => `${pages.slice(0, 12).join(", ")}${pages.length > 12 ? "…" : ""}`;

function OcrLink() {
  return (
    <Link href="/ocr-pdf" className="font-medium underline">
      OCR PDF
    </Link>
  );
}

const LIMITS = msg(
  "The result is an editable document, not an exact copy of the page. Multi-column layouts, tables and forms are approximated as plain paragraphs, fonts are replaced with a standard one, and headers, footers and page numbers come through as ordinary text."
);

function NoTextReport({ pages, rotatedText }: { pages: number; rotatedText: number }) {
  const t = useT();
  if (rotatedText > 0) {
    return (
      <Notice tone="warning">
        {rich(t("The only text found is rotated (sideways or diagonal, like a watermark), which can't be placed in running text, so no Word file was made. If the pages are turned the wrong way, fix them with <rotate>Rotate PDF</rotate> and convert the result."), {
          rotate: (c) => (
            <Link href="/rotate-pdf" className="font-medium underline">
              {c}
            </Link>
          ),
        })}
      </Notice>
    );
  }
  return (
    <Notice tone="warning">
      {rich(
        pages === 1
          ? t("No text was found on this page. This PDF looks scanned: its pages are pictures of text, so there is nothing to put into a Word document, and no file was made. Run it through <ocr></ocr> first to add a text layer, then convert the result here.")
          : t("No text was found on any of the {count} pages. This PDF looks scanned: its pages are pictures of text, so there is nothing to put into a Word document, and no file was made. Run it through <ocr></ocr> first to add a text layer, then convert the result here.", { count: pages }),
        { ocr: () => <OcrLink /> }
      )}
    </Notice>
  );
}

interface Summary {
  stats: ModelStats;
  pages: number;
  emptyPages: number[];
  rotatedText: number;
  imagesFailed: number;
  backgroundsSkipped: number;
  includeImages: boolean;
}

function WordReport({ summary }: { summary: Summary }) {
  const t = useT();
  const { stats, emptyPages } = summary;
  const parts = [
    stats.words === 1 ? t("1 word") : t("{count} words", { count: stats.words }),
    stats.paragraphs === 1 ? t("1 paragraph") : t("{count} paragraphs", { count: stats.paragraphs }),
    stats.headings === 1 ? t("1 heading") : t("{count} headings", { count: stats.headings }),
    stats.listItems === 1 ? t("1 list item") : t("{count} list items", { count: stats.listItems }),
    ...(summary.includeImages ? [stats.images === 1 ? t("1 image") : t("{count} images", { count: stats.images })] : []),
  ];
  return (
    <div className="space-y-3">
      <p className="text-xs text-ink-soft">
        {pageCountText(t, summary.pages)} · {parts.join(" · ")}
      </p>
      {emptyPages.length > 0 && (
        <Notice tone="warning">
          {emptyPages.length === 1
            ? t("1 page had no text ({list}), probably scanned.", { list: pageList(emptyPages) })
            : t("{count} pages had no text ({list}), probably scanned.", { count: emptyPages.length, list: pageList(emptyPages) })}{" "}
          {summary.includeImages
            ? t("Any picture on those pages was kept, but its text is not editable.")
            : t("Those pages are blank in the Word document.")}{" "}
          {rich(t("Run the PDF through <ocr></ocr> first to convert them as text."), { ocr: () => <OcrLink /> })}
        </Notice>
      )}
      {summary.imagesFailed > 0 && (
        <Notice tone="warning">
          {summary.imagesFailed === 1
            ? t("1 image could not be read and was left out. The text around it is unaffected.")
            : t("{count} images could not be read and were left out. The text around them is unaffected.", { count: summary.imagesFailed })}
        </Notice>
      )}
      {summary.backgroundsSkipped > 0 && (
        <Notice>
          {summary.backgroundsSkipped === 1
            ? t("1 full-page background picture behind the text was left out (typical of scans that already have a text layer).")
            : t("{count} full-page background pictures behind the text were left out (typical of scans that already have a text layer).", { count: summary.backgroundsSkipped })}
        </Notice>
      )}
      {summary.rotatedText > 0 && (
        <Notice>
          {summary.rotatedText === 1
            ? t("1 piece of rotated text (such as a diagonal watermark or a sideways label) was left out, because it can't be placed in running text.")
            : t("{count} pieces of rotated text (such as a diagonal watermark or a sideways label) were left out, because it can't be placed in running text.", { count: summary.rotatedText })}
        </Notice>
      )}
      <Notice>
        {t(LIMITS)} {t("The file is a standard .docx for Microsoft Word, LibreOffice Writer and Google Docs. Check it against the PDF before you rely on it.")}
      </Notice>
    </div>
  );
}

export default function PdfToWord() {
  const t = useT();
  const [pages, setPages] = useState("");
  const [includeImages, setIncludeImages] = useState(true);
  const reset = useCallback(() => setPages(""), []);

  return (
    <SimplePdfTool
      actionLabel={msg("Convert to Word")}
      processingMessage={msg("Rebuilding the document…")}
      onReset={reset}
      intro={
        <Notice>
          {rich(t("Turns the text of a PDF into an editable Word (.docx) file: headings, paragraphs, bold and italic, simple lists, a page break for each PDF page, and optionally the pictures. The layout is approximated, not copied exactly. Scanned PDFs need <ocr></ocr> first. Everything happens in your browser."), { ocr: () => <OcrLink /> })}
        </Notice>
      }
      validate={(doc) => (pages.trim() ? tryParsePages(pages, doc.pageCount).error : null)}
      options={(doc) => {
        const err = pages.trim() ? tryParsePages(pages, doc.pageCount).error : null;
        return (
          <>
            <OptionsPanel title={msg("Options")}>
              <Field label={msg("Pages")} htmlFor="docx-pages" hint={t("Leave blank for all {count} pages, or enter e.g. 1-3, 5, 8-.", { count: doc.pageCount })}>
                <TextInput id="docx-pages" value={pages} onChange={(e) => setPages(e.target.value)} placeholder={t("All pages")} />
              </Field>
              {err && <p className="text-xs text-red-600">{err}</p>}
              <Checkbox id="docx-images" checked={includeImages} onChange={setIncludeImages} label={msg("Include images, placed roughly where they appear")} />
            </OptionsPanel>
            <Notice>
              {t(LIMITS)} {rich(t("Scanned pages have no text to convert: run them through <ocr></ocr> first."), { ocr: () => <OcrLink /> })}
            </Notice>
          </>
        );
      }}
      run={async ({ file, bytes, pageCount, onProgress, signal }) => {
        const parsed = pages.trim() ? tryParsePages(pages, pageCount) : null;
        if (parsed?.error) throw new UserFacingError(parsed.error);
        const pageNumbers = parsed?.pages.length ? parsed.pages : Array.from({ length: pageCount }, (_, i) => i + 1);
        // One extra progress step for writing the .docx itself.
        const steps = pageNumbers.length + 1;
        const doc = await openPdfJs(bytes);
        try {
          const read = await readPdfForDocx(doc, pageNumbers, {
            includeImages,
            signal,
            onProgress: (done) => onProgress(done, steps),
          });
          const model = buildDocModel(read.pages);
          const stats = modelStats(model);
          if (stats.words === 0) {
            return { kind: "report", title: msg("No text found"), content: <NoTextReport pages={model.pageCount} rotatedText={read.rotatedText} /> };
          }
          if (signal.aborted) throw new DOMException("Aborted", "AbortError");
          const data = await writeDocx(model, read.images, { title: file.name.replace(/\.pdf$/i, "") });
          onProgress(steps, steps);
          return {
            kind: "report",
            title: msg("Word document ready"),
            summary: model.pageCount === 1 ? t("1 page converted to an editable .docx file.") : t("{count} pages converted to an editable .docx file.", { count: model.pageCount }),
            content: (
              <WordReport
                summary={{
                  stats,
                  pages: model.pageCount,
                  emptyPages: model.emptyPages,
                  rotatedText: read.rotatedText,
                  imagesFailed: read.imagesFailed,
                  backgroundsSkipped: read.backgroundsSkipped,
                  includeImages,
                }}
              />
            ),
            download: { data, fileName: outputName(file, "", "docx"), mimeType: DOCX_MIME, label: msg("Download .docx") },
          };
        } finally {
          void doc.loadingTask.destroy();
        }
      }}
    />
  );
}
