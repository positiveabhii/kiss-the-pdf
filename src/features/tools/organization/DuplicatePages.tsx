"use client";

import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import { useState } from "react";

import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";

import { SimplePdfTool } from "../core/SimplePdfTool";
import { outputName } from "../core/pdf-io";
import { Field, NumberInput, OptionsPanel } from "../core/ui";
import { PageSelectGrid } from "./components/PageSelectGrid";
import { usePerFileState } from "./components/usePerFileState";
import { duplicatePages, type DuplicatePlacement } from "./ops/pages";
import { formatPageList } from "./ops/ranges";

const NONE = new Set<number>();

/** Select pages, choose how many copies and where they go. */
export default function DuplicatePages() {
  const t = useT();
  const selection = usePerFileState<Set<number>>();
  const [copies, setCopies] = useState(1);
  const [placement, setPlacement] = useState<DuplicatePlacement>("after");

  return (
    <SimplePdfTool
      preview
      actionLabel={msg("Duplicate pages")}
      processingMessage={msg("Duplicating pages…")}
      onReset={() => {
        selection.reset();
        setCopies(1);
        setPlacement("after");
      }}
      validate={(doc) => {
        if (selection.get(doc.file, NONE).size === 0) return msg("Select the pages to duplicate.");
        if (!(copies >= 1 && copies <= 10 && Number.isInteger(copies))) return msg("Choose 1 to 10 copies.");
        return null;
      }}
      options={(doc) => {
        const selected = selection.get(doc.file, NONE);
        const total = doc.pageCount + selected.size * (copies >= 1 && copies <= 10 ? Math.floor(copies) : 0);
        return (
          <>
            <OptionsPanel title={msg("Copies")}>
              <div className="flex flex-wrap gap-6">
                <Field label={msg("Copies of each page")} htmlFor="dup-copies" hint={msg("1 to 10")}>
                  <NumberInput id="dup-copies" value={copies} min={1} max={10} step={1} onChange={(v) => setCopies(Math.round(v))} />
                </Field>
                <SegmentedControl<DuplicatePlacement>
                  label={msg("Place copies")}
                  value={placement}
                  onChange={setPlacement}
                  options={[
                    { value: "after", label: msg("Right after each original") },
                    { value: "end", label: msg("At the end") },
                  ]}
                />
              </div>
              {selected.size > 0 && (
                <p className="text-[11px] text-slate-500">{t("The result will have {total} pages.", { total })}</p>
              )}
            </OptionsPanel>
            <PageSelectGrid
              key={doc.file.name + doc.file.lastModified}
              label={msg("Pages to duplicate")}
              pdfjs={doc.pdfjs}
              pageCount={doc.pageCount}
              selected={selected}
              onChange={(next) => selection.set(doc.file, next)}
            />
          </>
        );
      }}
      run={async ({ file, bytes, onProgress, signal }) => {
        const pages = Array.from(selection.get(file, NONE));
        const { data, pageCount } = await duplicatePages(bytes, pages, copies, placement, { onProgress, signal });
        return {
          kind: "file",
          data,
          fileName: outputName(file, "duplicated"),
          title: msg("Pages duplicated"),
          summary: (() => {
            const vars = {
              copies,
              pages: formatPageList(pages),
              where: placement === "after" ? t("after each original") : t("at the end"),
              total: pageCount,
            };
            if (copies === 1) {
              return pages.length === 1
                ? t("1 copy of page {pages} added {where}. {total} pages in total.", vars)
                : t("1 copy of pages {pages} added {where}. {total} pages in total.", vars);
            }
            return pages.length === 1
              ? t("{copies} copies of page {pages} added {where}. {total} pages in total.", vars)
              : t("{copies} copies of pages {pages} added {where}. {total} pages in total.", vars);
          })(),
        };
      }}
    />
  );
}
