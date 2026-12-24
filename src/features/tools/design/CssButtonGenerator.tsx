"use client";

import { useState } from "react";
import { Checkbox, Field, RangeInput, Select, TextInput } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { PreviewTool } from "@/features/tools/kit/PreviewTool";
import { ColorField, GroupLabel } from "./design-ui";
import { buttonCss, buttonTailwind, type ButtonOptions, type ButtonState, type ShadowKind } from "./css-core";
import { DesignAiRow } from "./ai-preview";
import { buttonAction } from "./design-ai";
import { BUTTON_TEMPLATES, type ButtonTemplate } from "./templates/buttons";
import { TemplatePicker } from "./templates/ui";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

type Tab = "normal" | "hover" | "active" | "focus";


const SHADOWS: { value: ShadowKind; label: string }[] = [
  { value: "none", label: msg("None") },
  { value: "soft", label: msg("Soft") },
  { value: "medium", label: msg("Medium") },
  { value: "hard", label: msg("Hard offset") },
  { value: "glow", label: msg("Glow (fill colour)") },
];

export default function CssButtonGenerator() {
  const t = useT();
  const [o, setO] = useState<ButtonOptions>(BUTTON_TEMPLATES[0].o);
  const [stage, setStage] = useState(BUTTON_TEMPLATES[0].stage);
  const [templateId, setTemplateId] = useState<string | undefined>(BUTTON_TEMPLATES[0].id);
  /** Keeps the person's own button text; only the style changes. */
  const applyTemplate = (t: ButtonTemplate) => {
    setTemplateId(t.id);
    setO(t.o);
    setStage(t.stage);
  };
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
          <TemplatePicker
            title={msg("Button templates")}
            templates={BUTTON_TEMPLATES}
            selectedId={templateId}
            onSelect={applyTemplate}
            previewClassName="aspect-[16/9]"
            renderPreview={(t) => (
              <div className="flex h-full w-full items-center justify-center overflow-hidden" style={{ background: t.stage }}>
                <style>{buttonCss({ ...t.o, padX: Math.min(t.o.padX, 22) * 0.7, padY: t.o.padY * 0.7, fontSize: Math.max(10, t.o.fontSize * 0.72) }, `kp-tb-${t.id}`)}</style>
                <span className={`kp-tb-${t.id} whitespace-nowrap`}>{t.label}</span>
              </div>
            )}
          />
          <DesignAiRow
            title={msg("AI button")}
            hint={msg("Describe the brand or style to set every state at once.")}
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
                      <span className="kp-btn-ai">{r.label || label || t("Button")}</span>
                      <span className="kp-btn-ai is-hover">{r.label || label || t("Button")}</span>
                    </div>
                    <span className="font-mono text-[10px] text-ink-muted">{t("Normal · Hover")}</span>
                  </div>
                ),
              },
            ]}
          />
          <div className="grid grid-cols-2 gap-3">
            <Field label={msg("Button text")} htmlFor="btn-label">
              <TextInput id="btn-label" value={label} maxLength={30} onChange={(e) => setLabel(e.target.value)} />
            </Field>
            <Field label={msg("Class name")} htmlFor="btn-class">
              <TextInput id="btn-class" value={cls} maxLength={30} onChange={(e) => setCls(e.target.value)} className="font-mono" />
            </Field>
          </div>

          <SegmentedControl<Tab>
            label={msg("Edit state")}
            size="sm"
            value={tab}
            onChange={setTab}
            options={[
              { value: "normal", label: msg("Normal") },
              { value: "hover", label: msg("Hover") },
              { value: "active", label: msg("Active") },
              { value: "focus", label: msg("Focus") },
            ]}
          />
          <div className="grid gap-3 rounded-lg border-2 border-ink/15 p-3">
            {st ? (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <ColorField id="btn-bg" label={msg("Background")} value={st.bg} onChange={(c) => setState({ bg: c })} />
                  <ColorField id="btn-text" label={msg("Text")} value={st.text} onChange={(c) => setState({ text: c })} />
                  <ColorField id="btn-border" label={msg("Border")} value={st.border} onChange={(c) => setState({ border: c })} />
                  <Field label={msg("Shadow")} htmlFor="btn-shadow">
                    <Select id="btn-shadow" value={st.shadow} onChange={(v) => setState({ shadow: v })} options={SHADOWS} />
                  </Field>
                </div>
                <Field label={msg("Lift (move up)")} htmlFor="btn-lift">
                  <RangeInput id="btn-lift" min={-4} max={6} value={st.lift} onChange={(v) => setState({ lift: v })} format={(v) => `${v}px`} />
                </Field>
              </>
            ) : (
              <>
                <ColorField id="btn-ring" label={msg("Focus ring colour")} value={o.focusRing} onChange={(c) => set("focusRing", c)} />
                <Field label={msg("Ring width")} htmlFor="btn-ringw">
                  <RangeInput id="btn-ringw" min={1} max={6} value={o.ringWidth} onChange={(v) => set("ringWidth", v)} format={(v) => `${v}px`} />
                </Field>
                <Field label={msg("Ring offset")} htmlFor="btn-ringo">
                  <RangeInput id="btn-ringo" min={0} max={6} value={o.ringOffset} onChange={(v) => set("ringOffset", v)} format={(v) => `${v}px`} />
                </Field>
                <p className="text-[11px] text-ink-muted">{t("Uses :focus-visible, so the ring shows for keyboard users but not on mouse clicks.")}</p>
              </>
            )}
          </div>

          <div className="space-y-3">
            <GroupLabel>{t("Shape and type")}</GroupLabel>
            <Field label={msg("Horizontal padding")} htmlFor="btn-px">
              <RangeInput id="btn-px" min={4} max={60} value={o.padX} onChange={(v) => set("padX", v)} format={(v) => `${v}px`} />
            </Field>
            <Field label={msg("Vertical padding")} htmlFor="btn-py">
              <RangeInput id="btn-py" min={2} max={30} value={o.padY} onChange={(v) => set("padY", v)} format={(v) => `${v}px`} />
            </Field>
            <Field label={msg("Corner radius")} htmlFor="btn-r">
              <RangeInput id="btn-r" min={0} max={40} value={Math.min(40, o.radius)} onChange={(v) => set("radius", v === 40 ? 999 : v)} format={(v) => (v === 40 ? "pill" : `${v}px`)} />
            </Field>
            <Field label={msg("Border width")} htmlFor="btn-bw">
              <RangeInput id="btn-bw" min={0} max={6} value={o.borderWidth} onChange={(v) => set("borderWidth", v)} format={(v) => `${v}px`} />
            </Field>
            <Field label={msg("Font size")} htmlFor="btn-fs">
              <RangeInput id="btn-fs" min={11} max={28} value={o.fontSize} onChange={(v) => set("fontSize", v)} format={(v) => `${v}px`} />
            </Field>
            <Field label={msg("Font weight")} htmlFor="btn-fw">
              <RangeInput id="btn-fw" min={300} max={900} step={100} value={o.fontWeight} onChange={(v) => set("fontWeight", v)} />
            </Field>
            <Field label={msg("Transition")} htmlFor="btn-dur">
              <RangeInput id="btn-dur" min={0} max={500} step={10} value={o.duration} onChange={(v) => set("duration", v)} format={(v) => `${v}ms`} />
            </Field>
            <Checkbox id="btn-upper" label={msg("Uppercase")} checked={o.uppercase} onChange={(v) => set("uppercase", v)} />
            <ColorField id="btn-stage" label={msg("Page background (preview only)")} value={stage} onChange={setStage} />
          </div>
        </>
      }
      preview={
        <div className="flex h-full w-full flex-col items-center justify-center gap-6 rounded-lg" style={{ background: stage }}>
          <style>{previewCss}</style>
          <button type="button" className="kp-btn-prev">
            {label || t("Button")}
          </button>
          <div className="flex flex-wrap items-start justify-center gap-4">
            {(
              [
                [msg("Normal"), ""],
                [msg("Hover"), "is-hover"],
                [msg("Active"), "is-hover is-active"],
                [msg("Focus"), "is-focus"],
              ] as const
            ).map(([name, extra]) => (
              <div key={name} className="flex flex-col items-center gap-2">
                <span className="rounded bg-white/90 px-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-ink-soft">{t(name)}</span>
                <span className={`kp-btn-prev ${extra}`} aria-hidden="true">
                  {label || t("Button")}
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
