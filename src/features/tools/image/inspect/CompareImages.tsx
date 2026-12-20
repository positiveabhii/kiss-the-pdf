"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeftRight, Download, X } from "lucide-react";
import { FileDropZone } from "@/features/tools/core/FileDropZone";
import { Checkbox, Field, Notice, RangeInput, SecondaryButton } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { Panel, StatGrid, downloadFile } from "@/features/tools/kit/ui";
import { num, pct } from "@/features/tools/kit/format";
import { SplitTool } from "../../design/design-ui";
import { RASTER_ACCEPT, canvasFits, canvasToBlob, drawScaled, loadImage, makeCanvas, type LoadedImage } from "../shared/image-io";
import { DIFF_COLORS, MAX_DIFF_PIXELS, diffRasters, toleranceToDelta, type DiffResult } from "./diff-core";

type View = "side" | "swipe" | "onion" | "diff";
type Align = "topleft" | "scale";
type Slot = LoadedImage & { url: string };

/** Draws `source` into an on-page canvas that scales with its container. */
function CanvasView({ source, className, style, label }: { source: HTMLCanvasElement; className?: string; style?: React.CSSProperties; label: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    c.width = source.width;
    c.height = source.height;
    const ctx = c.getContext("2d")!;
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.drawImage(source, 0, 0);
  }, [source]);
  return <canvas ref={ref} role="img" aria-label={label} className={className} style={style} />;
}

function Picker({ label, slot, onFile, onClear, onError }: { label: string; slot: Slot | null; onFile: (f: File) => void; onClear: () => void; onError: (m: string) => void }) {
  return (
    <div className="space-y-1.5">
      <p className="font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ink-soft">{label}</p>
      {slot ? (
        <div className="flex items-center gap-2 rounded-lg border-2 border-ink bg-cream px-2 py-1.5">
          {/* eslint-disable-next-line @next/next/no-img-element -- local object URL preview */}
          <img src={slot.url} alt="" className="kp-checker h-10 w-10 shrink-0 rounded border border-ink/30 object-contain" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-bold text-ink">{slot.file.name}</p>
            <p className="text-[11px] text-ink-muted">
              {slot.width} × {slot.height} px
            </p>
          </div>
          <button type="button" aria-label={`Remove ${label}`} onClick={onClear} className="rounded-md p-1 hover:bg-coral-soft">
            <X size={14} />
          </button>
        </div>
      ) : (
        <FileDropZone compact accept={RASTER_ACCEPT} title={`Choose ${label.toLowerCase()}`} onFiles={(f) => f[0] && onFile(f[0])} onRejected={() => onError("Use a JPG, PNG, WebP, AVIF, GIF or BMP image.")} />
      )}
    </div>
  );
}

/** Compare two images: side by side, swipe, onion skin and a pixel difference map. */
export default function CompareImages() {
  const [a, setA] = useState<Slot | null>(null);
  const [b, setB] = useState<Slot | null>(null);
  const [view, setView] = useState<View>("diff");
  const [align, setAlign] = useState<Align>("topleft");
  const [tolerance, setTolerance] = useState(4);
  const [swipe, setSwipe] = useState(50);
  const [opacity, setOpacity] = useState(50);
  const [showBox, setShowBox] = useState(true);
  const [error, setError] = useState("");
  const [diffState, setDiff] = useState<{ result: DiffResult; canvas: HTMLCanvasElement; work: unknown } | null>(null);

  // Free decoded images that are no longer shown (A and B can swap, so track them together).
  const live = useRef(new Set<Slot>());
  useEffect(() => {
    for (const s of [...live.current]) {
      if (s !== a && s !== b) {
        URL.revokeObjectURL(s.url);
        s.bitmap.close();
        live.current.delete(s);
      }
    }
  }, [a, b]);
  useEffect(() => {
    const all = live.current;
    return () => {
      for (const s of all) {
        URL.revokeObjectURL(s.url);
        s.bitmap.close();
      }
      all.clear();
    };
  }, []);

  async function open(file: File, set: (s: Slot) => void) {
    setError("");
    try {
      const img = await loadImage(file);
      if (!canvasFits(img.width, img.height)) {
        img.bitmap.close();
        setError(`${file.name} is ${img.width} × ${img.height} px, too large for this browser. Resize it first.`);
        return;
      }
      const slot = { ...img, url: URL.createObjectURL(file) };
      live.current.add(slot);
      set(slot);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  }

  const sameSize = !!a && !!b && a.width === b.width && a.height === b.height;
  const sameAspect = !!a && !!b && Math.abs(a.width / a.height - b.width / b.height) < 0.005;

  /** Both images drawn on equal-size canvases, as they are compared. */
  const work = useMemo(() => {
    if (!a || !b) return null;
    const scaleB = align === "scale" && !sameSize;
    let w = scaleB ? a.width : Math.max(a.width, b.width);
    let h = scaleB ? a.height : Math.max(a.height, b.height);
    // Very large pairs are compared on a smaller copy so the page stays responsive.
    const k = Math.min(1, Math.sqrt(MAX_DIFF_PIXELS / (w * h)));
    w = Math.max(1, Math.round(w * k));
    h = Math.max(1, Math.round(h * k));
    const draw = (img: Slot, dw: number, dh: number) => {
      const c = makeCanvas(w, h);
      const ctx = c.getContext("2d", { willReadFrequently: true })!;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(dw === img.width && dh === img.height ? img.bitmap : drawScaled(img.bitmap, dw, dh), 0, 0);
      return c;
    };
    const ca = draw(a, Math.round(a.width * k), Math.round(a.height * k));
    const cb = scaleB ? draw(b, w, h) : draw(b, Math.round(b.width * k), Math.round(b.height * k));
    const aw = Math.round(a.width * k);
    const ah = Math.round(a.height * k);
    const bw = scaleB ? w : Math.round(b.width * k);
    const bh = scaleB ? h : Math.round(b.height * k);
    return { ca, cb, w, h, k, aw, ah, bw, bh, scaleB };
  }, [a, b, align, sameSize]);

  // Pixel difference, recomputed shortly after the tolerance stops moving.
  useEffect(() => {
    if (!work) return;
    const t = setTimeout(() => {
      const read = (c: HTMLCanvasElement, w: number, h: number) => ({ data: c.getContext("2d", { willReadFrequently: true })!.getImageData(0, 0, w, h).data, width: w, height: h });
      const result = diffRasters(read(work.ca, work.aw, work.ah), read(work.cb, work.bw, work.bh), toleranceToDelta(tolerance));
      const canvas = makeCanvas(result.width, result.height);
      canvas.getContext("2d")!.putImageData(new ImageData(result.map, result.width, result.height), 0, 0);
      setDiff({ result, canvas, work });
    }, 120);
    return () => clearTimeout(t);
  }, [work, tolerance]);
  // A result for other images is stale.
  const diff = diffState && diffState.work === work ? diffState : null;

  const swap = () => {
    setA(b);
    setB(a);
  };

  const saveDiff = async () => {
    if (!diff) return;
    const blob = await canvasToBlob(diff.canvas, "image/png");
    downloadFile(blob, "image-difference.png", "image/png");
  };

  const r = diff?.result;
  const box = r?.box;
  const frame = "relative mx-auto w-full max-w-full overflow-hidden rounded-lg border-2 border-ink kp-checker";
  const aspect = work ? { aspectRatio: `${work.w} / ${work.h}` } : undefined;
  const fill = "absolute inset-0 h-full w-full";

  return (
    <SplitTool
      wide
      title="Images and options"
      controls={
        <>
          <Picker label="Image A (before)" slot={a} onFile={(f) => void open(f, setA)} onClear={() => setA(null)} onError={setError} />
          <Picker label="Image B (after)" slot={b} onFile={(f) => void open(f, setB)} onClear={() => setB(null)} onError={setError} />
          {a && b && (
            <SecondaryButton onClick={swap}>
              <ArrowLeftRight size={13} /> Swap A and B
            </SecondaryButton>
          )}

          <SegmentedControl<View>
            label="View"
            size="sm"
            value={view}
            onChange={setView}
            options={[
              { value: "side", label: "Side by side" },
              { value: "swipe", label: "Swipe" },
              { value: "onion", label: "Onion skin" },
              { value: "diff", label: "Difference" },
            ]}
          />

          {a && b && !sameSize && (
            <div className="space-y-1.5">
              <SegmentedControl<Align>
                label="Different sizes"
                size="sm"
                value={align}
                onChange={setAlign}
                options={[
                  { value: "topleft", label: "Align top-left" },
                  { value: "scale", label: "Scale B to A" },
                ]}
              />
              <p className="text-[11px] text-ink-muted">
                {align === "topleft"
                  ? "Both images stay at their real size, lined up at the top-left corner. Area covered by only one image shows in blue and counts as changed."
                  : `B is resized to ${a.width} × ${a.height} px to match A${sameAspect ? "" : ", which stretches it because the shapes differ"}. Resizing itself changes pixels slightly, so raise the tolerance a little.`}
              </p>
            </div>
          )}

          {view === "swipe" && (
            <Field label="Swipe position" htmlFor="ci-swipe">
              <RangeInput id="ci-swipe" min={0} max={100} value={swipe} onChange={setSwipe} format={(v) => `${v}%`} />
            </Field>
          )}
          {view === "onion" && (
            <Field label="Opacity of B" htmlFor="ci-opacity">
              <RangeInput id="ci-opacity" min={0} max={100} value={opacity} onChange={setOpacity} format={(v) => `${v}%`} />
            </Field>
          )}
          <Field label="Tolerance" htmlFor="ci-tol" hint="How much a colour may differ before a pixel counts as changed. 0% finds every change; 3–10% ignores JPEG noise and re-saving.">
            <RangeInput id="ci-tol" min={0} max={50} value={tolerance} onChange={setTolerance} format={(v) => `${v}%`} />
          </Field>
          {view === "diff" && <Checkbox id="ci-box" label="Outline the changed area" checked={showBox} onChange={setShowBox} />}
        </>
      }
    >
      {error && <Notice tone="error">{error}</Notice>}
      {r && work && (
        <StatGrid
          columns={4}
          items={[
            { label: "Pixels changed", value: pct(r.ratio, r.ratio > 0 && r.ratio < 0.0001 ? 4 : 2) },
            { label: "Changed pixels", value: `${num(r.changed + r.outside, 0)} of ${num(r.total, 0)}` },
            { label: "Changed area", value: box ? `${Math.round(box.w / work.k)} × ${Math.round(box.h / work.k)} px at ${Math.round(box.x / work.k)}, ${Math.round(box.y / work.k)}` : "None" },
            { label: "Largest difference", value: `${Math.round((r.maxDelta / 255) * 100)}%` },
          ]}
        />
      )}
      {r && r.changed + r.outside === 0 && <Notice>No differences at {tolerance}% tolerance: the two images match pixel for pixel{tolerance > 0 ? " within that tolerance" : ""}.</Notice>}
      {work && work.k < 1 && <Notice tone="warning">These images are very large, so they are compared at {Math.round(work.k * 100)}% size. Tiny one-pixel changes can be missed; crop both to the area you care about for an exact check.</Notice>}

      <Panel
        title={view === "side" ? "Side by side" : view === "swipe" ? "Swipe: A on the left, B on the right" : view === "onion" ? "Onion skin: B over A" : "Difference map"}
        bodyClassName="kp-scroll max-h-[min(64vh,620px)] overflow-auto bg-cream p-2"
        actions={
          view === "diff" && diff ? (
            <button type="button" onClick={() => void saveDiff()} className="inline-flex items-center gap-1.5 rounded-lg border-2 border-ink bg-white px-2.5 py-1 text-xs font-bold text-ink shadow-chunky-sm">
              <Download size={13} /> PNG
            </button>
          ) : undefined
        }
      >
        {!work ? (
          <p className="py-12 text-center text-sm text-ink-muted">Add image A and image B to compare them. Both stay on your device.</p>
        ) : view === "side" ? (
          <div className="grid gap-2 sm:grid-cols-2">
            {[
              { label: "A", c: work.ca, w: work.aw, h: work.ah, s: a! },
              { label: "B", c: work.cb, w: work.bw, h: work.bh, s: b! },
            ].map((x) => (
              <figure key={x.label} className="min-w-0 space-y-1">
                <div className="kp-checker overflow-hidden rounded-lg border-2 border-ink">
                  <CanvasView source={x.c} label={`Image ${x.label}`} className="block h-auto w-full" />
                </div>
                <figcaption className="truncate text-[11px] text-ink-muted">
                  {x.label}: {x.s.file.name} · {x.s.width} × {x.s.height} px
                </figcaption>
              </figure>
            ))}
          </div>
        ) : view === "swipe" ? (
          <div className={frame} style={aspect}>
            <CanvasView source={work.ca} label="Image A" className={fill} />
            <CanvasView source={work.cb} label="Image B" className={fill} style={{ clipPath: `inset(0 0 0 ${swipe}%)` }} />
            <div aria-hidden="true" className="absolute inset-y-0 w-0.5 bg-violet" style={{ left: `${swipe}%` }} />
            <span className="absolute left-2 top-2 rounded bg-ink px-1.5 py-0.5 text-[10px] font-bold text-white">A</span>
            <span className="absolute right-2 top-2 rounded bg-ink px-1.5 py-0.5 text-[10px] font-bold text-white">B</span>
          </div>
        ) : view === "onion" ? (
          <div className={frame} style={aspect}>
            <CanvasView source={work.ca} label="Image A" className={fill} />
            <CanvasView source={work.cb} label="Image B" className={fill} style={{ opacity: opacity / 100 }} />
          </div>
        ) : diff ? (
          <div className="space-y-2">
            <div className={frame} style={aspect}>
              <CanvasView source={diff.canvas} label={`Difference map: ${pct(diff.result.ratio)} of pixels changed`} className={fill} />
              {showBox && box && (
                <div
                  aria-hidden="true"
                  className="absolute border-2 border-dashed border-ink"
                  style={{ left: `${(box.x / diff.result.width) * 100}%`, top: `${(box.y / diff.result.height) * 100}%`, width: `${(box.w / diff.result.width) * 100}%`, height: `${(box.h / diff.result.height) * 100}%` }}
                />
              )}
            </div>
            <p className="flex flex-wrap items-center gap-3 text-[11px] text-ink-muted">
              <span className="inline-flex items-center gap-1">
                <span className="inline-block h-3 w-3 rounded-sm border border-ink" style={{ background: `rgb(${DIFF_COLORS.changed.join(",")})` }} /> Changed
              </span>
              {r && r.outside > 0 && (
                <span className="inline-flex items-center gap-1">
                  <span className="inline-block h-3 w-3 rounded-sm border border-ink" style={{ background: `rgb(${DIFF_COLORS.outside.join(",")})` }} /> In only one image
                </span>
              )}
              <span className="inline-flex items-center gap-1">
                <span className="inline-block h-3 w-3 rounded-sm border border-ink bg-[#dcdcdc]" /> Same (faded copy of A)
              </span>
            </p>
          </div>
        ) : (
          <p className="py-12 text-center text-sm text-ink-muted">Comparing…</p>
        )}
      </Panel>
    </SplitTool>
  );
}
