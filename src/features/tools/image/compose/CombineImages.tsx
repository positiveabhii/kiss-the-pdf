"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowDownUp } from "lucide-react";
import { Checkbox, Field, Notice, NumberInput, RangeInput, Select } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { FileDropZone } from "@/features/tools/core/FileDropZone";
import { Panel } from "@/features/tools/kit/ui";
import { bytes } from "@/features/tools/kit/format";
import { ColorField, SmallButton, SplitTool } from "../../design/design-ui";
import { ErrorText, ExportButton } from "../../design/icon-ui";
import { MAX_CANVAS_PIXELS, MAX_CANVAS_SIDE, canEncodeWebp, canvasToBlob, makeCanvas } from "../shared/image-io";
import { PHOTO_ACCEPT, PhotoList, previewStyle, usePhotos, usePasteImages } from "./compose-ui";
import { combineLayout, fitScale, scaleLayout, type Align, type CombineLayout, type CombineMode, type MatchSize } from "./combine-layout";
import { fitWithin } from "./geometry";

type Format = "image/jpeg" | "image/png" | "image/webp";
const EXT: Record<Format, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
const LIMITS = [
  { value: "0", label: "Full size" },
  { value: "8000", label: "8000 px" },
  { value: "4096", label: "4096 px" },
  { value: "2048", label: "2048 px" },
  { value: "1080", label: "1080 px" },
];

function draw(ctx: CanvasRenderingContext2D, layout: CombineLayout, bitmaps: ImageBitmap[], background: string | null) {
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.clearRect(0, 0, layout.width, layout.height);
  if (background) {
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, layout.width, layout.height);
  }
  layout.rects.forEach((r, i) => bitmaps[i] && ctx.drawImage(bitmaps[i], r.x, r.y, r.w, r.h));
}

/** Joins several images side by side, top to bottom or in a grid, and exports one JPG, PNG or WebP. */
export default function CombineImages({ mode: initialMode }: { mode?: string }) {
  const { photos, errors, loading, add, remove, move, reverse, clear } = usePhotos(100);
  const [mode, setMode] = useState<CombineMode>(initialMode === "column" || initialMode === "grid" ? initialMode : "row");
  const [columns, setColumns] = useState(2);
  const [match, setMatch] = useState<MatchSize>("smallest");
  const [align, setAlign] = useState<Align>("center");
  const [gap, setGap] = useState(0);
  const [padding, setPadding] = useState(0);
  const [bg, setBg] = useState("#ffffff");
  const [transparent, setTransparent] = useState(false);
  const [limit, setLimit] = useState("0");
  const [format, setFormat] = useState<Format>("image/jpeg");
  const [quality, setQuality] = useState(90);
  const [error, setError] = useState("");
  const [result, setResult] = useState("");
  const ref = useRef<HTMLCanvasElement>(null);
  const [webp] = useState(() => (typeof document === "undefined" ? true : canEncodeWebp()));

  usePasteImages((files) => void add(files));

  const full = useMemo(
    () => combineLayout(photos.map((p) => ({ width: p.width, height: p.height })), { mode, columns, match, align, gap, padding }),
    [photos, mode, columns, match, align, gap, padding]
  );
  const userK = Number(limit) > 0 ? Math.min(1, Number(limit) / Math.max(full.width, full.height, 1)) : 1;
  const safeK = fitScale(full.width * userK, full.height * userK, MAX_CANVAS_SIDE, MAX_CANVAS_PIXELS);
  const layout = useMemo(() => scaleLayout(full, userK * safeK), [full, userK, safeK]);
  const autoShrunk = safeK < 1;
  const alpha = transparent && format !== "image/jpeg";
  const bitmaps = useMemo(() => photos.map((p) => p.bitmap), [photos]);

  useEffect(() => {
    const c = ref.current;
    if (!c || !photos.length) return;
    const d = fitWithin(layout.width, layout.height, 1100);
    c.width = d.width;
    c.height = d.height;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(d.width / layout.width, 0, 0, d.height / layout.height, 0, 0);
    draw(ctx, layout, bitmaps, alpha ? null : bg);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }, [layout, bitmaps, bg, alpha, photos.length]);

  const exportImage = async () => {
    if (photos.length < 2) throw new Error("Add at least two images to combine.");
    const canvas = makeCanvas(layout.width, layout.height);
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("This browser couldn't create a drawing canvas.");
    draw(ctx, layout, bitmaps, alpha ? null : bg);
    const blob = await canvasToBlob(canvas, format, quality / 100);
    setResult(`${layout.width} × ${layout.height} px · ${bytes(blob.size)}`);
    return blob;
  };

  const matchLabel = mode === "row" ? "Same height" : mode === "column" ? "Same width" : "Cell size";
  const alignOptions: { value: Align; label: string }[] =
    mode === "row"
      ? [{ value: "start", label: "Top" }, { value: "center", label: "Middle" }, { value: "end", label: "Bottom" }]
      : mode === "column"
        ? [{ value: "start", label: "Left" }, { value: "center", label: "Centre" }, { value: "end", label: "Right" }]
        : [{ value: "start", label: "Top left" }, { value: "center", label: "Centre" }, { value: "end", label: "Bottom right" }];
  const fileName = `combined-${photos.length}-images-${layout.width}x${layout.height}.${EXT[format]}`;

  return (
    <SplitTool
      wide
      controls={
        <>
          <FileDropZone
            compact={photos.length > 0}
            multiple
            accept={PHOTO_ACCEPT}
            title={photos.length ? "Add more images" : "Choose images to combine"}
            subtitle="Drop two or more images, click to browse, or paste with Ctrl+V."
            onFiles={(f) => void add(f)}
            onRejected={(f) => f.length && setError(`${f.map((x) => x.name).join(", ")}: not an image this tool can open.`)}
          />
          {loading && <p className="text-xs text-ink-muted">Opening images…</p>}
          {errors.map((m) => (
            <ErrorText key={m}>{m}</ErrorText>
          ))}
          {photos.length > 0 && (
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="mr-auto font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ink-soft">Order · {photos.length}</span>
                <SmallButton onClick={reverse}>
                  <ArrowDownUp size={12} aria-hidden="true" /> Reverse
                </SmallButton>
                <SmallButton onClick={clear}>Clear all</SmallButton>
              </div>
              <div className="kp-scroll max-h-[260px] overflow-auto pr-1">
                <PhotoList photos={photos} onMove={move} onRemove={remove} layout="list" label="Images in order" />
              </div>
            </div>
          )}
          <SegmentedControl
            label="Direction"
            size="sm"
            value={mode}
            onChange={setMode}
            options={[
              { value: "row", label: "Side by side" },
              { value: "column", label: "Top to bottom" },
              { value: "grid", label: "Grid" },
            ]}
          />
          {mode === "grid" && (
            <Field label="Columns" htmlFor="ci-cols">
              <NumberInput id="ci-cols" value={columns} min={1} max={20} onChange={(v) => setColumns(Math.max(1, Math.min(20, Math.round(v))))} />
            </Field>
          )}
          <SegmentedControl
            label={matchLabel}
            size="sm"
            value={match}
            onChange={setMatch}
            options={[
              { value: "none", label: "Keep sizes" },
              { value: "smallest", label: "Match smallest" },
              { value: "largest", label: "Match largest" },
            ]}
          />
          <SegmentedControl label="Align" size="sm" value={align} onChange={setAlign} options={alignOptions} />
          <div className="grid grid-cols-2 gap-3">
            <Field label="Gap (px)" htmlFor="ci-gap">
              <NumberInput id="ci-gap" value={gap} min={0} max={500} onChange={(v) => setGap(Math.max(0, Math.min(500, v)))} />
            </Field>
            <Field label="Outer padding (px)" htmlFor="ci-pad">
              <NumberInput id="ci-pad" value={padding} min={0} max={500} onChange={(v) => setPadding(Math.max(0, Math.min(500, v)))} />
            </Field>
          </div>
          {!alpha && <ColorField id="ci-bg" label="Background colour" value={bg} onChange={setBg} />}
          <Checkbox id="ci-alpha" label="Transparent background (PNG or WebP)" checked={transparent} onChange={setTransparent} />
          <Field label="Limit longest side" htmlFor="ci-limit">
            <Select id="ci-limit" value={limit} onChange={setLimit} options={LIMITS} />
          </Field>
          <SegmentedControl
            label="Format"
            size="sm"
            value={format}
            onChange={setFormat}
            options={[
              { value: "image/jpeg", label: "JPG" },
              { value: "image/png", label: "PNG" },
              ...(webp ? [{ value: "image/webp" as Format, label: "WebP" }] : []),
            ]}
          />
          {format !== "image/png" && (
            <Field label="Quality" htmlFor="ci-q">
              <RangeInput id="ci-q" min={40} max={100} value={quality} onChange={setQuality} format={(v) => `${v}%`} />
            </Field>
          )}
        </>
      }
    >
      <Panel title={photos.length ? `Preview · ${layout.width}×${layout.height}` : "Preview"} bodyClassName={`p-2 ${alpha ? "kp-checker" : "bg-cream"}`}>
        {photos.length ? (
          <div className="flex justify-center">
            <div style={previewStyle(layout.width, layout.height)}>
              <canvas ref={ref} role="img" aria-label={`${photos.length} images combined`} className="block h-full w-full border-2 border-ink" />
            </div>
          </div>
        ) : (
          <p className="p-8 text-center text-sm text-ink-muted">Add images to see them joined here.</p>
        )}
      </Panel>
      {autoShrunk && (
        <Notice tone="warning">
          At full size this would be {full.width} × {full.height} px, more than a browser can draw, so it is scaled to {layout.width} × {layout.height} px.
        </Notice>
      )}
      {transparent && format === "image/jpeg" && <Notice>JPG has no transparency, so the background colour is used. Choose PNG or WebP for a transparent background.</Notice>}
      <div className="flex flex-wrap items-center gap-2">
        <ExportButton primary label={`Download ${EXT[format].toUpperCase()}`} fileName={fileName} onError={setError} disabled={photos.length < 2} make={exportImage} />
        <span className="min-w-0 flex-1 text-[11px] text-ink-muted">{result || (photos.length === 1 ? "Add one more image to combine." : "Drag the list or use the arrows to change the order.")}</span>
      </div>
      <ErrorText>{error}</ErrorText>
    </SplitTool>
  );
}
