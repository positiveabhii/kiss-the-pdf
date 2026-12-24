"use client";

import { useMemo, useState } from "react";
import { Checkbox, Field, Notice, NumberInput, RangeInput, TextInput } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { Panel } from "@/features/tools/kit/ui";
import { SplitTool } from "./design-ui";
import { CodeTabs } from "./type-ui";
import { SPACING_TEMPLATES, type SpacingTemplate } from "./templates/scales";
import { TemplatePicker } from "./templates/ui";
import { fmt, spacingScale, spacingToCss, spacingToJson, spacingToTailwind, type SpacingMode, type Unit } from "./type-core";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

/** Spacing tokens on a 4/8-pt grid or a ratio, with CSS / Tailwind / JSON output. */
export default function SpacingScaleGenerator() {
  const t = useT();
  const [mode, setMode] = useState<SpacingMode>("linear");
  const [base, setBase] = useState(8);
  const [count, setCount] = useState(12);
  const [ratio, setRatio] = useState(1.5);
  const [root, setRoot] = useState(16);
  const [unit, setUnit] = useState<Unit>("rem");
  const [prefix, setPrefix] = useState("space");
  const [zero, setZero] = useState(true);
  const [templateId, setTemplateId] = useState<string | undefined>(SPACING_TEMPLATES[0].id);
  const applyTemplate = (t: SpacingTemplate) => {
    setTemplateId(t.id);
    setMode(t.mode);
    setBase(t.base);
    setCount(t.count);
    setRatio(t.ratio);
    setZero(t.zero);
    setPrefix(t.prefix);
  };

  const result = useMemo(() => {
    try {
      return { tokens: spacingScale(mode, base, count, ratio, root, zero) };
    } catch (e) {
      return { error: e instanceof Error ? e.message : String(e) };
    }
  }, [mode, base, count, ratio, root, zero]);
  const cleanPrefix = prefix.trim().replace(/[^a-zA-Z0-9-_]/g, "") || "space";
  const max = result.tokens ? Math.max(...result.tokens.map((t) => t.px), 1) : 1;
  const offGrid = (px: number) => Math.abs(px / 4 - Math.round(px / 4)) > 1e-9;

  return (
    <SplitTool
      controls={
        <>
          <TemplatePicker
            title={msg("Spacing templates")}
            templates={SPACING_TEMPLATES}
            selectedId={templateId}
            onSelect={applyTemplate}
            previewClassName="aspect-[4/3]"
            renderPreview={(t) => {
              const toks = spacingScale(t.mode, t.base, t.count, t.ratio, 16, false).slice(0, 8);
              const mx = Math.max(...toks.map((x) => x.px), 1);
              return (
                <div className="flex h-full w-full flex-col justify-center gap-[3px] bg-white px-2">
                  {toks.map((x) => (
                    <span key={x.name} className="flex items-center gap-1">
                      <span className="w-5 shrink-0 font-mono text-[8px] text-ink-muted">{x.name}</span>
                      <span className="block h-[5px] rounded-sm bg-violet" style={{ width: `${Math.max(3, (x.px / mx) * 100)}%` }} />
                    </span>
                  ))}
                </div>
              );
            }}
          />
          <SegmentedControl
            label={msg("Scale type")}
            size="sm"
            value={mode}
            onChange={setMode}
            options={[
              { value: "linear", label: msg("Linear (n × base)") },
              { value: "tshirt", label: msg("T-shirt sizes") },
              { value: "ratio", label: msg("Ratio") },
            ]}
          />
          <div className="grid grid-cols-2 gap-3">
            <Field label={msg("Base unit")} htmlFor="sp-base" hint={msg("4 or 8 for an 8-pt grid")}>
              <NumberInput id="sp-base" value={base} min={0.5} max={64} step={1} onChange={setBase} suffix="px" />
            </Field>
            <Field label={msg("Root size")} htmlFor="sp-root" hint={msg("1rem in px")}>
              <NumberInput id="sp-root" value={root} min={1} max={100} step={1} onChange={setRoot} suffix="px" />
            </Field>
          </div>
          <div className="flex flex-wrap gap-2">
            {[4, 8].map((b) => (
              <button
                key={b}
                type="button"
                onClick={() => setBase(b)}
                aria-pressed={base === b}
                className={`rounded-lg border-2 border-ink px-2.5 py-1 text-xs font-bold ${base === b ? "bg-ink text-white" : "bg-white text-ink hover:bg-butter-soft"}`}
              >
                {t("{size}-pt", { size: b })}
              </button>
            ))}
          </div>
          <Field label={msg("Number of steps")} htmlFor="sp-count">
            <RangeInput id="sp-count" min={1} max={mode === "tshirt" ? 13 : 24} value={Math.min(count, mode === "tshirt" ? 13 : 24)} onChange={setCount} />
          </Field>
          {mode === "ratio" && (
            <Field label={msg("Ratio")} htmlFor="sp-ratio">
              <NumberInput id="sp-ratio" value={ratio} min={1.05} max={4} step={0.05} onChange={setRatio} />
            </Field>
          )}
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
          <Field label={msg("Variable prefix")} htmlFor="sp-prefix">
            <TextInput id="sp-prefix" value={prefix} onChange={(e) => setPrefix(e.target.value)} className="font-mono" />
          </Field>
          <Checkbox id="sp-zero" label={msg("Include a 0 token")} checked={zero} onChange={setZero} />
        </>
      }
    >
      {"error" in result ? (
        <Notice tone="warning">{t(result.error ?? "")}</Notice>
      ) : (
        <>
          <Panel title={t("{count} tokens", { count: result.tokens!.length })} bodyClassName="p-0">
            <ul className="kp-scroll max-h-[42dvh] divide-y divide-ink/10 overflow-auto">
              {result.tokens!.map((token) => (
                <li key={token.name} className="flex items-center gap-3 px-3 py-1.5">
                  <span className="w-12 shrink-0 font-mono text-xs font-bold text-ink">{token.name}</span>
                  <span className="w-28 shrink-0 font-mono text-[11px] text-ink-muted">
                    {fmt(token.px, 2)}px · {fmt(token.rem)}rem
                  </span>
                  <span className="min-w-0 flex-1">
                    <span
                      className="block h-4 rounded-sm border-2 border-ink bg-violet"
                      style={{ width: `${Math.max(0, (token.px / max) * 100)}%`, minWidth: token.px > 0 ? 4 : 0, borderWidth: token.px > 0 ? 2 : 0 }}
                      aria-hidden="true"
                    />
                  </span>
                  {offGrid(token.px) && <span className="shrink-0 rounded bg-butter-soft px-1.5 font-mono text-[10px] font-bold text-ink" title={t("Not a multiple of 4 px")}>{t("off-grid")}</span>}
                </li>
              ))}
            </ul>
          </Panel>
          <CodeTabs
            outputs={[
              { label: msg("CSS variables"), code: spacingToCss(result.tokens!, unit, cleanPrefix), fileName: "spacing.css", mime: "text/css" },
              { label: "Tailwind", code: spacingToTailwind(result.tokens!, unit), fileName: "tailwind.config.js", mime: "text/javascript" },
              { label: "JSON", code: spacingToJson(result.tokens!), fileName: "spacing.json", mime: "application/json" },
            ]}
          />
        </>
      )}
    </SplitTool>
  );
}
