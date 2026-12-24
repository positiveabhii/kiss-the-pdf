"use client";

import { useMemo, useState } from "react";
import { Field, Notice, NumberInput } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { Panel, ResultHero, StatGrid } from "@/features/tools/kit/ui";
import { SmallButton, SplitTool } from "./design-ui";
import { CodeTabs } from "./type-ui";
import { gridFriendlyContainer, layoutGrid, snap } from "./calc-core";
import { fmt } from "./type-core";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const PRESETS = [
  { label: msg("Desktop"), container: 1440, columns: 12, gutter: 24, margin: 72 },
  { label: msg("Laptop"), container: 1280, columns: 12, gutter: 24, margin: 64 },
  { label: msg("Tablet"), container: 768, columns: 8, gutter: 16, margin: 32 },
  { label: msg("Mobile"), container: 390, columns: 4, gutter: 16, margin: 16 },
];

/** Column grid calculator on an 8-pt baseline: column width, spans, CSS. */
export default function GridCalculator() {
  const t = useT();
  const [container, setContainer] = useState(1440);
  const [columns, setColumns] = useState(12);
  const [gutter, setGutter] = useState(24);
  const [margin, setMargin] = useState(72);
  const [unit, setUnit] = useState(8);
  const [snapValue, setSnapValue] = useState(13);
  const [snapMode, setSnapMode] = useState<"round" | "floor" | "ceil">("round");

  const result = useMemo(() => {
    try {
      return { g: layoutGrid({ container, columns, gutter, margin, baseline: unit }, unit) };
    } catch (e) {
      return { error: e instanceof Error ? e.message : String(e) };
    }
  }, [container, columns, gutter, margin, unit]);

  const suggestion = result.g && !result.g.onGrid && unit > 0 ? gridFriendlyContainer({ container, columns, gutter, margin }, unit) : null;
  const offGrid = [gutter, margin].filter((v) => unit > 0 && v % unit !== 0);

  const css = result.g
    ? `.grid {\n  display: grid;\n  grid-template-columns: repeat(${columns}, minmax(0, 1fr));\n  column-gap: ${gutter}px;\n  max-width: ${container}px;\n  margin-inline: auto;\n  padding-inline: ${margin}px;\n  box-sizing: border-box;\n}\n\n/* Span n columns: */\n.span-4 { grid-column: span 4; }`
    : "";
  const vars = result.g
    ? `:root {\n  --grid-columns: ${columns};\n  --grid-gutter: ${gutter}px;\n  --grid-margin: ${margin}px;\n  --grid-max: ${container}px;\n  --grid-column: ${fmt(result.g.column, 3)}px;\n}`
    : "";
  const tw = result.g ? `<div class="mx-auto grid max-w-[${container}px] grid-cols-${columns <= 12 ? columns : `[repeat(${columns},minmax(0,1fr))]`} gap-x-[${gutter}px] px-[${margin}px]">\n  <div class="col-span-4">…</div>\n</div>` : "";

  return (
    <SplitTool
      controls={
        <>
          <div className="flex flex-wrap gap-1.5">
            {PRESETS.map((p) => (
              <SmallButton
                key={p.label}
                active={container === p.container && columns === p.columns && gutter === p.gutter && margin === p.margin}
                onClick={() => {
                  setContainer(p.container);
                  setColumns(p.columns);
                  setGutter(p.gutter);
                  setMargin(p.margin);
                }}
              >
                {t(p.label)}
              </SmallButton>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label={msg("Container width")} htmlFor="gc-container">
              <NumberInput id="gc-container" value={container} min={1} step={8} onChange={setContainer} suffix="px" />
            </Field>
            <Field label={msg("Columns")} htmlFor="gc-columns">
              <NumberInput id="gc-columns" value={columns} min={1} max={48} step={1} onChange={(v) => setColumns(Math.max(1, Math.round(v)))} />
            </Field>
            <Field label={msg("Gutter")} htmlFor="gc-gutter">
              <NumberInput id="gc-gutter" value={gutter} min={0} step={unit || 1} onChange={setGutter} suffix="px" />
            </Field>
            <Field label={msg("Outer margin")} htmlFor="gc-margin">
              <NumberInput id="gc-margin" value={margin} min={0} step={unit || 1} onChange={setMargin} suffix="px" />
            </Field>
          </div>
          <SegmentedControl
            label={msg("Baseline unit")}
            size="sm"
            value={unit}
            onChange={setUnit}
            options={[
              { value: 4, label: msg("4-pt") },
              { value: 8, label: msg("8-pt") },
              { value: 0, label: msg("None") },
            ]}
          />
          {offGrid.length > 0 && <Notice tone="warning">{t("Gutter or margin isn’t a multiple of {unit}px. Snap them to keep spacing on the grid.", { unit: String(unit) })}</Notice>}
          <div className="space-y-2 rounded-xl border-2 border-ink bg-cream p-3">
            <span className="block font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ink-soft">{t("Snap any value to the grid")}</span>
            <div className="flex flex-wrap items-end gap-3">
              <Field label={msg("Value")} htmlFor="gc-snap">
                <NumberInput id="gc-snap" value={snapValue} step={1} onChange={setSnapValue} suffix="px" />
              </Field>
              <SegmentedControl
                size="sm"
                value={snapMode}
                onChange={setSnapMode}
                options={[
                  { value: "round", label: msg("Nearest") },
                  { value: "floor", label: msg("Down") },
                  { value: "ceil", label: msg("Up") },
                ]}
              />
            </div>
            <p className="font-mono text-sm font-bold text-ink" aria-live="polite">
              {fmt(snapValue)}px → {fmt(snap(snapValue, unit || 8, snapMode))}px
            </p>
          </div>
        </>
      }
    >
      {"error" in result ? (
        <Notice tone="warning">{t(result.error ?? "")}</Notice>
      ) : (
        <>
          <ResultHero label={msg("Column width")} value={`${fmt(result.g!.column, 3)}px`} sub={result.g!.onGrid ? t("On the {unit}-pt grid", { unit: String(unit) }) : unit ? (suggestion ? t("Not on the {unit}-pt grid. A {width}px container gives {column}px columns.", { unit: String(unit), width: String(suggestion), column: fmt((suggestion - 2 * margin - (columns - 1) * gutter) / columns) }) : t("Not on the {unit}-pt grid", { unit: String(unit) })) : undefined} />
          <Panel title={msg("Preview")} bodyClassName="p-3">
            <div className="flex h-16 w-full overflow-hidden rounded-md border-2 border-ink bg-white" style={{ paddingInline: `${(margin / container) * 100}%`, columnGap: `${(gutter / container) * 100}%` }} aria-hidden="true">
              {Array.from({ length: Math.min(columns, 48) }, (_, i) => (
                <span key={i} className="h-full flex-1 bg-pink/60" />
              ))}
            </div>
          </Panel>
          <StatGrid
            columns={3}
            items={[
              { label: msg("Content width"), value: `${fmt(result.g!.content)}px` },
              ...[2, 3, 4, 6, 8].filter((n) => n < columns).slice(0, 5).map((n) => ({ label: t("Span {count} columns", { count: n }), value: `${fmt(result.g!.span(n), 3)}px` })),
            ]}
          />
          <CodeTabs
            maxHeight="22dvh"
            outputs={[
              { label: msg("CSS grid"), code: css, fileName: "grid.css", mime: "text/css" },
              { label: msg("CSS variables"), code: vars, fileName: "grid-vars.css", mime: "text/css" },
              { label: "Tailwind", code: tw },
            ]}
          />
        </>
      )}
    </SplitTool>
  );
}
