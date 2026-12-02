"use client";

import { useState } from "react";
import { Shuffle } from "lucide-react";
import { Checkbox, Field, RangeInput } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { PreviewTool } from "@/features/tools/kit/PreviewTool";
import { ColorField, GroupLabel, SmallButton } from "./design-ui";
import { borderRadiusCss, twArbitrary, type Corner, type Corners } from "./css-core";

type Key = keyof Corners;
const KEYS: { key: Key; label: string }[] = [
  { key: "tl", label: "Top left" },
  { key: "tr", label: "Top right" },
  { key: "br", label: "Bottom right" },
  { key: "bl", label: "Bottom left" },
];

const all = (x: number, y = x): Corners => ({ tl: { x, y }, tr: { x, y }, br: { x, y }, bl: { x, y } });
const c4 = (tl: Corner, tr: Corner, br: Corner, bl: Corner): Corners => ({ tl, tr, br, bl });

const PRESETS: { name: string; unit: "px" | "%"; corners: Corners }[] = [
  { name: "Rounded", unit: "px", corners: all(16) },
  { name: "Pill", unit: "px", corners: all(9999) },
  { name: "Circle", unit: "%", corners: all(50) },
  { name: "Leaf", unit: "%", corners: c4({ x: 0, y: 0 }, { x: 70, y: 70 }, { x: 0, y: 0 }, { x: 70, y: 70 }) },
  { name: "Drop", unit: "%", corners: c4({ x: 50, y: 50 }, { x: 0, y: 0 }, { x: 50, y: 50 }, { x: 50, y: 50 }) },
  { name: "Blob", unit: "%", corners: c4({ x: 30, y: 30 }, { x: 70, y: 30 }, { x: 70, y: 70 }, { x: 30, y: 70 }) },
  { name: "Wobble", unit: "%", corners: c4({ x: 63, y: 25 }, { x: 37, y: 50 }, { x: 54, y: 75 }, { x: 46, y: 50 }) },
  { name: "Egg", unit: "%", corners: c4({ x: 50, y: 60 }, { x: 50, y: 60 }, { x: 50, y: 40 }, { x: 50, y: 40 }) },
  { name: "Ticket", unit: "px", corners: c4({ x: 24, y: 24 }, { x: 4, y: 4 }, { x: 24, y: 24 }, { x: 4, y: 4 }) },
];

export default function BorderRadiusGenerator() {
  const [unit, setUnit] = useState<"px" | "%">("%");
  const [corners, setCorners] = useState<Corners>(PRESETS[6].corners);
  const [linked, setLinked] = useState(false);
  const [elliptical, setElliptical] = useState(true);
  const [w, setW] = useState(260);
  const [h, setH] = useState(200);
  const [fill, setFill] = useState("#5b3df5");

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
          <div className="space-y-2">
            <GroupLabel>Presets</GroupLabel>
            <div className="flex flex-wrap gap-1.5">
              {PRESETS.map((p) => (
                <SmallButton
                  key={p.name}
                  onClick={() => {
                    setUnit(p.unit);
                    setCorners(p.corners);
                    const ell = Object.values(p.corners).some((c: Corner) => c.x !== c.y);
                    setElliptical(ell);
                    setLinked(false);
                  }}
                >
                  {p.name}
                </SmallButton>
              ))}
              <SmallButton onClick={random}>
                <Shuffle size={13} /> Random blob
              </SmallButton>
            </div>
          </div>
          <div className="flex flex-wrap items-end gap-4">
            <SegmentedControl
              label="Unit"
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
              <Checkbox id="br-linked" label="Same for all corners" checked={linked} onChange={setLinked} />
              <Checkbox id="br-ell" label="Elliptical (separate X / Y)" checked={elliptical} onChange={setElliptical} />
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {shown.map(({ key, label }) => (
              <div key={key} className="space-y-2 rounded-lg border-2 border-ink/15 p-2.5">
                <GroupLabel>{linked ? "All corners" : label}</GroupLabel>
                {elliptical ? (
                  <>
                    <Field label="Horizontal" htmlFor={`br-${key}-x`}>
                      <RangeInput id={`br-${key}-x`} min={0} max={max} value={Math.min(max, corners[key].x)} onChange={(v) => setCorner(key, "x", v)} format={(v) => `${v}${unit}`} />
                    </Field>
                    <Field label="Vertical" htmlFor={`br-${key}-y`}>
                      <RangeInput id={`br-${key}-y`} min={0} max={max} value={Math.min(max, corners[key].y)} onChange={(v) => setCorner(key, "y", v)} format={(v) => `${v}${unit}`} />
                    </Field>
                  </>
                ) : (
                  <Field label="Radius" htmlFor={`br-${key}`}>
                    <RangeInput id={`br-${key}`} min={0} max={max} value={Math.min(max, corners[key].x)} onChange={(v) => setCorner(key, "both", v)} format={(v) => `${v}${unit}`} />
                  </Field>
                )}
              </div>
            ))}
          </div>
          <div className="space-y-2">
            <GroupLabel>Preview shape</GroupLabel>
            <Field label="Width" htmlFor="br-w">
              <RangeInput id="br-w" min={60} max={400} value={w} onChange={setW} format={(v) => `${v}px`} />
            </Field>
            <Field label="Height" htmlFor="br-h">
              <RangeInput id="br-h" min={60} max={320} value={h} onChange={setH} format={(v) => `${v}px`} />
            </Field>
            <ColorField id="br-fill" label="Fill" value={fill} onChange={setFill} />
          </div>
        </>
      }
      preview={
        <div
          className="max-h-full max-w-full border-2 border-ink transition-[border-radius] duration-200"
          style={{ width: w, height: h, borderRadius: css, background: fill }}
          role="img"
          aria-label={`Shape with border-radius ${css}`}
        />
      }
      outputs={[
        { label: "CSS", code: `border-radius: ${css};` },
        { label: "Tailwind", code: css === "0" ? "rounded-none" : `rounded-[${twArbitrary(css)}]` },
      ]}
    />
  );
}
