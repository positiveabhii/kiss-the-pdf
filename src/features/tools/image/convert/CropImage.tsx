"use client";

import { useEffect, useRef, useState } from "react";
import { Download, Loader2, RotateCcw, X } from "lucide-react";
import { Field, Notice, NumberInput } from "@/features/tools/core/ui";
import { FileDropZone } from "@/features/tools/core/FileDropZone";
import { Chip, Panel, downloadFile } from "@/features/tools/kit/ui";
import { bytes } from "@/features/tools/kit/format";
import { ACCEPT, outputFormat } from "../compress/compress-core";
import { canEncodeWebp, loadImage, type LoadedImage } from "../shared/image-io";
import { cropped, encode } from "./convert-browser";
import { CROP_RATIOS, applyRatio, clampRect, dragHandle, extFor, initialCrop, moveRect, outName, type Handle, type Rect } from "./convert-core";
import { OutputControls, type OutputSettings } from "./output-ui";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import { errorText } from "../shared/user-error";

const HANDLES: { h: Handle; cls: string; cursor: string }[] = [
  { h: "nw", cls: "-left-1.5 -top-1.5", cursor: "nwse-resize" },
  { h: "n", cls: "left-1/2 -top-1.5 -translate-x-1/2", cursor: "ns-resize" },
  { h: "ne", cls: "-right-1.5 -top-1.5", cursor: "nesw-resize" },
  { h: "e", cls: "-right-1.5 top-1/2 -translate-y-1/2", cursor: "ew-resize" },
  { h: "se", cls: "-bottom-1.5 -right-1.5", cursor: "nwse-resize" },
  { h: "s", cls: "-bottom-1.5 left-1/2 -translate-x-1/2", cursor: "ns-resize" },
  { h: "sw", cls: "-bottom-1.5 -left-1.5", cursor: "nesw-resize" },
  { h: "w", cls: "-left-1.5 top-1/2 -translate-y-1/2", cursor: "ew-resize" },
];

type Drag = { kind: "move" | Handle; x: number; y: number; start: Rect; k: number };

/** Crop one image with a draggable box, aspect presets, exact pixel inputs and keyboard nudging. */
export default function CropImage({ ratio: initialRatio }: { ratio?: string }) {
  const t = useT();
  const [webp] = useState(() => (typeof document === "undefined" ? true : canEncodeWebp()));
  const [img, setImg] = useState<LoadedImage | null>(null);
  const [error, setError] = useState("");
  const [ratioId, setRatioId] = useState(() => (CROP_RATIOS.some((r) => r.id === initialRatio) ? initialRatio! : "free"));
  const [rect, setRect] = useState<Rect>({ x: 0, y: 0, w: 0, h: 0 });
  const [out, setOut] = useState<OutputSettings>({ format: "keep", quality: 92, background: "#ffffff" });
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState("");
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drag = useRef<Drag | null>(null);

  const W = img?.width ?? 1;
  const H = img?.height ?? 1;
  const ratioOf = (id: string) => (id === "original" ? W / H : (CROP_RATIOS.find((r) => r.id === id)?.ratio ?? null));
  const ratio = ratioOf(ratioId);

  // Free the decoded pixels when the image is replaced or the tool closes.
  useEffect(() => () => img?.bitmap.close(), [img]);

  // Draw a screen-sized copy for the preview.
  useEffect(() => {
    const c = canvasRef.current;
    if (!c || !img) return;
    const k = Math.min(1, 1600 / Math.max(img.width, img.height));
    c.width = Math.max(1, Math.round(img.width * k));
    c.height = Math.max(1, Math.round(img.height * k));
    const ctx = c.getContext("2d");
    if (!ctx) return;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img.bitmap, 0, 0, c.width, c.height);
  }, [img]);

  const open = async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    try {
      const loaded = await loadImage(file);
      setImg(loaded);
      setRect(initialCrop(loaded.width, loaded.height, ratioId === "original" ? loaded.width / loaded.height : (CROP_RATIOS.find((r) => r.id === ratioId)?.ratio ?? null)));
      setError("");
      setDone("");
    } catch (e) {
      setError(errorText(e, t, msg("This file couldn't be opened.")));
    }
  };

  const chooseRatio = (id: string) => {
    setRatioId(id);
    setRect((r) => applyRatio(r, ratioOf(id), W, H));
  };

  const update = (r: Rect) => {
    setRect(r);
    setDone("");
  };

  const begin = (kind: Drag["kind"], e: React.PointerEvent) => {
    if (!img || !stageRef.current) return;
    e.preventDefault();
    e.stopPropagation();
    stageRef.current.setPointerCapture?.(e.pointerId);
    const box = stageRef.current.getBoundingClientRect();
    drag.current = { kind, x: e.clientX, y: e.clientY, start: rect, k: W / box.width };
  };

  // Pressing on the image outside the box starts a new box there.
  const beginNew = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!img) return;
    const box = e.currentTarget.getBoundingClientRect();
    const k = W / box.width;
    const x = (e.clientX - box.left) * k;
    const y = (e.clientY - box.top) * k;
    const start = clampRect({ x, y, w: 1, h: 1 }, W, H);
    e.currentTarget.setPointerCapture?.(e.pointerId);
    drag.current = { kind: "se", x: e.clientX, y: e.clientY, start, k };
    update(start);
  };

  const onMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const dx = (e.clientX - d.x) * d.k;
    const dy = (e.clientY - d.y) * d.k;
    update(d.kind === "move" ? moveRect(d.start, dx, dy, W, H) : dragHandle(d.start, d.kind, dx, dy, ratio, W, H));
  };

  const onKey = (e: React.KeyboardEvent) => {
    const dirs: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    const d = dirs[e.key];
    if (!d) return;
    e.preventDefault();
    const step = e.shiftKey ? 10 : 1;
    if (e.altKey) {
      // Alt/Option + arrows resize from the bottom-right corner.
      update(dragHandle(rect, "se", d[0] * step, d[1] * step, ratio, W, H));
    } else {
      update(moveRect(rect, d[0] * step, d[1] * step, W, H));
    }
  };

  const setField = (k: keyof Rect, v: number) => {
    const n = Math.round(v);
    let next = { ...rect, [k]: n };
    if (ratio && k === "w") next = { ...next, h: Math.round(n / ratio) };
    if (ratio && k === "h") next = { ...next, w: Math.round(n * ratio) };
    if (ratio && (k === "w" || k === "h")) {
      // Keep the ratio even when the box hits the edge.
      const fit = Math.min(1, (W - next.x) / next.w, (H - next.y) / next.h);
      if (fit < 1) next = { ...next, w: Math.floor(next.w * fit), h: Math.floor(next.h * fit) };
    }
    update(clampRect(next, W, H));
  };

  const save = async () => {
    if (!img) return;
    setBusy(true);
    try {
      const format = outputFormat(img.type, out.format, webp);
      const blob = await encode(cropped(img, rect, format, out.background), format, out.quality);
      const name = outName(img.file.name, "cropped", extFor(format), new Set());
      downloadFile(blob, name, format);
      setDone(`${name} · ${rect.w}×${rect.h} · ${bytes(blob.size)}`);
      setError("");
    } catch (e) {
      setError(errorText(e, t, msg("The crop couldn't be saved.")));
    } finally {
      setBusy(false);
    }
  };

  if (!img) {
    return (
      <div className="w-full space-y-3 text-left">
        <FileDropZone accept={ACCEPT} title={msg("Choose an image to crop")} formatsLabel={msg("JPG · PNG · WebP · AVIF · GIF · BMP · on this device")} onFiles={open} onRejected={() => setError(t("Use a JPG, PNG, WebP, AVIF, GIF or BMP image."))} />
        {error && <Notice tone="error">{error}</Notice>}
      </div>
    );
  }

  const pct = (v: number, of: number) => `${(v / of) * 100}%`;

  return (
    <div className="grid w-full items-start gap-4 text-left lg:grid-cols-[300px_minmax(0,1fr)]">
      <div className="space-y-4 rounded-xl border-2 border-ink bg-white p-4 shadow-chunky-sm">
        <div>
          <span className="mb-1.5 block font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ink-soft">{t("Aspect ratio")}</span>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label={t("Aspect ratio")}>
            {CROP_RATIOS.map((r) => (
              <Chip key={r.id} active={ratioId === r.id} onClick={() => chooseRatio(r.id)}>
                {t(r.label)}
              </Chip>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="X (px)" htmlFor="cr-x">
            <NumberInput id="cr-x" value={rect.x} min={0} max={W - rect.w} onChange={(v) => setField("x", v)} />
          </Field>
          <Field label="Y (px)" htmlFor="cr-y">
            <NumberInput id="cr-y" value={rect.y} min={0} max={H - rect.h} onChange={(v) => setField("y", v)} />
          </Field>
          <Field label={msg("Width (px)")} htmlFor="cr-w">
            <NumberInput id="cr-w" value={rect.w} min={1} max={W} onChange={(v) => setField("w", v)} />
          </Field>
          <Field label={msg("Height (px)")} htmlFor="cr-h">
            <NumberInput id="cr-h" value={rect.h} min={1} max={H} onChange={(v) => setField("h", v)} />
          </Field>
        </div>
        <p className="text-[11px] leading-snug text-ink-muted">
          {t("Drag the box or its handles, or press on the image to draw a new box. With the box focused: arrow keys move it 1 px, Shift + arrow 10 px, Alt (Option) + arrow resizes.")}
        </p>
        <div className="border-t-2 border-ink/10 pt-3">
          <OutputControls idPrefix="cr" value={out} onChange={setOut} webp={webp} />
        </div>
        <button
          type="button"
          onClick={save}
          disabled={busy}
          className="inline-flex w-full items-center justify-center gap-2 rounded-full border-2 border-ink bg-violet px-5 py-3 font-display text-[15px] font-bold text-white shadow-chunky transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 disabled:opacity-50"
        >
          {busy ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <Download size={16} aria-hidden="true" />}
          {t("Crop and download")}
        </button>
        {done && <p className="font-mono text-[11px] text-ink-soft" role="status">{t("Saved {file}", { file: done })}</p>}
        {error && <Notice tone="error">{error}</Notice>}
      </div>

      <Panel
        title={`${img.file.name} · ${W}×${H} → ${rect.w}×${rect.h}`}
        bodyClassName="bg-cream p-3"
        actions={
          <>
            <button type="button" onClick={() => update(initialCrop(W, H, ratio))} aria-label={t("Reset crop")} title={t("Reset crop")} className="rounded-md p-1.5 hover:bg-butter-soft">
              <RotateCcw size={15} />
            </button>
            <button type="button" onClick={() => (setImg(null), setDone(""))} aria-label={t("Remove image")} title={t("Choose another image")} className="rounded-md p-1.5 hover:bg-coral-soft">
              <X size={15} />
            </button>
          </>
        }
      >
        <div className="flex justify-center">
          <div
            ref={stageRef}
            className="relative touch-none select-none overflow-hidden rounded-md border-2 border-ink"
            style={{ aspectRatio: `${W} / ${H}`, width: `min(100%, calc(62dvh * ${(W / H).toFixed(4)}))` }}
            onPointerDown={beginNew}
            onPointerMove={onMove}
            onPointerUp={() => (drag.current = null)}
            onPointerCancel={() => (drag.current = null)}
          >
            <canvas ref={canvasRef} className="kp-checker block h-full w-full" aria-hidden="true" />
            <div
              role="group"
              tabIndex={0}
              aria-label={t("Crop area: {width} by {height} pixels at {x}, {y}. Arrow keys move it, Shift for 10 pixels, Alt to resize.", { width: String(rect.w), height: String(rect.h), x: String(rect.x), y: String(rect.y) })}
              onKeyDown={onKey}
              onPointerDown={(e) => begin("move", e)}
              className="absolute cursor-move outline-none ring-violet focus-visible:ring-4"
              style={{ left: pct(rect.x, W), top: pct(rect.y, H), width: pct(rect.w, W), height: pct(rect.h, H), boxShadow: "0 0 0 9999px rgba(20,16,40,0.55)", border: "2px solid #fff" }}
            >
              <div className="pointer-events-none absolute inset-0" aria-hidden="true">
                <div className="absolute inset-y-0 left-1/3 border-l border-white/60" />
                <div className="absolute inset-y-0 left-2/3 border-l border-white/60" />
                <div className="absolute inset-x-0 top-1/3 border-t border-white/60" />
                <div className="absolute inset-x-0 top-2/3 border-t border-white/60" />
              </div>
              {HANDLES.map(({ h, cls, cursor }) => (
                <span key={h} aria-hidden="true" onPointerDown={(e) => begin(h, e)} className={`absolute h-3 w-3 rounded-sm border-2 border-ink bg-white ${cls}`} style={{ cursor }} />
              ))}
            </div>
          </div>
        </div>
      </Panel>
    </div>
  );
}
