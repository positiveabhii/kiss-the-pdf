"use client";

import { useState } from "react";
import { Checkbox, Field, RangeInput } from "@/features/tools/core/ui";
import { PreviewTool } from "@/features/tools/kit/PreviewTool";
import { ColorField, GroupLabel, SmallButton } from "./design-ui";
import { glassCss, rgba, twArbitrary, type GlassOptions } from "./css-core";
import { GLASS_BACKDROPS, GLASS_TEMPLATES, type GlassTemplate } from "./templates/surfaces";
import { TemplatePicker } from "./templates/ui";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const BACKDROPS: { name: string; css: string }[] = [
  { name: msg("Aurora"), css: GLASS_BACKDROPS.aurora },
  { name: msg("Sunset"), css: GLASS_BACKDROPS.sunset },
  { name: msg("Ocean"), css: GLASS_BACKDROPS.ocean },
  { name: msg("Night"), css: GLASS_BACKDROPS.night },
  { name: msg("Mint"), css: GLASS_BACKDROPS.mint },
  { name: msg("Blush"), css: GLASS_BACKDROPS.blush },
  { name: msg("Ember"), css: GLASS_BACKDROPS.ember },
  { name: msg("Stripes"), css: GLASS_BACKDROPS.stripes },
];


export default function GlassmorphismGenerator() {
  const t = useT();
  const [o, setO] = useState<GlassOptions>(GLASS_TEMPLATES[0].o);
  const [backdrop, setBackdrop] = useState(0);
  const [templateId, setTemplateId] = useState<string | undefined>(GLASS_TEMPLATES[0].id);
  const applyTemplate = (t: GlassTemplate) => {
    setTemplateId(t.id);
    setO({ ...t.o });
    setBackdrop(Math.max(0, BACKDROPS.findIndex((b) => b.css === t.backdrop)));
  };
  const set = <K extends keyof GlassOptions>(k: K, v: GlassOptions[K]) => setO((p) => ({ ...p, [k]: v }));

  const lines = glassCss(o);
  const blurSat = `blur(${o.blur}px) saturate(${o.saturation}%)`;
  const tw = [
    `bg-[${twArbitrary(rgba(o.tint, o.opacity))}]`,
    `backdrop-blur-[${o.blur}px]`,
    `backdrop-saturate-[${o.saturation}%]`,
    "border",
    `border-[${twArbitrary(rgba("#ffffff", o.borderOpacity))}]`,
    `rounded-[${o.radius}px]`,
    o.shadow ? "shadow-[0_8px_32px_rgba(0,0,0,0.18)]" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <PreviewTool
      background="white"
      controls={
        <>
          <TemplatePicker
            title={msg("Glass templates")}
            templates={GLASS_TEMPLATES}
            selectedId={templateId}
            onSelect={applyTemplate}
            previewClassName="aspect-[4/3]"
            renderPreview={(t) => {
              const f = `blur(${Math.round(t.o.blur / 2)}px) saturate(${t.o.saturation}%)`;
              return (
                <div className="flex h-full w-full items-center justify-center" style={{ background: t.backdrop }}>
                  <div
                    className="h-[56%] w-[66%] p-1.5"
                    style={{ background: rgba(t.o.tint, t.o.opacity), backdropFilter: f, WebkitBackdropFilter: f, border: `1px solid ${rgba("#ffffff", t.o.borderOpacity)}`, borderRadius: Math.min(16, t.o.radius / 1.6), boxShadow: t.o.shadow ? "0 6px 18px rgba(0,0,0,0.18)" : undefined }}
                  >
                    <span className="block h-1.5 w-1/2 rounded-full bg-white/80" />
                    <span className="mt-1 block h-1 w-3/4 rounded-full bg-white/50" />
                  </div>
                </div>
              );
            }}
          />
          <ColorField id="gl-tint" label={msg("Glass tint")} value={o.tint} onChange={(c) => set("tint", c)} />
          <Field label={msg("Tint opacity")} htmlFor="gl-op">
            <RangeInput id="gl-op" min={0} max={100} value={o.opacity} onChange={(v) => set("opacity", v)} format={(v) => `${v}%`} />
          </Field>
          <Field label={msg("Blur")} htmlFor="gl-blur">
            <RangeInput id="gl-blur" min={0} max={40} value={o.blur} onChange={(v) => set("blur", v)} format={(v) => `${v}px`} />
          </Field>
          <Field label={msg("Saturation")} htmlFor="gl-sat" hint={msg("Above 100% makes the colours behind the glass more vivid.")}>
            <RangeInput id="gl-sat" min={0} max={250} step={5} value={o.saturation} onChange={(v) => set("saturation", v)} format={(v) => `${v}%`} />
          </Field>
          <Field label={msg("Border opacity")} htmlFor="gl-border">
            <RangeInput id="gl-border" min={0} max={100} value={o.borderOpacity} onChange={(v) => set("borderOpacity", v)} format={(v) => `${v}%`} />
          </Field>
          <Field label={msg("Corner radius")} htmlFor="gl-radius">
            <RangeInput id="gl-radius" min={0} max={48} value={o.radius} onChange={(v) => set("radius", v)} format={(v) => `${v}px`} />
          </Field>
          <Checkbox id="gl-shadow" label={msg("Soft drop shadow")} checked={o.shadow} onChange={(v) => set("shadow", v)} />
          <div className="space-y-2">
            <GroupLabel>{t("Preview backdrop")}</GroupLabel>
            <div className="flex flex-wrap gap-1.5">
              {BACKDROPS.map((b, i) => (
                <SmallButton key={b.name} active={i === backdrop} onClick={() => setBackdrop(i)}>
                  {t(b.name)}
                </SmallButton>
              ))}
            </div>
          </div>
        </>
      }
      preview={
        <div className="flex h-full w-full items-center justify-center rounded-lg p-4" style={{ background: BACKDROPS[backdrop].css }}>
          <div
            className="w-full max-w-xs p-5"
            style={{
              background: rgba(o.tint, o.opacity),
              backdropFilter: blurSat,
              WebkitBackdropFilter: blurSat,
              border: `1px solid ${rgba("#ffffff", o.borderOpacity)}`,
              borderRadius: o.radius,
              boxShadow: o.shadow ? "0 8px 32px rgba(0, 0, 0, 0.18)" : undefined,
              color: "#ffffff",
              textShadow: "0 1px 2px rgba(0, 0, 0, 0.25)",
            }}
          >
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] opacity-80">{t("Glass card")}</p>
            <p className="mt-1 font-display text-xl font-extrabold">{t("Frosted panel")}</p>
            <p className="mt-2 text-sm opacity-90">{t("Whatever sits behind this card is blurred, so text stays readable on busy backgrounds.")}</p>
          </div>
        </div>
      }
      outputs={[
        { label: "CSS", code: `.glass {\n${lines.map((l) => `  ${l}`).join("\n")}\n}` },
        { label: "Tailwind", code: tw },
      ]}
    />
  );
}
