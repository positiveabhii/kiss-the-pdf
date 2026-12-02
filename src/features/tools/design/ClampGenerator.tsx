"use client";

import { useState } from "react";
import { Field, Notice, NumberInput, RangeInput, Select, TextInput } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { PreviewTool } from "@/features/tools/kit/PreviewTool";
import { num } from "@/features/tools/kit/format";
import { GroupLabel } from "./design-ui";
import { clampAt, clampCss, fluidScale, twArbitrary, type ClampInput } from "./css-core";

type Mode = "single" | "scale";
type Unit = "rem" | "px";

const PROPS = [
  { value: "font-size", label: "font-size" },
  { value: "padding", label: "padding" },
  { value: "margin", label: "margin" },
  { value: "gap", label: "gap" },
  { value: "width", label: "width" },
  { value: "border-radius", label: "border-radius" },
];
const TW_PREFIX: Record<string, string> = { "font-size": "text", padding: "p", margin: "m", gap: "gap", width: "w", "border-radius": "rounded" };

const RATIOS = [
  { value: "1.067", label: "1.067 Minor second" },
  { value: "1.125", label: "1.125 Major second" },
  { value: "1.2", label: "1.2 Minor third" },
  { value: "1.25", label: "1.25 Major third" },
  { value: "1.333", label: "1.333 Perfect fourth" },
  { value: "1.414", label: "1.414 Augmented fourth" },
  { value: "1.5", label: "1.5 Perfect fifth" },
  { value: "1.618", label: "1.618 Golden ratio" },
];

const VIEWPORTS = [320, 375, 768, 1024, 1280, 1440, 1920];

export default function ClampGenerator({ mode: initialMode = "single" }: { mode?: string }) {
  const [mode, setMode] = useState<Mode>(initialMode === "scale" ? "scale" : "single");
  const [unit, setUnit] = useState<Unit>("rem");
  const [root, setRoot] = useState(16);
  const [minVw, setMinVw] = useState(360);
  const [maxVw, setMaxVw] = useState(1280);
  const [prop, setProp] = useState("font-size");
  const [minSize, setMinSize] = useState(18);
  const [maxSize, setMaxSize] = useState(32);
  const [minBase, setMinBase] = useState(16);
  const [maxBase, setMaxBase] = useState(20);
  const [minRatio, setMinRatio] = useState("1.2");
  const [maxRatio, setMaxRatio] = useState("1.333");
  const [stepsUp, setStepsUp] = useState(5);
  const [stepsDown, setStepsDown] = useState(2);
  const [prefix, setPrefix] = useState("step");
  const [viewport, setViewport] = useState(800);

  const common = { minVw, maxVw, root, unit };
  const result = (() => {
    try {
      if (mode === "single") {
        const input: ClampInput = { ...common, minSize, maxSize };
        return { ok: true as const, single: { css: clampCss(input), input } };
      }
      const steps = fluidScale({ ...common, minBase, maxBase, minRatio: Number(minRatio), maxRatio: Number(maxRatio), from: -stepsDown, to: stepsUp });
      return { ok: true as const, steps };
    } catch (e) {
      return { ok: false as const, error: e instanceof Error ? e.message : "Check the values." };
    }
  })();

  const varName = (name: string) => `--${prefix.replace(/[^a-zA-Z0-9_-]/g, "") || "step"}-${name}`;

  let outputs: { label: string; code: string; fileName?: string; mime?: string }[] = [{ label: "CSS", code: result.ok ? "" : `/* ${result.error} */` }];
  if (result.ok && result.single) {
    const c = result.single.css;
    outputs = [
      { label: "CSS", code: `${prop}: ${c};` },
      { label: "Tailwind", code: `${TW_PREFIX[prop]}-[${twArbitrary(c)}]` },
      { label: "Value", code: c },
    ];
  } else if (result.ok && result.steps) {
    const vars = result.steps.map((s) => `  ${varName(s.name)}: ${s.css};`).join("\n");
    outputs = [
      { label: "CSS variables", code: `:root {\n${vars}\n}`, fileName: "fluid-type.css", mime: "text/css" },
      { label: "Tailwind v4", code: `@theme {\n${result.steps.map((s) => `  --text-${s.name}: ${s.css};`).join("\n")}\n}` },
      { label: "JSON", code: JSON.stringify(Object.fromEntries(result.steps.map((s) => [s.name, s.css])), null, 2), fileName: "fluid-type.json", mime: "application/json" },
    ];
  }

  const vpMax = Math.max(maxVw + 200, 1920);

  return (
    <PreviewTool
      background="white"
      previewHeight="clamp(240px, 42dvh, 460px)"
      controls={
        <>
          <SegmentedControl<Mode>
            label="Mode"
            size="sm"
            value={mode}
            onChange={setMode}
            options={[
              { value: "single", label: "Single value" },
              { value: "scale", label: "Fluid type scale" },
            ]}
          />
          <div className="grid grid-cols-2 gap-3">
            <Field label="Min viewport" htmlFor="cl-minvw">
              <NumberInput id="cl-minvw" value={minVw} min={0} onChange={setMinVw} suffix="px" />
            </Field>
            <Field label="Max viewport" htmlFor="cl-maxvw">
              <NumberInput id="cl-maxvw" value={maxVw} min={1} onChange={setMaxVw} suffix="px" />
            </Field>
          </div>

          {mode === "single" ? (
            <>
              <Field label="Property" htmlFor="cl-prop">
                <Select id="cl-prop" value={prop} onChange={setProp} options={PROPS} />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Size at min viewport" htmlFor="cl-min">
                  <NumberInput id="cl-min" value={minSize} min={0} step={0.5} onChange={setMinSize} suffix="px" />
                </Field>
                <Field label="Size at max viewport" htmlFor="cl-max">
                  <NumberInput id="cl-max" value={maxSize} min={0} step={0.5} onChange={setMaxSize} suffix="px" />
                </Field>
              </div>
            </>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Base at min viewport" htmlFor="cl-minb">
                  <NumberInput id="cl-minb" value={minBase} min={1} step={0.5} onChange={setMinBase} suffix="px" />
                </Field>
                <Field label="Base at max viewport" htmlFor="cl-maxb">
                  <NumberInput id="cl-maxb" value={maxBase} min={1} step={0.5} onChange={setMaxBase} suffix="px" />
                </Field>
                <Field label="Ratio at min" htmlFor="cl-minr">
                  <Select id="cl-minr" value={minRatio} onChange={setMinRatio} options={RATIOS} />
                </Field>
                <Field label="Ratio at max" htmlFor="cl-maxr">
                  <Select id="cl-maxr" value={maxRatio} onChange={setMaxRatio} options={RATIOS} />
                </Field>
                <Field label="Steps above base" htmlFor="cl-up">
                  <NumberInput id="cl-up" value={stepsUp} min={0} max={7} step={1} onChange={(v) => setStepsUp(Math.max(0, Math.min(7, Math.round(v))))} />
                </Field>
                <Field label="Steps below base" htmlFor="cl-down">
                  <NumberInput id="cl-down" value={stepsDown} min={0} max={3} step={1} onChange={(v) => setStepsDown(Math.max(0, Math.min(3, Math.round(v))))} />
                </Field>
              </div>
              <Field label="Variable prefix" htmlFor="cl-prefix">
                <TextInput id="cl-prefix" value={prefix} maxLength={20} onChange={(e) => setPrefix(e.target.value)} className="font-mono" />
              </Field>
            </>
          )}

          <div className="flex flex-wrap items-end gap-4">
            <SegmentedControl<Unit>
              label="Output unit"
              size="sm"
              value={unit}
              onChange={setUnit}
              options={[
                { value: "rem", label: "rem" },
                { value: "px", label: "px" },
              ]}
            />
            {unit === "rem" && (
              <Field label="Root font size" htmlFor="cl-root">
                <NumberInput id="cl-root" value={root} min={1} onChange={setRoot} suffix="px" />
              </Field>
            )}
          </div>
          <div className="rounded-lg border-2 border-ink/15 bg-cream/60 p-3 text-xs text-ink-soft">
            <GroupLabel className="mb-1">How it works</GroupLabel>
            slope = (max size − min size) ÷ (max viewport − min viewport). The preferred value is (min size − slope × min viewport) + slope × 100vw, held between the two sizes by clamp(). Using rem for the fixed part keeps the value responsive to browser zoom and font settings.
          </div>
        </>
      }
      preview={
        <div className="flex h-full w-full flex-col gap-3 self-stretch text-left">
          <Field label={`Preview at viewport width: ${viewport}px`} htmlFor="cl-vp">
            <RangeInput id="cl-vp" min={240} max={vpMax} step={10} value={viewport} onChange={setViewport} format={(v) => `${v}`} />
          </Field>
          {!result.ok ? (
            <Notice tone="warning">{result.error}</Notice>
          ) : result.single ? (
            <SinglePreview input={result.single.input} viewport={viewport} prop={prop} />
          ) : (
            <ul className="kp-scroll min-h-0 flex-1 space-y-1 overflow-auto rounded-lg border-2 border-ink/15 bg-white p-2">
              {result.steps!.map((s) => {
                const size = clampAt({ ...common, minSize: s.min, maxSize: s.max }, viewport);
                return (
                  <li key={s.name} className="flex items-baseline gap-3 border-b border-ink/10 pb-1 last:border-0">
                    <span className="w-24 shrink-0 font-mono text-[10.5px] text-ink-muted">
                      {s.name} · {num(size, 1)}px
                    </span>
                    <span className="min-w-0 truncate font-display font-bold leading-tight text-ink" style={{ fontSize: size }}>
                      Fluid type
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      }
      outputs={outputs}
    />
  );
}

function SinglePreview({ input, viewport, prop }: { input: ClampInput; viewport: number; prop: string }) {
  const now = clampAt(input, viewport);
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      <div className="flex min-h-0 flex-1 items-center overflow-hidden rounded-lg border-2 border-ink/15 bg-cream/50 p-3">
        {prop === "font-size" ? (
          <p className="truncate font-display font-bold leading-tight text-ink" style={{ fontSize: now }}>
            The quick brown fox
          </p>
        ) : (
          <div className="h-8 rounded border-2 border-ink bg-violet" style={{ width: Math.min(now * 4, 600) }} aria-hidden="true" />
        )}
      </div>
      <div className="kp-scroll overflow-x-auto">
        <table className="w-full border-collapse text-left text-[12px]">
          <caption className="sr-only">Value at common viewport widths</caption>
          <thead>
            <tr>
              <th scope="row" className="border-b-2 border-ink px-2 py-1 font-display text-[10.5px] uppercase text-ink">Viewport</th>
              {VIEWPORTS.map((v) => (
                <th key={v} scope="col" className="border-b-2 border-ink px-2 py-1 font-mono font-semibold text-ink">
                  {v}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row" className="px-2 py-1 font-display text-[10.5px] uppercase text-ink">{prop}</th>
              {VIEWPORTS.map((v) => (
                <td key={v} className="px-2 py-1 font-mono text-ink">
                  {num(clampAt(input, v), 1)}px
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
      <p className="text-xs font-semibold text-ink-soft" aria-live="polite">
        At {viewport}px wide: {num(now, 2)}px
      </p>
    </div>
  );
}
