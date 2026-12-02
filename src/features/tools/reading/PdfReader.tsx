"use client";

import { useEffect, useState } from "react";
import type { PDFDocumentProxy } from "pdfjs-dist";

import { Notice } from "../core/ui";
import { AiAssist } from "../ai-kit/AiAssist";
import { extractPageText } from "./ops/page-texts";
import { explainPageAction } from "./ops/reading-ai";
import { ReaderView } from "./viewer/ReaderView";
import { ViewerShell } from "./viewer/ViewerShell";

/** Optional AI on the page being read: its text is read locally and sent only when an action runs. */
function PageAi({ doc, page, fileName }: { doc: PDFDocumentProxy; page: number; fileName: string }) {
  const [text, setText] = useState<{ key: string; value: string } | null>(null);
  const key = `${doc.fingerprints?.[0] ?? ""}:${page}`;
  useEffect(() => {
    let alive = true;
    extractPageText(doc, page)
      .then((value) => alive && setText({ key, value }))
      .catch(() => alive && setText({ key, value: "" }));
    return () => {
      alive = false;
    };
  }, [doc, page, key]);
  return (
    <AiAssist
      label="AI"
      title={`AI on page ${page}`}
      className="!px-2.5 !py-1 !text-xs"
      actions={explainPageAction({ page, pageCount: doc.numPages, fileName, text: text?.key === key ? text.value : null })}
    />
  );
}

/** Read a PDF: thumbnails, continuous scroll, zoom, selectable text. */
export default function PdfReader() {
  return (
    <ViewerShell
      intro={
        <Notice>
          Opens right here in your browser. Shortcuts: ← → pages, Home / End first and last page, + / − zoom, 0 fit
          width. The optional AI button explains or summarizes the page you&apos;re on with your own AI key.
        </Notice>
      }
    >
      {({ doc, file, openAnother }) => (
        <ReaderView doc={doc} fileName={file.name} openAnother={openAnother} toolbarExtra={(page) => <PageAi doc={doc} page={page} fileName={file.name} />} />
      )}
    </ViewerShell>
  );
}
