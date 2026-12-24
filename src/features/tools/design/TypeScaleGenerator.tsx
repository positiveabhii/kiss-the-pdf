"use client";

import { useMemo, useState } from "react";
import { Field, Notice, NumberInput, RangeInput, Select, TextInput } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { Panel } from "@/features/tools/kit/ui";
import { SplitTool } from "./design-ui";
import { CodeTabs } from "./type-ui";
import { TYPE_SCALE_TEMPLATES, type TypeScaleTemplate } from "./templates/scales";
import { TemplatePicker } from "./templates/ui";
import { RATIOS, SYSTEM_STACKS, fmt, lineHeightFor, scaleToCss, scaleToJson, scaleToTailwind, scaleToTailwindV4, typeScale, type Unit } from "./type-core";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

/** Modular type scale with a live specimen and CSS / Tailwind / JSON output. */
export default function TypeScaleGenerator() {
  const t = useT();
  const t0 = TYPE_SCALE_TEMPLATES.find((t) => t.id === "design-system-core")!;
  const [base, setBase] = useState(t0.base);
  const [ratioKey, setRatioKey] = useState(String(t0.ratio));
  const [custom, setCustom] = useState(1.3);
  const [up, setUp] = useState(t0.up);
  const [down, setDown] = useState(t0.down);
  const [root, setRoot] = useState(16);
  const [unit, setUnit] = useState<Unit>("rem");
  const [prefix, setPrefix] = useState("text");
  const [font, setFont] = useState(t0.font);
  const [templateId, setTemplateId] = useState<string | undefined>(t0.id);
  const applyTemplate = (t: TypeScaleTemplate) => {
    setTemplateId(t.id);
    setBase(t.base);
    setRatioKey(String(t.ratio));
    setUp(t.up);
    setDown(t.down);
    setFont(t.font);
  };
  const [sample, setSample] = useState("The quick brown fox jumps over the lazy dog");

  const ratio = ratioKey === "custom" ? custom : Number(ratioKey);
  const result = useMemo(() => {
    try {
      return { steps: typeScale(base, ratio, up, down, root) };
    } catch (e) {
      return { error: e instanceof Error ? e.message : String(e) };
    }
  }, [base, ratio, up, down, root]);
  const stack = SYSTEM_STACKS.find((s) => s.id === font)?.stack ?? "system-ui, sans-serif";
  const cleanPrefix = prefix.trim().replace(/[^a-zA-Z0-9-_]/g, "") || "text";

  return (
    <SplitTool
      controls={
        <>
          <TemplatePicker
            title={msg("Type scale templates")}
            templates={TYPE_SCALE_TEMPLATES}
            selectedId={templateId}
            onSelect={applyTemplate}
            previewClassName="aspect-[4/3]"
            renderPreview={(tpl) => {
              const stack = SYSTEM_STACKS.find((x) => x.id === tpl.font)?.stack;
              const k = 10 / tpl.base;
              return (
                <div className="flex h-full w-full flex-col justify-center gap-0.5 overflow-hidden bg-white px-2 text-ink" style={{ fontFamily: stack }}>
                  <span className="truncate font-bold leading-none" style={{ fontSize: Math.min(20, tpl.base * tpl.ratio ** Math.min(tpl.up, 4) * k) }}>{tpl.sample}</span>
                  <span className="truncate font-semibold leading-tight" style={{ fontSize: tpl.base * tpl.ratio ** 2 * k }}>{t("Subheading")}</span>
                  <span className="truncate leading-snug text-ink-soft" style={{ fontSize: 10 }}>{t("Body text at {base}px · ×{ratio}", { base: String(tpl.base), ratio: String(tpl.ratio) })}</span>
                </div>
              );
            }}
          />
          <div className="grid grid-cols-2 gap-3">
            <Field label={msg("Base size")} htmlFor="ts-base" hint={msg("Body text size")}>
              <NumberInput id="ts-base" value={base} min={1} max={200} step={1} onChange={setBase} suffix="px" />
            </Field>
            <Field label={msg("Root size")} htmlFor="ts-root" hint={msg("1rem in px")}>
              <NumberInput id="ts-root" value={root} min={1} max={100} step={1} onChange={setRoot} suffix="px" />
            </Field>
          </div>
          <Field label={msg("Scale ratio")} htmlFor="ts-ratio">
            <Select
              id="ts-ratio"
              value={ratioKey}
              onChange={setRatioKey}
              options={[...RATIOS.map((r) => ({ value: String(r.value), label: r.label })), { value: "custom", label: msg("Custom ratio") }]}
            />
          </Field>
          {ratioKey === "custom" && (
            <Field label={msg("Custom ratio")} htmlFor="ts-custom">
              <NumberInput id="ts-custom" value={custom} min={1.001} max={4} step={0.01} onChange={setCustom} />
            </Field>
          )}
          <Field label={msg("Steps above base")} htmlFor="ts-up">
            <RangeInput id="ts-up" min={0} max={10} value={up} onChange={setUp} />
          </Field>
          <Field label={msg("Steps below base")} htmlFor="ts-down">
            <RangeInput id="ts-down" min={0} max={5} value={down} onChange={setDown} />
          </Field>
          <SegmentedControl
            label={msg("Output unit")}
            size="sm"
            value={unit}
            onChange={setUnit}
            options={[
              { value: "rem", label: msg("rem") },
              { value: "px", label: "px" },
            ]}
          />
          <Field label={msg("Variable prefix")} htmlFor="ts-prefix" hint={`--${cleanPrefix}-base, --${cleanPrefix}-lg …`}>
            <TextInput id="ts-prefix" value={prefix} onChange={(e) => setPrefix(e.target.value)} className="font-mono" />
          </Field>
          <Field label={msg("Preview font")} htmlFor="ts-font" hint={msg("Installed fonts only, nothing is downloaded")}>
            <Select id="ts-font" value={font} onChange={setFont} options={SYSTEM_STACKS.map((s) => ({ value: s.id, label: s.label }))} />
          </Field>
          <Field label={msg("Preview text")} htmlFor="ts-sample">
            <TextInput id="ts-sample" value={sample} onChange={(e) => setSample(e.target.value)} />
          </Field>
        </>
      }
    >
      {"error" in result ? (
        <Notice tone="warning">{t(result.error ?? "")}</Notice>
      ) : (
        <>
          <Panel title={t("Specimen · ratio {ratio}", { ratio: fmt(ratio, 3) })} bodyClassName="p-0">
            <ul className="kp-scroll max-h-[42dvh] divide-y-2 divide-ink/10 overflow-auto">
              {result.steps!.map((s) => (
                <li key={s.step} className={s.step === 0 ? "bg-butter-soft/60 px-3 py-2" : "px-3 py-2"}>
                  <div className="flex flex-wrap items-baseline gap-x-3 font-mono text-[11px] font-bold text-ink-muted">
                    <span className="text-ink">{s.name}</span>
                    <span>{fmt(s.px, 2)}px</span>
                    <span>{fmt(s.rem, 4)}rem</span>
                    <span>{t("line-height {value}", { value: String(lineHeightFor(s.px)) })}</span>
                  </div>
                  <p className="truncate text-ink" style={{ fontFamily: stack, fontSize: `${s.px}px`, lineHeight: lineHeightFor(s.px) }}>
                    {sample || "Aa"}
                  </p>
                </li>
              ))}
            </ul>
          </Panel>
          <CodeTabs
            outputs={[
              { label: msg("CSS variables"), code: scaleToCss(result.steps!, unit, cleanPrefix), fileName: "type-scale.css", mime: "text/css" },
              { label: "Tailwind v4", code: scaleToTailwindV4(result.steps!, unit), fileName: "type-scale.css", mime: "text/css" },
              { label: "Tailwind v3", code: scaleToTailwind(result.steps!, unit), fileName: "tailwind.config.js", mime: "text/javascript" },
              { label: "JSON", code: scaleToJson(result.steps!), fileName: "type-scale.json", mime: "application/json" },
            ]}
          />
        </>
      )}
    </SplitTool>
  );
}
