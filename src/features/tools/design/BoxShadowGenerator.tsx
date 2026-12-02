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

const L = (x: number, y: number, blur: number, spread: number, opacity: number, color = "#000000", inset = false): ShadowLayer => ({ x, y, blur, spread, color, opacity, inset });

const PRESETS: { name: string; layers: ShadowLayer[] }[] = [
  { name: "Subtle", layers: [L(0, 1, 2, 0, 5)] },
  { name: "Soft", layers: [L(0, 4, 6, -1, 10), L(0, 2, 4, -2, 10)] },
  { name: "Elevated", layers: [L(0, 1, 1, 0, 8), L(0, 2, 2, 0, 8), L(0, 4, 4, 0, 8), L(0, 8, 8, 0, 8), L(0, 16, 16, 0, 8)] },
  { name: "Floating", layers: [L(0, 25, 50, -12, 25)] },
  { name: "Hard", layers: [L(6, 6, 0, 0, 100, "#111111")] },
  { name: "Inner", layers: [L(0, 2, 6, 0, 20, "#000000", true)] },
  { name: "Glow", layers: [L(0, 0, 0, 4, 30, "#5b3df5"), L(0, 8, 24, 0, 45, "#5b3df5")] },
  { name: "Ring", layers: [L(0, 0, 0, 2, 100, "#ffffff"), L(0, 0, 0, 5, 100, "#5b3df5")] },
];

export default function BoxShadowGenerator() {
  const [layers, setLayers] = useState<ShadowLayer[]>(PRESETS[2].layers);
  const [sel, setSel] = useState(0);
  const [box, setBox] = useState("#ffffff");
  const [stage, setStage] = useState("#f3efe6");
  const [radius, setRadius] = useState(16);

  const i = Math.min(sel, layers.length - 1);
  const cur = layers[i];
  const set = (patch: Partial<ShadowLayer>) => setLayers((ls) => ls.map((l, j) => (j === i ? { ...l, ...patch } : l)));
  const css = boxShadowCss(layers);

  return (
    <PreviewTool
      background="cream"
      controls={
        <>
          <DesignAiRow
            title="AI shadow"
            hint="Describe the look, e.g. soft floating card."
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
            <GroupLabel>Presets</GroupLabel>
            <div className="flex flex-wrap gap-1.5">
              {PRESETS.map((p) => (
                <SmallButton
                  key={p.name}
                  onClick={() => {
                    setLayers(p.layers);
                    setSel(0);
                  }}
                >
                  {p.name}
                </SmallButton>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <GroupLabel>Layers · {layers.length}</GroupLabel>
            <div className="flex flex-wrap items-center gap-1.5">
              {layers.map((l, j) => (
                <span key={j} className={cn("inline-flex items-center rounded-lg border-2 border-ink text-xs font-bold", j === i ? "bg-ink text-white" : "bg-white text-ink")}>
                  <button type="button" onClick={() => setSel(j)} aria-pressed={j === i} className="px-2 py-1">
                    {l.inset ? "Inset " : ""}
                    {j + 1}
                  </button>
                  {layers.length > 1 && (
                    <button
                      type="button"
                      aria-label={`Remove layer ${j + 1}`}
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
                <Plus size={13} /> Add
              </SmallButton>
              <SmallButton
                disabled={layers.length >= 8}
                ariaLabel="Duplicate layer"
                onClick={() => {
                  setLayers((ls) => [...ls.slice(0, i + 1), { ...cur }, ...ls.slice(i + 1)]);
                  setSel(i + 1);
                }}
              >
                <Copy size={13} /> Duplicate
              </SmallButton>
            </div>
          </div>

          <div className="grid gap-3 rounded-lg border-2 border-ink/15 p-3">
            <Field label="Horizontal offset" htmlFor="bs-x">
              <RangeInput id="bs-x" min={-100} max={100} value={cur.x} onChange={(v) => set({ x: v })} format={(v) => `${v}px`} />
            </Field>
            <Field label="Vertical offset" htmlFor="bs-y">
              <RangeInput id="bs-y" min={-100} max={100} value={cur.y} onChange={(v) => set({ y: v })} format={(v) => `${v}px`} />
            </Field>
            <Field label="Blur" htmlFor="bs-blur">
              <RangeInput id="bs-blur" min={0} max={150} value={cur.blur} onChange={(v) => set({ blur: v })} format={(v) => `${v}px`} />
            </Field>
            <Field label="Spread" htmlFor="bs-spread">
              <RangeInput id="bs-spread" min={-50} max={50} value={cur.spread} onChange={(v) => set({ spread: v })} format={(v) => `${v}px`} />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <ColorField id="bs-color" label="Colour" value={cur.color} onChange={(c) => set({ color: c })} />
              <Field label="Opacity" htmlFor="bs-op">
                <RangeInput id="bs-op" min={0} max={100} value={cur.opacity} onChange={(v) => set({ opacity: v })} format={(v) => `${v}%`} />
              </Field>
            </div>
            <Checkbox id="bs-inset" label="Inset (inner shadow)" checked={cur.inset} onChange={(v) => set({ inset: v })} />
          </div>

          <div className="space-y-2">
            <GroupLabel>Preview</GroupLabel>
            <div className="grid grid-cols-2 gap-3">
              <ColorField id="bs-box" label="Box" value={box} onChange={setBox} />
              <ColorField id="bs-stage" label="Background" value={stage} onChange={setStage} />
            </div>
            <Field label="Corner radius" htmlFor="bs-radius">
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
