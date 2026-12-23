"use client";

import { useCallback, useState } from "react";
import { Check, Copy, Download, Undo2 } from "lucide-react";

import { downloadBlob } from "@/features/pdf/utils/download-utils";

import { SimplePdfTool } from "../core/SimplePdfTool";
import { outputName } from "../core/pdf-io";
import { Checkbox, Field, Notice, OptionsPanel, SecondaryButton } from "../core/ui";
import { OCR_LANGUAGES, ocrPdf, type OcrResult } from "./ops/ocr";
import { AiAssist } from "../ai-kit/AiAssist";
import { cleanOcrAction, stripFences, summarizeTextAction } from "./text-ai";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import type { Translate } from "@/i18n/format";

const PREVIEW_CHARS = 20_000;
/** Below this mean confidence (0–100) a page's text is worth a second look. */
const LOW_CONFIDENCE = 60;
const TXT_MIME = "text/plain;charset=utf-8";
const enc = (s: string) => new TextEncoder().encode(s);
const pageCount = (t: Translate, n: number) => (n === 1 ? t("1 page") : t("{count} pages", { count: n }));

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

function OcrReport({ result, txtName, languages }: { result: OcrResult; txtName: string; languages: string[] }) {
  const t = useT();
  const [copied, setCopied] = useState(false);
  /** AI-cleaned text, when applied. The searchable PDF keeps the original OCR layer. */
  const [cleaned, setCleaned] = useState<string | null>(null);
  const text = cleaned ?? result.text;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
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
  const truncated = text.length > PREVIEW_CHARS;
  const plain = (value: string) => <pre className="whitespace-pre-wrap break-words font-mono text-xs leading-relaxed text-ink">{value}</pre>;

  return (
    <div className="space-y-3">
      {!result.pdf && (
        <Notice tone="warning">
          {blank.length === 1
            ? t("OCR found no readable text on the 1 page it checked, so no searchable PDF was made: it would be the same as your original. If the pages do contain text, check that the right language is selected and that the scan is sharp and upright.")
            : t("OCR found no readable text on the {count} pages it checked, so no searchable PDF was made: it would be the same as your original. If the pages do contain text, check that the right language is selected and that the scan is sharp and upright.", { count: blank.length })}
        </Notice>
      )}
      {result.pdf && blank.length > 0 && (
        <Notice tone="warning">
          {blank.length === 1
            ? t("No text was found on page {pages}, so it is unchanged in the PDF.", { pages: pageList(blank) })
            : t("No text was found on pages {pages}, so they are unchanged in the PDF.", { pages: pageList(blank) })}
        </Notice>
      )}
      {unsure.length > 0 && (
        <Notice tone="warning">
          {unsure.length === 1
            ? t("The text on page {pages} was hard to read (confidence under {percent}%), so expect mistakes there. A sharper scan or the right language usually helps.", { pages: pageList(unsure), percent: LOW_CONFIDENCE })
            : t("The text on pages {pages} was hard to read (confidence under {percent}%), so expect mistakes there. A sharper scan or the right language usually helps.", { pages: pageList(unsure), percent: LOW_CONFIDENCE })}
        </Notice>
      )}
      {kept.length > 0 && (
        <Notice>
          {kept.length === 1
            ? t("Page {pages} already had selectable text and was left as it was.", { pages: pageList(kept) })
            : t("Pages {pages} already had selectable text and were left as they were.", { pages: pageList(kept) })}
        </Notice>
      )}
      {result.pdf && (
        <Notice>
          {t("The pages look exactly as before. The recognised words sit invisibly on top of them, so you can search, select and copy. OCR makes mistakes: check names and numbers against the page before relying on them.")}
        </Notice>
      )}
      {hasText && (
        <>
          <div className="flex flex-wrap items-center gap-2">
            <SecondaryButton onClick={() => downloadBlob(enc(text), cleaned !== null ? txtName.replace(/\.txt$/, "-cleaned.txt") : txtName, TXT_MIME)}>
              <Download size={13} /> {cleaned !== null ? t("Download cleaned text (.txt)") : t("Download text (.txt)")}
            </SecondaryButton>
            <SecondaryButton onClick={() => void copy()}>
              {copied ? <Check size={13} /> : <Copy size={13} />} {copied ? t("Copied") : t("Copy text")}
            </SecondaryButton>
            {cleaned !== null && (
              <SecondaryButton onClick={() => setCleaned(null)}>
                <Undo2 size={13} /> {t("Show original")}
              </SecondaryButton>
            )}
            <AiAssist
              title={msg("AI for recognised text")}
              actions={[
                { ...cleanOcrAction(result.text, languages), apply: (value: string) => setCleaned(stripFences(value)), applyLabel: msg("Show the cleaned text"), render: plain },
                summarizeTextAction(result.text),
              ]}
            />
            <span className="text-xs text-slate-500">
              {cleaned !== null && `${t("AI-cleaned")} · `}
              {pageCount(t, result.pages.length)} · {t("{count} characters", { count: text.length })}
            </span>
          </div>
          <pre className="max-h-96 overflow-auto whitespace-pre-wrap break-words rounded-md border border-slate-200 bg-slate-50 p-3 font-mono text-xs leading-relaxed text-slate-800">
            {truncated ? text.slice(0, PREVIEW_CHARS) : text}
          </pre>
          {cleaned !== null && (
            <p className="text-[11px] text-slate-500">
              {t("Showing the AI-cleaned text. The searchable PDF still carries the original OCR text; compare names and numbers with the page before relying on either.")}
            </p>
          )}
          {truncated && (
            <p className="text-[11px] text-slate-500">
              {t("Preview shows the first {count} characters. The download and Copy text include everything.", { count: PREVIEW_CHARS })}
            </p>
          )}
        </>
      )}
    </div>
  );
}

export default function OcrPdf() {
  const t = useT();
  const [languages, setLanguages] = useState<string[]>(["eng"]);
  const [force, setForce] = useState(false);
  const [status, setStatus] = useState<string>(msg("Starting…"));
  const reset = useCallback(() => setForce(false), []);

  const toggle = (code: string, on: boolean) =>
    setLanguages((current) =>
      // Keep the list's order: Tesseract treats the first language as the main one.
      OCR_LANGUAGES.map((l) => l.code).filter((c) => (c === code ? on : current.includes(c)))
    );

  return (
    <SimplePdfTool
      actionLabel={msg("Make PDF searchable")}
      processingMessage={status}
      onReset={reset}
      intro={
        <Notice>
          {t("Turns a scanned PDF into one you can search, select and copy from, and gives you the text as a .txt file. Text recognition runs in your browser, so the document is not uploaded.")}
        </Notice>
      }
      validate={() => (languages.length ? null : msg("Choose at least one language."))}
      options={() => (
        <OptionsPanel title={msg("Options")}>
          <Field
            label={msg("Languages in the document")}
            hint={msg("Pick only the languages that appear: each extra one makes recognition slower. Each language is a 1–3 MB download the first time, then your browser keeps it.")}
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
            <Checkbox id="ocr-force" checked={force} onChange={setForce} label={msg("Force OCR on all pages")} />
            <p className="text-[11px] text-ink-muted">
              {t("Pages that already have selectable text are normally skipped. Forcing OCR adds a second text layer to those pages, so searches there can match twice.")}
            </p>
          </div>
          <Notice>
            {t("Your PDF never leaves this browser. The only things downloaded are the OCR engine (from this site) and the language files you pick (from the jsDelivr CDN). Nothing from your document is sent with those requests.")}
          </Notice>
        </OptionsPanel>
      )}
      run={async ({ file, bytes, onProgress, signal }) => {
        setStatus(msg("Starting…"));
        const result = await ocrPdf(bytes, { languages, force, onStatus: setStatus, onProgress, signal, t });
        const done = result.pages.filter((p) => p.status === "recognized").length;
        return {
          kind: "report",
          title: result.pdf ? msg("Your PDF is now searchable") : msg("No text recognised"),
          summary: result.pdf
            ? result.pages.length === 1
              ? t("Text recognised on {done} of 1 page.", { done })
              : t("Text recognised on {done} of {total} pages.", { done, total: result.pages.length })
            : undefined,
          content: <OcrReport result={result} txtName={outputName(file, "ocr", "txt")} languages={languages.map((c) => OCR_LANGUAGES.find((l) => l.code === c)?.label ?? c)} />,
          download: result.pdf
            ? { data: result.pdf, fileName: outputName(file, "ocr"), label: msg("Download searchable PDF") }
            : undefined,
        };
      }}
    />
  );
}
