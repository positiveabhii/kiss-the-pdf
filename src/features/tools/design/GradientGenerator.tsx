"use client";

import { useState } from "react";
import { Plus, Shuffle, X } from "lucide-react";
import { ColorInput, Field, RangeInput } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { PreviewTool } from "@/features/tools/kit/PreviewTool";
import { AiPreviewBox, DesignAiRow } from "./ai-preview";
import { gradientAction } from "./design-ai";

type Stop = { color: string; at: number };
type Kind = "linear" | "radial" | "conic";

const PRESETS: Stop[][] = [
  [{ color: "#5b3df5", at: 0 }, { color: "#ff9ccf", at: 100 }],
  [{ color: "#ffd45c", at: 0 }, { color: "#ff8a6b", at: 100 }],
  [{ color: "#7fdbe0", at: 0 }, { color: "#a9c8ff", at: 50 }, { color: "#c8bcff", at: 100 }],
  [{ color: "#0f2027", at: 0 }, { color: "#2c5364", at: 100 }],
  [{ color: "#9bebc2", at: 0 }, { color: "#ffd45c", at: 100 }],
];

export function gradientCss(kind: Kind, angle: number, stops: Stop[]): string {
  const list = [...stops].sort((a, b) => a.at - b.at).map((s) => `${s.color} ${s.at}%`).join(", ");
  if (kind === "radial") return `radial-gradient(circle at center, ${list})`;
  if (kind === "conic") return `conic-gradient(from ${angle}deg at 50% 50%, ${list})`;
  return `linear-gradient(${angle}deg, ${list})`;
}

const rand = () => `#${Math.floor(Math.random() * 0xffffff).toString(16).padStart(6, "0")}`;

export default function GradientGenerator() {
  const [kind, setKind] = useState<Kind>("linear");
  const [angle, setAngle] = useState(135);
  const [stops, setStops] = useState<Stop[]>(PRESETS[0]);

  const css = gradientCss(kind, angle, stops);
  const update = (i: number, patch: Partial<Stop>) => setStops((s) => s.map((x, j) => (j === i ? { ...x, ...patch } : x)));

  return (
    <PreviewTool
      background="white"
      controls={
        <>
          <DesignAiRow
            title="AI gradient"
            hint="Describe a mood or brand to get a starting gradient."
            actions={[
              {
                ...gradientAction({ kind, angle, stops }, (r) => {
                  setKind(r.kind);
                  setAngle(r.angle);
                  setStops(r.stops);
                }),
                render: (r) => <AiPreviewBox style={{ background: gradientCss(r.kind, r.angle, r.stops) }} caption={r.name} />,
              },
            ]}
          />
          <SegmentedControl
            label="Type"
            size="sm"
            value={kind}
            onChange={setKind}
            options={[
              { value: "linear", label: "Linear" },
              { value: "radial", label: "Radial" },
              { value: "conic", label: "Conic" },
            ]}
          />
          {kind !== "radial" && (
            <Field label="Angle" htmlFor="g-angle">
              <RangeInput id="g-angle" min={0} max={360} value={angle} onChange={setAngle} format={(v) => `${v}°`} />
            </Field>
          )}
          <div className="space-y-2">
            <span className="block font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ink-soft">Colour stops</span>
            {stops.map((s, i) => (
              <div key={i} className="flex items-center gap-2">
                <ColorInput value={s.color} onChange={(c) => update(i, { color: c })} id={`g-stop-${i}`} />
                <div className="flex-1">
                  <RangeInput min={0} max={100} value={s.at} onChange={(v) => update(i, { at: v })} format={(v) => `${v}%`} />
                </div>
                <button
                  type="button"
                  aria-label="Remove stop"
                  disabled={stops.length <= 2}
                  onClick={() => setStops((x) => x.filter((_, j) => j !== i))}
                  className="rounded-md p-1 text-ink hover:bg-coral-soft disabled:opacity-30"
                >
                  <X size={15} />
                </button>
              </div>
            ))}
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={stops.length >= 6}
                onClick={() => setStops((x) => [...x, { color: rand(), at: 100 }])}
                className="inline-flex items-center gap-1 rounded-lg border-2 border-ink bg-white px-2.5 py-1 text-xs font-bold disabled:opacity-40"
              >
                <Plus size={13} /> Add stop
              </button>
              <button
                type="button"
                onClick={() => setStops((x) => x.map((s) => ({ ...s, color: rand() })))}
                className="inline-flex items-center gap-1 rounded-lg border-2 border-ink bg-white px-2.5 py-1 text-xs font-bold"
              >
                <Shuffle size={13} /> Random colours
              </button>
            </div>
          </div>
          <div className="space-y-2">
            <span className="block font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ink-soft">Presets</span>
            <div className="flex flex-wrap gap-2">
              {PRESETS.map((p, i) => (
                <button
                  key={i}
                  type="button"
                  aria-label={`Preset ${i + 1}`}
                  onClick={() => setStops(p)}
                  className="h-9 w-14 rounded-lg border-2 border-ink shadow-chunky-sm"
                  style={{ background: gradientCss("linear", 135, p) }}
                />
              ))}
            </div>
          </div>
        </>
      }
      preview={<div className="h-full w-full rounded-xl border-2 border-ink shadow-chunky" style={{ background: css }} />}
      outputs={[
        { label: "CSS", code: `background: ${stops[0]?.color};\nbackground: ${css};` },
        { label: "Tailwind", code: `bg-[${css.replace(/\s+/g, "_")}]` },
      ]}
    />
  );
}
