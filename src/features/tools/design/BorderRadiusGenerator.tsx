"use client";

import { useState } from "react";
import { Shuffle } from "lucide-react";
import { Checkbox, Field, RangeInput } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { PreviewTool } from "@/features/tools/kit/PreviewTool";
import { ColorField, GroupLabel, SmallButton } from "./design-ui";
import { borderRadiusCss, twArbitrary, type Corner, type Corners } from "./css-core";
import { RADIUS_TEMPLATES, type RadiusTemplate } from "./templates/surfaces";
import { TemplatePicker } from "./templates/ui";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

type Key = keyof Corners;
const KEYS: { key: Key; label: string }[] = [
  { key: "tl", label: msg("Top left") },
  { key: "tr", label: msg("Top right") },
  { key: "br", label: msg("Bottom right") },
  { key: "bl", label: msg("Bottom left") },
];

const c4 = (tl: Corner, tr: Corner, br: Corner, bl: Corner): Corners => ({ tl, tr, br, bl });

const sc = (c: Corner, k: number): Corner => ({ x: Math.round(Math.min(c.x, 400) * k), y: Math.round(Math.min(c.y, 400) * k) });

export default function BorderRadiusGenerator() {
  const t = useT();
  const t0 = RADIUS_TEMPLATES.find((t) => t.id === "wobble")!;
  const [unit, setUnit] = useState<"px" | "%">(t0.unit);
  const [corners, setCorners] = useState<Corners>(t0.corners);
  const [linked, setLinked] = useState(false);
  const [elliptical, setElliptical] = useState(true);
  const [w, setW] = useState(t0.w);
  const [h, setH] = useState(t0.h);
  const [fill, setFill] = useState(t0.fill);
  const [templateId, setTemplateId] = useState<string | undefined>(t0.id);
  const applyTemplate = (t: RadiusTemplate) => {
    setTemplateId(t.id);
    setUnit(t.unit);
    setCorners(t.corners);
    setElliptical(Object.values(t.corners).some((c: Corner) => c.x !== c.y));
    setLinked(false);
    setW(t.w);
    setH(t.h);
    setFill(t.fill);
  };

  const max = unit === "%" ? 100 : Math.max(200, Math.ceil(Math.max(w, h) / 2));
  const css = borderRadiusCss(corners, unit);

  const setCorner = (k: Key, axis: "x" | "y" | "both", v: number) =>
    setCorners((c) => {
      const patch = (cur: Corner): Corner => (axis === "both" ? { x: v, y: v } : { ...cur, [axis]: v });
      if (linked) return { tl: patch(c.tl), tr: patch(c.tr), br: patch(c.br), bl: patch(c.bl) };
      return { ...c, [k]: patch(c[k]) };
    });

  const random = () => {
    const r = () => 20 + Math.round(Math.random() * 60);
    const a = r();
    const b = r();
    const c = r();
    const d = r();
    // Opposite edges sum to 100% so the shape stays smooth.
    setUnit("%");
    setElliptical(true);
    setLinked(false);
    setCorners(c4({ x: a, y: c }, { x: 100 - a, y: d }, { x: b, y: 100 - d }, { x: 100 - b, y: 100 - c }));
  };

  const shown = linked ? KEYS.slice(0, 1) : KEYS;

  return (
    <PreviewTool
      background="checker"
      controls={
        <>
          <TemplatePicker
            title={msg("Shape templates")}
            templates={RADIUS_TEMPLATES}
            selectedId={templateId}
            onSelect={applyTemplate}
            previewClassName="aspect-[4/3]"
            renderPreview={(t) => {
              const k = Math.min(110 / t.w, 72 / t.h);
              const css = t.unit === "px" ? borderRadiusCss({ tl: sc(t.corners.tl, k), tr: sc(t.corners.tr, k), br: sc(t.corners.br, k), bl: sc(t.corners.bl, k) }, "px") : borderRadiusCss(t.corners, "%");
              return (
                <div className="flex h-full w-full items-center justify-center bg-white">
                  <div className="border-2 border-ink" style={{ width: t.w * k, height: t.h * k, borderRadius: css, background: t.fill }} />
                </div>
              );
            }}
          />
          <div className="space-y-2">
            <SmallButton onClick={random}>
              <Shuffle size={13} />{" "}{t("Random blob")}
            </SmallButton>
          </div>
          <div className="flex flex-wrap items-end gap-4">
            <SegmentedControl
              label={msg("Unit")}
              size="sm"
              value={unit}
              onChange={(u) => {
                setUnit(u);
                setCorners((c) => {
                  const lim = u === "%" ? 100 : Math.max(200, Math.ceil(Math.max(w, h) / 2));
                  const f = (x: Corner) => ({ x: Math.min(lim, x.x), y: Math.min(lim, x.y) });
                  return { tl: f(c.tl), tr: f(c.tr), br: f(c.br), bl: f(c.bl) };
                });
              }}
              options={[
                { value: "%", label: "%" },
                { value: "px", label: "px" },
              ]}
            />
            <div className="flex flex-col gap-1.5 pb-1">
              <Checkbox id="br-linked" label={msg("Same for all corners")} checked={linked} onChange={setLinked} />
              <Checkbox id="br-ell" label={msg("Elliptical (separate X / Y)")} checked={elliptical} onChange={setElliptical} />
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {shown.map(({ key, label }) => (
              <div key={key} className="space-y-2 rounded-lg border-2 border-ink/15 p-2.5">
                <GroupLabel>{linked ? t("All corners") : label}</GroupLabel>
                {elliptical ? (
                  <>
                    <Field label={msg("Horizontal")} htmlFor={`br-${key}-x`}>
                      <RangeInput id={`br-${key}-x`} min={0} max={max} value={Math.min(max, corners[key].x)} onChange={(v) => setCorner(key, "x", v)} format={(v) => `${v}${unit}`} />
                    </Field>
                    <Field label={msg("Vertical")} htmlFor={`br-${key}-y`}>
                      <RangeInput id={`br-${key}-y`} min={0} max={max} value={Math.min(max, corners[key].y)} onChange={(v) => setCorner(key, "y", v)} format={(v) => `${v}${unit}`} />
                    </Field>
                  </>
                ) : (
                  <Field label={msg("Radius")} htmlFor={`br-${key}`}>
                    <RangeInput id={`br-${key}`} min={0} max={max} value={Math.min(max, corners[key].x)} onChange={(v) => setCorner(key, "both", v)} format={(v) => `${v}${unit}`} />
                  </Field>
                )}
              </div>
            ))}
          </div>
          <div className="space-y-2">
            <GroupLabel>{t("Preview shape")}</GroupLabel>
            <Field label={msg("Width")} htmlFor="br-w">
              <RangeInput id="br-w" min={60} max={400} value={w} onChange={setW} format={(v) => `${v}px`} />
            </Field>
            <Field label={msg("Height")} htmlFor="br-h">
              <RangeInput id="br-h" min={60} max={320} value={h} onChange={setH} format={(v) => `${v}px`} />
            </Field>
            <ColorField id="br-fill" label={msg("Fill")} value={fill} onChange={setFill} />
          </div>
        </>
      }
      preview={
        <div
          className="max-h-full max-w-full border-2 border-ink transition-[border-radius] duration-200"
          style={{ width: w, height: h, borderRadius: css, background: fill }}
          role="img"
          aria-label={t("Shape with border-radius {css}", { css })}
        />
      }
      outputs={[
        { label: "CSS", code: `border-radius: ${css};` },
        { label: "Tailwind", code: css === "0" ? "rounded-none" : `rounded-[${twArbitrary(css)}]` },
      ]}
    />
  );
}
