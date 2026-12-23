"use client";

import { useState } from "react";
import { Plus, Shuffle, X } from "lucide-react";
import { ColorInput, Field, RangeInput } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { PreviewTool } from "@/features/tools/kit/PreviewTool";
import { AiPreviewBox, DesignAiRow } from "./ai-preview";
import { gradientAction } from "./design-ai";
import { GRADIENT_TEMPLATES, type GradientTemplate } from "./templates/gradients";
import { TemplatePicker } from "./templates/ui";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

type Stop = { color: string; at: number };
type Kind = "linear" | "radial" | "conic";


export function gradientCss(kind: Kind, angle: number, stops: Stop[]): string {
  const list = [...stops].sort((a, b) => a.at - b.at).map((s) => `${s.color} ${s.at}%`).join(", ");
  if (kind === "radial") return `radial-gradient(circle at center, ${list})`;
  if (kind === "conic") return `conic-gradient(from ${angle}deg at 50% 50%, ${list})`;
  return `linear-gradient(${angle}deg, ${list})`;
}

const rand = () => `#${Math.floor(Math.random() * 0xffffff).toString(16).padStart(6, "0")}`;

export default function GradientGenerator() {
  const t = useT();
  const first = GRADIENT_TEMPLATES[0];
  const [kind, setKind] = useState<Kind>(first.kind);
  const [angle, setAngle] = useState(first.angle);
  const [stops, setStops] = useState<Stop[]>(first.stops);
  const [templateId, setTemplateId] = useState<string | undefined>(first.id);
  const applyTemplate = (t: GradientTemplate) => {
    setTemplateId(t.id);
    setKind(t.kind);
    setAngle(t.angle);
    setStops(t.stops.map((x) => ({ ...x })));
  };

  const css = gradientCss(kind, angle, stops);
  const update = (i: number, patch: Partial<Stop>) => setStops((s) => s.map((x, j) => (j === i ? { ...x, ...patch } : x)));

  return (
    <PreviewTool
      background="white"
      controls={
        <>
          <TemplatePicker
            title={msg("Gradient templates")}
            templates={GRADIENT_TEMPLATES}
            selectedId={templateId}
            onSelect={applyTemplate}
            previewClassName="aspect-[16/10]"
            renderPreview={(t) => <div className="h-full w-full" style={{ background: gradientCss(t.kind, t.angle, t.stops) }} />}
          />
          <DesignAiRow
            title={msg("AI gradient")}
            hint={msg("Describe a mood or brand to get a starting gradient.")}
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
            label={msg("Type")}
            size="sm"
            value={kind}
            onChange={setKind}
            options={[
              { value: "linear", label: msg("Linear") },
              { value: "radial", label: msg("Radial") },
              { value: "conic", label: msg("Conic") },
            ]}
          />
          {kind !== "radial" && (
            <Field label={msg("Angle")} htmlFor="g-angle">
              <RangeInput id="g-angle" min={0} max={360} value={angle} onChange={setAngle} format={(v) => `${v}°`} />
            </Field>
          )}
          <div className="space-y-2">
            <span className="block font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ink-soft">{t("Colour stops")}</span>
            {stops.map((s, i) => (
              <div key={i} className="flex items-center gap-2">
                <ColorInput value={s.color} onChange={(c) => update(i, { color: c })} id={`g-stop-${i}`} />
                <div className="flex-1">
                  <RangeInput min={0} max={100} value={s.at} onChange={(v) => update(i, { at: v })} format={(v) => `${v}%`} />
                </div>
                <button
                  type="button"
                  aria-label={t("Remove stop")}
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
                <Plus size={13} />{" "}{t("Add stop")}
              </button>
              <button
                type="button"
                onClick={() => setStops((x) => x.map((s) => ({ ...s, color: rand() })))}
                className="inline-flex items-center gap-1 rounded-lg border-2 border-ink bg-white px-2.5 py-1 text-xs font-bold"
              >
                <Shuffle size={13} />{" "}{t("Random colours")}
              </button>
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
