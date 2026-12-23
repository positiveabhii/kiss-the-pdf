"use client";

import { useState } from "react";
import { Checkbox, Field, NumberInput, RangeInput } from "@/features/tools/core/ui";
import { PreviewTool } from "@/features/tools/kit/PreviewTool";
import { DownloadButton } from "@/features/tools/kit/ui";
import { cn } from "@/lib/utils";
import { assertCanvasSize, canvasToBlob, loadSvg, makeCanvas } from "./canvas";
import { ColorField, GroupLabel } from "./design-ui";
import { svgDataUri } from "./gen-noise";
import { PATTERN_KINDS, patternCss, patternSvg, tileSvg, type PatternKind, type PatternOptions } from "./gen-pattern";
import { PATTERN_TEMPLATES, type PatternTemplate } from "./templates/patterns";
import { TemplatePicker } from "./templates/ui";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

async function patternPng(o: PatternOptions, w: number, h: number): Promise<Blob> {
  assertCanvasSize(w, h);
  const img = await loadSvg(patternSvg(o, w, h));
  const { canvas, ctx } = makeCanvas(w, h);
  ctx.drawImage(img, 0, 0, w, h);
  return canvasToBlob(canvas);
}

/** Seamless SVG/CSS patterns. `output="css"` opens on the CSS code (the CSS pattern variant). */
export default function PatternGenerator({ output = "svg" }: { output?: string }) {
  const t = useT();
  const [o, setO] = useState<PatternOptions>(PATTERN_TEMPLATES[4].o);
  const [transparent, setTransparent] = useState(false);
  const [templateId, setTemplateId] = useState<string | undefined>(PATTERN_TEMPLATES[4].id);
  const applyTemplate = (t: PatternTemplate) => {
    setTemplateId(t.id);
    const clear = t.o.bg === "transparent";
    setTransparent(clear);
    setO({ ...t.o, bg: clear ? "#ffffff" : t.o.bg });
  };
  const [w, setW] = useState(1920);
  const [h, setH] = useState(1080);
  const set = <K extends keyof PatternOptions>(k: K, v: PatternOptions[K]) => setO((p) => ({ ...p, [k]: v }));

  const eff: PatternOptions = { ...o, bg: transparent ? "transparent" : o.bg };
  const css = patternCss(eff);
  const full = patternSvg(eff);
  const tile = tileSvg(eff);
  const outputs = [
    { label: "CSS", code: css },
    { label: msg("SVG (fills any size)"), code: full, fileName: `pattern-${o.kind}.svg`, mime: "image/svg+xml" },
    { label: msg("SVG tile"), code: tile, fileName: `pattern-${o.kind}-tile.svg`, mime: "image/svg+xml" },
  ];
  if (output !== "css") outputs.unshift(outputs.splice(1, 1)[0]);

  return (
    <PreviewTool
      background="checker"
      controls={
        <>
          <TemplatePicker
            title={msg("Pattern templates")}
            templates={PATTERN_TEMPLATES}
            selectedId={templateId}
            onSelect={applyTemplate}
            previewClassName="aspect-[16/10]"
            renderPreview={(t) => (
              <div
                className="h-full w-full"
                style={{
                  backgroundColor: t.o.bg === "transparent" ? undefined : t.o.bg,
                  backgroundImage: `url("${svgDataUri(patternSvg(t.o))}")${t.o.bg === "transparent" ? ", linear-gradient(135deg, #6d28d9, #db2777)" : ""}`,
                }}
              />
            )}
          />
          <div className="space-y-2">
            <GroupLabel>{t("Pattern")}</GroupLabel>
            <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-6 lg:grid-cols-4">
              {PATTERN_KINDS.map((k) => (
                <button
                  key={k.value}
                  type="button"
                  aria-pressed={o.kind === k.value}
                  onClick={() => set("kind", k.value as PatternKind)}
                  className={cn("overflow-hidden rounded-lg border-2 border-ink text-[10px] font-bold", o.kind === k.value ? "ring-2 ring-violet ring-offset-1" : "")}
                >
                  <span
                    className="block h-10 w-full bg-white"
                    style={{ backgroundImage: `url("${svgDataUri(patternSvg({ kind: k.value, size: 14, stroke: 1.5, fg: "#1a1a1a", bg: "#ffffff", rotation: 0 }))}")` }}
                    aria-hidden="true"
                  />
                  <span className={cn("block border-t-2 border-ink py-0.5", o.kind === k.value ? "bg-ink text-white" : "bg-white text-ink")}>{t(k.label)}</span>
                </button>
              ))}
            </div>
          </div>
          <Field label={msg("Scale")} htmlFor="pt-size">
            <RangeInput id="pt-size" min={6} max={120} value={o.size} onChange={(v) => set("size", v)} format={(v) => `${v}px`} />
          </Field>
          {o.kind !== "checks" && o.kind !== "triangles" && (
            <Field label={o.kind === "dots" ? msg("Dot radius") : o.kind === "stripes" ? msg("Stripe height") : msg("Line width")} htmlFor="pt-stroke">
              <RangeInput id="pt-stroke" min={0.5} max={20} step={0.5} value={o.stroke} onChange={(v) => set("stroke", v)} format={(v) => `${v}px`} />
            </Field>
          )}
          <Field label={msg("Rotation")} htmlFor="pt-rot">
            <RangeInput id="pt-rot" min={0} max={180} value={o.rotation} onChange={(v) => set("rotation", v)} format={(v) => `${v}°`} />
          </Field>
          <Field label={msg("Pattern opacity")} htmlFor="pt-op">
            <RangeInput id="pt-op" min={0.05} max={1} step={0.05} value={o.opacity ?? 1} onChange={(v) => set("opacity", v)} format={(v) => `${Math.round(v * 100)}%`} />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <ColorField id="pt-fg" label={msg("Pattern")} value={o.fg} onChange={(v) => set("fg", v)} />
            {!transparent && <ColorField id="pt-bg" label={msg("Background")} value={o.bg} onChange={(v) => set("bg", v)} />}
          </div>
          <Checkbox id="pt-transparent" label={msg("Transparent background")} checked={transparent} onChange={setTransparent} />
          <div className="space-y-2 border-t-2 border-ink/10 pt-3">
            <GroupLabel>{t("PNG export")}</GroupLabel>
            <div className="flex flex-wrap items-center gap-2">
              <label htmlFor="pt-w" className="sr-only">
                {t("PNG width")}
              </label>
              <NumberInput id="pt-w" value={w} min={1} max={8192} onChange={(v) => setW(Math.round(v))} suffix="×" />
              <label htmlFor="pt-h" className="sr-only">
                {t("PNG height")}
              </label>
              <NumberInput id="pt-h" value={h} min={1} max={8192} onChange={(v) => setH(Math.round(v))} suffix="px" />
            </div>
            <DownloadButton data={() => patternPng(eff, w, h)} fileName={`pattern-${o.kind}-${w}x${h}.png`} label={msg("Download PNG")} />
          </div>
        </>
      }
      preview={
        <div
          className="relative h-full w-full rounded-xl border-2 border-ink shadow-chunky"
          style={{ backgroundImage: `url("${svgDataUri(full)}")${transparent ? ", linear-gradient(135deg, #6d28d9, #db2777)" : ""}` }}
          role="img"
          aria-label={t("Pattern preview")}
        >
          {transparent && <span className="absolute bottom-2 left-2 rounded bg-white/90 px-1.5 py-0.5 text-[10.5px] font-semibold text-ink">{t("Transparent, shown over a sample gradient")}</span>}
        </div>
      }
      outputs={outputs}
    />
  );
}
