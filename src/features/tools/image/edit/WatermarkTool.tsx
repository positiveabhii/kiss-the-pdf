"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { X } from "lucide-react";
import { Checkbox, Field, Notice, RangeInput, Select, TextArea } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { FileDropZone } from "@/features/tools/core/FileDropZone";
import { Panel } from "@/features/tools/kit/ui";
import { bytes } from "@/features/tools/kit/format";
import { cn } from "@/lib/utils";
import { ColorField, SplitTool } from "../../design/design-ui";
import { ErrorText } from "../../design/icon-ui";
import { ensureFonts, FONT_OPTIONS } from "../../social/tpl-visual-fonts";
import { drawScaled, loadImage, makeCanvas, type LoadedImage } from "../shared/image-io";
import { outputFormat, type FormatChoice } from "../compress/compress-core";
import { editedName, fitInside, sizeError } from "./edit-core";
import { IMAGE_ACCEPT, PREVIEW_CANVAS, PreviewBox, REJECT_MESSAGE, SaveButton, encodeCanvas, useWebp } from "./edit-ui";
import { ANCHORS, ANCHOR_LABEL, DEFAULT_WATERMARK, type WatermarkSettings } from "./watermark-core";
import { drawWatermark } from "./watermark-draw";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import { errorText } from "../shared/user-error";

type Item = { id: number; file: File };
const PREVIEW_SIDE = 1000;
const MAX_FILES = 200;

const FORMAT_CHOICES: { value: FormatChoice; label: string }[] = [
  { value: "keep", label: msg("Same as original") },
  { value: "image/jpeg", label: "JPG" },
  { value: "image/png", label: "PNG" },
  { value: "image/webp", label: "WebP" },
];

let nextId = 1;

/** Text or logo watermark on one image or a batch: 3 × 3 position grid or tiled pattern, opacity, rotation, size; ZIP for many. */
export default function WatermarkTool({ mode }: { mode?: string }) {
  const t = useT();
  const [s, setS] = useState<WatermarkSettings>(() => ({ ...DEFAULT_WATERMARK, kind: mode === "logo" ? "logo" : "text", opacity: mode === "logo" ? 85 : DEFAULT_WATERMARK.opacity }));
  const [items, setItems] = useState<Item[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [preview, setPreview] = useState<LoadedImage | null>(null);
  const [logo, setLogo] = useState<LoadedImage | null>(null);
  const [format, setFormat] = useState<FormatChoice>("keep");
  const [quality, setQuality] = useState(0.92);
  const [progress, setProgress] = useState("");
  const [error, setError] = useState("");
  const [fontTick, setFontTick] = useState(0);
  const webp = useWebp();
  const ref = useRef<HTMLCanvasElement>(null);
  const set = <K extends keyof WatermarkSettings>(k: K, v: WatermarkSettings[K]) => setS((p) => ({ ...p, [k]: v }));

  const current = items.find((i) => i.id === selected) ?? items[0];

  useEffect(() => {
    let alive = true;
    ensureFonts([s.font]).then(() => alive && setFontTick((n) => n + 1));
    return () => {
      alive = false;
    };
  }, [s.font]);

  useEffect(() => {
    if (!current) return;
    let alive = true;
    loadImage(current.file).then(
      (img) => {
        if (!alive) return img.bitmap.close();
        setPreview((old) => {
          old?.bitmap.close();
          return img;
        });
        setError("");
      },
      (e: Error) => alive && setError(errorText(e, t))
    );
    return () => {
      alive = false;
    };
  }, [current, t]);

  const shown = current ? preview : null;
  const scaledBase = useMemo(() => {
    if (!shown) return null;
    const fit = fitInside(shown.width, shown.height, PREVIEW_SIDE, PREVIEW_SIDE);
    return { fit, canvas: drawScaled(shown.bitmap, fit.width, fit.height) };
  }, [shown]);
  useEffect(() => {
    const c = ref.current;
    if (!c || !shown || !scaledBase) return;
    void fontTick;
    const { fit, canvas: scaled } = scaledBase;
    c.width = fit.width;
    c.height = fit.height;
    const ctx = c.getContext("2d")!;
    ctx.drawImage(scaled, 0, 0);
    ctx.setTransform(fit.scale, 0, 0, fit.scale, 0, 0);
    drawWatermark(ctx, shown.width, shown.height, s, logo && { source: logo.bitmap, width: logo.width, height: logo.height });
  }, [shown, scaledBase, s, logo, fontTick]);

  const addFiles = (files: File[]) => {
    const room = MAX_FILES - items.length;
    if (room <= 0) return setError(t("Up to {max} images at a time. Save this batch first.", { max: MAX_FILES }));
    const added = files.slice(0, room).map((file) => ({ id: nextId++, file }));
    setItems((p) => [...p, ...added]);
    if (!items.length && added[0]) setSelected(added[0].id);
    setError(files.length > room ? t("Only the first {count} images were added (limit {max}).", { count: room, max: MAX_FILES }) : "");
  };
  const remove = (id: number) => {
    setItems((p) => p.filter((i) => i.id !== id));
    if (selected === id) setSelected(null);
  };
  const openLogo = async (files: File[]) => {
    try {
      const l = await loadImage(files[0]);
      setLogo((old) => {
        old?.bitmap.close();
        return l;
      });
      setError("");
    } catch (e) {
      setError(errorText(e, t, msg("The logo couldn't be opened.")));
    }
  };

  const ready = items.length > 0 && (s.kind === "logo" ? !!logo : !!s.text.trim());

  const save = async () => {
    if (!ready) throw new Error(s.kind === "logo" ? t("Choose a logo first.") : t("Type the watermark text first."));
    await ensureFonts([s.font]);
    const taken = new Set<string>();
    const out: { name: string; blob: Blob }[] = [];
    const failed: string[] = [];
    for (let i = 0; i < items.length; i++) {
      setProgress(items.length > 1 ? t("{current} of {total}", { current: i + 1, total: items.length }) : "");
      const it = items[i];
      try {
        const img = await loadImage(it.file);
        try {
          const problem = sizeError(img.width, img.height);
          if (problem) throw problem;
          const canvas = makeCanvas(img.width, img.height);
          const ctx = canvas.getContext("2d")!;
          ctx.drawImage(img.bitmap, 0, 0);
          drawWatermark(ctx, img.width, img.height, s, logo && { source: logo.bitmap, width: logo.width, height: logo.height });
          const fmt = outputFormat(img.type, format, webp);
          out.push({ name: editedName(it.file.name, "watermarked", fmt, taken), blob: await encodeCanvas(canvas, fmt, quality) });
        } finally {
          img.bitmap.close();
        }
      } catch (e) {
        failed.push(`${it.file.name}: ${errorText(e, t, msg("failed"))}`);
      }
    }
    setProgress("");
    if (!out.length) throw new Error(failed.join(" "));
    if (failed.length) setTimeout(() => setError(t("Skipped {count}: {details}", { count: failed.length, details: failed.join(" ") })), 0);
    if (out.length === 1) return { data: out[0].blob, name: out[0].name };
    const { default: JSZip } = await import("jszip");
    const zip = new JSZip();
    for (const f of out) zip.file(f.name, f.blob);
    return { data: await zip.generateAsync({ type: "blob", mimeType: "application/zip" }), name: "watermarked-images.zip" };
  };

  return (
    <SplitTool
      wide
      title={t("Watermark")}
      controls={
        <>
          <FileDropZone
            compact={items.length > 0}
            multiple
            accept={IMAGE_ACCEPT}
            title={items.length ? msg("Add more images") : msg("Choose images to watermark")}
            subtitle={items.length ? undefined : msg("One photo or a whole batch")}
            formatsLabel={msg("JPG, PNG, WebP, AVIF, GIF, BMP · Stays on your device")}
            onFiles={addFiles}
            onRejected={() => setError(t(REJECT_MESSAGE))}
          />
          <ErrorText>{error}</ErrorText>
          <SegmentedControl
            label={msg("Watermark type")}
            value={s.kind}
            onChange={(v) => set("kind", v)}
            options={[
              { value: "text", label: msg("Text") },
              { value: "logo", label: msg("Logo") },
            ]}
          />
          {s.kind === "text" ? (
            <>
              <Field label={msg("Watermark text")} htmlFor="wm-text" hint={msg("A new line starts a second line.")}>
                <TextArea id="wm-text" rows={2} value={s.text} onChange={(e) => set("text", e.target.value)} />
              </Field>
              <div className="grid grid-cols-2 items-end gap-3">
                <Field label={msg("Font")} htmlFor="wm-font">
                  <Select id="wm-font" value={s.font} onChange={(v) => set("font", v)} options={FONT_OPTIONS} />
                </Field>
                <Checkbox id="wm-bold" label={msg("Bold")} checked={s.bold} onChange={(v) => set("bold", v)} />
              </div>
              <ColorField id="wm-color" label={t("Text colour")} value={s.color} onChange={(v) => set("color", v)} />
              <Field label={msg("Text size")} htmlFor="wm-size" hint={msg("Height of the text as a share of the image's shorter side.")}>
                <RangeInput id="wm-size" min={1} max={25} step={0.5} value={s.textSize} onChange={(v) => set("textSize", v)} format={(v) => `${v}%`} />
              </Field>
            </>
          ) : (
            <>
              <FileDropZone
                compact
                accept={IMAGE_ACCEPT}
                title={logo ? t("Replace logo ({name})", { name: logo.file.name }) : msg("Choose your logo")}
                subtitle={msg("A PNG with a transparent background works best")}
                onFiles={openLogo}
                onRejected={() => setError(t(REJECT_MESSAGE))}
              />
              <Field label={msg("Logo size")} htmlFor="wm-logo-size" hint={msg("Width of the logo as a share of the image width.")}>
                <RangeInput id="wm-logo-size" min={3} max={90} step={1} value={s.logoSize} onChange={(v) => set("logoSize", v)} format={(v) => `${v}%`} />
              </Field>
            </>
          )}
          <Field label={msg("Opacity")} htmlFor="wm-opacity">
            <RangeInput id="wm-opacity" min={5} max={100} step={1} value={s.opacity} onChange={(v) => set("opacity", v)} format={(v) => `${v}%`} />
          </Field>
          <Field label={msg("Rotation")} htmlFor="wm-rotation">
            <RangeInput id="wm-rotation" min={-90} max={90} step={1} value={s.rotation} onChange={(v) => set("rotation", v)} format={(v) => `${v}°`} />
          </Field>
          <SegmentedControl
            label={msg("Layout")}
            value={s.layout}
            onChange={(v) => setS((p) => ({ ...p, layout: v, rotation: v === "tiled" && p.rotation === 0 ? -30 : p.rotation }))}
            options={[
              { value: "single", label: msg("One mark") },
              { value: "tiled", label: msg("Tiled pattern") },
            ]}
          />
          {s.layout === "single" ? (
            <>
              <div>
                <span className="mb-1.5 block font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ink-soft">{t("Position")}</span>
                <div className="grid w-[132px] grid-cols-3 gap-1" role="group" aria-label={t("Position")}>
                  {ANCHORS.map((a) => (
                    <button
                      key={a}
                      type="button"
                      aria-label={t(ANCHOR_LABEL[a])}
                      aria-pressed={s.anchor === a}
                      title={t(ANCHOR_LABEL[a])}
                      onClick={() => set("anchor", a)}
                      className={cn("flex h-10 items-center justify-center rounded-md border-2 border-ink", s.anchor === a ? "bg-violet" : "bg-white hover:bg-butter-soft")}
                    >
                      <span className={cn("h-2 w-2 rounded-full", s.anchor === a ? "bg-white" : "bg-ink/40")} />
                    </button>
                  ))}
                </div>
              </div>
              <Field label={msg("Edge margin")} htmlFor="wm-margin">
                <RangeInput id="wm-margin" min={0} max={20} step={0.5} value={s.margin} onChange={(v) => set("margin", v)} format={(v) => `${v}%`} />
              </Field>
            </>
          ) : (
            <Field label={msg("Spacing")} htmlFor="wm-gap" hint={msg("Space between copies, relative to the mark's size.")}>
              <RangeInput id="wm-gap" min={10} max={300} step={5} value={s.gap} onChange={(v) => set("gap", v)} format={(v) => `${v}%`} />
            </Field>
          )}
          <Checkbox id="wm-shadow" label={msg("Soft shadow (readable on light and dark areas)")} checked={s.shadow} onChange={(v) => set("shadow", v)} />
          <div className="space-y-3 border-t-2 border-ink/10 pt-3">
            <Field label={msg("Save as")} htmlFor="wm-format">
              <Select id="wm-format" value={format} onChange={setFormat} options={FORMAT_CHOICES.filter((o) => o.value !== "image/webp" || webp)} />
            </Field>
            {format !== "image/png" && (
              <Field label={msg("Quality (JPG and WebP)")} htmlFor="wm-quality">
                <RangeInput id="wm-quality" min={0.5} max={1} step={0.01} value={quality} onChange={setQuality} format={(v) => `${Math.round(v * 100)}%`} />
              </Field>
            )}
            <SaveButton
              label={items.length > 1 ? t("Download {count} images (ZIP)", { count: items.length }) : t("Download image")}
              busyLabel={progress ? `${t("Working…")} ${progress}` : undefined}
              make={save}
              disabled={!ready}
              onError={setError}
            />
          </div>
        </>
      }
    >
      <Panel title={current ? t("Preview · {name}", { name: current.file.name }) : msg("Preview")}>
        {shown ? (
          <div className="space-y-2">
            <PreviewBox>
              <canvas ref={ref} className={PREVIEW_CANVAS} role="img" aria-label={t("Watermarked image preview")} />
            </PreviewBox>
            <p className="text-[11px] text-ink-muted">
              {shown.width} × {shown.height} px. {t("Every image gets the mark at the same relative size and position, so portrait and landscape photos both look right.")}
            </p>
            {s.kind === "logo" && !logo && <Notice tone="warning">{t("Choose a logo file to see it on the image.")}</Notice>}
          </div>
        ) : (
          <Notice>{t("Add one or more images. They are watermarked on this device and never uploaded; many images download together as a ZIP.")}</Notice>
        )}
      </Panel>
      {items.length > 1 && (
        <Panel title={t("Images · {count}", { count: items.length })} bodyClassName="p-0">
          <ul className="kp-scroll max-h-[28dvh] divide-y-2 divide-ink/10 overflow-auto">
            {items.map((it) => (
              <li key={it.id} className={cn("flex items-center gap-2 px-3 py-1.5 text-xs", it.id === current?.id && "bg-lilac-soft")}>
                <button type="button" onClick={() => setSelected(it.id)} className="min-w-0 flex-1 truncate text-left font-semibold text-ink hover:underline" aria-label={t("Preview {name}", { name: it.file.name })}>
                  {it.file.name}
                </button>
                <span className="shrink-0 font-mono text-ink-muted">{bytes(it.file.size)}</span>
                <button type="button" aria-label={t("Remove {name}", { name: it.file.name })} onClick={() => remove(it.id)} className="rounded-md p-1 hover:bg-coral-soft">
                  <X size={14} />
                </button>
              </li>
            ))}
          </ul>
        </Panel>
      )}
    </SplitTool>
  );
}
