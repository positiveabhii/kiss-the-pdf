"use client";

import { useCallback, useState } from "react";
import { Check, Copy, Download } from "lucide-react";

import { downloadBlob } from "@/features/pdf/utils/download-utils";

import { SimplePdfTool } from "../core/SimplePdfTool";
import { outputName } from "../core/pdf-io";
import { Checkbox, Field, Notice, OptionsPanel, SecondaryButton } from "../core/ui";
import { OCR_LANGUAGES, ocrPdf, type OcrResult } from "./ops/ocr";

const PREVIEW_CHARS = 20_000;
/** Below this mean confidence (0–100) a page's text is worth a second look. */
const LOW_CONFIDENCE = 60;
const TXT_MIME = "text/plain;charset=utf-8";
const enc = (s: string) => new TextEncoder().encode(s);
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

/** [1, 2, 3, 5, 8, 9] → "1–3, 5, 8–9", cut short after `max` groups. */
function pageList(pages: number[], max = 12): string {
  const groups: string[] = [];
  for (let i = 0; i < pages.length; i++) {
    let j = i;
    while (j + 1 < pages.length && pages[j + 1] === pages[j] + 1) j++;
    groups.push(j > i ? `${pages[i]}–${pages[j]}` : `${pages[i]}`);
    i = j;
  }
  return groups.length > max ? `${groups.slice(0, max).join(", ")}…` : groups.join(", ");
}

function OcrReport({ result, txtName }: { result: OcrResult; txtName: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(result.text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };

  const numbers = (status: OcrResult["pages"][number]["status"]) =>
    result.pages.filter((p) => p.status === status).map((p) => p.page);
  const kept = numbers("kept");
  const blank = numbers("blank");
  const unsure = result.pages
    .filter((p) => p.status === "recognized" && (p.confidence ?? 100) < LOW_CONFIDENCE)
    .map((p) => p.page);
  const hasText = result.pages.some((p) => p.text.trim());
  const truncated = result.text.length > PREVIEW_CHARS;

  return (
    <div className="space-y-3">
      {!result.pdf && (
        <Notice tone="warning">
          OCR found no readable text on the {plural(blank.length, "page")} it checked, so no searchable PDF was made: it
          would be the same as your original. If the pages do contain text, check that the right language is selected
          and that the scan is sharp and upright.
        </Notice>
      )}
      {result.pdf && blank.length > 0 && (
        <Notice tone="warning">
          No text was found on {blank.length === 1 ? "page" : "pages"} {pageList(blank)}, so{" "}
          {blank.length === 1 ? "it is" : "they are"} unchanged in the PDF.
        </Notice>
      )}
      {unsure.length > 0 && (
        <Notice tone="warning">
          The text on {unsure.length === 1 ? "page" : "pages"} {pageList(unsure)} was hard to read (confidence under{" "}
          {LOW_CONFIDENCE}%), so expect mistakes there. A sharper scan or the right language usually helps.
        </Notice>
      )}
      {kept.length > 0 && (
        <Notice>
          {kept.length === 1 ? "Page" : "Pages"} {pageList(kept)} already had selectable text and{" "}
          {kept.length === 1 ? "was" : "were"} left as {kept.length === 1 ? "it was" : "they were"}.
        </Notice>
      )}
      {result.pdf && (
        <Notice>
          The pages look exactly as before. The recognised words sit invisibly on top of them, so you can search, select
          and copy. OCR makes mistakes: check names and numbers against the page before relying on them.
        </Notice>
      )}
      {hasText && (
        <>
          <div className="flex flex-wrap items-center gap-2">
            <SecondaryButton onClick={() => downloadBlob(enc(result.text), txtName, TXT_MIME)}>
              <Download size={13} /> Download text (.txt)
            </SecondaryButton>
            <SecondaryButton onClick={() => void copy()}>
              {copied ? <Check size={13} /> : <Copy size={13} />} {copied ? "Copied" : "Copy text"}
            </SecondaryButton>
            <span className="text-xs text-slate-500">
              {plural(result.pages.length, "page")} · {result.text.length.toLocaleString()} characters
            </span>
          </div>
          <pre className="max-h-96 overflow-auto whitespace-pre-wrap break-words rounded-md border border-slate-200 bg-slate-50 p-3 font-mono text-xs leading-relaxed text-slate-800">
            {truncated ? result.text.slice(0, PREVIEW_CHARS) : result.text}
          </pre>
          {truncated && (
            <p className="text-[11px] text-slate-500">
              Preview shows the first {PREVIEW_CHARS.toLocaleString()} characters. The download and Copy text include
              everything.
            </p>
          )}
        </>
      )}
    </div>
  );
}

export default function OcrPdf() {
  const [languages, setLanguages] = useState<string[]>(["eng"]);
  const [force, setForce] = useState(false);
  const [status, setStatus] = useState("Starting…");
  const reset = useCallback(() => setForce(false), []);

  const toggle = (code: string, on: boolean) =>
    setLanguages((current) =>
      // Keep the list's order: Tesseract treats the first language as the main one.
      OCR_LANGUAGES.map((l) => l.code).filter((c) => (c === code ? on : current.includes(c)))
    );

  return (
    <SimplePdfTool
      actionLabel="Make PDF searchable"
      processingMessage={status}
      onReset={reset}
      intro={
        <Notice>
          Turns a scanned PDF into one you can search, select and copy from, and gives you the text as a .txt file. Text
          recognition runs in your browser, so the document is not uploaded.
        </Notice>
      }
      validate={() => (languages.length ? null : "Choose at least one language.")}
      options={(doc) => (
        <OptionsPanel title="Options">
          <Field
            label="Languages in the document"
            hint="Pick only the languages that appear: each extra one makes recognition slower. Each language is a 1–3 MB download the first time, then your browser keeps it."
          >
            <div className="grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-4">
              {OCR_LANGUAGES.map((l) => (
                <Checkbox
                  key={l.code}
                  id={`ocr-lang-${l.code}`}
                  checked={languages.includes(l.code)}
                  onChange={(on) => toggle(l.code, on)}
                  label={l.label}
                />
              ))}
            </div>
          </Field>
          <div className="space-y-1">
            <Checkbox id="ocr-force" checked={force} onChange={setForce} label="Force OCR on all pages" />
            <p className="text-[11px] text-ink-muted">
              {doc.pageCount === 1 ? "A page" : "Pages"} that already {doc.pageCount === 1 ? "has" : "have"} selectable
              text {doc.pageCount === 1 ? "is" : "are"} skipped. Forcing OCR adds a second text layer to{" "}
              {doc.pageCount === 1 ? "it" : "them"}, so searches there can match twice.
            </p>
          </div>
          <Notice>
            Your PDF never leaves this browser. The only things downloaded are the OCR engine (from this site) and the
            language files you pick (from the jsDelivr CDN). Nothing from your document is sent with those requests.
          </Notice>
        </OptionsPanel>
      )}
      run={async ({ file, bytes, onProgress, signal }) => {
        setStatus("Starting…");
        const result = await ocrPdf(bytes, { languages, force, onStatus: setStatus, onProgress, signal });
        const done = result.pages.filter((p) => p.status === "recognized").length;
        return {
          kind: "report",
          title: result.pdf ? "Your PDF is now searchable" : "No text recognised",
          summary: result.pdf
            ? `Text recognised on ${done} of ${plural(result.pages.length, "page")}.`
            : undefined,
          content: <OcrReport result={result} txtName={outputName(file, "ocr", "txt")} />,
          download: result.pdf
            ? { data: result.pdf, fileName: outputName(file, "ocr"), label: "Download searchable PDF" }
            : undefined,
        };
      }}
    />
  );
}
