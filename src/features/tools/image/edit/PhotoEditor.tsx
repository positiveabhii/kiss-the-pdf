"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Eye, EyeOff, RotateCcw } from "lucide-react";
import { Field, Notice, RangeInput } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { Panel } from "@/features/tools/kit/ui";
import { GroupLabel, SmallButton, SplitTool } from "../../design/design-ui";
import { ErrorText } from "../../design/icon-ui";
import { canEncodeWebp, drawScaled, makeCanvas } from "../shared/image-io";
import { outputFormat } from "../compress/compress-core";
import { NEUTRAL, SLIDERS, applyAdjustments, isNeutral, type Adjustments, type AdjustKey } from "./adjust-core";
import { editedName, fitInside, sizeError, type OutputFormat } from "./edit-core";
import { FILTER_PRESETS, PRESET_BY_ID, START_ADJUSTMENTS, type FilterPreset } from "./filter-presets";
import { FormatPicker, ImagePicker, PREVIEW_CANVAS, PreviewBox, SaveButton, dimsLabel, encodeCanvas, useSingleImage } from "./edit-ui";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import { errorText } from "../shared/user-error";

const PREVIEW_SIDE = 1000;
const THUMB_SIDE = 132;
const GROUPS = [msg("Light"), msg("Colour"), msg("Detail"), msg("Effects")] as const;

type Base = { data: ImageData; width: number; height: number };

function baseFrom(source: ImageBitmap, side: number): Base {
  const s = fitInside(source.width, source.height, side, side);
  const c = drawScaled(source, s.width, s.height);
  const data = c.getContext("2d", { willReadFrequently: true })!.getImageData(0, 0, s.width, s.height);
  return { data, width: s.width, height: s.height };
}

function render(canvas: HTMLCanvasElement, base: Base, adj: Adjustments) {
  canvas.width = base.width;
  canvas.height = base.height;
  const copy = new ImageData(new Uint8ClampedArray(base.data.data), base.width, base.height);
  applyAdjustments(copy, adj);
  canvas.getContext("2d")!.putImageData(copy, 0, 0);
}

function scaled(p: FilterPreset, strength: number): Adjustments {
  const out = { ...NEUTRAL };
  for (const [k, v] of Object.entries(p.adjust) as [AdjustKey, number][]) out[k] = Math.round(v * strength * 100) / 100;
  return out;
}

function PresetThumb({ base, preset, active, onPick }: { base: Base | null; preset: FilterPreset; active: boolean; onPick: () => void }) {
  const t = useT();
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (base && ref.current) render(ref.current, base, scaled(preset, 1));
  }, [base, preset]);
  return (
    <button
      type="button"
      onClick={onPick}
      aria-pressed={active}
      className={`group flex min-w-0 flex-col items-center gap-1 rounded-lg border-2 p-1 text-[11px] font-bold text-ink transition-colors ${active ? "border-violet bg-lilac-soft" : "border-ink/20 bg-white hover:border-ink"}`}
    >
      <span className="kp-checker flex aspect-square w-full items-center justify-center overflow-hidden rounded-md">
        <canvas ref={ref} className="block max-h-full max-w-full" aria-hidden="true" />
      </span>
      <span className="w-full truncate text-center">{t(preset.name)}</span>
    </button>
  );
}

/** Photo editor: light, colour, detail and effect sliders, 25 one-click filters, before/after, JPG/PNG/WebP export. */
export default function PhotoEditor({ start }: { start?: string }) {
  const startAdj = useMemo<Adjustments>(() => ({ ...NEUTRAL, ...(start ? START_ADJUSTMENTS[start] : {}) }), [start]);
  const t = useT();
  const [adj, setAdj] = useState<Adjustments>(startAdj);
  const [preset, setPreset] = useState<string | null>(start === "bw" ? "bw" : null);
  const [strength, setStrength] = useState(1);
  const [tab, setTab] = useState<"filters" | "adjust">(start ? "adjust" : "filters");
  const [original, setOriginal] = useState(false);
  const [format, setFormat] = useState<OutputFormat>("image/jpeg");
  const [quality, setQuality] = useState(0.92);
  const [error, setError] = useState("");
  const { img, open } = useSingleImage(setError, (loaded) => setFormat(outputFormat(loaded.type, "keep", canEncodeWebp())));
  const base = useMemo(() => (img ? baseFrom(img.bitmap, PREVIEW_SIDE) : null), [img]);
  const thumbBase = useMemo(() => (img ? baseFrom(img.bitmap, THUMB_SIDE) : null), [img]);
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = ref.current;
    if (!c || !base) return;
    const id = requestAnimationFrame(() => render(c, base, original ? NEUTRAL : adj));
    return () => cancelAnimationFrame(id);
  }, [base, adj, original]);

  const setOne = (k: AdjustKey, v: number) => {
    setAdj((a) => ({ ...a, [k]: v }));
    setPreset(null);
  };
  const pick = (p: FilterPreset) => {
    setPreset(p.id);
    setStrength(1);
    setAdj(scaled(p, 1));
  };
  const reset = () => {
    setAdj(NEUTRAL);
    setPreset(null);
    setStrength(1);
  };
  const active = preset ? PRESET_BY_ID.get(preset) : undefined;

  const save = async () => {
    if (!img) throw new Error(t("Choose an image first."));
    const problem = sizeError(img.width, img.height);
    if (problem) throw new Error(errorText(problem, t));
    const canvas = makeCanvas(img.width, img.height);
    const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
    ctx.drawImage(img.bitmap, 0, 0);
    const data = ctx.getImageData(0, 0, img.width, img.height);
    applyAdjustments(data, adj);
    ctx.putImageData(data, 0, 0);
    return { data: await encodeCanvas(canvas, format, quality), name: editedName(img.file.name, "edited", format) };
  };

  return (
    <SplitTool
      wide
      title={t("Photo editor")}
      controls={
        <>
          <ImagePicker hasImage={!!img} name={img?.file.name} onFiles={open} onError={setError} title={msg("Choose a photo to edit")} />
          <ErrorText>{error}</ErrorText>
          <SegmentedControl
            label={msg("Edit with")}
            value={tab}
            onChange={setTab}
            options={[
              { value: "filters", label: t("Filters · {count}", { count: FILTER_PRESETS.length }) },
              { value: "adjust", label: msg("Adjust") },
            ]}
          />
          {tab === "filters" ? (
            <div className="space-y-3">
              {!img && <p className="text-xs text-ink-muted">{t("Open a photo to see every filter on it.")}</p>}
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                {FILTER_PRESETS.map((p) => (
                  <PresetThumb key={p.id} base={thumbBase} preset={p} active={preset === p.id} onPick={() => pick(p)} />
                ))}
              </div>
              {active && (
                <Field label={t("{name} strength", { name: t(active.name) })} htmlFor="pe-strength">
                  <RangeInput
                    id="pe-strength"
                    min={0}
                    max={1.5}
                    step={0.05}
                    value={strength}
                    onChange={(v) => {
                      setStrength(v);
                      setAdj(scaled(active, v));
                    }}
                    format={(v) => `${Math.round(v * 100)}%`}
                  />
                </Field>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {GROUPS.map((g) => (
                <div key={g} className="space-y-2.5">
                  <GroupLabel>{t(g)}</GroupLabel>
                  {SLIDERS.filter((s) => s.group === g).map((s) => (
                    <Field key={s.key} label={s.label} htmlFor={`pe-${s.key}`}>
                      <RangeInput id={`pe-${s.key}`} min={s.min} max={s.max} step={s.step} value={adj[s.key]} onChange={(v) => setOne(s.key, v)} format={(v) => t(s.format(v))} />
                    </Field>
                  ))}
                </div>
              ))}
            </div>
          )}
          <div className="space-y-3 border-t-2 border-ink/10 pt-3">
            <FormatPicker id="pe" format={format} onFormat={setFormat} quality={quality} onQuality={setQuality} />
            <SaveButton label={t("Download {format}", { format: format === "image/jpeg" ? "JPG" : format === "image/png" ? "PNG" : "WebP" })} make={save} disabled={!img} onError={setError} />
          </div>
        </>
      }
    >
      <Panel
        title={img ? `${t("Preview")}${active ? ` · ${t(active.name)}` : isNeutral(adj) ? "" : ` · ${t("Custom")}`}` : t("Preview")}
        actions={
          img && (
            <>
              <SmallButton onClick={() => setOriginal((v) => !v)} active={original} ariaLabel={original ? t("Show the edited photo") : t("Show the original photo")}>
                {original ? <EyeOff size={13} /> : <Eye size={13} />}
                {original ? t("Original") : t("Before / after")}
              </SmallButton>
              <SmallButton onClick={reset} disabled={isNeutral(adj)}>
                <RotateCcw size={13} />
                {t("Reset")}
              </SmallButton>
            </>
          )
        }
      >
        {img ? (
          <div className="space-y-2">
            <PreviewBox>
              <canvas
                ref={ref}
                className={PREVIEW_CANVAS}
                role="img"
                aria-label={original ? t("Original photo") : t("Edited photo preview")}
                onPointerDown={() => setOriginal(true)}
                onPointerUp={() => setOriginal(false)}
                onPointerLeave={() => setOriginal(false)}
              />
            </PreviewBox>
            <p className="text-[11px] text-ink-muted">
              {dimsLabel(img.width, img.height)} · {t("Press and hold the photo to see the original. The download is full size; the preview is scaled down.")}
            </p>
          </div>
        ) : (
          <Notice>{t("Your photo is edited on this device. Nothing is uploaded, and the download keeps the full resolution.")}</Notice>
        )}
      </Panel>
    </SplitTool>
  );
}
