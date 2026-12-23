"use client";

import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import { rich } from "@/i18n/rich";
import { useState } from "react";

import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";

import { SimplePdfTool } from "../core/SimplePdfTool";
import { outputName } from "../core/pdf-io";
import { Field, NumberInput, Notice, OptionsPanel, Select } from "../core/ui";
import { ScopePicker, resolveScope, useScope } from "./components/PageScope";
import { UNIT_OPTIONS } from "./components/MarginFields";
import { resizePages, type FitMode, type Orientation } from "./ops/pageSize";
import { describePaper, fromPt, PAGE_SIZES, roundFor, toPt, type PageSizeName, type Unit } from "./ops/units";

type SizeChoice = PageSizeName | "custom";

const SIZE_OPTIONS: { value: SizeChoice; label: string }[] = [
  ...(Object.keys(PAGE_SIZES) as PageSizeName[]).map((n) => ({
    value: n,
    label: `${n} (${describePaper(n)})`,
  })),
  { value: "custom", label: msg("Custom size") },
];

const ORIENTATION_OPTIONS: { value: Orientation; label: string }[] = [
  { value: "auto", label: msg("Match each page") },
  { value: "portrait", label: msg("Portrait") },
  { value: "landscape", label: msg("Landscape") },
];

const FIT_OPTIONS: { value: FitMode; label: string }[] = [
  { value: "fit", label: msg("Fit (keep proportions)") },
  { value: "stretch", label: msg("Stretch to fill") },
  { value: "actual", label: msg("Keep original scale") },
];

const FIT_HINT: Record<FitMode, string> = {
  fit: msg("Content is scaled up or down to fit the new paper without distortion, and centred. Leftover space stays white."),
  stretch: msg("Content is stretched to fill the whole sheet. Text and images get distorted if the proportions differ."),
  actual: msg("Content keeps its size and is centred. On smaller paper the edges are cut off."),
};

/**
 * One engine behind resize-pdf, change-page-size, a4/a3/letter/legal-pdf and
 * custom-page-size. `preset`:
 *  - "any"    → every size to choose from (A4 selected)
 *  - "custom" → starts on a custom width × height
 *  - a size   → fixed to that paper (orientation and fit still adjustable)
 */
export function PageSizeTool({ preset = "any" }: { preset?: "any" | "custom" | PageSizeName }) {
  const t = useT();
  const fixed = preset !== "any" && preset !== "custom" ? preset : null;
  const [size, setSize] = useState<SizeChoice>(fixed ?? (preset === "custom" ? "custom" : "A4"));
  const [unit, setUnit] = useState<Unit>("mm");
  const [custom, setCustom] = useState<{ width: number; height: number }>({ width: PAGE_SIZES.A4.width, height: PAGE_SIZES.A4.height });
  const [orientation, setOrientation] = useState<Orientation>("auto");
  const [fit, setFit] = useState<FitMode>("fit");
  const [scope, setScope, resetScope] = useScope();

  const paper = size === "custom" ? custom : PAGE_SIZES[size];
  const paperLabel = size === "custom" ? t("the custom size") : size;
  const customError =
    size !== "custom"
      ? null
      : custom.width < 36 || custom.height < 36
        ? msg("The custom size must be at least 0.5 in (12.7 mm) each way.")
        : custom.width > 14400 || custom.height > 14400
          ? msg("PDF pages can be at most 200 in (5080 mm) each way.")
          : null;

  return (
    <SimplePdfTool
      preview
      actionLabel={fixed ? t("Convert to {size}", { size: fixed }) : msg("Resize pages")}
      processingMessage={msg("Resizing pages…")}
      onReset={resetScope}
      validate={(doc) => customError ?? resolveScope(scope, doc.pageCount, t).error}
      options={(doc) => (
        <>
          <OptionsPanel title={msg("Paper")}>
            {fixed ? (
              <p className="text-sm text-slate-700">
                {rich(t("Every page goes onto <b>{size}</b> paper ({dimensions}).", { size: fixed, dimensions: describePaper(fixed) }), {
                  b: (c) => <strong>{c}</strong>,
                })}
              </p>
            ) : (
              <Field label={msg("Page size")} htmlFor="page-size">
                <Select id="page-size" value={size} onChange={setSize} options={SIZE_OPTIONS} />
              </Field>
            )}
            {size === "custom" && (
              <div className="space-y-3">
                <SegmentedControl label={msg("Units")} options={UNIT_OPTIONS} value={unit} onChange={setUnit} size="sm" />
                <div className="flex flex-wrap gap-4">
                  <Field label={msg("Width")} htmlFor="custom-w">
                    <NumberInput
                      id="custom-w"
                      value={roundFor(unit, fromPt(custom.width, unit))}
                      onChange={(v) => setCustom((c) => ({ ...c, width: toPt(v, unit) }))}
                      min={0}
                      step={unit === "in" ? 0.1 : 1}
                      suffix={unit}
                    />
                  </Field>
                  <Field label={msg("Height")} htmlFor="custom-h">
                    <NumberInput
                      id="custom-h"
                      value={roundFor(unit, fromPt(custom.height, unit))}
                      onChange={(v) => setCustom((c) => ({ ...c, height: toPt(v, unit) }))}
                      min={0}
                      step={unit === "in" ? 0.1 : 1}
                      suffix={unit}
                    />
                  </Field>
                </div>
                {customError && <Notice tone="warning">{customError}</Notice>}
              </div>
            )}
            <SegmentedControl
              label={msg("Orientation")}
              options={ORIENTATION_OPTIONS}
              value={orientation}
              onChange={setOrientation}
            />
            {orientation === "auto" && (
              <p className="text-[11px] text-slate-500 -mt-2">
                {t("Landscape pages go on landscape {paper}, portrait pages on portrait {paper}.", { paper: paperLabel })}
              </p>
            )}
            <SegmentedControl label={msg("Content")} options={FIT_OPTIONS} value={fit} onChange={setFit} />
            <p className="text-[11px] text-slate-500 -mt-2">{t(FIT_HINT[fit])}</p>
          </OptionsPanel>
          {doc.pageCount > 1 && (
            <OptionsPanel>
              <ScopePicker doc={doc} value={scope} onChange={setScope} />
            </OptionsPanel>
          )}
          <Notice>
            {t("Pages are placed on new paper without re-rendering, so text stays sharp and selectable. Links stay clickable and move with the content. Pages that are already this size are left as they are.")}
          </Notice>
        </>
      )}
      run={async ({ file, bytes, pageCount, onProgress, signal }) => {
        const { pages } = resolveScope(scope, pageCount, t);
        const res = await resizePages(bytes, pages, { paper, orientation, fit, onProgress, signal });
        if (res.changed === 0) {
          return {
            kind: "report",
            title: msg("Nothing to change"),
            summary:
              res.unchanged === 1
                ? t("The selected page is already {paper} in the requested orientation, so no new file was made.", { paper: paperLabel })
                : t("All {count} selected pages are already {paper} in the requested orientation, so no new file was made.", {
                    count: res.unchanged,
                    paper: paperLabel,
                  }),
            content: null,
          };
        }
        const name = size === "custom" ? "resized" : size.toLowerCase();
        return {
          kind: "file",
          data: res.bytes,
          fileName: outputName(file, name),
          title: msg("Pages resized"),
          summary:
            (res.changed === 1
              ? t("1 page placed on {paper}.", { paper: paperLabel })
              : t("{count} pages placed on {paper}.", { count: res.changed, paper: paperLabel })) +
            (res.unchanged ? ` ${t("Already that size and left alone: {count}.", { count: res.unchanged })}` : ""),
        };
      }}
    />
  );
}
