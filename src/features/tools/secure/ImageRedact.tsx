"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Loader2, Maximize2, Minimize2, Trash2, Undo2 } from "lucide-react";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { FileDropZone } from "@/features/tools/core/FileDropZone";
import { Field, Notice, RangeInput, SecondaryButton } from "@/features/tools/core/ui";
import { Panel, downloadFile } from "@/features/tools/kit/ui";
import { bytes as fmtBytes, num } from "@/features/tools/kit/format";
import { cn } from "@/lib/utils";
import { blackBox, blockSize, nudge, pixelate, rectFromPoints, redactedName, type Rect, type RedactStyle, type Region } from "./image-redact";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const STYLES: { value: RedactStyle; label: string }[] = [
  { value: "box", label: msg("Black box") },
  { value: "pixelate", label: msg("Pixelate") },
  { value: "blur", label: msg("Blur") },
];
const MAX_PIXELS = 50_000_000;

type Source = { file: File; image: CanvasImageSource; width: number; height: number };

async function decode(file: File): Promise<Source> {
  try {
    const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
    return { file, image: bmp, width: bmp.width, height: bmp.height };
  } catch {
    const url = URL.createObjectURL(file);
    try {
      const img = new Image();
      img.src = url;
      await img.decode();
      return { file, image: img, width: img.naturalWidth, height: img.naturalHeight };
    } catch {
      throw new Error(msg("This image couldn't be opened. Use a JPEG, PNG, WebP or GIF your browser can display."));
    } finally {
      URL.revokeObjectURL(url);
    }
  }
}

/** Blur by sampling the region down to a few pixels and scaling it back up smoothly. */
function blurRegion(ctx: CanvasRenderingContext2D, r: Rect) {
  // Few samples per region: a 100 px tall box keeps only 4 rows of information.
  const f = blockSize(r);
  const sw = Math.max(1, Math.round(r.w / f));
  const sh = Math.max(1, Math.round(r.h / f));
  const tmp = document.createElement("canvas");
  tmp.width = sw;
  tmp.height = sh;
  const t = tmp.getContext("2d")!;
  t.imageSmoothingEnabled = true;
  t.imageSmoothingQuality = "high";
  t.drawImage(ctx.canvas, r.x, r.y, r.w, r.h, 0, 0, sw, sh);
  // Replace, don't composite: semi-transparent pixels must not let the original show through.
  ctx.clearRect(r.x, r.y, r.w, r.h);
  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(tmp, 0, 0, sw, sh, r.x, r.y, r.w, r.h);
  ctx.restore();
}

function render(canvas: HTMLCanvasElement, src: Source, regions: Region[]) {
  canvas.width = src.width;
  canvas.height = src.height;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  ctx.clearRect(0, 0, src.width, src.height);
  ctx.drawImage(src.image, 0, 0, src.width, src.height);
  for (const r of regions) {
    if (r.w < 1 || r.h < 1) continue;
    if (r.style === "blur") {
      blurRegion(ctx, r);
    } else {
      const data = ctx.getImageData(r.x, r.y, r.w, r.h);
      const local = { x: 0, y: 0, w: r.w, h: r.h };
      if (r.style === "box") blackBox(data.data, r.w, r.h, local);
      else pixelate(data.data, r.w, r.h, local, blockSize(r));
      ctx.putImageData(data, r.x, r.y);
    }
  }
}

export default function ImageRedact() {
  const t = useT();
  const [src, setSrc] = useState<Source | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [regions, setRegions] = useState<Region[]>([]);
  const [history, setHistory] = useState<Region[][]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [style, setStyle] = useState<RedactStyle>("box");
  const [format, setFormat] = useState<"png" | "jpg">("png");
  const [quality, setQuality] = useState(92);
  const [fit, setFit] = useState(true);
  const [draft, setDraft] = useState<{ kind: "draw" | "move"; id?: number; r: Rect } | null>(null);
  const [exporting, setExporting] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ kind: "draw" | "move"; ax: number; ay: number; id?: number; start?: Region } | null>(null);
  const nextId = useRef(1);

  useEffect(() => {
    if (src && canvasRef.current) render(canvasRef.current, src, regions);
  }, [src, regions]);

  const open = async (file: File) => {
    setLoading(true);
    setError(null);
    try {
      const s = await decode(file);
      if (s.width * s.height > MAX_PIXELS) throw new Error(t("This image is {size} megapixels, more than a browser canvas can safely hold. Resize it below 50 megapixels first.", { size: num((s.width * s.height) / 1e6, 0) }));
      setSrc(s);
      setRegions([]);
      setHistory([]);
      setSelected(null);
      setFormat(file.type === "image/jpeg" ? "jpg" : "png");
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  };

  const commit = useCallback(
    (next: Region[]) => {
      setHistory((h) => [...h.slice(-49), regions]);
      setRegions(next);
    },
    [regions]
  );

  const undo = useCallback(() => {
    if (!history.length) return;
    setRegions(history[history.length - 1]);
    setHistory(history.slice(0, -1));
  }, [history]);

  /** Pointer position in image pixels. */
  const toImage = (e: React.PointerEvent) => {
    const box = overlayRef.current!.getBoundingClientRect();
    return { x: ((e.clientX - box.left) / box.width) * src!.width, y: ((e.clientY - box.top) / box.height) * src!.height };
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!src || e.button > 0) return;
    const p = toImage(e);
    const hitId = (e.target as HTMLElement).dataset.regionId;
    overlayRef.current!.setPointerCapture(e.pointerId);
    if (hitId) {
      const r = regions.find((x) => x.id === Number(hitId));
      if (r) {
        setSelected(r.id);
        drag.current = { kind: "move", ax: p.x, ay: p.y, id: r.id, start: r };
        return;
      }
    }
    setSelected(null);
    drag.current = { kind: "draw", ax: p.x, ay: p.y };
    setDraft({ kind: "draw", r: { x: p.x, y: p.y, w: 0, h: 0 } });
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || !src) return;
    const p = toImage(e);
    if (d.kind === "draw") setDraft({ kind: "draw", r: rectFromPoints(d.ax, d.ay, p.x, p.y, src.width, src.height) });
    else if (d.start) {
      const s = d.start;
      const x = Math.round(Math.max(0, Math.min(src.width - s.w, s.x + p.x - d.ax)));
      const y = Math.round(Math.max(0, Math.min(src.height - s.h, s.y + p.y - d.ay)));
      setDraft({ kind: "move", id: d.id, r: { x, y, w: s.w, h: s.h } });
    }
  };

  const onPointerUp = () => {
    const d = drag.current;
    drag.current = null;
    if (!d || !src) return;
    const r = draft?.r;
    setDraft(null);
    if (!r) return;
    if (d.kind === "draw") {
      if (r.w < 4 || r.h < 4) return;
      const id = nextId.current++;
      commit([...regions, { id, ...r, style }]);
      setSelected(id);
    } else if (d.start && (r.x !== d.start.x || r.y !== d.start.y)) {
      commit(regions.map((x) => (x.id === d.id ? { ...x, x: r.x, y: r.y } : x)));
    }
  };

  const onRegionKey = (e: React.KeyboardEvent, r: Region) => {
    if (!src) return;
    if (e.key === "Delete" || e.key === "Backspace") {
      e.preventDefault();
      commit(regions.filter((x) => x.id !== r.id));
      setSelected(null);
      return;
    }
    const step = Math.max(1, Math.round(Math.max(src.width, src.height) / 200)) * (e.shiftKey ? 5 : 1);
    const next = nudge(r, e.key, step, e.altKey, src.width, src.height);
    if (next) {
      e.preventDefault();
      commit(regions.map((x) => (x.id === r.id ? { ...x, ...next } : x)));
    }
  };

  const addCentred = () => {
    if (!src) return;
    const w = Math.round(src.width / 4);
    const h = Math.round(src.height / 8);
    const id = nextId.current++;
    commit([...regions, { id, x: Math.round((src.width - w) / 2), y: Math.round((src.height - h) / 2), w, h, style }]);
    setSelected(id);
  };

  const exportImage = async () => {
    const canvas = canvasRef.current;
    if (!canvas || !src) return;
    setExporting(true);
    try {
      let out = canvas;
      if (format === "jpg") {
        // JPEG has no transparency: flatten onto white.
        out = document.createElement("canvas");
        out.width = canvas.width;
        out.height = canvas.height;
        const c = out.getContext("2d")!;
        c.fillStyle = "#fff";
        c.fillRect(0, 0, out.width, out.height);
        c.drawImage(canvas, 0, 0);
      }
      const blob = await new Promise<Blob | null>((res) => out.toBlob(res, format === "jpg" ? "image/jpeg" : "image/png", quality / 100));
      if (!blob) throw new Error(msg("Your browser couldn't encode the image. Try PNG, or a smaller image."));
      downloadFile(blob, redactedName(src.file.name, format));
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setExporting(false);
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z" && !e.shiftKey) {
        const el = e.target as HTMLElement | null;
        if (el && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)) return;
        e.preventDefault();
        undo();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [undo]);

  if (!src) {
    return (
      <div className="w-full space-y-3 text-left">
        <FileDropZone accept="image/png,image/jpeg,image/webp,image/gif,image/bmp,image/avif" onFiles={(f) => void open(f[0])} title={msg("Choose an image")} formatsLabel={msg("PNG · JPEG · WebP · edited on this device")} disabled={loading} />
        {loading && (
          <p className="flex items-center gap-2 text-sm text-ink-soft">
            <Loader2 size={15} className="animate-spin" /> {t("Opening…")}
          </p>
        )}
        {error && <Notice tone="error">{t(error)}</Notice>}
        <Notice>{t("The image is edited in your browser and never uploaded.")}</Notice>
      </div>
    );
  }

  const shown = draft?.kind === "move" ? regions.map((r) => (r.id === draft.id ? { ...r, ...draft.r } : r)) : regions;
  const pct = (v: number, total: number) => `${(v / total) * 100}%`;
  const sel = regions.find((r) => r.id === selected) ?? null;

  return (
    <div className="grid w-full gap-4 text-left lg:grid-cols-[minmax(0,1fr)_280px]">
      <Panel
        title={src.file.name}
        bodyClassName="p-2"
        actions={
          <>
            <button type="button" onClick={undo} disabled={!history.length} aria-label={t("Undo")} title={t("Undo (Ctrl/Cmd+Z)")} className="rounded-md p-1.5 text-ink hover:bg-butter-soft disabled:opacity-30">
              <Undo2 size={15} />
            </button>
            <button type="button" onClick={() => setFit((f) => !f)} aria-label={fit ? t("Show actual size") : t("Fit to screen")} title={fit ? t("Actual size") : t("Fit to screen")} className="rounded-md p-1.5 text-ink hover:bg-butter-soft">
              {fit ? <Maximize2 size={15} /> : <Minimize2 size={15} />}
            </button>
          </>
        }
      >
        <div className={cn("kp-scroll kp-checker flex max-h-[min(62vh,640px)] min-h-[200px] rounded-lg", fit ? "overflow-hidden" : "overflow-auto")}>
          <div
            className="relative m-auto shrink-0"
            style={
              fit
                ? { aspectRatio: `${src.width} / ${src.height}`, width: `min(100%, calc(min(60vh, 620px) * ${src.width / src.height}))` }
                : { width: src.width, height: src.height }
            }
          >
            <canvas
              ref={canvasRef}
              className="absolute inset-0 block h-full w-full"
              aria-label={t("Image with redactions")}
              role="img"
            />
            <div
              ref={overlayRef}
              className="absolute inset-0 cursor-crosshair touch-none select-none"
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={() => {
                drag.current = null;
                setDraft(null);
              }}
            >
              {shown.map((r, i) => (
                <div
                  key={r.id}
                  data-region-id={r.id}
                  tabIndex={0}
                  role="button"
                  aria-label={t("Region {number}, {style}. Arrow keys move, Alt plus arrows resize, Delete removes.", { number: i + 1, style: t(STYLES.find((s) => s.value === r.style)!.label) })}
                  onFocus={() => setSelected(r.id)}
                  onKeyDown={(e) => onRegionKey(e, r)}
                  className={cn(
                    "absolute cursor-move border-2 border-dashed outline-none",
                    r.id === selected ? "border-violet ring-2 ring-violet/40" : "border-white/90 mix-blend-difference"
                  )}
                  style={{ left: pct(r.x, src.width), top: pct(r.y, src.height), width: pct(r.w, src.width), height: pct(r.h, src.height) }}
                />
              ))}
              {draft?.kind === "draw" && (
                <div
                  className="pointer-events-none absolute border-2 border-violet bg-violet/20"
                  style={{ left: pct(draft.r.x, src.width), top: pct(draft.r.y, src.height), width: pct(draft.r.w, src.width), height: pct(draft.r.h, src.height) }}
                />
              )}
            </div>
          </div>
        </div>
        <p className="mt-2 font-mono text-[11px] uppercase tracking-wider text-ink-muted">
          {t("Drag on the image to cover an area")} · {src.width} × {src.height} px · {fmtBytes(src.file.size)}
        </p>
      </Panel>

      <div className="min-w-0 space-y-3">
        <div className="space-y-3 rounded-xl border-2 border-ink bg-white p-3 shadow-chunky-sm">
          <SegmentedControl label={msg("Style for new areas")} size="sm" value={style} onChange={setStyle} options={STYLES} />
          <div className="flex flex-wrap gap-2">
            <SecondaryButton onClick={addCentred}>{t("Add area")}</SecondaryButton>
            <SecondaryButton onClick={() => commit(regions.map((r) => ({ ...r, style })))} disabled={!regions.length}>
              {t("Apply style to all")}
            </SecondaryButton>
          </div>
          {style !== "box" && <p className="text-[11px] text-ink-muted">{t("Black box is the safest choice for text. Blur and pixelation use coarse blocks, but small text can sometimes still be guessed.")}</p>}
        </div>

        <Panel title={t("Areas · {count}", { count: regions.length })} bodyClassName="p-0" actions={regions.length ? <SecondaryButton onClick={() => commit([])}>{t("Clear")}</SecondaryButton> : undefined}>
          {regions.length ? (
            <ul className="kp-scroll max-h-[22vh] divide-y-2 divide-ink/10 overflow-auto">
              {regions.map((r, i) => (
                <li key={r.id} className={cn("flex items-center gap-2 px-3 py-1.5", r.id === selected && "bg-lilac-soft")}>
                  <button type="button" onClick={() => setSelected(r.id)} className="min-w-0 flex-1 truncate text-left text-xs font-semibold text-ink">
                    {i + 1}. {r.w} × {r.h}
                  </button>
                  <label htmlFor={`rs-${r.id}`} className="sr-only">
                    {t("Style of area {number}", { number: i + 1 })}
                  </label>
                  <select
                    id={`rs-${r.id}`}
                    value={r.style}
                    onChange={(e) => commit(regions.map((x) => (x.id === r.id ? { ...x, style: e.target.value as RedactStyle } : x)))}
                    className="rounded-md border-2 border-ink bg-white px-1 py-0.5 text-xs"
                  >
                    {STYLES.map((s) => (
                      <option key={s.value} value={s.value}>
                        {t(s.label)}
                      </option>
                    ))}
                  </select>
                  <button type="button" aria-label={t("Delete area {number}", { number: i + 1 })} onClick={() => commit(regions.filter((x) => x.id !== r.id))} className="rounded-md p-1 text-ink hover:bg-coral-soft">
                    <Trash2 size={14} />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="p-3 text-xs text-ink-soft">{t("No areas yet. Drag over names, faces, numbers or addresses to hide them.")}</p>
          )}
          {sel && <p className="border-t-2 border-ink/10 px-3 py-1.5 text-[11px] text-ink-muted">{t("Selected: arrows move, Alt+arrows resize, Shift for bigger steps, Delete removes.")}</p>}
        </Panel>

        <div className="space-y-3 rounded-xl border-2 border-ink bg-white p-3 shadow-chunky-sm">
          <SegmentedControl
            label={msg("Save as")}
            size="sm"
            value={format}
            onChange={setFormat}
            options={[
              { value: "png", label: "PNG" },
              { value: "jpg", label: "JPG" },
            ]}
          />
          {format === "jpg" && (
            <Field label={msg("JPG quality")} htmlFor="ir-q">
              <RangeInput id="ir-q" min={50} max={100} value={quality} onChange={setQuality} format={(v) => `${v}%`} />
            </Field>
          )}
          <button
            type="button"
            onClick={exportImage}
            disabled={exporting || !regions.length}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border-2 border-ink bg-violet px-4 py-2.5 font-display text-sm font-bold text-white shadow-chunky-sm transition-transform hover:-translate-x-px hover:-translate-y-px active:translate-x-0.5 active:translate-y-0.5 active:shadow-none disabled:cursor-not-allowed disabled:opacity-45"
          >
            {exporting && <Loader2 size={15} className="animate-spin" />} {t("Download redacted image")}
          </button>
          <p className="text-[11px] text-ink-muted">{t("The saved image is newly encoded from the edited pixels, so EXIF, GPS and other metadata are not carried over.")}</p>
          <SecondaryButton
            onClick={() => {
              setSrc(null);
              setRegions([]);
              setHistory([]);
            }}
          >
            {t("Open another image")}
          </SecondaryButton>
        </div>
        {error && <Notice tone="error">{t(error)}</Notice>}
      </div>
    </div>
  );
}
