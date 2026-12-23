"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";
import { Field, RangeInput, TextInput } from "@/features/tools/core/ui";
import { PreviewTool } from "@/features/tools/kit/PreviewTool";
import { cn } from "@/lib/utils";
import { ColorField, GroupLabel, SmallButton } from "./design-ui";
import { textShadowCss, twArbitrary, type TextShadowLayer } from "./css-core";
import { TEXT_SHADOW_TEMPLATES, type TextShadowTemplate } from "./templates/shadows";
import { TemplatePicker } from "./templates/ui";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

type Look = { text: string; bg: string; layers: TextShadowLayer[] };
const T = (x: number, y: number, blur: number, color: string, opacity = 100): TextShadowLayer => ({ x, y, blur, color, opacity });


export default function TextShadowGenerator() {
  const t = useT();
  const t0 = TEXT_SHADOW_TEMPLATES[7];
  const [look, setLook] = useState<Look>({ text: t0.text, bg: t0.bg, layers: t0.layers });
  const [templateId, setTemplateId] = useState<string | undefined>(t0.id);
  const [sel, setSel] = useState(0);
  const [sample, setSample] = useState("Shadow");
  const [size, setSize] = useState(72);
  const [weight, setWeight] = useState(t0.weight);
  const applyTemplate = (t: TextShadowTemplate) => {
    setTemplateId(t.id);
    setLook({ text: t.text, bg: t.bg, layers: t.layers.map((l) => ({ ...l })) });
    setWeight(t.weight);
    setSel(0);
  };

  const layers = look.layers;
  const i = Math.min(sel, Math.max(0, layers.length - 1));
  const cur = layers[i];
  const setLayer = (patch: Partial<TextShadowLayer>) => setLook((l) => ({ ...l, layers: l.layers.map((x, j) => (j === i ? { ...x, ...patch } : x)) }));
  const css = textShadowCss(layers);

  return (
    <PreviewTool
      background="cream"
      controls={
        <>
          <TemplatePicker
            title={msg("Text effect templates")}
            templates={TEXT_SHADOW_TEMPLATES}
            selectedId={templateId}
            onSelect={applyTemplate}
            previewClassName="aspect-[16/10]"
            renderPreview={(t) => (
              <div className="flex h-full w-full items-center justify-center overflow-hidden" style={{ background: t.bg }}>
                <span className="font-display text-[26px] leading-none" style={{ color: t.text, fontWeight: t.weight, textShadow: textShadowCss(t.layers.map((l) => ({ ...l, x: l.x * 0.6, y: l.y * 0.6, blur: l.blur * 0.6 }))) }}>
                  {t.sample}
                </span>
              </div>
            )}
          />

          <div className="space-y-2">
            <GroupLabel>{t("Layers · {count}", { count: layers.length })}</GroupLabel>
            <div className="kp-scroll flex max-h-28 flex-wrap items-center gap-1.5 overflow-auto">
              {layers.map((l, j) => (
                <span key={j} className={cn("inline-flex items-center rounded-lg border-2 border-ink text-xs font-bold", j === i ? "bg-ink text-white" : "bg-white text-ink")}>
                  <button type="button" onClick={() => setSel(j)} aria-pressed={j === i} aria-label={t("Edit layer {n}", { n: j + 1 })} className="flex items-center gap-1 px-2 py-1">
                    <span className="h-2.5 w-2.5 rounded-sm border border-current" style={{ background: l.color }} aria-hidden="true" />
                    {j + 1}
                  </button>
                  <button
                    type="button"
                    aria-label={t("Remove layer {n}", { n: j + 1 })}
                    onClick={() => {
                      setLook((x) => ({ ...x, layers: x.layers.filter((_, k) => k !== j) }));
                      setSel((s) => Math.max(0, s >= j ? s - 1 : s));
                    }}
                    className="border-l-2 border-current px-1 py-1 opacity-70 hover:opacity-100"
                  >
                    <X size={12} />
                  </button>
                </span>
              ))}
              <SmallButton
                disabled={layers.length >= 100}
                onClick={() => {
                  setLook((l) => ({ ...l, layers: [...l.layers, T(2, 2, 4, "#000000", 40)] }));
                  setSel(layers.length);
                }}
              >
                <Plus size={13} />{" "}{t("Add")}
              </SmallButton>
            </div>
          </div>

          {cur ? (
            <div className="grid gap-3 rounded-lg border-2 border-ink/15 p-3">
              <Field label={msg("Horizontal offset")} htmlFor="ts-x">
                <RangeInput id="ts-x" min={-60} max={60} step={0.5} value={cur.x} onChange={(v) => setLayer({ x: v })} format={(v) => `${v}px`} />
              </Field>
              <Field label={msg("Vertical offset")} htmlFor="ts-y">
                <RangeInput id="ts-y" min={-60} max={60} step={0.5} value={cur.y} onChange={(v) => setLayer({ y: v })} format={(v) => `${v}px`} />
              </Field>
              <Field label={msg("Blur")} htmlFor="ts-blur">
                <RangeInput id="ts-blur" min={0} max={100} value={cur.blur} onChange={(v) => setLayer({ blur: v })} format={(v) => `${v}px`} />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <ColorField id="ts-color" label={msg("Shadow colour")} value={cur.color} onChange={(c) => setLayer({ color: c })} />
                <Field label={msg("Opacity")} htmlFor="ts-op">
                  <RangeInput id="ts-op" min={0} max={100} value={cur.opacity} onChange={(v) => setLayer({ opacity: v })} format={(v) => `${v}%`} />
                </Field>
              </div>
            </div>
          ) : (
            <p className="text-xs text-ink-muted">{t("No layers. Add one or pick a preset.")}</p>
          )}

          <div className="space-y-3">
            <GroupLabel>{t("Text")}</GroupLabel>
            <Field label={msg("Preview text")} htmlFor="ts-text">
              <TextInput id="ts-text" value={sample} maxLength={40} onChange={(e) => setSample(e.target.value)} />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <ColorField id="ts-fg" label={msg("Text colour")} value={look.text} onChange={(c) => setLook((l) => ({ ...l, text: c }))} />
              <ColorField id="ts-bg" label={msg("Background")} value={look.bg} onChange={(c) => setLook((l) => ({ ...l, bg: c }))} />
            </div>
            <Field label={msg("Font size")} htmlFor="ts-size">
              <RangeInput id="ts-size" min={16} max={140} value={size} onChange={setSize} format={(v) => `${v}px`} />
            </Field>
            <Field label={msg("Weight")} htmlFor="ts-weight">
              <RangeInput id="ts-weight" min={100} max={900} step={100} value={weight} onChange={setWeight} />
            </Field>
          </div>
        </>
      }
      preview={
        <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-lg px-4" style={{ background: look.bg }}>
          <p className="max-w-full break-words text-center font-display leading-tight" style={{ color: look.text, fontSize: size, fontWeight: weight, textShadow: css }}>
            {sample || t("Shadow")}
          </p>
        </div>
      }
      outputs={[
        { label: "CSS", code: `color: ${look.text};\ntext-shadow: ${css};` },
        { label: "Tailwind", code: `text-[${look.text}] ${layers.length ? `[text-shadow:${twArbitrary(css)}]` : ""}`.trim() },
      ]}
    />
  );
}
