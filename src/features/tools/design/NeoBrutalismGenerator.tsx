"use client";

import { useState } from "react";
import { Checkbox, Field, RangeInput } from "@/features/tools/core/ui";
import { PreviewTool } from "@/features/tools/kit/PreviewTool";
import { ColorField, GroupLabel } from "./design-ui";
import { brutalCss, brutalShadow, brutalTailwind, type BrutalOptions } from "./css-core";
import { BRUTAL_TEMPLATES, type BrutalTemplate } from "./templates/surfaces";
import { TemplatePicker } from "./templates/ui";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const SWATCHES = ["#ffd45c", "#ff9ccf", "#9bebc2", "#a9c8ff", "#c8bcff", "#ff8a6b", "#ffffff", "#b8f35a"];

export default function NeoBrutalismGenerator() {
  const t = useT();
  const [o, setO] = useState<BrutalOptions>(BRUTAL_TEMPLATES[0].o);
  const [stage, setStage] = useState(BRUTAL_TEMPLATES[0].stage);
  const [templateId, setTemplateId] = useState<string | undefined>(BRUTAL_TEMPLATES[0].id);
  const applyTemplate = (t: BrutalTemplate) => {
    setTemplateId(t.id);
    setO({ ...t.o });
    setStage(t.stage);
  };
  const set = <K extends keyof BrutalOptions>(k: K, v: BrutalOptions[K]) => setO((p) => ({ ...p, [k]: v }));

  const css = brutalCss(o);
  const previewCss = brutalCss(o, ".nb-preview");

  return (
    <PreviewTool
      background="white"
      controls={
        <>
          <TemplatePicker
            title={msg("Neo-brutal templates")}
            templates={BRUTAL_TEMPLATES}
            selectedId={templateId}
            onSelect={applyTemplate}
            previewClassName="aspect-[4/3]"
            renderPreview={(tpl) => (
              <div className="flex h-full w-full items-center justify-center" style={{ background: tpl.stage }}>
                <div
                  className="w-[64%] px-2 py-1.5"
                  style={{
                    background: tpl.o.bg,
                    color: tpl.o.text,
                    border: `${Math.min(3, tpl.o.borderWidth)}px solid ${tpl.o.border}`,
                    borderRadius: Math.min(tpl.o.radius, 14),
                    boxShadow: brutalShadow({ offsetX: Math.round(tpl.o.offsetX / 2), offsetY: Math.round(tpl.o.offsetY / 2), shadow: tpl.o.shadow }),
                  }}
                >
                  <span className="block font-display text-[11px] font-extrabold leading-tight">{t("Aa Bold")}</span>
                  <span className="mt-1 block h-1 w-3/4 rounded-full" style={{ background: tpl.o.text, opacity: 0.5 }} />
                </div>
              </div>
            )}
          />
          <div className="space-y-2">
            <GroupLabel>{t("Fill swatches")}</GroupLabel>
            <div className="flex flex-wrap gap-1.5">
              {SWATCHES.map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-label={t("Use fill {color}", { color: c })}
                  aria-pressed={o.bg === c}
                  onClick={() => set("bg", c)}
                  className="h-8 w-8 rounded-md border-2 border-ink shadow-chunky-sm aria-pressed:ring-2 aria-pressed:ring-violet aria-pressed:ring-offset-1"
                  style={{ background: c }}
                />
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <ColorField id="nb-bg" label={msg("Fill")} value={o.bg} onChange={(c) => set("bg", c)} />
            <ColorField id="nb-text" label={msg("Text")} value={o.text} onChange={(c) => set("text", c)} />
            <ColorField id="nb-border" label={msg("Border")} value={o.border} onChange={(c) => set("border", c)} />
            <ColorField id="nb-shadow" label={msg("Shadow")} value={o.shadow} onChange={(c) => set("shadow", c)} />
          </div>
          <Field label={msg("Border width")} htmlFor="nb-bw">
            <RangeInput id="nb-bw" min={0} max={8} value={o.borderWidth} onChange={(v) => set("borderWidth", v)} format={(v) => `${v}px`} />
          </Field>
          <Field label={msg("Shadow offset X")} htmlFor="nb-x">
            <RangeInput id="nb-x" min={-16} max={16} value={o.offsetX} onChange={(v) => set("offsetX", v)} format={(v) => `${v}px`} />
          </Field>
          <Field label={msg("Shadow offset Y")} htmlFor="nb-y">
            <RangeInput id="nb-y" min={-16} max={16} value={o.offsetY} onChange={(v) => set("offsetY", v)} format={(v) => `${v}px`} />
          </Field>
          <Field label={msg("Corner radius")} htmlFor="nb-r">
            <RangeInput id="nb-r" min={0} max={32} value={o.radius} onChange={(v) => set("radius", v)} format={(v) => `${v}px`} />
          </Field>
          <Checkbox id="nb-hover" label={msg("Hover lift and press effect")} checked={o.hoverLift} onChange={(v) => set("hoverLift", v)} />
          <ColorField id="nb-stage" label={msg("Page background (preview only)")} value={stage} onChange={setStage} />
        </>
      }
      preview={
        <div className="flex h-full w-full flex-col items-center justify-center gap-5 rounded-lg p-4" style={{ background: stage }}>
          <style>{previewCss}</style>
          <div className="nb-preview w-full max-w-xs p-4">
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.14em]">{t("New")}</p>
            <p className="mt-1 font-display text-xl font-extrabold">{t("Bold, flat, honest")}</p>
            <p className="mt-1 text-sm">{t("Thick borders and hard shadows. Hover me.")}</p>
          </div>
          <button type="button" className="nb-preview px-5 py-2 font-display text-sm font-extrabold">
            {t("Get started")}
          </button>
        </div>
      }
      outputs={[
        { label: "CSS", code: css },
        { label: "Tailwind", code: brutalTailwind(o) },
      ]}
    />
  );
}
