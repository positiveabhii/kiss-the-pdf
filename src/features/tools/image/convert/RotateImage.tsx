"use client";

import { useEffect, useRef, useState } from "react";
import { FlipHorizontal2, FlipVertical2, RotateCcw, RotateCw } from "lucide-react";
import { Checkbox, Field, NumberInput, PrimaryButton, RangeInput } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { Panel } from "@/features/tools/kit/ui";
import { ACCEPT, outputFormat } from "../compress/compress-core";
import { canEncodeWebp, loadImage } from "../shared/image-io";
import { BatchFrame, BatchList, useBatch } from "./batch-ui";
import { drawTransformed, encode, transformed, withImage, type Transform } from "./convert-browser";
import { extFor, isQuarterTurn, normalizeAngle, outName, rotatedSize, type RotateFit } from "./convert-core";
import { OutputControls, type OutputSettings } from "./output-ui";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

type Meta = { width: number; height: number; type: string; preview: ImageBitmap };

/** Decode once, keep only a small copy for the live preview. */
async function probe(file: File): Promise<Meta> {
  const img = await loadImage(file);
  try {
    const k = Math.min(1, 720 / Math.max(img.width, img.height));
    const preview = await createImageBitmap(img.bitmap, { resizeWidth: Math.max(1, Math.round(img.width * k)), resizeHeight: Math.max(1, Math.round(img.height * k)), resizeQuality: "high" });
    return { width: img.width, height: img.height, type: img.type, preview };
  } finally {
    img.bitmap.close();
  }
}

const btn = "inline-flex items-center justify-center gap-1.5 rounded-lg border-2 border-ink px-2 py-1.5 text-xs font-bold shadow-chunky-sm transition-transform hover:-translate-x-px hover:-translate-y-px";

/** Rotate by quarter turns or any angle, and flip, for one image or a batch. */
export default function RotateImage({ flip }: { flip?: string }) {
  const [webp] = useState(() => (typeof document === "undefined" ? true : canEncodeWebp()));
  const batch = useBatch<Meta>(probe);
  const t = useT();
  const [xf, setT] = useState<Transform>({ angle: 0, flipH: flip === "horizontal", flipV: flip === "vertical", fit: "expand" });
  const [transparent, setTransparent] = useState(false);
  const [out, setOut] = useState<OutputSettings>({ format: "keep", quality: 92, background: "#ffffff" });
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const set = <K extends keyof Transform>(k: K, v: Transform[K]) => setT((p) => ({ ...p, [k]: v }));
  const turn = (deg: number) => setT((p) => ({ ...p, angle: normalizeAngle(p.angle + deg) }));

  const quarter = isQuarterTurn(xf.angle);
  const corners = !quarter && xf.fit !== "fill";
  const key = JSON.stringify([xf, transparent, out, webp]);
  const previewItem = batch.items.find((it) => it.meta);
  const preview = previewItem?.meta;
  const unchanged = xf.angle === 0 && !xf.flipH && !xf.flipV;

  const backgroundFor = (type: string) => {
    const format = outputFormat(type, out.format, webp);
    return corners && (!transparent || format === "image/jpeg") ? out.background : undefined;
  };

  useEffect(() => {
    const c = canvasRef.current;
    if (!c || !preview) return;
    drawTransformed(preview.preview, xf, backgroundFor(preview.type), 1, c);
  });

  const start = () =>
    batch.run(
      batch.items,
      (it, taken) =>
        withImage(it.file, async (img) => {
          const format = outputFormat(img.type, out.format, webp);
          const canvas = transformed(img, xf, backgroundFor(img.type));
          const blob = await encode(canvas, format, out.quality);
          const suffix = xf.angle === 0 ? "flipped" : "rotated";
          return { blob, name: outName(it.file.name, suffix, extFor(format), taken), width: canvas.width, height: canvas.height };
        }),
      key
    );

  const controls = (
    <>
      <div>
        <span className="mb-1.5 block font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ink-soft">{t("Rotate and flip")}</span>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" className={`${btn} bg-white`} onClick={() => turn(-90)}>
            <RotateCcw size={14} aria-hidden="true" /> {t("Left 90°")}
          </button>
          <button type="button" className={`${btn} bg-white`} onClick={() => turn(90)}>
            <RotateCw size={14} aria-hidden="true" /> {t("Right 90°")}
          </button>
          <button type="button" aria-pressed={xf.flipH} className={`${btn} ${xf.flipH ? "bg-butter" : "bg-white"}`} onClick={() => set("flipH", !xf.flipH)}>
            <FlipHorizontal2 size={14} aria-hidden="true" /> {t("Flip horizontal")}
          </button>
          <button type="button" aria-pressed={xf.flipV} className={`${btn} ${xf.flipV ? "bg-butter" : "bg-white"}`} onClick={() => set("flipV", !xf.flipV)}>
            <FlipVertical2 size={14} aria-hidden="true" /> {t("Flip vertical")}
          </button>
        </div>
      </div>

      <Field label={msg("Angle (clockwise)")} htmlFor="ro-angle">
        <RangeInput id="ro-angle" min={-180} max={180} step={0.5} value={xf.angle} onChange={(v) => set("angle", normalizeAngle(v))} format={(v) => `${v}°`} />
      </Field>
      <div className="flex items-end gap-2">
        <Field label={msg("Exact angle")} htmlFor="ro-exact">
          <NumberInput id="ro-exact" value={xf.angle} min={-360} max={360} step={0.1} onChange={(v) => set("angle", normalizeAngle(v))} suffix="°" />
        </Field>
        <button type="button" className={`${btn} mb-0.5 bg-white`} onClick={() => setT((p) => ({ ...p, angle: 0, flipH: false, flipV: false }))}>
          {t("Reset")}
        </button>
      </div>

      {!quarter && (
        <SegmentedControl<RotateFit>
          label={msg("Corners")}
          size="sm"
          value={xf.fit}
          onChange={(v) => set("fit", v)}
          options={[
            { value: "expand", label: msg("Expand canvas") },
            { value: "fill", label: msg("Crop to fill") },
            { value: "keep", label: msg("Keep size") },
          ]}
        />
      )}
      {!quarter && (
        <p className="text-[11px] leading-snug text-ink-muted">
          {xf.fit === "expand"
            ? t("The canvas grows so nothing is cut off; the empty corners get the background.")
            : xf.fit === "fill"
              ? t("Zooms in to the largest area with no empty corners, keeping the original shape.")
              : t("Same width and height as the original; the corners of the photo are cut off.")}
        </p>
      )}
      {corners && <Checkbox id="ro-transparent" label={msg("Transparent corners (PNG and WebP)")} checked={transparent} onChange={setTransparent} />}

      <div className="border-t-2 border-ink/10 pt-3">
        <OutputControls idPrefix="ro" value={out} onChange={setOut} webp={webp} showBackground={corners && !transparent} />
      </div>
      {quarter && <p className="text-[11px] leading-snug text-ink-muted">{t("Quarter turns and flips move pixels exactly, with no blur. Saving still re-encodes the file at the quality chosen.")}</p>}

      <PrimaryButton onClick={start} disabled={batch.running || unchanged || !batch.items.some((it) => it.meta)}>
        {batch.running ? t("Working…") : unchanged ? t("Choose a rotation or flip") : batch.items.length > 1 ? t("Apply to {count} images", { count: batch.items.length }) : t("Apply and save")}
      </PrimaryButton>
    </>
  );

  return (
    <BatchFrame
      hasFiles={batch.items.length > 0}
      accept={ACCEPT}
      title={flip ? msg("Choose images to flip") : msg("Choose images to rotate")}
      formatsLabel={msg("JPG · PNG · WebP · AVIF · GIF · BMP · on this device")}
      onFiles={batch.add}
      rejectedMessage={msg("not an image this tool can open. Use JPG, PNG, WebP, AVIF, GIF or BMP.")}
      controls={controls}
    >
      {preview && (
        <Panel title={t("Preview · {name}", { name: previewItem?.file.name ?? "" })} bodyClassName="flex justify-center bg-cream p-3">
          <canvas ref={canvasRef} className="kp-checker block max-h-[44dvh] max-w-full rounded-md border-2 border-ink object-contain" aria-label={t("Preview of the first image with the rotation applied")} role="img" />
        </Panel>
      )}
      <BatchList
        items={batch.items}
        currentKey={key}
        zipName={unchanged || xf.angle === 0 ? "flipped-images.zip" : "rotated-images.zip"}
        onRemove={batch.remove}
        onClear={batch.clear}
        describe={(it) => {
          if (!it.meta) return null;
          const s = rotatedSize(it.meta.width, it.meta.height, xf.angle, xf.fit);
          return (
            <>
              {it.meta.width}×{it.meta.height} → <strong>{s.width}×{s.height}</strong>
            </>
          );
        }}
      />
    </BatchFrame>
  );
}
