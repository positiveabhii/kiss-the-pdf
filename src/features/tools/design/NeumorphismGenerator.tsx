"use client";

import { useState } from "react";
import { ArrowDownLeft, ArrowDownRight, ArrowUpLeft, ArrowUpRight } from "lucide-react";
import { Field, Notice, RangeInput } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { PreviewTool } from "@/features/tools/kit/PreviewTool";
import { ColorField, GroupLabel, SmallButton } from "./design-ui";
import { neumorphismCss, twArbitrary, type LightSource, type NeuOptions, type NeuShape } from "./css-core";

const LIGHTS: { value: LightSource; label: string; Icon: typeof ArrowUpLeft }[] = [
  { value: "top-left", label: "Light from top left", Icon: ArrowUpLeft },
  { value: "top-right", label: "Light from top right", Icon: ArrowUpRight },
  { value: "bottom-left", label: "Light from bottom left", Icon: ArrowDownLeft },
  { value: "bottom-right", label: "Light from bottom right", Icon: ArrowDownRight },
];

export default function NeumorphismGenerator() {
  const [size, setSize] = useState(220);
  const [o, setO] = useState<NeuOptions>({ color: "#e0e5ec", radius: 40, distance: 18, blur: 36, intensity: 0.15, shape: "flat", light: "top-left" });
  const set = <K extends keyof NeuOptions>(k: K, v: NeuOptions[K]) => setO((p) => ({ ...p, [k]: v }));

  const lines = neumorphismCss(o);
  const value = (prop: string) => lines.find((l) => l.startsWith(`${prop}:`))!.slice(prop.length + 1).trim().replace(/;$/, "");
  const style = { borderRadius: value("border-radius"), background: value("background"), boxShadow: value("box-shadow") };
  const bg = o.shape === "concave" || o.shape === "convex" ? `bg-[${twArbitrary(style.background)}]` : `bg-[${style.background}]`;

  return (
    <PreviewTool
      background="white"
      controls={
        <>
          <ColorField id="neu-color" label="Surface colour" value={o.color} onChange={(c) => set("color", c)} />
          <SegmentedControl<NeuShape>
            label="Shape"
            size="sm"
            value={o.shape}
            onChange={(v) => set("shape", v)}
            options={[
              { value: "flat", label: "Flat" },
              { value: "concave", label: "Concave" },
              { value: "convex", label: "Convex" },
              { value: "pressed", label: "Pressed" },
            ]}
          />
          <div className="space-y-1.5">
            <GroupLabel>Light source</GroupLabel>
            <div className="flex gap-1.5">
              {LIGHTS.map(({ value: v, label, Icon }) => (
                <SmallButton key={v} active={o.light === v} ariaLabel={label} title={label} onClick={() => set("light", v)}>
                  <Icon size={15} />
                </SmallButton>
              ))}
            </div>
          </div>
          <Field label="Size" htmlFor="neu-size">
            <RangeInput id="neu-size" min={60} max={300} value={size} onChange={setSize} format={(v) => `${v}px`} />
          </Field>
          <Field label="Corner radius" htmlFor="neu-radius">
            <RangeInput id="neu-radius" min={0} max={150} value={o.radius} onChange={(v) => set("radius", v)} format={(v) => `${v}px`} />
          </Field>
          <Field label="Distance" htmlFor="neu-dist">
            <RangeInput id="neu-dist" min={1} max={50} value={o.distance} onChange={(v) => set("distance", v)} format={(v) => `${v}px`} />
          </Field>
          <Field label="Blur" htmlFor="neu-blur">
            <RangeInput id="neu-blur" min={0} max={100} value={o.blur} onChange={(v) => set("blur", v)} format={(v) => `${v}px`} />
          </Field>
          <Field label="Intensity" htmlFor="neu-int">
            <RangeInput id="neu-int" min={0.01} max={0.6} step={0.01} value={o.intensity} onChange={(v) => set("intensity", v)} format={(v) => `${Math.round(v * 100)}%`} />
          </Field>
          <Notice>Neumorphic shapes have low contrast by design. Give buttons a clear label or icon and a visible focus style so they stay usable.</Notice>
        </>
      }
      preview={
        <div className="flex h-full w-full items-center justify-center rounded-lg" style={{ background: o.color }}>
          <div className="max-h-[85%] max-w-[85%]" style={{ width: size, height: size, ...style }} role="img" aria-label={`${o.shape} neumorphic shape`} />
        </div>
      }
      outputs={[
        { label: "CSS", code: `.neumorphic {\n${lines.map((l) => `  ${l}`).join("\n")}\n}\n\n/* Page background should match: */\nbody {\n  background: ${o.color};\n}` },
        { label: "Tailwind", code: `rounded-[${o.radius}px] ${bg} shadow-[${twArbitrary(style.boxShadow)}]` },
      ]}
    />
  );
}
