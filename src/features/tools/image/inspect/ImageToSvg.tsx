"use client";

import { useEffect, useMemo, useState } from "react";
import { Loader2, X } from "lucide-react";
import { FileDropZone } from "@/features/tools/core/FileDropZone";
import { Checkbox, Field, Notice, RangeInput, Select } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { CopyButton, DownloadButton, Panel, StatGrid } from "@/features/tools/kit/ui";
import { bytes, num } from "@/features/tools/kit/format";
import { SplitTool } from "../../design/design-ui";
import { RASTER_ACCEPT, drawScaled, loadImage, type LoadedImage } from "../shared/image-io";
import {
  PRESET_LABELS,
  cornerColor,
  nearestPaletteColor,
  presetSettings,
  thresholdLineArt,
  traceSize,
  traceToSvg,
  tracerOptions,
  type TraceData,
  type TracePreset,
  type TraceSettings,
} from "./trace-core";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import { errorText } from "../shared/user-error";

type Loaded = LoadedImage & { url: string };
type Output = { key: unknown; bg: string | null; svg: string; url: string; paths: number; colors: string[]; ms: number; traceW: number; traceH: number; scaled: boolean };

const SIZES = ["500", "1000", "1500", "2000"] as const;
const LARGE_SVG = 1024 * 1024;

/** Vectorise a raster image to SVG with imagetracerjs. `format` tunes the defaults for the PNG/JPG pages. */
export default function ImageToSvg({ format }: { format?: "png" | "jpg" }) {
  const t = useT();
  const initial = (): TraceSettings => (format === "jpg" ? { ...presetSettings("logo"), smoothing: 1, speckle: 12 } : presetSettings("logo"));
  const [img, setImg] = useState<Loaded | null>(null);
  const [s, setS] = useState<TraceSettings>(initial);
  const [maxSide, setMaxSide] = useState<(typeof SIZES)[number]>("1000");
  const [closeGaps, setCloseGaps] = useState(true);
  const [dropBg, setDropBg] = useState(false);
  const [view, setView] = useState<"svg" | "original">("svg");
  const [error, setError] = useState("");
  /** Errors from tracing, tied to the inputs they came from. */
  const [traceError, setTraceError] = useState<{ key: unknown; message: string } | null>(null);
  const [out, setOut] = useState<Output | null>(null);
  /** Changes whenever anything that affects the trace changes. */
  const key = useMemo(() => ({ img, s, maxSide, closeGaps, dropBg }), [img, s, maxSide, closeGaps, dropBg]);
  const set = <K extends keyof TraceSettings>(k: K, v: TraceSettings[K]) => setS((p) => ({ ...p, [k]: v }));

  useEffect(
    () => () => {
      if (img) {
        URL.revokeObjectURL(img.url);
        img.bitmap.close();
      }
    },
    [img]
  );
  useEffect(() => () => void (out && URL.revokeObjectURL(out.url)), [out]);

  async function open(file: File) {
    setError("");
    try {
      const loaded = await loadImage(file);
      setOut(null);
      setImg({ ...loaded, url: URL.createObjectURL(file) });
    } catch (err) {
      setError(err instanceof Error ? errorText(err, t) : String(err));
    }
  }

  // Trace shortly after the image or any setting changes.
  useEffect(() => {
    if (!img) return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const { default: ImageTracer } = await import("imagetracerjs");
        if (cancelled) return;
        const size = traceSize(img.width, img.height, Number(maxSide));
        const canvas = drawScaled(img.bitmap, size.width, size.height);
        const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
        const data = ctx.getImageData(0, 0, size.width, size.height);
        if (s.preset === "lineart") thresholdLineArt(data.data, s.threshold);
        const bg = cornerColor(data.data, size.width, size.height);
        const start = performance.now();
        const td = ImageTracer.imagedataToTracedata({ width: data.width, height: data.height, data: data.data }, tracerOptions(s)) as TraceData;
        const dropColor = dropBg && bg ? nearestPaletteColor(td.palette, bg) : null;
        const r = traceToSvg(td, { width: img.width, height: img.height, places: s.preset === "detailed" ? 2 : 1, closeGaps, dropColor });
        const ms = performance.now() - start;
        canvas.width = canvas.height = 0;
        if (cancelled) return;
        const url = URL.createObjectURL(new Blob([r.svg], { type: "image/svg+xml" }));
        setOut({ key, bg, svg: r.svg, url, paths: r.paths, colors: r.colors, ms, traceW: size.width, traceH: size.height, scaled: size.scaled });
      } catch (err) {
        if (!cancelled) setTraceError({ key, message: t("Tracing failed: {reason}. Try a smaller trace size or fewer colours.", { reason: err instanceof Error ? err.message : String(err) }) });
      }
    }, 250);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [key, img, s, maxSide, closeGaps, dropBg, t]);

  const failed = traceError?.key === key ? traceError.message : "";
  const busy = !!img && out?.key !== key && !failed;

  const svgBytes = out ? new Blob([out.svg]).size : 0;
  const base = img ? img.file.name.replace(/\.[^.]+$/, "") || "image" : "image";

  return (
    <SplitTool
      wide
      title={t("Image and tracing options")}
      controls={
        <>
          {img ? (
            <div className="flex items-center gap-2 rounded-lg border-2 border-ink bg-cream px-2 py-1.5">
              {/* eslint-disable-next-line @next/next/no-img-element -- local object URL preview */}
              <img src={img.url} alt="" className="kp-checker h-10 w-10 shrink-0 rounded border border-ink/30 object-contain" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-bold text-ink">{img.file.name}</p>
                <p className="text-[11px] text-ink-muted">
                  {img.width} × {img.height} px · {bytes(img.file.size)}
                </p>
              </div>
              <button type="button" aria-label={t("Remove image")} onClick={() => (setImg(null), setOut(null))} className="rounded-md p-1 hover:bg-coral-soft">
                <X size={14} />
              </button>
            </div>
          ) : (
            <FileDropZone
              accept={RASTER_ACCEPT}
              title={format === "jpg" ? msg("Drop a JPG to vectorise") : format === "png" ? msg("Drop a PNG to vectorise") : msg("Drop an image to vectorise")}
              subtitle={msg("Logos, icons, signatures and drawings trace best")}
              formatsLabel={msg("PNG · JPG · WebP · GIF · BMP · Traced on your device")}
              onFiles={(f) => f[0] && void open(f[0])}
              onRejected={() => setError(t("Use a PNG, JPG, WebP, AVIF, GIF or BMP image. SVG files are already vectors."))}
            />
          )}

          <SegmentedControl<TracePreset>
            label={msg("Preset")}
            size="sm"
            value={s.preset}
            onChange={(p) => setS(presetSettings(p))}
            options={(Object.keys(PRESET_LABELS) as TracePreset[]).map((p) => ({ value: p, label: PRESET_LABELS[p] }))}
          />

          {s.preset === "lineart" ? (
            <Field label={msg("Ink threshold")} htmlFor="svg-threshold" hint={msg("Pixels darker than this become black, the rest white. Raise it if thin lines break up.")}>
              <RangeInput id="svg-threshold" min={20} max={235} value={s.threshold} onChange={(v) => set("threshold", v)} />
            </Field>
          ) : (
            <Field label={msg("Colours")} htmlFor="svg-colors" hint={msg("Fewer colours give a smaller, cleaner SVG.")}>
              <RangeInput id="svg-colors" min={2} max={64} value={s.colors} onChange={(v) => set("colors", v)} />
            </Field>
          )}
          <Field label={msg("Smoothing")} htmlFor="svg-smooth" hint={msg("Blurs noise and JPEG blocks before tracing.")}>
            <RangeInput id="svg-smooth" min={0} max={5} value={s.smoothing} onChange={(v) => set("smoothing", v)} />
          </Field>
          <Field label={msg("Ignore specks under")} htmlFor="svg-speckle" hint={msg("Outlines shorter than this many pixels are dropped.")}>
            <RangeInput id="svg-speckle" min={0} max={40} value={s.speckle} onChange={(v) => set("speckle", v)} format={(v) => `${v} px`} />
          </Field>
          <SegmentedControl<TraceSettings["corners"]>
            label={msg("Corners")}
            size="sm"
            value={s.corners}
            onChange={(v) => set("corners", v)}
            options={[
              { value: "sharp", label: msg("Keep sharp") },
              { value: "round", label: msg("Smooth curves") },
            ]}
          />
          <Field label={msg("Trace at (longest side)")} htmlFor="svg-size" hint={msg("Larger is more detailed but slower. The SVG keeps the original width and height.")}>
            <Select id="svg-size" value={maxSide} onChange={setMaxSide} options={SIZES.map((v) => ({ value: v, label: `${v} px` }))} />
          </Field>
          <div className="flex flex-col gap-1">
            <Checkbox id="svg-gaps" label={msg("Close hairline gaps between shapes")} checked={closeGaps} onChange={setCloseGaps} />
            <Checkbox id="svg-bg" label={msg("Remove background colour")} checked={dropBg} onChange={setDropBg} />
          </div>
          {dropBg && out && !out.bg && <p className="text-[11px] text-ink-muted">{t("The corners have different colours, so no single background colour was found to remove.")}</p>}
        </>
      }
    >
      {(error || failed) && <Notice tone="error">{error || failed}</Notice>}
      {out && (
        <StatGrid
          columns={4}
          items={[
            { label: msg("SVG size"), value: bytes(svgBytes), copy: false },
            { label: msg("Paths"), value: num(out.paths, 0), copy: false },
            { label: msg("Colours"), value: num(out.colors.length, 0), copy: false },
            { label: msg("Traced at"), value: `${out.traceW} × ${out.traceH}`, hint: `${num(out.ms / 1000, 1)} s`, copy: false },
          ]}
        />
      )}
      {out && svgBytes > LARGE_SVG && (
        <Notice tone="warning">
          {t("This SVG is {size}, large for a vector file. Photos and gradients trace into thousands of shapes; fewer colours, more smoothing or a bigger speck filter make it smaller. For photos, a compressed JPG or WebP is usually the better choice.", { size: bytes(svgBytes) })}
        </Notice>
      )}
      <Panel
        title={busy ? msg("Tracing…") : msg("Preview")}
        bodyClassName="space-y-2"
        actions={
          out ? (
            <>
              <CopyButton text={out.svg} label={msg("Copy SVG")} />
              <DownloadButton data={out.svg} fileName={`${base}.svg`} mime="image/svg+xml" label=".svg" primary />
            </>
          ) : undefined
        }
      >
        {!img ? (
          <p className="py-12 text-center text-sm text-ink-muted">{t("Add a PNG or JPG. Flat graphics such as logos, icons and line drawings give clean, small SVGs; photos become posterised and large.")}</p>
        ) : (
          <>
            <SegmentedControl<"svg" | "original">
              size="sm"
              value={view}
              onChange={setView}
              label={msg("Show")}
              options={[
                { value: "svg", label: "SVG" },
                { value: "original", label: msg("Original") },
              ]}
            />
            <div className="kp-checker relative flex min-h-[240px] items-center justify-center overflow-hidden rounded-lg border-2 border-ink">
              {/* eslint-disable-next-line @next/next/no-img-element -- local object URL preview */}
              <img
                src={view === "svg" && out ? out.url : img.url}
                alt={view === "svg" ? t("Traced SVG preview") : t("Original image")}
                className="block max-h-[min(54vh,520px)] w-auto max-w-full object-contain"
              />
              {busy && (
                <span className="absolute right-2 top-2 inline-flex items-center gap-1 rounded bg-ink px-2 py-1 text-[11px] font-bold text-white">
                  <Loader2 size={12} className="animate-spin" aria-hidden="true" /> {t("Tracing")}
                </span>
              )}
            </div>
            {out && (
              <div className="flex flex-wrap items-center gap-1" aria-label={t("Colours in the SVG")}>
                {out.colors.slice(0, 64).map((c) => (
                  <span key={c} title={c} className="h-4 w-4 rounded-sm border border-ink" style={{ background: c }} />
                ))}
              </div>
            )}
            {out?.scaled && <p className="text-[11px] text-ink-muted">{t("Traced at {traceWidth} × {traceHeight} px and scaled up to {width} × {height} in the SVG. Choose a larger trace size for finer detail.", { traceWidth: String(out.traceW), traceHeight: String(out.traceH), width: String(img.width), height: String(img.height) })}</p>}
          </>
        )}
      </Panel>
    </SplitTool>
  );
}
