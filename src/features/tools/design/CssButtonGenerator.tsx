"use client";

import { useState } from "react";
import { Checkbox, Field, RangeInput, Select, TextInput } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { PreviewTool } from "@/features/tools/kit/PreviewTool";
import { ColorField, GroupLabel, SmallButton } from "./design-ui";
import { buttonCss, buttonTailwind, type ButtonOptions, type ButtonState, type ShadowKind } from "./css-core";
import { DesignAiRow } from "./ai-preview";
import { buttonAction } from "./design-ai";

type Tab = "normal" | "hover" | "active" | "focus";

const S = (bg: string, text: string, border: string, shadow: ShadowKind = "none", lift = 0): ButtonState => ({ bg, text, border, shadow, lift });
const base = { focusRing: "#ffd45c", ringWidth: 3, ringOffset: 2, borderWidth: 2, radius: 10, padX: 22, padY: 11, fontSize: 15, fontWeight: 700, uppercase: false, duration: 150 };

const PRESETS: { name: string; o: ButtonOptions }[] = [
  { name: "Primary", o: { ...base, normal: S("#5b3df5", "#ffffff", "#5b3df5", "soft"), hover: S("#4a2ee0", "#ffffff", "#4a2ee0", "medium", 1), active: S("#3d24c2", "#ffffff", "#3d24c2", "none") } },
  { name: "Outline", o: { ...base, normal: S("#ffffff", "#5b3df5", "#5b3df5"), hover: S("#5b3df5", "#ffffff", "#5b3df5"), active: S("#4a2ee0", "#ffffff", "#4a2ee0"), focusRing: "#5b3df5" } },
  { name: "Pill", o: { ...base, radius: 999, padX: 26, normal: S("#111111", "#ffffff", "#111111"), hover: S("#333333", "#ffffff", "#333333", "medium", 2), active: S("#000000", "#ffffff", "#000000") } },
  { name: "Brutal", o: { ...base, radius: 6, borderWidth: 3, normal: S("#ffd45c", "#111111", "#111111", "hard"), hover: S("#ffc629", "#111111", "#111111", "hard", 2), active: S("#ffc629", "#111111", "#111111", "none"), focusRing: "#5b3df5" } },
  { name: "Glow", o: { ...base, radius: 12, normal: S("#ff3cac", "#ffffff", "#ff3cac", "soft"), hover: S("#ff3cac", "#ffffff", "#ff3cac", "glow", 1), active: S("#e02590", "#ffffff", "#e02590", "soft") } },
  { name: "Soft", o: { ...base, uppercase: true, fontSize: 13, radius: 8, normal: S("#e8e3ff", "#3d24c2", "#e8e3ff"), hover: S("#d7ceff", "#3d24c2", "#d7ceff"), active: S("#c8bcff", "#2c1a99", "#c8bcff"), focusRing: "#5b3df5" } },
];

const SHADOWS: { value: ShadowKind; label: string }[] = [
  { value: "none", label: "None" },
  { value: "soft", label: "Soft" },
  { value: "medium", label: "Medium" },
  { value: "hard", label: "Hard offset" },
  { value: "glow", label: "Glow (fill colour)" },
];

export default function CssButtonGenerator() {
  const [o, setO] = useState<ButtonOptions>(PRESETS[0].o);
  const [tab, setTab] = useState<Tab>("normal");
  const [label, setLabel] = useState("Get started");
  const [cls, setCls] = useState("btn");
  const set = <K extends keyof ButtonOptions>(k: K, v: ButtonOptions[K]) => setO((p) => ({ ...p, [k]: v }));
  const setState = (patch: Partial<ButtonState>) => {
    if (tab === "focus") return;
    setO((p) => ({ ...p, [tab]: { ...p[tab], ...patch } }));
  };

  const name = cls.replace(/[^a-zA-Z0-9_-]/g, "").replace(/^[^a-zA-Z_]+/, "") || "btn";
  const css = buttonCss(o, name);
  const previewCss = buttonCss(o, "kp-btn-prev", { hover: ".is-hover", active: ".is-active", focus: ".is-focus" });
  const st = tab === "focus" ? null : o[tab];

  return (
    <PreviewTool
      background="white"
      controls={
        <>
          <DesignAiRow
            title="AI button"
            hint="Describe the brand or style to set every state at once."
            actions={[
              {
                ...buttonAction(o, label, (r) => {
                  setO(r.options);
                  if (r.label) setLabel(r.label);
                }),
                render: (r) => (
                  <div className="flex flex-col items-center gap-3 py-3">
                    <style>{buttonCss(r.options, "kp-btn-ai", { hover: ".is-hover" })}</style>
                    <div className="flex flex-wrap items-center justify-center gap-3">
                      <span className="kp-btn-ai">{r.label || label || "Button"}</span>
                      <span className="kp-btn-ai is-hover">{r.label || label || "Button"}</span>
                    </div>
                    <span className="font-mono text-[10px] text-ink-muted">Normal · Hover</span>
                  </div>
                ),
              },
            ]}
          />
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
          <div className="grid grid-cols-2 gap-3">
            <Field label="Button text" htmlFor="btn-label">
              <TextInput id="btn-label" value={label} maxLength={30} onChange={(e) => setLabel(e.target.value)} />
            </Field>
            <Field label="Class name" htmlFor="btn-class">
              <TextInput id="btn-class" value={cls} maxLength={30} onChange={(e) => setCls(e.target.value)} className="font-mono" />
            </Field>
          </div>

          <SegmentedControl<Tab>
            label="Edit state"
            size="sm"
            value={tab}
            onChange={setTab}
            options={[
              { value: "normal", label: "Normal" },
              { value: "hover", label: "Hover" },
              { value: "active", label: "Active" },
              { value: "focus", label: "Focus" },
            ]}
          />
          <div className="grid gap-3 rounded-lg border-2 border-ink/15 p-3">
            {st ? (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <ColorField id="btn-bg" label="Background" value={st.bg} onChange={(c) => setState({ bg: c })} />
                  <ColorField id="btn-text" label="Text" value={st.text} onChange={(c) => setState({ text: c })} />
                  <ColorField id="btn-border" label="Border" value={st.border} onChange={(c) => setState({ border: c })} />
                  <Field label="Shadow" htmlFor="btn-shadow">
                    <Select id="btn-shadow" value={st.shadow} onChange={(v) => setState({ shadow: v })} options={SHADOWS} />
                  </Field>
                </div>
                <Field label="Lift (move up)" htmlFor="btn-lift">
                  <RangeInput id="btn-lift" min={-4} max={6} value={st.lift} onChange={(v) => setState({ lift: v })} format={(v) => `${v}px`} />
                </Field>
              </>
            ) : (
              <>
                <ColorField id="btn-ring" label="Focus ring colour" value={o.focusRing} onChange={(c) => set("focusRing", c)} />
                <Field label="Ring width" htmlFor="btn-ringw">
                  <RangeInput id="btn-ringw" min={1} max={6} value={o.ringWidth} onChange={(v) => set("ringWidth", v)} format={(v) => `${v}px`} />
                </Field>
                <Field label="Ring offset" htmlFor="btn-ringo">
                  <RangeInput id="btn-ringo" min={0} max={6} value={o.ringOffset} onChange={(v) => set("ringOffset", v)} format={(v) => `${v}px`} />
                </Field>
                <p className="text-[11px] text-ink-muted">Uses :focus-visible, so the ring shows for keyboard users but not on mouse clicks.</p>
              </>
            )}
          </div>

          <div className="space-y-3">
            <GroupLabel>Shape and type</GroupLabel>
            <Field label="Horizontal padding" htmlFor="btn-px">
              <RangeInput id="btn-px" min={4} max={60} value={o.padX} onChange={(v) => set("padX", v)} format={(v) => `${v}px`} />
            </Field>
            <Field label="Vertical padding" htmlFor="btn-py">
              <RangeInput id="btn-py" min={2} max={30} value={o.padY} onChange={(v) => set("padY", v)} format={(v) => `${v}px`} />
            </Field>
            <Field label="Corner radius" htmlFor="btn-r">
              <RangeInput id="btn-r" min={0} max={40} value={Math.min(40, o.radius)} onChange={(v) => set("radius", v === 40 ? 999 : v)} format={(v) => (v === 40 ? "pill" : `${v}px`)} />
            </Field>
            <Field label="Border width" htmlFor="btn-bw">
              <RangeInput id="btn-bw" min={0} max={6} value={o.borderWidth} onChange={(v) => set("borderWidth", v)} format={(v) => `${v}px`} />
            </Field>
            <Field label="Font size" htmlFor="btn-fs">
              <RangeInput id="btn-fs" min={11} max={28} value={o.fontSize} onChange={(v) => set("fontSize", v)} format={(v) => `${v}px`} />
            </Field>
            <Field label="Font weight" htmlFor="btn-fw">
              <RangeInput id="btn-fw" min={300} max={900} step={100} value={o.fontWeight} onChange={(v) => set("fontWeight", v)} />
            </Field>
            <Field label="Transition" htmlFor="btn-dur">
              <RangeInput id="btn-dur" min={0} max={500} step={10} value={o.duration} onChange={(v) => set("duration", v)} format={(v) => `${v}ms`} />
            </Field>
            <Checkbox id="btn-upper" label="Uppercase" checked={o.uppercase} onChange={(v) => set("uppercase", v)} />
          </div>
        </>
      }
      preview={
        <div className="flex h-full w-full flex-col items-center justify-center gap-6">
          <style>{previewCss}</style>
          <button type="button" className="kp-btn-prev">
            {label || "Button"}
          </button>
          <div className="flex flex-wrap items-start justify-center gap-4">
            {(
              [
                ["Normal", ""],
                ["Hover", "is-hover"],
                ["Active", "is-hover is-active"],
                ["Focus", "is-focus"],
              ] as const
            ).map(([name, extra]) => (
              <div key={name} className="flex flex-col items-center gap-2">
                <span className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-ink-muted">{name}</span>
                <span className={`kp-btn-prev ${extra}`} aria-hidden="true">
                  {label || "Button"}
                </span>
              </div>
            ))}
          </div>
        </div>
      }
      outputs={[
        { label: "CSS", code: css, fileName: `${name}.css`, mime: "text/css" },
        { label: "Tailwind", code: buttonTailwind(o) },
        { label: "HTML", code: `<button type="button" class="${name}">${label.replace(/[<>&"]/g, "") || "Button"}</button>` },
      ]}
    />
  );
}
