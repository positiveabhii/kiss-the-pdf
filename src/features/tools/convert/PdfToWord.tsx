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

const plural = (n: number, one: string, many = `${one}s`) => `${n.toLocaleString()} ${n === 1 ? one : many}`;
const pageList = (pages: number[]) => `${pages.slice(0, 12).join(", ")}${pages.length > 12 ? "…" : ""}`;

function OcrLink() {
  return (
    <Link href="/ocr-pdf" className="font-medium underline">
      OCR PDF
    </Link>
  );
}

const LIMITS =
  "The result is an editable document, not an exact copy of the page. Multi-column layouts, tables and forms are approximated as plain paragraphs, fonts are replaced with a standard one, and headers, footers and page numbers come through as ordinary text.";

function NoTextReport({ pages, rotatedText }: { pages: number; rotatedText: number }) {
  if (rotatedText > 0) {
    return (
      <Notice tone="warning">
        The only text found is rotated (sideways or diagonal, like a watermark), which can&apos;t be placed in running text, so no Word file was made. If the
        pages are turned the wrong way, fix them with{" "}
        <Link href="/rotate-pdf" className="font-medium underline">
          Rotate PDF
        </Link>{" "}
        and convert the result.
      </Notice>
    );
  }
  return (
    <Notice tone="warning">
      No text was found on {pages === 1 ? "this page" : `any of the ${pages.toLocaleString()} pages`}. This PDF looks scanned: its pages are pictures of
      text, so there is nothing to put into a Word document, and no file was made. Run it through <OcrLink /> first to add a text layer, then convert the
      result here.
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
  const { stats, emptyPages } = summary;
  const parts = [
    plural(stats.words, "word"),
    plural(stats.paragraphs, "paragraph"),
    plural(stats.headings, "heading"),
    plural(stats.listItems, "list item"),
    ...(summary.includeImages ? [plural(stats.images, "image")] : []),
  ];
  return (
    <div className="space-y-3">
      <p className="text-xs text-ink-soft">
        {plural(summary.pages, "page")} · {parts.join(" · ")}
      </p>
      {emptyPages.length > 0 && (
        <Notice tone="warning">
          {plural(emptyPages.length, "page")} had no text ({pageList(emptyPages)}), probably scanned.{" "}
          {summary.includeImages
            ? "Any picture on those pages was kept, but its text is not editable."
            : "Those pages are blank in the Word document."}{" "}
          Run the PDF through <OcrLink /> first to convert them as text.
        </Notice>
      )}
      {summary.imagesFailed > 0 && (
        <Notice tone="warning">
          {plural(summary.imagesFailed, "image")} could not be read and {summary.imagesFailed === 1 ? "was" : "were"} left out. The text around{" "}
          {summary.imagesFailed === 1 ? "it" : "them"} is unaffected.
        </Notice>
      )}
      {summary.backgroundsSkipped > 0 && (
        <Notice>
          {plural(summary.backgroundsSkipped, "full-page background picture")} behind the text {summary.backgroundsSkipped === 1 ? "was" : "were"} left out
          (typical of scans that already have a text layer).
        </Notice>
      )}
      {summary.rotatedText > 0 && (
        <Notice>
          {plural(summary.rotatedText, "piece")} of rotated text (such as a diagonal watermark or a sideways label) {summary.rotatedText === 1 ? "was" : "were"}{" "}
          left out, because it can&apos;t be placed in running text.
        </Notice>
      )}
      <Notice>
        {LIMITS} The file is a standard .docx for Microsoft Word, LibreOffice Writer and Google Docs. Check it against the PDF before you rely on it.
      </Notice>
    </div>
  );
}

export default function PdfToWord() {
  const [pages, setPages] = useState("");
  const [includeImages, setIncludeImages] = useState(true);
  const reset = useCallback(() => setPages(""), []);

  return (
    <SimplePdfTool
      actionLabel="Convert to Word"
      processingMessage="Rebuilding the document…"
      onReset={reset}
      intro={
        <Notice>
          Turns the text of a PDF into an editable Word (.docx) file: headings, paragraphs, bold and italic, simple lists, a page break for each PDF page, and
          optionally the pictures. The layout is approximated, not copied exactly. Scanned PDFs need <OcrLink /> first. Everything happens in your browser.
        </Notice>
      }
      validate={(doc) => (pages.trim() ? tryParsePages(pages, doc.pageCount).error : null)}
      options={(doc) => {
        const err = pages.trim() ? tryParsePages(pages, doc.pageCount).error : null;
        return (
          <>
            <OptionsPanel title="Options">
              <Field label="Pages" htmlFor="docx-pages" hint={`Leave blank for all ${doc.pageCount} pages, or enter e.g. 1-3, 5, 8-.`}>
                <TextInput id="docx-pages" value={pages} onChange={(e) => setPages(e.target.value)} placeholder="All pages" />
              </Field>
              {err && <p className="text-xs text-red-600">{err}</p>}
              <Checkbox id="docx-images" checked={includeImages} onChange={setIncludeImages} label="Include images, placed roughly where they appear" />
            </OptionsPanel>
            <Notice>
              {LIMITS} Scanned pages have no text to convert: run them through <OcrLink /> first.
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
            return { kind: "report", title: "No text found", content: <NoTextReport pages={model.pageCount} rotatedText={read.rotatedText} /> };
          }
          if (signal.aborted) throw new DOMException("Aborted", "AbortError");
          const data = await writeDocx(model, read.images, { title: file.name.replace(/\.pdf$/i, "") });
          onProgress(steps, steps);
          return {
            kind: "report",
            title: "Word document ready",
            summary: `${plural(model.pageCount, "page")} converted to an editable .docx file.`,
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
            download: { data, fileName: outputName(file, "", "docx"), mimeType: DOCX_MIME, label: "Download .docx" },
          };
        } finally {
          void doc.loadingTask.destroy();
        }
      }}
    />
  );
}
