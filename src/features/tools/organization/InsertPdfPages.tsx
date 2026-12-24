"use client";

import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import { useState } from "react";

import { outputName } from "../core/pdf-io";
import { Field, Notice, NumberInput, OptionsPanel, PrimaryButton, Select, TextInput } from "../core/ui";
import type { OpenedPdf } from "./components/open-pdf";
import { PdfFileSlot } from "./components/PdfFileSlot";
import { useToolRun } from "./components/useToolRun";
import { insertPdfPages, type InsertPdfOptions } from "./ops/insert";
import { tryParsePages } from "./ops/ranges";

type Position = InsertPdfOptions["position"];

/** Insert pages from a second PDF into a main PDF at a chosen position. */
export default function InsertPdfPages() {
  const t = useT();
  const [main, setMain] = useState<OpenedPdf | null>(null);
  const [other, setOther] = useState<OpenedPdf | null>(null);
  const [range, setRange] = useState("");
  const [position, setPosition] = useState<Position>("after");
  const [page, setPage] = useState(1);
  const { view, execute, error } = useToolRun({
    processingMessage: msg("Inserting pages…"),
    onStartOver: () => {
      setMain(null);
      setOther(null);
      setRange("");
      setPosition("after");
      setPage(1);
    },
  });

  if (view) return view;

  const parsed = other ? tryParsePages(range, other.pageCount, t) : { pages: [], error: null };
  const insertCount = other ? (range.trim() ? parsed.pages.length : other.pageCount) : 0;
  let blocked: string | null = null;
  if (!main || !other) blocked = t("Add both PDFs.");
  else if (parsed.error) blocked = t("Fix the page range.");
  else if (insertCount === 0) blocked = t("Choose at least one page to insert.");
  else if (position === "after" && !(Number.isInteger(page) && page >= 1 && page <= main.pageCount)) {
    blocked = t("Choose a page between 1 and {count}.", { count: main.pageCount });
  }

  const run = () =>
    execute(async ({ onProgress, signal }) => {
      const r = await insertPdfPages(main!.bytes, other!.bytes, { range, position, page }, { onProgress, signal });
      const where = position === "start" ? t("at the start") : position === "end" ? t("at the end") : t("after page {page}", { page });
      return {
        kind: "file",
        data: r.data,
        fileName: outputName(main!.file, "with-inserted-pages"),
        title: msg("Pages inserted"),
        summary:
          r.inserted === 1
            ? t("1 page from {name} inserted {where}. {total} pages in total.", { name: other!.file.name, where, total: r.pageCount })
            : t("{count} pages from {name} inserted {where}. {total} pages in total.", {
                count: r.inserted,
                name: other!.file.name,
                where,
                total: r.pageCount,
              }),
      };
    });

  return (
    <div className="w-full min-w-0 max-w-3xl mx-auto space-y-5">
      <PdfFileSlot label={msg("1. Main PDF")} title={msg("Select the main PDF")} value={main} onChange={setMain} />
      <PdfFileSlot label={msg("2. PDF to insert pages from")} title={msg("Select the PDF to insert")} value={other} onChange={setOther} />

      {main && other && (
        <OptionsPanel title={msg("What and where")}>
          <Field
            label={t("Pages of {name}", { name: other.file.name })}
            htmlFor="insert-range"
            hint={t("Leave blank for all {count} pages, or e.g. 1-3, 5, 8-.", { count: other.pageCount })}
          >
            <TextInput
              id="insert-range"
              value={range}
              onChange={(e) => setRange(e.target.value)}
              placeholder={t("All pages (1-{count})", { count: other.pageCount })}
              className="font-mono"
              aria-invalid={!!parsed.error}
            />
          </Field>
          {parsed.error && <Notice tone="error">{parsed.error}</Notice>}
          <div className="flex flex-wrap items-end gap-4">
            <Field label={t("Insert into {name}", { name: main.file.name })} htmlFor="insert-position">
              <Select<Position>
                id="insert-position"
                value={position}
                onChange={setPosition}
                options={[
                  { value: "after", label: msg("After page…") },
                  { value: "start", label: msg("At the start") },
                  { value: "end", label: msg("At the end") },
                ]}
              />
            </Field>
            {position === "after" && (
              <Field label={msg("Page")} htmlFor="insert-page" hint={`1 – ${main.pageCount}`}>
                <NumberInput id="insert-page" value={page} min={1} max={main.pageCount} step={1} onChange={(v) => setPage(Math.round(v))} />
              </Field>
            )}
          </div>
          {!blocked && (
            <p className="text-xs text-slate-600">
              {insertCount === 1
                ? t("1 page will be inserted; the result will have {total} pages.", { total: main.pageCount + insertCount })
                : t("{count} pages will be inserted; the result will have {total} pages.", {
                    count: insertCount,
                    total: main.pageCount + insertCount,
                  })}
            </p>
          )}
        </OptionsPanel>
      )}

      {(main || other) && (
        <>
          <PrimaryButton onClick={() => void run()} disabled={!!blocked}>
            {t("Insert pages")}
          </PrimaryButton>
          {blocked && <p className="text-[11px] text-slate-500 text-center -mt-2">{blocked}</p>}
        </>
      )}
      {error && <Notice tone="error">{error}</Notice>}
    </div>
  );
}
