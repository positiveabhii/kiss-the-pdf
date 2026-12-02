"use client";

import { useState } from "react";
import { Checkbox, Field, RangeInput } from "@/features/tools/core/ui";
import { PreviewTool } from "@/features/tools/kit/PreviewTool";
import { ColorField, GroupLabel } from "./design-ui";
import { brutalCss, brutalTailwind, type BrutalOptions } from "./css-core";

const SWATCHES = ["#ffd45c", "#ff9ccf", "#9bebc2", "#a9c8ff", "#c8bcff", "#ff8a6b", "#ffffff", "#b8f35a"];

export default function NeoBrutalismGenerator() {
  const [o, setO] = useState<BrutalOptions>({ bg: "#ffd45c", text: "#111111", border: "#111111", borderWidth: 3, offsetX: 6, offsetY: 6, shadow: "#111111", radius: 10, hoverLift: true });
  const [stage, setStage] = useState("#f3efe6");
  const set = <K extends keyof BrutalOptions>(k: K, v: BrutalOptions[K]) => setO((p) => ({ ...p, [k]: v }));

  const css = brutalCss(o);
  const previewCss = brutalCss(o, ".nb-preview");

  return (
    <PreviewTool
      background="white"
      controls={
        <>
          <div className="space-y-2">
            <GroupLabel>Fill swatches</GroupLabel>
            <div className="flex flex-wrap gap-1.5">
              {SWATCHES.map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-label={`Use fill ${c}`}
                  aria-pressed={o.bg === c}
                  onClick={() => set("bg", c)}
                  className="h-8 w-8 rounded-md border-2 border-ink shadow-chunky-sm aria-pressed:ring-2 aria-pressed:ring-violet aria-pressed:ring-offset-1"
                  style={{ background: c }}
                />
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <ColorField id="nb-bg" label="Fill" value={o.bg} onChange={(c) => set("bg", c)} />
            <ColorField id="nb-text" label="Text" value={o.text} onChange={(c) => set("text", c)} />
            <ColorField id="nb-border" label="Border" value={o.border} onChange={(c) => set("border", c)} />
            <ColorField id="nb-shadow" label="Shadow" value={o.shadow} onChange={(c) => set("shadow", c)} />
          </div>
          <Field label="Border width" htmlFor="nb-bw">
            <RangeInput id="nb-bw" min={0} max={8} value={o.borderWidth} onChange={(v) => set("borderWidth", v)} format={(v) => `${v}px`} />
          </Field>
          <Field label="Shadow offset X" htmlFor="nb-x">
            <RangeInput id="nb-x" min={-16} max={16} value={o.offsetX} onChange={(v) => set("offsetX", v)} format={(v) => `${v}px`} />
          </Field>
          <Field label="Shadow offset Y" htmlFor="nb-y">
            <RangeInput id="nb-y" min={-16} max={16} value={o.offsetY} onChange={(v) => set("offsetY", v)} format={(v) => `${v}px`} />
          </Field>
          <Field label="Corner radius" htmlFor="nb-r">
            <RangeInput id="nb-r" min={0} max={32} value={o.radius} onChange={(v) => set("radius", v)} format={(v) => `${v}px`} />
          </Field>
          <Checkbox id="nb-hover" label="Hover lift and press effect" checked={o.hoverLift} onChange={(v) => set("hoverLift", v)} />
          <ColorField id="nb-stage" label="Page background (preview only)" value={stage} onChange={setStage} />
        </>
      }
      preview={
        <div className="flex h-full w-full flex-col items-center justify-center gap-5 rounded-lg p-4" style={{ background: stage }}>
          <style>{previewCss}</style>
          <div className="nb-preview w-full max-w-xs p-4">
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.14em]">New</p>
            <p className="mt-1 font-display text-xl font-extrabold">Bold, flat, honest</p>
            <p className="mt-1 text-sm">Thick borders and hard shadows. Hover me.</p>
          </div>
          <button type="button" className="nb-preview px-5 py-2 font-display text-sm font-extrabold">
            Get started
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
