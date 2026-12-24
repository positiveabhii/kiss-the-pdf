"use client";

import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import { useState } from "react";

import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";

import { SimplePdfTool } from "../core/SimplePdfTool";
import { outputName } from "../core/pdf-io";
import { Field, NumberInput, OptionsPanel, Select } from "../core/ui";
import type { BlankSize } from "./ops/assemble";
import { insertBlankPages, type InsertPosition } from "./ops/insert";

const POSITIONS: { value: InsertPosition; label: string }[] = [
  { value: "after", label: msg("After page…") },
  { value: "before", label: msg("Before page…") },
  { value: "start", label: msg("At the start") },
  { value: "end", label: msg("At the end") },
];

/** Insert one or more blank pages at a chosen position. */
export default function InsertBlankPage() {
  const t = useT();
  const [position, setPosition] = useState<InsertPosition>("after");
  const [page, setPage] = useState(1);
  const [count, setCount] = useState(1);
  const [size, setSize] = useState<BlankSize>("match");

  const needsPage = position === "before" || position === "after";

  return (
    <SimplePdfTool
      actionLabel={count === 1 ? msg("Insert blank page") : t("Insert {count} blank pages", { count })}
      processingMessage={msg("Inserting blank pages…")}
      onReset={() => {
        setPosition("after");
        setPage(1);
        setCount(1);
        setSize("match");
      }}
      validate={(doc) => {
        if (needsPage && !(Number.isInteger(page) && page >= 1 && page <= doc.pageCount)) {
          return t("Choose a page between 1 and {count}.", { count: doc.pageCount });
        }
        if (!(Number.isInteger(count) && count >= 1 && count <= 100)) return msg("Insert between 1 and 100 pages.");
        return null;
      }}
      options={(doc) => (
        <OptionsPanel title={msg("Blank pages")}>
          <div className="flex flex-wrap items-end gap-4">
            <Field label={msg("Position")} htmlFor="blank-position">
              <Select id="blank-position" value={position} onChange={setPosition} options={POSITIONS} />
            </Field>
            {needsPage && (
              <Field label={msg("Page")} htmlFor="blank-page" hint={`1 – ${doc.pageCount}`}>
                <NumberInput id="blank-page" value={page} min={1} max={doc.pageCount} step={1} onChange={(v) => setPage(Math.round(v))} />
              </Field>
            )}
            <Field label={msg("How many")} htmlFor="blank-count">
              <NumberInput id="blank-count" value={count} min={1} max={100} step={1} onChange={(v) => setCount(Math.round(v))} />
            </Field>
          </div>
          <SegmentedControl<BlankSize>
            label={msg("Page size")}
            value={size}
            onChange={setSize}
            options={[
              { value: "match", label: msg("Match adjacent page") },
              { value: "A4", label: "A4" },
              { value: "Letter", label: "Letter" },
            ]}
          />
        </OptionsPanel>
      )}
      run={async ({ file, bytes, onProgress, signal }) => {
        const r = await insertBlankPages(bytes, { position, page, count, size }, { onProgress, signal });
        const where =
          position === "start"
            ? t("at the start")
            : position === "end"
              ? t("at the end")
              : position === "before"
                ? t("before page {page}", { page })
                : t("after page {page}", { page });
        return {
          kind: "file",
          data: r.data,
          fileName: outputName(file, "with-blank"),
          title: msg("Blank pages inserted"),
          summary: (() => {
            const size = `${Math.round(r.size.width)}×${Math.round(r.size.height)}`;
            return count === 1
              ? t("1 blank page ({size} pt) added {where}. {total} pages in total.", { size, where, total: r.pageCount })
              : t("{count} blank pages ({size} pt) added {where}. {total} pages in total.", { count, size, where, total: r.pageCount });
          })(),
        };
      }}
    />
  );
}
