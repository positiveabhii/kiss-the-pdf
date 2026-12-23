"use client";

import { useState } from "react";
import { Copy, Plus, X } from "lucide-react";
import { Checkbox, Field, RangeInput } from "@/features/tools/core/ui";
import { PreviewTool } from "@/features/tools/kit/PreviewTool";
import { cn } from "@/lib/utils";
import { ColorField, GroupLabel, SmallButton } from "./design-ui";
import { boxShadowCss, twArbitrary, type ShadowLayer } from "./css-core";
import { DesignAiRow } from "./ai-preview";
import { shadowAction } from "./design-ai";
import { BOX_SHADOW_TEMPLATES, type BoxShadowTemplate } from "./templates/shadows";
import { TemplatePicker } from "./templates/ui";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const L = (x: number, y: number, blur: number, spread: number, opacity: number, color = "#000000", inset = false): ShadowLayer => ({ x, y, blur, spread, color, opacity, inset });


export default function BoxShadowGenerator() {
  const t = useT();
  const t0 = BOX_SHADOW_TEMPLATES[6];
  const [layers, setLayers] = useState<ShadowLayer[]>(t0.layers);
  const [sel, setSel] = useState(0);
  const [box, setBox] = useState(t0.box);
  const [stage, setStage] = useState(t0.stage);
  const [radius, setRadius] = useState(t0.radius);
  const [templateId, setTemplateId] = useState<string | undefined>(t0.id);
  const applyTemplate = (t: BoxShadowTemplate) => {
    setTemplateId(t.id);
    setLayers(t.layers.map((l) => ({ ...l })));
    setSel(0);
    setBox(t.box);
    setStage(t.stage);
    setRadius(t.radius);
  };

  const i = Math.min(sel, layers.length - 1);
  const cur = layers[i];
  const set = (patch: Partial<ShadowLayer>) => setLayers((ls) => ls.map((l, j) => (j === i ? { ...l, ...patch } : l)));
  const css = boxShadowCss(layers);

  return (
    <PreviewTool
      background="cream"
      controls={
        <>
          <TemplatePicker
            title={msg("Shadow templates")}
            templates={BOX_SHADOW_TEMPLATES}
            selectedId={templateId}
            onSelect={applyTemplate}
            previewClassName="aspect-[4/3]"
            renderPreview={(t) => (
              <div className="flex h-full w-full items-center justify-center" style={{ background: t.stage }}>
                <div className="h-[46%] w-[52%]" style={{ background: t.box, borderRadius: Math.min(t.radius, 14), boxShadow: boxShadowCss(t.layers) }} />
              </div>
            )}
          />
          <DesignAiRow
            title={msg("AI shadow")}
            hint={msg("Describe the look, e.g. soft floating card.")}
            actions={[
              {
                ...shadowAction(layers, (r) => {
                  setLayers(r.layers);
                  setSel(0);
                  if (r.box) setBox(r.box);
                  if (r.stage) setStage(r.stage);
                }),
                render: (r) => (
                  <div className="flex h-32 items-center justify-center rounded-lg" style={{ background: r.stage ?? stage }}>
                    <div className="h-16 w-28" style={{ background: r.box ?? box, borderRadius: radius, boxShadow: boxShadowCss(r.layers) }} />
                  </div>
                ),
              },
            ]}
          />
          <div className="space-y-2">
            <GroupLabel>{t("Layers · {count}", { count: layers.length })}</GroupLabel>
            <div className="flex flex-wrap items-center gap-1.5">
              {layers.map((l, j) => (
                <span key={j} className={cn("inline-flex items-center rounded-lg border-2 border-ink text-xs font-bold", j === i ? "bg-ink text-white" : "bg-white text-ink")}>
                  <button type="button" onClick={() => setSel(j)} aria-pressed={j === i} className="px-2 py-1">
                    {l.inset ? t("Inset ") : ""}
                    {j + 1}
                  </button>
                  {layers.length > 1 && (
                    <button
                      type="button"
                      aria-label={t("Remove layer {n}", { n: j + 1 })}
                      onClick={() => {
                        setLayers((ls) => ls.filter((_, k) => k !== j));
                        setSel((s) => Math.max(0, s > j ? s - 1 : s === j ? s - 1 : s));
                      }}
                      className="border-l-2 border-current px-1 py-1 opacity-70 hover:opacity-100"
                    >
                      <X size={12} />
                    </button>
                  )}
                </span>
              ))}
              <SmallButton
                disabled={layers.length >= 8}
                onClick={() => {
                  setLayers((ls) => [...ls, L(0, 10, 20, 0, 15)]);
                  setSel(layers.length);
                }}
              >
                <Plus size={13} />{" "}{t("Add")}
              </SmallButton>
              <SmallButton
                disabled={layers.length >= 8}
                ariaLabel={msg("Duplicate layer")}
                onClick={() => {
                  setLayers((ls) => [...ls.slice(0, i + 1), { ...cur }, ...ls.slice(i + 1)]);
                  setSel(i + 1);
                }}
              >
                <Copy size={13} />{" "}{t("Duplicate")}
              </SmallButton>
            </div>
          </div>

          <div className="grid gap-3 rounded-lg border-2 border-ink/15 p-3">
            <Field label={msg("Horizontal offset")} htmlFor="bs-x">
              <RangeInput id="bs-x" min={-100} max={100} value={cur.x} onChange={(v) => set({ x: v })} format={(v) => `${v}px`} />
            </Field>
            <Field label={msg("Vertical offset")} htmlFor="bs-y">
              <RangeInput id="bs-y" min={-100} max={100} value={cur.y} onChange={(v) => set({ y: v })} format={(v) => `${v}px`} />
            </Field>
            <Field label={msg("Blur")} htmlFor="bs-blur">
              <RangeInput id="bs-blur" min={0} max={150} value={cur.blur} onChange={(v) => set({ blur: v })} format={(v) => `${v}px`} />
            </Field>
            <Field label={msg("Spread")} htmlFor="bs-spread">
              <RangeInput id="bs-spread" min={-50} max={50} value={cur.spread} onChange={(v) => set({ spread: v })} format={(v) => `${v}px`} />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <ColorField id="bs-color" label={msg("Colour")} value={cur.color} onChange={(c) => set({ color: c })} />
              <Field label={msg("Opacity")} htmlFor="bs-op">
                <RangeInput id="bs-op" min={0} max={100} value={cur.opacity} onChange={(v) => set({ opacity: v })} format={(v) => `${v}%`} />
              </Field>
            </div>
            <Checkbox id="bs-inset" label={msg("Inset (inner shadow)")} checked={cur.inset} onChange={(v) => set({ inset: v })} />
          </div>

          <div className="space-y-2">
            <GroupLabel>{t("Preview")}</GroupLabel>
            <div className="grid grid-cols-2 gap-3">
              <ColorField id="bs-box" label={msg("Box")} value={box} onChange={setBox} />
              <ColorField id="bs-stage" label={msg("Background")} value={stage} onChange={setStage} />
            </div>
            <Field label={msg("Corner radius")} htmlFor="bs-radius">
              <RangeInput id="bs-radius" min={0} max={100} value={radius} onChange={setRadius} format={(v) => `${v}px`} />
            </Field>
          </div>
        </>
      }
      preview={
        <div className="flex h-full w-full items-center justify-center rounded-lg" style={{ background: stage }}>
          <div className="h-[55%] max-h-48 w-[55%] max-w-64" style={{ background: box, borderRadius: radius, boxShadow: css }} />
        </div>
      }
      outputs={[
        { label: "CSS", code: `box-shadow: ${css};` },
        { label: "Tailwind", code: layers.length ? `shadow-[${twArbitrary(css)}]` : "shadow-none" },
      ]}
    />
  );
}
