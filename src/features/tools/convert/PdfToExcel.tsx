"use client";

import { useCallback, useState } from "react";
import Link from "@/i18n/link";

import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { DownloadButton } from "@/features/tools/kit/ui";
import { serializeRows } from "@/features/tools/data/csv/csv-core";
import { SimplePdfTool } from "../core/SimplePdfTool";
import { openPdfJs } from "../core/pdfjs";
import { outputName, UserFacingError } from "../core/pdf-io";
import { Checkbox, Field, Notice, OptionsPanel, TextInput } from "../core/ui";
import { tryParsePages } from "../organization/ops/ranges";
import { extractTables, padRows, type PageTable } from "./ops/pdf-table";
import { columnName, writeXlsx, XLSX_MIME } from "./ops/xlsx-write";

type Format = "xlsx" | "csv";
type Layout = "per-page" | "one-sheet";

const plural = (n: number, one: string, many = `${one}s`) => `${n.toLocaleString()} ${n === 1 ? one : many}`;
const pageList = (pages: number[]) => `${pages.slice(0, 12).join(", ")}${pages.length > 12 ? "…" : ""}`;
const PREVIEW_ROWS = 200;

const LIMITS =
  "Rows and columns are worked out from where the text sits on the page, so tables whose columns are separated by clear white space convert best. Merged cells, text that wraps onto two lines inside a cell, and charts come out imperfectly; check the sheet before you rely on it.";

function OcrLink() {
  return (
    <Link href="/ocr-pdf" className="font-medium underline">
      OCR PDF
    </Link>
  );
}

/** All selected pages stacked into one table (a blank row between pages). */
function combine(pages: PageTable[]): string[][] {
  const rows: string[][] = [];
  for (const p of pages) {
    if (!p.rows.length) continue;
    if (rows.length) rows.push([]);
    rows.push(...p.rows);
  }
  return padRows(rows);
}

function PreviewGrid({ pages }: { pages: PageTable[] }) {
  const withRows = pages.filter((p) => p.rows.length);
  const [at, setAt] = useState(withRows[0]?.page ?? 0);
  const current = withRows.find((p) => p.page === at) ?? withRows[0];
  if (!current) return null;
  const rows = current.rows.slice(0, PREVIEW_ROWS);
  return (
    <div className="space-y-2">
      {withRows.length > 1 && (
        <Field label="Preview page" htmlFor="x-preview-page">
          <select
            id="x-preview-page"
            value={current.page}
            onChange={(e) => setAt(Number(e.target.value))}
            className="w-full rounded-lg border-2 border-ink bg-white px-2 py-1.5 text-sm text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-violet"
          >
            {withRows.map((p) => (
              <option key={p.page} value={p.page}>
                Page {p.page} · {plural(p.rows.length, "row")} × {plural(p.columns, "column")}
              </option>
            ))}
          </select>
        </Field>
      )}
      <div className="kp-scroll max-h-[50vh] overflow-auto rounded-lg border-2 border-ink bg-white">
        <table className="w-full border-collapse text-left text-[12px]">
          <caption className="sr-only">Preview of page {current.page} as a spreadsheet</caption>
          <thead className="sticky top-0 bg-butter-soft">
            <tr>
              <th scope="col" className="border-b-2 border-r border-ink/30 px-2 py-1 font-mono text-[10px] text-ink-muted">
                #
              </th>
              {Array.from({ length: current.columns }, (_, c) => (
                <th key={c} scope="col" className="border-b-2 border-ink px-2 py-1 font-mono text-[10px] font-bold text-ink-muted">
                  {columnName(c)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i} className="border-b border-ink/10 odd:bg-white even:bg-cream/60">
                <th scope="row" className="border-r border-ink/30 px-2 py-1 text-right font-mono text-[10px] font-normal text-ink-muted">
                  {i + 1}
                </th>
                {r.map((c, j) => (
                  <td key={j} className="max-w-[280px] truncate whitespace-nowrap px-2 py-1 text-ink" title={c}>
                    {c}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {current.rows.length > PREVIEW_ROWS && (
        <p className="text-[11px] text-ink-muted">
          Showing the first {PREVIEW_ROWS} of {current.rows.length.toLocaleString()} rows on this page. The download has them all.
        </p>
      )}
    </div>
  );
}

interface Summary {
  pages: PageTable[];
  emptyPages: number[];
  sidewaysPages: number[];
  rotated: number;
  format: Format;
  other: { data: () => Promise<Uint8Array> | Uint8Array; fileName: string; mime: string; label: string };
}

function ExcelReport({ summary }: { summary: Summary }) {
  const { pages, emptyPages, sidewaysPages } = summary;
  const rows = pages.reduce((n, p) => n + p.rows.length, 0);
  return (
    <div className="space-y-3">
      <p className="text-xs text-ink-soft">
        {plural(pages.length, "page")} read · {plural(rows, "row")}
      </p>
      <PreviewGrid pages={pages} />
      {emptyPages.length > 0 && (
        <Notice tone="warning">
          {plural(emptyPages.length, "page")} had no text ({pageList(emptyPages)}) and {emptyPages.length === 1 ? "is" : "are"} missing from the sheet. Those pages
          are probably scanned images: run the PDF through <OcrLink /> first to add a text layer, then convert it here.
        </Notice>
      )}
      {sidewaysPages.length > 0 && (
        <Notice tone="warning">
          On {plural(sidewaysPages.length, "page")} ({pageList(sidewaysPages)}) the text runs sideways, so it was left out. Turn those pages upright with{" "}
          <Link href="/rotate-pdf" className="font-medium underline">
            Rotate PDF
          </Link>{" "}
          and convert again.
        </Notice>
      )}
      <Notice>{LIMITS}</Notice>
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-ink-soft">Also available:</span>
        <DownloadButton data={summary.other.data} fileName={summary.other.fileName} mime={summary.other.mime} label={summary.other.label} />
      </div>
    </div>
  );
}

function NoTextReport({ pages, sideways }: { pages: number; sideways: number }) {
  if (sideways > 0) {
    return (
      <Notice tone="warning">
        The only text found runs sideways, which can&apos;t be laid out in rows, so no spreadsheet was made. Turn the pages upright with{" "}
        <Link href="/rotate-pdf" className="font-medium underline">
          Rotate PDF
        </Link>{" "}
        and convert the result.
      </Notice>
    );
  }
  return (
    <Notice tone="warning">
      No text was found on {pages === 1 ? "this page" : `any of the ${pages.toLocaleString()} pages`}, so no spreadsheet was made. This PDF looks scanned: its pages
      are pictures of text. Run it through <OcrLink /> first to add a text layer, then convert the result here.
    </Notice>
  );
}

export default function PdfToExcel() {
  const [pages, setPages] = useState("");
  const [format, setFormat] = useState<Format>("xlsx");
  const [layout, setLayout] = useState<Layout>("per-page");
  const [tableRowsOnly, setTableRowsOnly] = useState(false);
  const [numbers, setNumbers] = useState(true);
  const reset = useCallback(() => setPages(""), []);

  return (
    <SimplePdfTool
      actionLabel={format === "xlsx" ? "Convert to Excel" : "Convert to CSV"}
      processingMessage="Reading the tables…"
      onReset={reset}
      intro={
        <Notice>
          Turns the tables in a PDF into an Excel (.xlsx) or CSV file: the text on each page is laid out in rows and columns, numbers are stored as numbers,
          and you see a preview before you download. Scanned PDFs need <OcrLink /> first. Everything happens in your browser; the PDF is never uploaded.
        </Notice>
      }
      validate={(doc) => (pages.trim() ? tryParsePages(pages, doc.pageCount).error : null)}
      options={(doc) => {
        const err = pages.trim() ? tryParsePages(pages, doc.pageCount).error : null;
        return (
          <>
            <OptionsPanel title="Options">
              <SegmentedControl
                label="Format"
                value={format}
                onChange={setFormat}
                options={[
                  { value: "xlsx", label: "Excel .xlsx" },
                  { value: "csv", label: "CSV" },
                ]}
              />
              <Field label="Pages" htmlFor="x-pages" hint={`Leave blank for all ${doc.pageCount} pages, or enter e.g. 1-3, 5, 8-.`}>
                <TextInput id="x-pages" value={pages} onChange={(e) => setPages(e.target.value)} placeholder="All pages" />
              </Field>
              {err && <p className="text-xs text-red-600">{err}</p>}
              {format === "xlsx" ? (
                <SegmentedControl
                  label="Sheets"
                  value={layout}
                  onChange={setLayout}
                  options={[
                    { value: "per-page", label: "One sheet per page" },
                    { value: "one-sheet", label: "All pages on one sheet" },
                  ]}
                />
              ) : (
                <p className="text-xs text-ink-soft">A CSV file holds one table, so all pages are stacked in it with a blank row between pages.</p>
              )}
              <Checkbox id="x-table-only" checked={tableRowsOnly} onChange={setTableRowsOnly} label="Only keep table rows (skip titles, paragraphs and page numbers)" />
              {format === "xlsx" && <Checkbox id="x-numbers" checked={numbers} onChange={setNumbers} label="Store numbers as numbers, so they sum and sort (leading zeros stay text)" />}
            </OptionsPanel>
            <Notice>
              {LIMITS} Scanned pages have no text to read: run them through <OcrLink /> first.
            </Notice>
          </>
        );
      }}
      run={async ({ file, bytes, pageCount, onProgress, signal }) => {
        const parsed = pages.trim() ? tryParsePages(pages, pageCount) : null;
        if (parsed?.error) throw new UserFacingError(parsed.error);
        const pageNumbers = parsed?.pages.length ? parsed.pages : Array.from({ length: pageCount }, (_, i) => i + 1);
        const doc = await openPdfJs(bytes);
        try {
          const read = await extractTables(doc, pageNumbers, { tableRowsOnly }, (done, total) => onProgress(done, total + 1), signal);
          const totalRows = read.pages.reduce((n, p) => n + p.rows.length, 0);
          if (totalRows === 0) {
            return {
              kind: "report",
              title: "No table text found",
              content: <NoTextReport pages={pageNumbers.length} sideways={read.sidewaysPages.length} />,
            };
          }
          if (signal.aborted) throw new DOMException("Aborted", "AbortError");
          const withRows = read.pages.filter((p) => p.rows.length);
          const sheets =
            layout === "one-sheet" || withRows.length === 1
              ? [{ name: "Tables", rows: combine(read.pages) }]
              : withRows.map((p) => ({ name: `Page ${p.page}`, rows: p.rows }));
          const makeXlsx = () => writeXlsx(sheets, { numbers });
          const makeCsv = () => new TextEncoder().encode(serializeRows(combine(read.pages), { delimiter: ",", newline: "\r\n", bom: true, escapeFormulas: true }));
          const xlsxName = outputName(file, "", "xlsx");
          const csvName = outputName(file, "", "csv");
          const data = format === "xlsx" ? await makeXlsx() : makeCsv();
          onProgress(pageNumbers.length + 1, pageNumbers.length + 1);
          return {
            kind: "report",
            title: format === "xlsx" ? "Spreadsheet ready" : "CSV ready",
            summary: `${plural(totalRows, "row")} from ${plural(withRows.length, "page")}${format === "xlsx" ? ` on ${plural(sheets.length, "sheet")}` : ""}.`,
            content: (
              <ExcelReport
                summary={{
                  pages: read.pages,
                  emptyPages: read.emptyPages,
                  sidewaysPages: read.sidewaysPages,
                  rotated: read.rotated,
                  format,
                  other:
                    format === "xlsx"
                      ? { data: makeCsv, fileName: csvName, mime: "text/csv;charset=utf-8", label: "CSV" }
                      : { data: makeXlsx, fileName: xlsxName, mime: XLSX_MIME, label: "Excel .xlsx" },
                }}
              />
            ),
            download:
              format === "xlsx"
                ? { data, fileName: xlsxName, mimeType: XLSX_MIME, label: "Download .xlsx" }
                : { data, fileName: csvName, mimeType: "text/csv", label: "Download .csv" },
          };
        } finally {
          void doc.loadingTask.destroy();
        }
      }}
    />
  );
}
