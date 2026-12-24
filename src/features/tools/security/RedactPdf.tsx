"use client";

import { useCallback, useState } from "react";
import Link from "@/i18n/link";
import type { PDFDocumentProxy } from "pdfjs-dist";
import { Loader2, Search, Trash2 } from "lucide-react";

import { SimplePdfTool } from "../core/SimplePdfTool";
import { PageViewer } from "../core/PageViewer";
import { outputName } from "../core/pdf-io";
import { Checkbox, Field, Notice, OptionsPanel, SecondaryButton, Select } from "../core/ui";
import { PageNav } from "../pages/components/PageNav";
import { formatFileSize } from "@/features/pdf/utils/format-file-size";
import { RedactOverlay } from "./components/RedactOverlay";
import { findMarks, markId, mergeMarks, PRESETS, redactPdf, type Preset, type RedactColor, type RedactMark } from "./ops/redact";
import { findSensitiveAction, REDACT_AI_BUDGET, type RedactSuggestion } from "./ops/redact-ai";
import { PageTextLoader } from "../reading/ops/page-text-loader";
import { AiAssist } from "../ai-kit/AiAssist";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import { rich } from "@/i18n/rich";

export default function RedactPdf() {
  const t = useT();
  const areas = (n: number) => (n === 1 ? t("1 area") : t("{count} areas", { count: n }));
  const pages = (n: number) => (n === 1 ? t("1 page") : t("{count} pages", { count: n }));
  const boxes = (n: number) => (n === 1 ? t("1 box on:") : t("{count} boxes on:", { count: n }));
  const [marks, setMarks] = useState<RedactMark[]>([]);
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<string | null>(null);
  const [color, setColor] = useState<RedactColor>("black");
  const [dpi, setDpi] = useState<"150" | "200" | "300">("200");
  const [removeMetadata, setRemoveMetadata] = useState(true);
  const [query, setQuery] = useState("");
  const [caseSensitive, setCaseSensitive] = useState(false);
  const [wholeWord, setWholeWord] = useState(false);
  const [finding, setFinding] = useState(false);
  const [findMsg, setFindMsg] = useState<{ tone: "info" | "warning"; text: React.ReactNode } | null>(null);
  // Page text for the optional AI pass, read once per opened file. Nothing is sent until that action runs.
  const [pageTexts, setPageTexts] = useState<string[] | null>(null);

  const reset = useCallback(() => {
    setMarks([]);
    setPage(1);
    setSelected(null);
    setQuery("");
    setFindMsg(null);
    setPageTexts(null);
  }, []);

  const deleteMark = useCallback((id: string) => {
    setMarks((all) => all.filter((m) => m.id !== id));
    setSelected(null);
  }, []);

  async function find(pdfjs: PDFDocumentProxy, what: { query: string } | { preset: Preset }) {
    setFinding(true);
    setFindMsg(null);
    try {
      const res = await findMarks(pdfjs, "query" in what ? { query: what.query, caseSensitive, wholeWord } : what);
      const label = "query" in what ? `“${what.query.trim()}”` : t(what.preset.label).toLowerCase();
      if (res.matches === 0) {
        setFindMsg({
          tone: "warning",
          text:
            res.pagesWithoutText === pdfjs.numPages
              ? (
                rich(t("This PDF has no text layer (it looks scanned), so text search can't find anything. Draw boxes by hand, or run it through <a>OCR PDF</a> first to add a text layer."), {
                  a: (c) => (
                    <Link href="/ocr-pdf" className="font-semibold underline">
                      {c}
                    </Link>
                  ),
                })
              )
              : t("No {label} found.", { label }),
        });
        return;
      }
      setMarks((all) => mergeMarks(all, res.marks));
      const first = res.marks[0]?.page;
      if (first) setPage(first);
      setFindMsg({
        tone: res.pagesWithoutText ? "warning" : "info",
        text:
          (res.matches === 1
            ? t("Marked 1 match for {label} on {pages}. Review them before redacting.", { label, pages: pages(res.pagesWithMatches) })
            : t("Marked {count} matches for {label} on {pages}. Review them before redacting.", { count: res.matches, label, pages: pages(res.pagesWithMatches) })) +
          (res.pagesWithoutText ? ` ${t("{pages} had no text layer and couldn't be searched.", { pages: pages(res.pagesWithoutText) })}` : ""),
      });
    } finally {
      setFinding(false);
    }
  }

  /** Mark verified AI suggestions with the same text search as Find & redact, on the page each one names. */
  async function markSuggestions(pdfjs: PDFDocumentProxy, items: RedactSuggestion[]) {
    setFinding(true);
    setFindMsg(null);
    try {
      const added: RedactMark[] = [];
      for (const item of items.slice(0, 80)) {
        const res = await findMarks(pdfjs, { query: item.text, caseSensitive: true, wholeWord: false });
        added.push(...res.marks.filter((m) => m.page === item.page).map((m) => ({ ...m, label: item.reason ? `${m.label} (${item.reason})` : m.label })));
      }
      setMarks((all) => mergeMarks(all, added));
      const first = added[0]?.page;
      if (first) setPage(first);
      setFindMsg({
        tone: added.length ? "info" : "warning",
        text: added.length
          ? t("AI suggestions marked {areas} on {pages}. Check each one: delete any box that shouldn't be redacted.", { areas: areas(added.length), pages: pages(new Set(added.map((m) => m.page)).size) })
          : t("None of the AI suggestions could be located on the page, so nothing was marked."),
      });
    } finally {
      setFinding(false);
    }
  }

  const pagesMarked = [...new Set(marks.map((m) => m.page))].sort((a, b) => a - b);
  const countOn = (p: number) => marks.filter((m) => m.page === p).length;

  return (
    <SimplePdfTool
      preview
      actionLabel={marks.length ? t("Redact {areas} on {pages}", { areas: areas(marks.length), pages: pages(pagesMarked.length) }) : msg("Redact PDF")}
      processingMessage={msg("Redacting pages…")}
      onReset={reset}
      validate={() => (marks.length ? null : msg("Draw boxes on the page, or use Find & redact, to mark what to remove."))}
      intro={
        <Notice>
          {t("Redaction permanently removes what you mark. Unlike covering text with a box, the content underneath is deleted, not hidden, so it can't be copied, searched or recovered from the file.")}
        </Notice>
      }
      options={(doc) => {
        const p = Math.min(page, doc.pageCount);
        const onPage = marks.filter((m) => m.page === p);
        return (
          <>
            <OptionsPanel title={msg("Mark areas to redact")}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <PageNav page={p} count={doc.pageCount} onChange={(n) => { setPage(n); setSelected(null); }} label={msg("Page")} />
                <div className="flex gap-2">
                  {onPage.length > 0 && (
                    <SecondaryButton onClick={() => setMarks((all) => all.filter((m) => m.page !== p))}>{t("Clear this page")}</SecondaryButton>
                  )}
                  {marks.length > 0 && (
                    <SecondaryButton onClick={() => { setMarks([]); setSelected(null); }}>
                      <Trash2 size={12} /> {t("Clear all")}
                    </SecondaryButton>
                  )}
                </div>
              </div>
              <p className="text-[11px] text-slate-500">
                {t("Drag on the page to draw a box over anything to remove. Click a box to select it, then press Delete or its × to remove it.")}
              </p>
              {doc.pdfjs ? (
                <PageViewer doc={doc.pdfjs} pageNumber={p} maxWidth={560}>
                  {(geom) => (
                    <RedactOverlay
                      geom={geom}
                      page={p}
                      marks={onPage}
                      color={color}
                      selectedId={selected}
                      onSelect={setSelected}
                      onDelete={deleteMark}
                      onAdd={(r) => setMarks((all) => [...all, { id: markId(), page: p, ...r, source: "manual" }])}
                    />
                  )}
                </PageViewer>
              ) : (
                <p className="text-xs text-slate-500">{t("Preparing page preview…")}</p>
              )}
              {pagesMarked.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 text-xs" aria-label={t("Pages with redactions")}>
                  <span className="font-semibold text-slate-600">{boxes(marks.length)}</span>
                  {pagesMarked.map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => { setPage(n); setSelected(null); }}
                      className={`rounded-full px-2 py-0.5 font-mono ${n === p ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}
                    >
                      p.{n} <span className="opacity-60">({countOn(n)})</span>
                    </button>
                  ))}
                </div>
              )}
            </OptionsPanel>

            <OptionsPanel title={msg("Find & redact")}>
              <form
                className="flex gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (doc.pdfjs && query.trim()) void find(doc.pdfjs, { query });
                }}
              >
                <div className="relative flex-1">
                  <Search size={14} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    id="redact-search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={t("Word or phrase, e.g. a name")}
                    className="w-full rounded-md border border-slate-200 py-2 pl-8 pr-3 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
                  />
                </div>
                <button
                  type="submit"
                  disabled={!doc.pdfjs || !query.trim() || finding}
                  className="inline-flex items-center gap-1.5 rounded-md bg-slate-900 px-3 text-xs font-semibold text-white disabled:opacity-40"
                >
                  {finding && <Loader2 size={13} className="animate-spin" />} {t("Find & mark")}
                </button>
              </form>
              <div className="flex flex-wrap gap-4">
                <Checkbox id="redact-case" checked={caseSensitive} onChange={setCaseSensitive} label={msg("Match case")} />
                <Checkbox id="redact-word" checked={wholeWord} onChange={setWholeWord} label={msg("Whole words only")} />
              </div>
              <div className="space-y-1.5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">{t("Quick find")}</p>
                <div className="flex flex-wrap gap-2">
                  {PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      disabled={!doc.pdfjs || finding}
                      onClick={() => doc.pdfjs && void find(doc.pdfjs, { preset })}
                      title={t(preset.hint)}
                      className="rounded-full border border-slate-200 px-3 py-1 text-xs text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                    >
                      {t(preset.label)}
                    </button>
                  ))}
                </div>
                <p className="text-[11px] text-slate-500">
                  {t("Pattern matches can miss unusual formats or catch extra numbers, so check every page before redacting.")}
                </p>
              </div>
              {doc.pdfjs && (
                <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
                  <PageTextLoader source={doc.pdfjs} maxChars={REDACT_AI_BUDGET * 2} onDone={setPageTexts} />
                  <AiAssist
                    label={msg("Find more with AI")}
                    title={msg("AI redaction suggestions")}
                    actions={[
                      {
                        ...findSensitiveAction({
                          pageTexts,
                          pageCount: doc.pageCount,
                          already: [...new Set(marks.map((m) => m.label).filter((l): l is string => !!l))],
                          apply: (items) => doc.pdfjs && void markSuggestions(doc.pdfjs, items),
                        }),
                        render: (items: RedactSuggestion[]) =>
                          items.length ? (
                            <ul className="space-y-1.5 text-sm">
                              {items.map((it) => (
                                <li key={`${it.page}:${it.text}`} className="flex gap-2">
                                  <span className="shrink-0 font-mono text-xs text-ink-muted">p.{it.page}</span>
                                  <span className="min-w-0">
                                    <span className="font-semibold text-ink">{it.text}</span>
                                    {it.reason && <span className="text-ink-muted"> · {it.reason}</span>}
                                  </span>
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <p className="text-sm text-ink-soft">{t("No further sensitive items found on the pages that were checked.")}</p>
                          ),
                      },
                    ]}
                  />
                  <p className="min-w-0 flex-1 text-[11px] text-slate-500">{t("Optional: an AI extra pass with your own key. Only text found word for word on the page is marked, for you to review.")}</p>
                </div>
              )}
              {findMsg && <Notice tone={findMsg.tone}>{findMsg.text}</Notice>}
            </OptionsPanel>

            <OptionsPanel title={msg("Output")}>
              <div className="flex flex-wrap gap-4">
                <Field label={msg("Box colour")} htmlFor="redact-color">
                  <Select id="redact-color" value={color} onChange={setColor} options={[{ value: "black", label: msg("Black") }, { value: "white", label: msg("White") }]} />
                </Field>
                <Field label={msg("Quality of redacted pages")} htmlFor="redact-dpi">
                  <Select
                    id="redact-dpi"
                    value={dpi}
                    onChange={setDpi}
                    options={[
                      { value: "150", label: msg("150 DPI (smaller file)") },
                      { value: "200", label: msg("200 DPI (recommended)") },
                      { value: "300", label: msg("300 DPI (print quality)") },
                    ]}
                  />
                </Field>
              </div>
              <Checkbox id="redact-metadata" checked={removeMetadata} onChange={setRemoveMetadata} label={msg("Remove document metadata (title, author, XMP)")} />
            </OptionsPanel>

            <Notice tone="warning">
              {t("Each page with a redaction is turned into an image so nothing under the boxes survives. Text on those pages can no longer be selected or searched; pages without redactions keep their text. Bookmarks and form fields are not carried over. Keep your original file.")}
            </Notice>
          </>
        );
      }}
      run={async ({ file, bytes, onProgress, signal }) => {
        const res = await redactPdf(bytes, marks, { dpi: Number(dpi) as 150 | 200 | 300, color, removeMetadata, onProgress, signal });
        const v = res.verification;
        return {
          kind: "file",
          data: res.bytes,
          fileName: outputName(file, "redacted"),
          title: v.ok ? msg("PDF redacted") : msg("PDF redacted: check the result"),
          summary: [
            t("{areas} removed on {pages} · {size}.", { areas: areas(marks.length), pages: pages(res.redactedPages.length), size: formatFileSize(res.bytes.byteLength) }),
            v.ok
              ? t("Verified: no text remains under redactions (redacted pages contain no text or annotations).")
              : t("Verification found leftovers on redacted pages (text items: {text}, annotations: {annotations}).", { text: v.textItemsLeft, annotations: v.annotationsLeft }),
            removeMetadata ? t("Document metadata removed.") : "",
          ]
            .filter(Boolean)
            .join(" "),
        };
      }}
    />
  );
}
