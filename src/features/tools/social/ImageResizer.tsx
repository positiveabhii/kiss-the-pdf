"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Download, Loader2, RotateCcw, X } from "lucide-react";
import { Checkbox, Field, NumberInput, RangeInput, Select } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { FileDropZone } from "@/features/tools/core/FileDropZone";
import { Chip, CopyButton, Panel, downloadFile } from "@/features/tools/kit/ui";
import { bytes } from "@/features/tools/kit/format";
import { AiAssist } from "../ai-kit/AiAssist";
import { ColorField, GroupLabel, SmallButton, SplitTool } from "../design/design-ui";
import { ErrorText } from "../design/icon-ui";
import { RASTER_EXT, canvasToBlob, loadImage, makeCanvas, supportsWebp, type RasterType } from "../design/canvas";
import { containRect, coverCrop, exportName, fitQuality, fitWithin, sizeError } from "./image-core";
import { altTextAction } from "./images-ai";
import { GuideOverlay, imageForAi, sizeFromUrl } from "./image-ui";
import { DATA_CHECKED, IMAGE_SIZES, PLATFORM_NAMES, SIZE_BY_ID, SIZE_PLATFORMS, ratioLabel, type ImageSize } from "./platforms";
import { msg } from "@/i18n/msg";
import { useT } from "@/i18n/client";

type Fit = "cover" | "contain";
type Backdrop = "blur" | "color";

type Settings = {
  fit: Fit;
  focusX: number;
  focusY: number;
  zoom: number;
  backdrop: Backdrop;
  bg: string;
  padding: number;
};

const CUSTOM = "custom";
const PREVIEW_MAX = 1100;

/** Draws the photo into a w×h canvas with the current fit settings. */
function render(ctx: CanvasRenderingContext2D, img: HTMLImageElement, w: number, h: number, s: Settings) {
  const iw = img.naturalWidth;
  const ih = img.naturalHeight;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.clearRect(0, 0, w, h);
  if (s.fit === "cover") {
    const c = coverCrop(iw, ih, w, h, s.focusX, s.focusY, s.zoom);
    ctx.drawImage(img, c.x, c.y, c.w, c.h, 0, 0, w, h);
    return;
  }
  if (s.backdrop === "blur") {
    // A tiny copy scaled back up blurs in every browser (ctx.filter isn't everywhere).
    const small = fitWithin(w, h, 32);
    const { canvas: tiny, ctx: small2d } = makeCanvas(small.width, small.height);
    const c = coverCrop(iw, ih, small.width, small.height);
    small2d.drawImage(img, c.x, c.y, c.w, c.h, 0, 0, small.width, small.height);
    ctx.drawImage(tiny, -w * 0.05, -h * 0.05, w * 1.1, h * 1.1);
    ctx.fillStyle = "rgba(0,0,0,0.12)";
    ctx.fillRect(0, 0, w, h);
  } else {
    ctx.fillStyle = s.bg;
    ctx.fillRect(0, 0, w, h);
  }
  const r = containRect(iw, ih, w, h, s.padding);
  ctx.drawImage(img, 0, 0, iw, ih, r.x, r.y, r.w, r.h);
}

type Target = { id: string; label: string; width: number; height: number; preset?: ImageSize };

/** Resize and crop one photo to any number of social media sizes, then export PNG/JPG/WebP or a ZIP. */
export default function ImageResizer({ preset }: { preset?: string }) {
  const t = useT();
  const initial = useMemo(() => sizeFromUrl() ?? (preset && SIZE_BY_ID.has(preset) ? preset : "instagram-portrait"), [preset]);
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<string[]>([initial]);
  const [active, setActive] = useState(initial);
  const [platform, setPlatform] = useState<string>(SIZE_BY_ID.get(initial)?.platform ?? "instagram");
  const [customW, setCustomW] = useState(1200);
  const [customH, setCustomH] = useState(800);
  const [s, setS] = useState<Settings>({ fit: "cover", focusX: 0.5, focusY: 0.5, zoom: 1, backdrop: "blur", bg: "#ffffff", padding: 0 });
  const [format, setFormat] = useState<RasterType>("image/jpeg");
  const [quality, setQuality] = useState(90);
  const [cap, setCap] = useState(() => Boolean(SIZE_BY_ID.get(initial)?.maxBytes));
  const [capMb, setCapMb] = useState(() => (SIZE_BY_ID.get(initial)?.maxBytes ?? 2 * 1024 * 1024) / 1024 / 1024);
  const [showSafe, setShowSafe] = useState(true);
  const [showRound, setShowRound] = useState(true);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState("");
  const [webp] = useState(() => supportsWebp());
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const set = <K extends keyof Settings>(k: K, v: Settings[K]) => setS((p) => ({ ...p, [k]: v }));

  const customError = sizeError(customW, customH);
  const targets: Target[] = selected
    .map((id): Target | null => {
      if (id === CUSTOM) return customError ? null : { id: "custom", label: msg("Custom"), width: Math.round(customW), height: Math.round(customH) };
      const p = SIZE_BY_ID.get(id);
      return p ? { id: p.id, label: p.label, width: p.width, height: p.height, preset: p } : null;
    })
    .filter((x): x is Target => x !== null);
  const current = targets.find((x) => x.id === active) ?? targets[0];

  // Draw the preview (scaled down) whenever anything changes.
  useEffect(() => {
    const c = canvasRef.current;
    if (!c || !img || !current) return;
    const d = fitWithin(current.width, current.height, PREVIEW_MAX);
    c.width = d.width;
    c.height = d.height;
    const ctx = c.getContext("2d");
    if (ctx) render(ctx, img, d.width, d.height, s);
  }, [img, current, s]);

  const toggle = (id: string) => {
    setResult("");
    if (selected.includes(id)) {
      if (selected.length === 1) return;
      const next = selected.filter((x) => x !== id);
      setSelected(next);
      if (active === id) setActive(next[0]);
      return;
    }
    setSelected([...selected, id]);
    setActive(id);
    const p = SIZE_BY_ID.get(id);
    if (p?.maxBytes) {
      setCap(true);
      setCapMb(p.maxBytes / 1024 / 1024);
    }
  };

  const open = async (files: File[]) => {
    try {
      const f = files[0];
      const next = await loadImage(f);
      setImg(next);
      setName(f.name);
      setError("");
      setResult("");
      setS((p) => ({ ...p, focusX: 0.5, focusY: 0.5, zoom: 1 }));
    } catch (e) {
      setError(e instanceof Error ? e.message : msg("This file couldn't be opened."));
    }
  };

  /** Encodes one target, honouring the size cap. */
  const encode = async (target: Target): Promise<{ blob: Blob; note: string }> => {
    if (!img) throw new Error(msg("Add a photo first."));
    const { canvas, ctx } = makeCanvas(target.width, target.height);
    if (format === "image/jpeg") {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, target.width, target.height);
    }
    render(ctx, img, target.width, target.height, s);
    const maxBytes = Math.round(capMb * 1024 * 1024);
    if (cap && format !== "image/png" && maxBytes > 0) {
      const r = await fitQuality(async (q) => (await canvasToBlob(canvas, format, q)).size, maxBytes, { max: quality / 100 });
      const blob = await canvasToBlob(canvas, format, r.quality);
      return { blob, note: r.fits ? t("quality {n}", { n: Math.round(r.quality * 100) }) : t("still over {size} at the lowest quality", { size: bytes(maxBytes) }) };
    }
    const blob = await canvasToBlob(canvas, format, quality / 100);
    const over = cap && maxBytes > 0 && blob.size > maxBytes ? ` ${t("(over {size}; PNG has no quality setting, try JPG)", { size: bytes(maxBytes) })}` : "";
    return { blob, note: format === "image/png" ? `${t("lossless")}${over}` : t("quality {n}", { n: quality }) };
  };

  const ext = RASTER_EXT[format];
  const download = async (list: Target[]) => {
    if (!img || !list.length) return;
    setBusy(true);
    try {
      if (list.length === 1) {
        const only = list[0];
        const { blob, note } = await encode(only);
        const file = exportName(name, only.id, only.width, only.height, ext);
        downloadFile(blob, file, format);
        setResult(`${file} · ${bytes(blob.size)} · ${note}`);
      } else {
        const { default: JSZip } = await import("jszip");
        const zip = new JSZip();
        let total = 0;
        for (const item of list) {
          const { blob } = await encode(item);
          total += blob.size;
          zip.file(exportName(name, item.id, item.width, item.height, ext), blob);
        }
        const out = await zip.generateAsync({ type: "blob" });
        downloadFile(out, `${exportName(name, "social", 0, 0, "zip").replace("-0x0", "")}`, "application/zip");
        setResult(t("{count} images · {size} before zipping", { count: list.length, size: bytes(total) }));
      }
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : msg("The image couldn't be exported."));
    } finally {
      setBusy(false);
    }
  };

  // Drag the photo inside the frame to move the focal point (cover mode).
  const onPointerDown = (e: React.PointerEvent) => {
    if (s.fit !== "cover" || !img) return;
    (e.target as Element).setPointerCapture?.(e.pointerId);
    drag.current = { x: e.clientX, y: e.clientY };
  };
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!drag.current || !img || !current) return;
    const box = e.currentTarget.getBoundingClientRect();
    const c = coverCrop(img.naturalWidth, img.naturalHeight, current.width, current.height, s.focusX, s.focusY, s.zoom);
    const dx = ((e.clientX - drag.current.x) / box.width) * (c.w / img.naturalWidth);
    const dy = ((e.clientY - drag.current.y) / box.height) * (c.h / img.naturalHeight);
    drag.current = { x: e.clientX, y: e.clientY };
    setS((p) => ({ ...p, focusX: Math.min(1, Math.max(0, p.focusX - dx)), focusY: Math.min(1, Math.max(0, p.focusY - dy)) }));
  };
  const onKey = (e: React.KeyboardEvent) => {
    if (s.fit !== "cover") return;
    const step = e.shiftKey ? 0.1 : 0.02;
    const moves: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    const m = moves[e.key];
    if (!m) return;
    e.preventDefault();
    setS((p) => ({ ...p, focusX: Math.min(1, Math.max(0, p.focusX + m[0])), focusY: Math.min(1, Math.max(0, p.focusY + m[1])) }));
  };

  const platformSizes = IMAGE_SIZES.filter((x) => x.platform === platform);
  const aiPlatform = current?.preset ? PLATFORM_NAMES[current.preset.platform] : "social media";

  return (
    <SplitTool
      wide
      controls={
        <>
          <div className="flex flex-wrap items-center gap-2">
            <AiAssist
              title={msg("AI alt text")}
              actions={[
                {
                  ...altTextAction({ hasImage: Boolean(img), image: () => (img ? imageForAi(img) : Promise.resolve([])), platform: aiPlatform }),
                  render: (r: { alt: string; long: string }) => (
                    <div className="space-y-2 text-[13px] text-ink">
                      <div className="flex items-start gap-2">
                        <p className="min-w-0 flex-1 leading-relaxed">{r.alt}</p>
                        <CopyButton text={r.alt} />
                      </div>
                      <p className="font-mono text-[10px] text-ink-muted">{t("{count} characters", { count: r.alt.length })}</p>
                      {r.long && (
                        <div className="flex items-start gap-2 border-t border-ink/10 pt-2">
                          <p className="min-w-0 flex-1 leading-relaxed text-ink-soft">{r.long}</p>
                          <CopyButton text={r.long} />
                        </div>
                      )}
                    </div>
                  ),
                },
              ]}
            />
            <span className="min-w-0 flex-1 text-[11px] leading-snug text-ink-muted">{t("Optional: alt text for your photo, written by your own AI provider.")}</span>
          </div>

          <div className="flex items-center gap-2">
            <div className="min-w-0 flex-1">
              <FileDropZone compact accept="image/png,image/jpeg,image/webp,image/gif,image/avif,image/bmp" title={name ? t("Replace {name}", { name }) : msg("Choose a photo")} onFiles={open} onRejected={() => setError(msg("Use a PNG, JPG, WebP, GIF, AVIF or BMP image."))} />
            </div>
            {img && (
              <button type="button" aria-label={t("Remove photo")} onClick={() => (setImg(null), setName(""), setResult(""))} className="rounded-md p-1.5 hover:bg-coral-soft">
                <X size={16} />
              </button>
            )}
          </div>

          <div className="space-y-2">
            <GroupLabel>{t("Sizes ({count} selected)", { count: selected.length })}</GroupLabel>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label={t("Platform")}>
              {SIZE_PLATFORMS.map((p) => (
                <Chip key={p} active={platform === p} onClick={() => setPlatform(p)}>
                  {t(PLATFORM_NAMES[p])}
                </Chip>
              ))}
            </div>
            <ul className="space-y-1" aria-label={t("{platform} sizes", { platform: t(PLATFORM_NAMES[platform as keyof typeof PLATFORM_NAMES]) })}>
              {platformSizes.map((p) => (
                <li key={p.id}>
                  <Checkbox id={`size-${p.id}`} label={`${t(p.label)} · ${p.width}×${p.height}`} checked={selected.includes(p.id)} onChange={() => toggle(p.id)} />
                </li>
              ))}
              <li>
                <Checkbox id="size-custom" label={msg("Custom size")} checked={selected.includes(CUSTOM)} onChange={() => toggle(CUSTOM)} />
              </li>
            </ul>
            {selected.includes(CUSTOM) && (
              <div className="grid grid-cols-2 gap-3">
                <Field label={msg("Width (px)")} htmlFor="rs-cw">
                  <NumberInput id="rs-cw" value={customW} min={16} max={8192} onChange={setCustomW} />
                </Field>
                <Field label={msg("Height (px)")} htmlFor="rs-ch">
                  <NumberInput id="rs-ch" value={customH} min={16} max={8192} onChange={setCustomH} />
                </Field>
                {customError && <p className="col-span-2 text-[11px] font-semibold text-coral">{t(customError)}</p>}
              </div>
            )}
          </div>

          <div className="space-y-3 border-t-2 border-ink/10 pt-3">
            <SegmentedControl
              label={msg("Fit")}
              size="sm"
              value={s.fit}
              onChange={(v) => set("fit", v)}
              options={[
                { value: "cover", label: msg("Fill and crop") },
                { value: "contain", label: msg("Fit whole photo") },
              ]}
            />
            {s.fit === "cover" ? (
              <>
                <Field label={msg("Zoom")} htmlFor="rs-zoom">
                  <RangeInput id="rs-zoom" min={1} max={4} step={0.05} value={s.zoom} onChange={(v) => set("zoom", v)} format={(v) => `${v.toFixed(2)}×`} />
                </Field>
                <div className="flex flex-wrap items-center gap-2">
                  <SmallButton onClick={() => setS((p) => ({ ...p, focusX: 0.5, focusY: 0.5, zoom: 1 }))}>
                    <RotateCcw size={12} aria-hidden="true" /> {t("Centre")}
                  </SmallButton>
                  <span className="text-[11px] text-ink-muted">{t("Drag the preview (or use arrow keys) to choose what stays in the frame.")}</span>
                </div>
              </>
            ) : (
              <>
                <SegmentedControl
                  label={msg("Background")}
                  size="sm"
                  value={s.backdrop}
                  onChange={(v) => set("backdrop", v)}
                  options={[
                    { value: "blur", label: msg("Blurred photo") },
                    { value: "color", label: msg("Solid colour") },
                  ]}
                />
                {s.backdrop === "color" && <ColorField id="rs-bg" label={msg("Background colour")} value={s.bg} onChange={(v) => set("bg", v)} />}
                <Field label={msg("Padding")} htmlFor="rs-pad">
                  <RangeInput id="rs-pad" min={0} max={0.3} step={0.01} value={s.padding} onChange={(v) => set("padding", v)} format={(v) => `${Math.round(v * 100)}%`} />
                </Field>
              </>
            )}
          </div>

          <div className="space-y-3 border-t-2 border-ink/10 pt-3">
            <div className="grid grid-cols-2 gap-3">
              <Field label={msg("Format")} htmlFor="rs-format">
                <Select<RasterType>
                  id="rs-format"
                  value={format}
                  onChange={setFormat}
                  options={[
                    { value: "image/jpeg", label: "JPG" },
                    { value: "image/png", label: "PNG" },
                    ...(webp ? [{ value: "image/webp" as const, label: "WebP" }] : []),
                  ]}
                />
              </Field>
              {format !== "image/png" && (
                <Field label={msg("Quality")} htmlFor="rs-q">
                  <RangeInput id="rs-q" min={40} max={100} value={quality} onChange={setQuality} format={(v) => `${v}`} />
                </Field>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Checkbox id="rs-cap" label={msg("Keep each file under")} checked={cap} onChange={setCap} />
              <NumberInput id="rs-cap-mb" value={capMb} min={0.05} max={50} step={0.1} onChange={setCapMb} suffix="MB" disabled={!cap} />
            </div>
            <p className="text-[11px] leading-snug text-ink-muted">
              {t("Every export is re-encoded from a canvas, so EXIF data such as GPS location, camera model and dates is removed.")}
            </p>
          </div>
        </>
      }
    >
      <Panel
        title={current ? `${t("Preview · {name}", { name: t(current.label) })} · ${current.width}×${current.height} · ${ratioLabel(current.width, current.height)}` : msg("Preview")}
        bodyClassName="space-y-2 bg-cream p-2"
        actions={
          current?.preset?.round || current?.preset?.safe ? (
            <>
              {current?.preset?.safe && <Checkbox id="rs-safe" label={msg("Safe area")} checked={showSafe} onChange={setShowSafe} />}
              {current?.preset?.round && <Checkbox id="rs-round" label={msg("Circle")} checked={showRound} onChange={setShowRound} />}
            </>
          ) : undefined
        }
      >
        {targets.length > 1 && (
          <div className="flex flex-wrap gap-1.5" role="group" aria-label={t("Previewed size")}>
            {targets.map((item) => (
              <Chip key={item.id} active={current?.id === item.id} onClick={() => setActive(item.id)}>
                {t(item.label)}
              </Chip>
            ))}
          </div>
        )}
        {img && current ? (
          <div className="flex justify-center">
            <div
              className="relative touch-none select-none outline-none focus-visible:ring-2 focus-visible:ring-violet"
              style={{ aspectRatio: `${current.width} / ${current.height}`, width: `min(100%, calc(52dvh * ${(current.width / current.height).toFixed(4)}))`, cursor: s.fit === "cover" ? "grab" : "default" }}
              tabIndex={0}
              role="img"
              aria-label={`${t("Preview of {name} at {width} by {height} pixels.", { name, width: current.width, height: current.height })} ${s.fit === "cover" ? t("Drag or use the arrow keys to move the crop.") : ""}`}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={() => (drag.current = null)}
              onPointerCancel={() => (drag.current = null)}
              onKeyDown={onKey}
            >
              <canvas ref={canvasRef} className="kp-checker block h-full w-full rounded-md border-2 border-ink" />
              <GuideOverlay width={current.width} height={current.height} preset={current.preset} showSafe={showSafe} showRound={showRound} />
            </div>
          </div>
        ) : (
          <div className="flex min-h-[240px] items-center justify-center rounded-md border-2 border-dashed border-ink/30 p-6 text-center text-sm text-ink-muted">
            {current ? t("Choose a photo to see it at this size.") : t("Pick at least one valid size.")}
          </div>
        )}
        {current?.preset && (
          <p className="text-[11px] leading-snug text-ink-soft">
            {t(current.preset.use)} {current.preset.safeNote ? t(current.preset.safeNote) : ""} {current.preset.note ? t(current.preset.note) : ""}
          </p>
        )}
      </Panel>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          disabled={!img || !current || busy}
          onClick={() => current && download([current])}
          className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-violet px-4 py-2 text-sm font-bold text-white shadow-chunky-sm hover:bg-violet-deep disabled:cursor-not-allowed disabled:opacity-45"
        >
          {busy ? <Loader2 size={14} className="animate-spin" aria-hidden="true" /> : <Download size={14} aria-hidden="true" />}
          {t("Download {format}", { format: ext.toUpperCase() })}
        </button>
        {targets.length > 1 && (
          <button
            type="button"
            disabled={!img || busy}
            onClick={() => download(targets)}
            className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-white px-4 py-2 text-sm font-bold text-ink shadow-chunky-sm hover:bg-butter-soft disabled:cursor-not-allowed disabled:opacity-45"
          >
            <Download size={14} aria-hidden="true" /> {t("All {count} sizes (ZIP)", { count: targets.length })}
          </button>
        )}
        <span className="text-[11px] text-ink-muted" aria-live="polite">
          {result || t("Sizes as recommended at the time of writing (checked {date}).", { date: t(DATA_CHECKED) })}
        </span>
      </div>
      <ErrorText>{error}</ErrorText>
    </SplitTool>
  );
}
