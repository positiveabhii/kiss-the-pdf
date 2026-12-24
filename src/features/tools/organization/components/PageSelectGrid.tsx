"use client";

import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import { useId, useMemo, useState } from "react";
import type { PDFDocumentProxy } from "pdfjs-dist";

import { PdfPageGrid } from "@/features/pdf/components/shared/PdfPageGrid";

import { SecondaryButton } from "../../core/ui";
import { formatPageList, tryParsePages } from "../ops/ranges";
import { usePageThumbnails } from "./usePageThumbnails";

/**
 * Pick pages by clicking thumbnails or typing a range — the two stay in sync.
 * Controlled: `selected` holds 1-based page numbers.
 */
export function PageSelectGrid({
  pdfjs,
  pageCount,
  selected,
  onChange,
  label = msg("Pages"),
}: {
  pdfjs: PDFDocumentProxy | null;
  pageCount: number;
  selected: Set<number>;
  onChange: (next: Set<number>) => void;
  label?: string;
}) {
  const t = useT();
  const inputId = useId();
  const [text, setText] = useState(() => formatPageList(selected));
  const [error, setError] = useState<string | null>(null);
  const { thumbs, request } = usePageThumbnails(pdfjs);
  const urls = useMemo(() => {
    const m = new Map<number, string>();
    thumbs.forEach((thumb, p) => m.set(p, thumb.url));
    return m;
  }, [thumbs]);

  const set = (next: Set<number>) => {
    onChange(next);
    setText(formatPageList(next));
    setError(null);
  };

  const all = () => set(new Set(Array.from({ length: pageCount }, (_, i) => i + 1)));
  const invert = () =>
    set(new Set(Array.from({ length: pageCount }, (_, i) => i + 1).filter((p) => !selected.has(p))));

  return (
    <div className="space-y-3">
      <div className="space-y-1.5">
        <label htmlFor={inputId} className="block text-xs font-semibold uppercase tracking-wider text-ink-muted">
          {t(label)}
        </label>
        <div className="flex flex-wrap items-center gap-2">
          <input
            id={inputId}
            type="text"
            value={text}
            onChange={(e) => {
              const value = e.target.value;
              setText(value);
              const { pages, error } = tryParsePages(value, pageCount, t);
              setError(error);
              if (!error) onChange(new Set(pages));
            }}
            placeholder={t("e.g. 1-3, 5, 8- (1–{count})", { count: pageCount })}
            aria-invalid={!!error}
            aria-describedby={`${inputId}-hint`}
            className={`flex-1 min-w-[180px] px-3 py-2 text-sm font-mono text-ink bg-white border rounded-md shadow-chunky-sm placeholder:text-ink-muted placeholder:font-sans focus:outline-none focus-visible:ring-2 focus-visible:ring-violet ${
              error ? "border-red-300" : "border-ink/20"
            }`}
          />
          <SecondaryButton onClick={all}>{t("Select all")}</SecondaryButton>
          <SecondaryButton onClick={invert}>{t("Invert")}</SecondaryButton>
          <SecondaryButton onClick={() => set(new Set())} disabled={selected.size === 0}>
            {t("Clear")}
          </SecondaryButton>
        </div>
        <p id={`${inputId}-hint`} className={`text-[11px] ${error ? "text-red-600" : "text-ink-muted"}`} aria-live="polite">
          {error ??
            (pageCount === 1
              ? t("{selected} of 1 page selected. Click thumbnails or type a range.", { selected: selected.size })
              : t("{selected} of {count} pages selected. Click thumbnails or type a range.", { selected: selected.size, count: pageCount }))}
        </p>
      </div>
      <PdfPageGrid
        pageCount={pageCount}
        thumbnails={urls}
        selectedPages={selected}
        onTogglePage={(p) => {
          const next = new Set(selected);
          if (next.has(p)) next.delete(p);
          else next.add(p);
          set(next);
        }}
        onLoadThumbnail={request}
      />
    </div>
  );
}
