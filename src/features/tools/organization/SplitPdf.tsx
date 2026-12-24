"use client";

import { errorText } from "./ops/errors";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import { makeTranslate, type Translate } from "@/i18n/format";
import { useState } from "react";

import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";

import { SimplePdfTool } from "../core/SimplePdfTool";
import { outputName } from "../core/pdf-io";
import { Field, Notice, NumberInput, OptionsPanel, TextInput } from "../core/ui";
import { splitGroups, splitPdf, type SplitMode } from "./ops/split";
import { formatPageList, rangeLabel, type RangeGroup } from "./ops/ranges";

type ModeName = SplitMode["mode"];

function describe(mode: SplitMode, pageCount: number, t: Translate = makeTranslate(undefined)): { groups: RangeGroup[] | null; error: string | null } {
  try {
    return { groups: splitGroups(mode, pageCount), error: null };
  } catch (err) {
    return { groups: null, error: errorText(err, t) };
  }
}

/** Split into single pages, every N pages, custom ranges (one file each), or extract ranges into one file. */
export default function SplitPdf() {
  const t = useT();
  const [modeName, setModeName] = useState<ModeName>("ranges");
  const [size, setSize] = useState(2);
  const [ranges, setRanges] = useState("");

  const mode: SplitMode =
    modeName === "single"
      ? { mode: "single" }
      : modeName === "every"
        ? { mode: "every", size }
        : { mode: modeName, ranges };

  return (
    <SimplePdfTool
      actionLabel={modeName === "extract" ? msg("Extract ranges") : msg("Split PDF")}
      processingMessage={msg("Splitting PDF…")}
      onReset={() => {
        setModeName("ranges");
        setSize(2);
        setRanges("");
      }}
      validate={(doc) => {
        if (modeName === "single" && doc.pageCount < 2) return msg("This PDF has only one page.");
        if ((modeName === "ranges" || modeName === "extract") && !ranges.trim()) return msg("Enter the page ranges.");
        const { groups, error } = describe(mode, doc.pageCount, t);
        if (error) return error;
        if (modeName === "every" && groups!.length < 2) return t("This PDF has {count} pages — that's a single file of {size}.", { count: doc.pageCount, size });
        return null;
      }}
      options={(doc) => {
        const { groups, error } = describe(mode, doc.pageCount, t);
        const covered = new Set<number>();
        groups?.forEach((g) => {
          for (let p = g.start; p <= g.end; p++) covered.add(p);
        });
        const missing = Array.from({ length: doc.pageCount }, (_, i) => i + 1).filter((p) => !covered.has(p));
        const showGroups = groups && groups.length > 0 && (modeName === "ranges" || modeName === "every");
        return (
          <OptionsPanel title={msg("How to split")}>
            <SegmentedControl<ModeName>
              label={msg("Mode")}
              value={modeName}
              onChange={setModeName}
              options={[
                { value: "ranges", label: msg("Custom ranges") },
                { value: "single", label: msg("Every page") },
                { value: "every", label: msg("Every N pages") },
                { value: "extract", label: msg("Ranges into one file") },
              ]}
            />
            {modeName === "single" && (
              <p className="text-xs text-slate-600">
                {t("Each of the {count} pages becomes its own PDF ({name}, …).", { count: doc.pageCount, name: outputName(doc.file, "p1") })}
              </p>
            )}
            {modeName === "every" && (
              <Field label={msg("Pages per file")} htmlFor="split-size">
                <NumberInput id="split-size" value={size} min={1} max={doc.pageCount} step={1} onChange={(v) => setSize(Math.round(v))} />
              </Field>
            )}
            {(modeName === "ranges" || modeName === "extract") && (
              <Field
                label={msg("Page ranges")}
                htmlFor="split-ranges"
                hint={
                  modeName === "ranges"
                    ? t('Each comma-separated range becomes its own file. "7-" means page 7 to the end. Pages 1–{count}.', { count: doc.pageCount })
                    : t("All listed ranges are combined, in the order you type them, into one PDF. Pages 1–{count}.", { count: doc.pageCount })
                }
              >
                <TextInput
                  id="split-ranges"
                  value={ranges}
                  onChange={(e) => setRanges(e.target.value)}
                  placeholder={t("e.g. 1-3, 4-6, 7-")}
                  className="font-mono"
                  aria-invalid={!!(ranges.trim() && error)}
                />
              </Field>
            )}
            {ranges.trim() && error && (modeName === "ranges" || modeName === "extract") && (
              <Notice tone="error">{error}</Notice>
            )}
            {showGroups && (
              <div className="space-y-1.5">
                <p className="text-xs text-slate-600">
                  {groups!.length === 1 ? t("1 file:") : t("{count} files:", { count: groups!.length })}
                </p>
                <ul className="flex flex-wrap gap-1.5" aria-label={t("Files that will be created")}>
                  {groups!.slice(0, 60).map((g, i) => (
                    <li key={i} className="px-2 py-0.5 text-[11px] font-mono bg-slate-100 border border-slate-200 rounded text-slate-700">
                      {outputName(doc.file, rangeLabel(g))}
                    </li>
                  ))}
                  {groups!.length > 60 && <li className="text-[11px] text-slate-500">{t("…and {count} more", { count: groups!.length - 60 })}</li>}
                </ul>
              </div>
            )}
            {modeName === "extract" && groups && (
              <p className="text-xs text-slate-600">
                {t("One PDF with {count} pages.", { count: groups.reduce((n, g) => n + g.end - g.start + 1, 0) })}
              </p>
            )}
            {groups && missing.length > 0 && (modeName === "ranges" || modeName === "extract") && (
              <Notice tone="warning">
                {missing.length === 1
                  ? t("Page {list} isn't in any range and will be left out.", { list: formatPageList(missing) })
                  : t("Pages {list} aren't in any range and will be left out.", { list: formatPageList(missing) })}
              </Notice>
            )}
          </OptionsPanel>
        );
      }}
      run={async ({ file, bytes, onProgress, signal }) => {
        const files = await splitPdf(bytes, file.name, mode, { onProgress, signal });
        if (modeName === "extract") {
          const f = files[0];
          return {
            kind: "file",
            data: f.data,
            fileName: f.fileName,
            title: msg("Ranges extracted"),
            summary: f.pageCount === 1 ? t("1 page in one PDF.") : t("{count} pages in one PDF.", { count: f.pageCount }),
          };
        }
        return {
          kind: "files",
          files: files.map((f) => ({ fileName: f.fileName, data: f.data })),
          zipName: outputName(file, "split", "zip"),
          title: msg("PDF split"),
          summary:
            files.length === 1
              ? t("1 PDF created from {name}.", { name: file.name })
              : t("{count} PDFs created from {name}.", { count: files.length, name: file.name }),
        };
      }}
    />
  );
}
