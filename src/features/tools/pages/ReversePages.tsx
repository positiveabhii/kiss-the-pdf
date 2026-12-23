"use client";

import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import { PDFDocument } from "pdf-lib";

import { SimplePdfTool } from "../core/SimplePdfTool";
import { loadPdf, outputName, savePdf } from "../core/pdf-io";
import { Notice } from "../core/ui";

/** Reverse page order: last page first. Reference implementation of a SimplePdfTool. */
export default function ReversePages() {
  const t = useT();
  return (
    <SimplePdfTool
      actionLabel={msg("Reverse page order")}
      processingMessage={msg("Reversing pages…")}
      validate={(doc) => (doc.pageCount < 2 ? msg("This PDF has only one page.") : null)}
      options={(doc) => (
        <Notice>
          {t("Page {last} will become page 1, and page 1 will become page {last}.", { last: doc.pageCount })}
        </Notice>
      )}
      run={async ({ file, bytes, onProgress }) => {
        const src = await loadPdf(bytes);
        const out = await PDFDocument.create();
        const order = src.getPageIndices().reverse();
        const pages = await out.copyPages(src, order);
        pages.forEach((p, i) => {
          onProgress(i + 1, pages.length);
          out.addPage(p);
        });
        return {
          kind: "file",
          data: await savePdf(out),
          fileName: outputName(file, "reversed"),
          title: msg("Pages reversed"),
          summary: t("{count} pages, now in reverse order.", { count: pages.length }),
        };
      }}
    />
  );
}
