"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";
import { Field, RangeInput, TextInput } from "@/features/tools/core/ui";
import { PreviewTool } from "@/features/tools/kit/PreviewTool";
import { cn } from "@/lib/utils";
import { ColorField, GroupLabel, SmallButton } from "./design-ui";
import { extrude3d, longShadow, neon, outline, textShadowCss, twArbitrary, type TextShadowLayer } from "./css-core";

type Look = { text: string; bg: string; layers: TextShadowLayer[] };
const T = (x: number, y: number, blur: number, color: string, opacity = 100): TextShadowLayer => ({ x, y, blur, color, opacity });

const PRESETS: { name: string; look: () => Look }[] = [
  { name: "Soft", look: () => ({ text: "#1f1a3d", bg: "#f3efe6", layers: [T(0, 2, 4, "#000000", 25)] }) },
  { name: "Lifted", look: () => ({ text: "#ffffff", bg: "#5b3df5", layers: [T(0, 1, 1, "#000000", 30), T(0, 4, 12, "#000000", 35)] }) },
  { name: "3D", look: () => ({ text: "#ffd45c", bg: "#7fdbe0", layers: extrude3d(6, "#c99b1f") }) },
  { name: "Neon", look: () => ({ text: "#ffffff", bg: "#0d0b1e", layers: neon("#ff3cac") }) },
  { name: "Long shadow", look: () => ({ text: "#ffffff", bg: "#ff8a6b", layers: longShadow(40, "#d9644a", 45) }) },
  { name: "Neo-brutal", look: () => ({ text: "#ffd45c", bg: "#ffffff", layers: [...outline(2, "#111111"), T(5, 5, 0, "#111111")] }) },
  { name: "Outline", look: () => ({ text: "#ffffff", bg: "#9bebc2", layers: outline(2, "#111111") }) },
  { name: "Retro", look: () => ({ text: "#f9f1e1", bg: "#2d2a4a", layers: [T(3, 3, 0, "#ff6b6b"), T(6, 6, 0, "#4ecdc4")] }) },
  { name: "Letterpress", look: () => ({ text: "#7a7a7a", bg: "#d6d6d6", layers: [T(0, 1, 0, "#ffffff", 70), T(0, -1, 0, "#000000", 25)] }) },
];

export default function TextShadowGenerator() {
  const [look, setLook] = useState<Look>(PRESETS[2].look());
  const [sel, setSel] = useState(0);
  const [sample, setSample] = useState("Shadow");
  const [size, setSize] = useState(72);
  const [weight, setWeight] = useState(800);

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
          <div className="space-y-2">
            <GroupLabel>Presets</GroupLabel>
            <div className="flex flex-wrap gap-1.5">
              {PRESETS.map((p) => (
                <SmallButton
                  key={p.name}
                  onClick={() => {
                    setLook(p.look());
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
            <div className="kp-scroll flex max-h-28 flex-wrap items-center gap-1.5 overflow-auto">
              {layers.map((l, j) => (
                <span key={j} className={cn("inline-flex items-center rounded-lg border-2 border-ink text-xs font-bold", j === i ? "bg-ink text-white" : "bg-white text-ink")}>
                  <button type="button" onClick={() => setSel(j)} aria-pressed={j === i} aria-label={`Edit layer ${j + 1}`} className="flex items-center gap-1 px-2 py-1">
                    <span className="h-2.5 w-2.5 rounded-sm border border-current" style={{ background: l.color }} aria-hidden="true" />
                    {j + 1}
                  </button>
                  <button
                    type="button"
                    aria-label={`Remove layer ${j + 1}`}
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
                <Plus size={13} /> Add
              </SmallButton>
            </div>
          </div>

          {cur ? (
            <div className="grid gap-3 rounded-lg border-2 border-ink/15 p-3">
              <Field label="Horizontal offset" htmlFor="ts-x">
                <RangeInput id="ts-x" min={-60} max={60} step={0.5} value={cur.x} onChange={(v) => setLayer({ x: v })} format={(v) => `${v}px`} />
              </Field>
              <Field label="Vertical offset" htmlFor="ts-y">
                <RangeInput id="ts-y" min={-60} max={60} step={0.5} value={cur.y} onChange={(v) => setLayer({ y: v })} format={(v) => `${v}px`} />
              </Field>
              <Field label="Blur" htmlFor="ts-blur">
                <RangeInput id="ts-blur" min={0} max={100} value={cur.blur} onChange={(v) => setLayer({ blur: v })} format={(v) => `${v}px`} />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <ColorField id="ts-color" label="Shadow colour" value={cur.color} onChange={(c) => setLayer({ color: c })} />
                <Field label="Opacity" htmlFor="ts-op">
                  <RangeInput id="ts-op" min={0} max={100} value={cur.opacity} onChange={(v) => setLayer({ opacity: v })} format={(v) => `${v}%`} />
                </Field>
              </div>
            </div>
          ) : (
            <p className="text-xs text-ink-muted">No layers. Add one or pick a preset.</p>
          )}

          <div className="space-y-3">
            <GroupLabel>Text</GroupLabel>
            <Field label="Preview text" htmlFor="ts-text">
              <TextInput id="ts-text" value={sample} maxLength={40} onChange={(e) => setSample(e.target.value)} />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <ColorField id="ts-fg" label="Text colour" value={look.text} onChange={(c) => setLook((l) => ({ ...l, text: c }))} />
              <ColorField id="ts-bg" label="Background" value={look.bg} onChange={(c) => setLook((l) => ({ ...l, bg: c }))} />
            </div>
            <Field label="Font size" htmlFor="ts-size">
              <RangeInput id="ts-size" min={16} max={140} value={size} onChange={setSize} format={(v) => `${v}px`} />
            </Field>
            <Field label="Weight" htmlFor="ts-weight">
              <RangeInput id="ts-weight" min={100} max={900} step={100} value={weight} onChange={setWeight} />
            </Field>
          </div>
        </>
      }
      preview={
        <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-lg px-4" style={{ background: look.bg }}>
          <p className="max-w-full break-words text-center font-display leading-tight" style={{ color: look.text, fontSize: size, fontWeight: weight, textShadow: css }}>
            {sample || "Shadow"}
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
