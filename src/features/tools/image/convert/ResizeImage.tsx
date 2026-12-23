"use client";

import { useMemo, useState } from "react";
import { Lock, Unlock } from "lucide-react";
import { Checkbox, Field, NumberInput, PrimaryButton, Select } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { Chip } from "@/features/tools/kit/ui";
import { ACCEPT, outputFormat } from "../compress/compress-core";
import { canEncodeWebp } from "../shared/image-io";
import { BatchFrame, BatchList, useBatch } from "./batch-ui";
import { encode, probeImage, resized, withImage, type ImageMeta } from "./convert-browser";
import { LONGEST_PRESETS, PERCENT_PRESETS, SIZE_PRESETS, extFor, outName, planResize, type ResizeMode, type ResizeSpec } from "./convert-core";
import { OutputControls, Warn, type OutputSettings } from "./output-ui";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const MAX_INPUT = 16384;

/** Resize one or many images by pixels, percentage or longest side, with no silent enlarging. */
export default function ResizeImage({ mode: initialMode }: { mode?: string }) {
  const t = useT();
  const [webp] = useState(() => (typeof document === "undefined" ? true : canEncodeWebp()));
  const batch = useBatch<ImageMeta>(probeImage);
  const [spec, setSpec] = useState<ResizeSpec>({
    mode: initialMode === "percent" || initialMode === "longest" ? initialMode : "pixels",
    width: 1920,
    height: 1080,
    lock: true,
    percent: 50,
    longest: 1600,
    allowUpscale: false,
  });
  const [out, setOut] = useState<OutputSettings>({ format: "keep", quality: 90, background: "#ffffff" });
  const set = <K extends keyof ResizeSpec>(k: K, v: ResizeSpec[K]) => setSpec((p) => ({ ...p, [k]: v }));

  const first = batch.items.find((it) => it.meta)?.meta;
  const key = JSON.stringify([spec, out, webp]);

  // With the ratio locked, typing one side fills the other from the first image's shape.
  const setSide = (side: "width" | "height", v: number) => {
    const n = Math.max(0, Math.min(MAX_INPUT, Math.round(v)));
    setSpec((p) => {
      if (!p.lock || !first) return { ...p, [side]: n };
      return side === "width"
        ? { ...p, width: n, height: Math.max(1, Math.round((n * first.height) / first.width)) }
        : { ...p, height: n, width: Math.max(1, Math.round((n * first.width) / first.height)) };
    });
  };

  const plans = useMemo(() => new Map(batch.items.filter((it) => it.meta).map((it) => [it.id, planResize(it.meta!.width, it.meta!.height, spec)])), [batch.items, spec]);
  const held = [...plans.values()].filter((p) => p.held).length;
  const enlarging = [...plans.values()].filter((p) => p.wantsUpscale && !p.held).length;
  const invalid = spec.mode === "pixels" ? spec.width <= 0 && spec.height <= 0 : spec.mode === "percent" ? spec.percent <= 0 : spec.longest <= 0;

  const start = () =>
    batch.run(
      batch.items,
      (it, taken) =>
        withImage(it.file, async (img) => {
          const plan = planResize(img.width, img.height, spec);
          const format = outputFormat(img.type, out.format, webp);
          const canvas = resized(img, plan.width, plan.height, format, out.background);
          const blob = await encode(canvas, format, out.quality);
          return {
            blob,
            name: outName(it.file.name, `${plan.width}x${plan.height}`, extFor(format), taken),
            width: plan.width,
            height: plan.height,
            note: plan.held ? t("not enlarged") : undefined,
          };
        }),
      key
    );

  const controls = (
    <>
      <SegmentedControl<ResizeMode>
        label={msg("Resize by")}
        size="sm"
        value={spec.mode}
        onChange={(v) => set("mode", v)}
        options={[
          { value: "pixels", label: msg("Pixels") },
          { value: "percent", label: msg("Percentage") },
          { value: "longest", label: msg("Longest side") },
        ]}
      />

      {spec.mode === "pixels" && (
        <div className="space-y-3">
          <div className="flex items-end gap-2">
            <Field label={msg("Width (px)")} htmlFor="ri-w">
              <NumberInput id="ri-w" value={spec.width} min={0} max={MAX_INPUT} onChange={(v) => setSide("width", v)} />
            </Field>
            <button
              type="button"
              onClick={() => set("lock", !spec.lock)}
              aria-pressed={spec.lock}
              aria-label={spec.lock ? t("Aspect ratio locked: click to allow stretching") : t("Aspect ratio unlocked: click to keep proportions")}
              title={spec.lock ? t("Keep proportions") : t("Stretch to exact size")}
              className={`mb-0.5 rounded-lg border-2 border-ink p-2 ${spec.lock ? "bg-butter" : "bg-white"}`}
            >
              {spec.lock ? <Lock size={14} /> : <Unlock size={14} />}
            </button>
            <Field label={msg("Height (px)")} htmlFor="ri-h">
              <NumberInput id="ri-h" value={spec.height} min={0} max={MAX_INPUT} onChange={(v) => setSide("height", v)} />
            </Field>
          </div>
          <p className="text-[11px] leading-snug text-ink-muted">
            {spec.lock
              ? t("Proportions kept: each image fits inside this box. Set a side to 0 to work it out from the other.")
              : t("Unlocked: every image is stretched to exactly this size.")}
          </p>
          <Field label={msg("Common sizes")} htmlFor="ri-preset">
            <Select<string>
              id="ri-preset"
              value=""
              onChange={(v) => {
                const p = SIZE_PRESETS.find((x) => x.label === v);
                if (p) setSpec((s) => ({ ...s, width: p.width, height: p.height }));
              }}
              options={[{ value: "", label: msg("Choose a preset…") }, ...SIZE_PRESETS.map((p) => ({ value: p.label, label: p.label }))]}
            />
          </Field>
        </div>
      )}

      {spec.mode === "percent" && (
        <div className="space-y-2">
          <Field label={msg("Scale")} htmlFor="ri-pct">
            <NumberInput id="ri-pct" value={spec.percent} min={1} max={1000} onChange={(v) => set("percent", Math.max(1, Math.min(1000, v)))} suffix="%" />
          </Field>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label={t("Percentage presets")}>
            {PERCENT_PRESETS.map((p) => (
              <Chip key={p} active={spec.percent === p} onClick={() => set("percent", p)}>
                {p}%
              </Chip>
            ))}
          </div>
        </div>
      )}

      {spec.mode === "longest" && (
        <div className="space-y-2">
          <Field label={msg("Longest side (px)")} htmlFor="ri-long" hint={msg("The longer of width and height becomes this; the other follows.")}>
            <NumberInput id="ri-long" value={spec.longest} min={1} max={MAX_INPUT} onChange={(v) => set("longest", Math.max(1, Math.min(MAX_INPUT, Math.round(v))))} />
          </Field>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label={t("Longest side presets")}>
            {LONGEST_PRESETS.map((p) => (
              <Chip key={p} active={spec.longest === p} onClick={() => set("longest", p)}>
                {p}
              </Chip>
            ))}
          </div>
        </div>
      )}

      <Checkbox id="ri-up" label={msg("Allow making images larger")} checked={spec.allowUpscale} onChange={(v) => set("allowUpscale", v)} />

      <div className="border-t-2 border-ink/10 pt-3">
        <OutputControls idPrefix="ri" value={out} onChange={setOut} webp={webp} />
      </div>

      {held > 0 && (
        <Warn>
          {held === 1
            ? t('1 image is smaller than the size you chose, so it is not enlarged. Tick "Allow making images larger" to enlarge them anyway.')
            : t('{count} images are smaller than the size you chose, so they are not enlarged. Tick "Allow making images larger" to enlarge them anyway.', { count: held })}
        </Warn>
      )}
      {enlarging > 0 && <Warn>{enlarging === 1 ? t("1 image will be enlarged. Enlarging adds no detail, so the result looks softer than the original.") : t("{count} images will be enlarged. Enlarging adds no detail, so the result looks softer than the original.", { count: enlarging })}</Warn>}

      <PrimaryButton onClick={start} disabled={batch.running || invalid || !batch.items.some((it) => it.meta)}>
        {batch.running ? t("Resizing…") : batch.items.length > 1 ? t("Resize {count} images", { count: batch.items.length }) : t("Resize image")}
      </PrimaryButton>
    </>
  );

  return (
    <BatchFrame
      hasFiles={batch.items.length > 0}
      accept={ACCEPT}
      title={msg("Choose images to resize")}
      formatsLabel={msg("JPG · PNG · WebP · AVIF · GIF · BMP · on this device")}
      onFiles={batch.add}
      rejectedMessage={msg("not an image this tool can open. Use JPG, PNG, WebP, AVIF, GIF or BMP.")}
      controls={controls}
    >
      <BatchList
        items={batch.items}
        currentKey={key}
        zipName="resized-images.zip"
        onRemove={batch.remove}
        onClear={batch.clear}
        describe={(it) => {
          const p = plans.get(it.id);
          if (!p || !it.meta) return null;
          return (
            <>
              {it.meta.width}×{it.meta.height} → <strong>{p.width}×{p.height}</strong>
              {p.held ? ` ${t("(not enlarged)")}` : p.wantsUpscale ? ` ${t("(enlarged)")}` : ""}
            </>
          );
        }}
      />
    </BatchFrame>
  );
}
