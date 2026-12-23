"use client";

import { useCallback, useState } from "react";
import { Field, RangeInput, Select } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { GeneratorTool } from "@/features/tools/kit/GeneratorTool";
import { CopyButton, Panel } from "@/features/tools/kit/ui";
import { formatHsl, formatOklch, formatRgb, parseColor, rgbToHex, type RGB } from "./color";
import { RANDOM_MODES, randomColor, toCssVars, type RandomMode } from "./color-palette";
import { msg } from "@/i18n/msg";

type Format = "hex" | "rgb" | "hsl" | "oklch";

const FORMATTERS: Record<Format, (c: RGB) => string> = {
  hex: (c) => rgbToHex(c, false).toUpperCase(),
  rgb: formatRgb,
  hsl: formatHsl,
  oklch: formatOklch,
};

/** Crypto-backed [0, 1) so colours don't repeat in patterns. */
const rand = () => {
  const a = new Uint32Array(1);
  crypto.getRandomValues(a);
  return a[0] / 4294967296;
};

export default function RandomColorGenerator() {
  const [count, setCount] = useState(8);
  const [mode, setMode] = useState<RandomMode>("any");
  const [format, setFormat] = useState<Format>("hex");

  const generate = useCallback(() => Array.from({ length: count }, () => FORMATTERS[format](randomColor(mode, rand))), [count, mode, format]);

  return (
    <GeneratorTool
      generate={generate}
      title={msg("Colours")}
      actionLabel={msg("New colours")}
      fileName="random-colors.txt"
      options={
        <>
          <Field label={msg("How many")} htmlFor="rc-count">
            <RangeInput id="rc-count" min={1} max={40} value={count} onChange={setCount} />
          </Field>
          <Field label={msg("Style")} htmlFor="rc-mode">
            <Select id="rc-mode" value={mode} onChange={setMode} options={RANDOM_MODES} />
          </Field>
          <SegmentedControl
            label={msg("Format")}
            size="sm"
            value={format}
            onChange={setFormat}
            options={[
              { value: "hex", label: "HEX" },
              { value: "rgb", label: "RGB" },
              { value: "hsl", label: "HSL" },
              { value: "oklch", label: "OKLCH" },
            ]}
          />
        </>
      }
      renderItem={(v) => <span className="h-7 w-12 shrink-0 rounded-md border-2 border-ink" style={{ background: v }} aria-hidden="true" />}
      aside={(values) => {
        const hexes = values.map((v) => parseColor(v)).filter((c): c is RGB => !!c).map((c) => rgbToHex(c, false));
        const css = toCssVars(hexes.map((h, i) => ({ name: `color-${i + 1}`, hex: h })));
        return (
          <Panel title={msg("As a palette")} actions={<CopyButton text={css} label={msg("Copy CSS variables")} />} bodyClassName="p-2">
            <div className="flex h-16 overflow-hidden rounded-lg border-2 border-ink">
              {hexes.map((h, i) => (
                <span key={`${h}-${i}`} className="flex-1" style={{ background: h }} title={h} />
              ))}
            </div>
          </Panel>
        );
      }}
    />
  );
}
