"use client";

import { useMemo, useState } from "react";
import { ArrowLeftRight } from "lucide-react";
import { Checkbox, Field, Notice, NumberInput, Select, TextArea } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { CopyButton, DataTable, DownloadButton, Panel } from "@/features/tools/kit/ui";
import { SplitTool } from "./design-ui";
import { COMMON_PX, convertCssUnits, fmt } from "./type-core";
import { msg } from "@/i18n/msg";
import { useT } from "@/i18n/client";

const SAMPLE_CSS = `.card {
  padding: 24px 32px;
  margin-bottom: 16px;
  border: 1px solid #ddd;
  border-radius: 12px;
  font-size: 18px;
  line-height: 28px;
}

@media (min-width: 768px) {
  .card { padding: 40px; gap: 20px; }
}`;

type Mode = "px-rem" | "px-em" | "rem-px";

/**
 * px ⇄ rem / em converter: two-way quick converter, reference table and a CSS
 * rewriter. `mode` presets the direction (used by the px-to-em and rem-to-px pages).
 */
export default function PxToRemConverter({ mode = "px-rem" }: { mode?: string }) {
  const t = useT();
  const initial: Mode = mode === "px-em" || mode === "rem-px" ? mode : "px-rem";
  const [rel, setRel] = useState<"rem" | "em">(initial === "px-em" ? "em" : "rem");
  const [dir, setDir] = useState<"to-rel" | "to-px">(initial === "rem-px" ? "to-px" : "to-rel");
  const [base, setBase] = useState(16);
  const [precision, setPrecision] = useState("4");
  const [px, setPx] = useState("24");
  const [relValue, setRelValue] = useState(fmt(24 / 16, 4));
  const [css, setCss] = useState(SAMPLE_CSS);
  const [keepHairline, setKeepHairline] = useState(true);
  const [skipMedia, setSkipMedia] = useState(true);

  const p = Number(precision);
  const baseOk = base > 0;
  const onPx = (v: string) => {
    setPx(v);
    const n = parseFloat(v);
    if (Number.isFinite(n) && baseOk) setRelValue(fmt(n / base, p));
  };
  const onRel = (v: string) => {
    setRelValue(v);
    const n = parseFloat(v);
    if (Number.isFinite(n) && baseOk) setPx(fmt(n * base, p));
  };
  const onBase = (b: number) => {
    setBase(b);
    const n = parseFloat(px);
    if (Number.isFinite(n) && b > 0) setRelValue(fmt(n / b, p));
  };

  const converted = useMemo(() => {
    try {
      return convertCssUnits(css, {
        from: dir === "to-rel" ? "px" : rel,
        to: dir === "to-rel" ? rel : "px",
        base,
        precision: p,
        keepBelowPx: keepHairline ? 1 : 0,
        skipMedia,
      });
    } catch (e) {
      return { error: e instanceof Error ? e.message : String(e) };
    }
  }, [css, dir, rel, base, p, keepHairline, skipMedia]);

  const rows = COMMON_PX.map((v) => [`${v}px`, `${fmt(v / base, p)}${rel}`]);
  const relLabel = rel === "rem" ? "rem" : "em";

  return (
    <SplitTool
      wide
      controls={
        <>
          <Field label={msg("Base font size")} htmlFor="pr-base" hint={rel === "rem" ? msg("The root (html) font size. Browsers default to 16px.") : msg("The parent element's font size: 1em equals this.")}>
            <NumberInput id="pr-base" value={base} min={1} max={200} step={1} onChange={onBase} suffix="px" />
          </Field>
          <SegmentedControl
            label={msg("Relative unit")}
            size="sm"
            value={rel}
            onChange={setRel}
            options={[
              { value: "rem", label: msg("rem") },
              { value: "em", label: msg("em") },
            ]}
          />
          <Field label={msg("Decimal places")} htmlFor="pr-precision">
            <Select
              id="pr-precision"
              value={precision}
              onChange={setPrecision}
              options={["2", "3", "4", "5"].map((v) => ({ value: v, label: t("{count} decimals", { count: v }) }))}
            />
          </Field>
          <div className="space-y-2 rounded-xl border-2 border-ink bg-cream p-3">
            <div className="flex items-end gap-2">
              <Field label={msg("Pixels")} htmlFor="pr-px">
                <input
                  id="pr-px"
                  type="number"
                  inputMode="decimal"
                  value={px}
                  onChange={(e) => onPx(e.target.value)}
                  className="w-full min-w-0 rounded-lg border-2 border-ink bg-white px-3 py-2 font-mono text-sm text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-violet"
                />
              </Field>
              <ArrowLeftRight size={18} className="mb-2.5 shrink-0 text-ink" aria-hidden="true" />
              <Field label={relLabel} htmlFor="pr-rel">
                <input
                  id="pr-rel"
                  type="number"
                  inputMode="decimal"
                  value={relValue}
                  onChange={(e) => onRel(e.target.value)}
                  className="w-full min-w-0 rounded-lg border-2 border-ink bg-white px-3 py-2 font-mono text-sm text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-violet"
                />
              </Field>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-mono text-sm font-bold text-ink" aria-live="polite">
                {px || 0}px = {relValue || 0}
                {relLabel}
              </p>
              <CopyButton text={`${relValue}${relLabel}`} label={t("Copy {label}", { label: relLabel })} />
            </div>
          </div>
          <DataTable columns={[msg("Pixels"), relLabel]} rows={rows} caption={t("Common sizes at {size}", { size: `${base}px` })} csvName={`px-to-${rel}.csv`} maxHeight="30vh" />
        </>
      }
    >
      <Panel
        title={msg("Convert a stylesheet")}
        actions={
          <SegmentedControl
            size="sm"
            value={dir}
            onChange={setDir}
            options={[
              { value: "to-rel", label: `px → ${relLabel}` },
              { value: "to-px", label: `${relLabel} → px` },
            ]}
          />
        }
      >
        <div className="space-y-3">
          <Field label={msg("Paste CSS")} htmlFor="pr-css">
            <TextArea id="pr-css" value={css} onChange={(e) => setCss(e.target.value)} spellCheck={false} className="kp-scroll h-[22dvh] min-h-[120px] resize-y font-mono text-[12.5px]" />
          </Field>
          <div className="flex flex-wrap gap-x-4 gap-y-2">
            <Checkbox id="pr-hair" label={msg("Keep 1px values (hairline borders)")} checked={keepHairline} onChange={setKeepHairline} />
            <Checkbox id="pr-media" label={msg("Leave @media conditions alone")} checked={skipMedia} onChange={setSkipMedia} />
          </div>
        </div>
      </Panel>
      {"error" in converted ? (
        <Notice tone="warning">{t(converted.error)}</Notice>
      ) : (
        <Panel
          title={converted.count === 1 ? t("Converted · 1 value changed") : t("Converted · {count} values changed", { count: converted.count ?? 0 })}
          bodyClassName="p-0"
          actions={
            <>
              <DownloadButton data={converted.css} fileName="converted.css" mime="text/css" />
              <CopyButton text={converted.css} />
            </>
          }
        >
          <pre className="kp-scroll max-h-[28dvh] overflow-auto whitespace-pre p-3 font-mono text-[12.5px] leading-relaxed text-ink">{converted.css || " "}</pre>
        </Panel>
      )}
    </SplitTool>
  );
}
