"use client";

import { useState } from "react";
import { Checkbox, Field, RangeInput } from "@/features/tools/core/ui";
import { PreviewTool } from "@/features/tools/kit/PreviewTool";
import { ColorField, GroupLabel, SmallButton } from "./design-ui";
import { glassCss, rgba, twArbitrary, type GlassOptions } from "./css-core";

const BACKDROPS: { name: string; css: string }[] = [
  {
    name: "Aurora",
    css: "radial-gradient(circle at 20% 25%, #ff9ccf 0 18%, transparent 19%), radial-gradient(circle at 80% 70%, #7fdbe0 0 22%, transparent 23%), radial-gradient(circle at 70% 15%, #ffd45c 0 12%, transparent 13%), linear-gradient(135deg, #5b3df5, #a06bff)",
  },
  {
    name: "Sunset",
    css: "radial-gradient(circle at 30% 70%, #ffd45c 0 20%, transparent 21%), radial-gradient(circle at 75% 30%, #ff3cac 0 18%, transparent 19%), linear-gradient(160deg, #ff8a6b, #784ba0)",
  },
  {
    name: "Ocean",
    css: "radial-gradient(circle at 25% 30%, #9bebc2 0 16%, transparent 17%), radial-gradient(circle at 70% 75%, #2b86c5 0 24%, transparent 25%), linear-gradient(200deg, #0f2027, #2c5364)",
  },
  { name: "Stripes", css: "repeating-linear-gradient(45deg, #111 0 18px, #ffd45c 18px 36px)" },
];

const PRESETS: { name: string; o: GlassOptions }[] = [
  { name: "Frosted", o: { tint: "#ffffff", opacity: 20, blur: 14, saturation: 180, borderOpacity: 35, radius: 20, shadow: true } },
  { name: "Clear", o: { tint: "#ffffff", opacity: 8, blur: 6, saturation: 120, borderOpacity: 25, radius: 16, shadow: false } },
  { name: "Heavy", o: { tint: "#ffffff", opacity: 35, blur: 30, saturation: 200, borderOpacity: 50, radius: 24, shadow: true } },
  { name: "Dark", o: { tint: "#111827", opacity: 40, blur: 16, saturation: 160, borderOpacity: 12, radius: 18, shadow: true } },
  { name: "Tinted", o: { tint: "#5b3df5", opacity: 25, blur: 12, saturation: 180, borderOpacity: 30, radius: 20, shadow: true } },
];

export default function GlassmorphismGenerator() {
  const [o, setO] = useState<GlassOptions>(PRESETS[0].o);
  const [backdrop, setBackdrop] = useState(0);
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
          <div className="space-y-2">
            <GroupLabel>Presets</GroupLabel>
            <div className="flex flex-wrap gap-1.5">
              {PRESETS.map((p) => (
                <SmallButton key={p.name} onClick={() => setO(p.o)}>
                  {p.name}
                </SmallButton>
              ))}
            </div>
          </div>
          <ColorField id="gl-tint" label="Glass tint" value={o.tint} onChange={(c) => set("tint", c)} />
          <Field label="Tint opacity" htmlFor="gl-op">
            <RangeInput id="gl-op" min={0} max={100} value={o.opacity} onChange={(v) => set("opacity", v)} format={(v) => `${v}%`} />
          </Field>
          <Field label="Blur" htmlFor="gl-blur">
            <RangeInput id="gl-blur" min={0} max={40} value={o.blur} onChange={(v) => set("blur", v)} format={(v) => `${v}px`} />
          </Field>
          <Field label="Saturation" htmlFor="gl-sat" hint="Above 100% makes the colours behind the glass more vivid.">
            <RangeInput id="gl-sat" min={0} max={250} step={5} value={o.saturation} onChange={(v) => set("saturation", v)} format={(v) => `${v}%`} />
          </Field>
          <Field label="Border opacity" htmlFor="gl-border">
            <RangeInput id="gl-border" min={0} max={100} value={o.borderOpacity} onChange={(v) => set("borderOpacity", v)} format={(v) => `${v}%`} />
          </Field>
          <Field label="Corner radius" htmlFor="gl-radius">
            <RangeInput id="gl-radius" min={0} max={48} value={o.radius} onChange={(v) => set("radius", v)} format={(v) => `${v}px`} />
          </Field>
          <Checkbox id="gl-shadow" label="Soft drop shadow" checked={o.shadow} onChange={(v) => set("shadow", v)} />
          <div className="space-y-2">
            <GroupLabel>Preview backdrop</GroupLabel>
            <div className="flex flex-wrap gap-1.5">
              {BACKDROPS.map((b, i) => (
                <SmallButton key={b.name} active={i === backdrop} onClick={() => setBackdrop(i)}>
                  {b.name}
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
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] opacity-80">Glass card</p>
            <p className="mt-1 font-display text-xl font-extrabold">Frosted panel</p>
            <p className="mt-2 text-sm opacity-90">Whatever sits behind this card is blurred, so text stays readable on busy backgrounds.</p>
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
