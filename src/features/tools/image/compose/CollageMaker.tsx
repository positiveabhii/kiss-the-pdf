"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Shuffle, Trash2 } from "lucide-react";
import { Field, NumberInput, RangeInput, Select } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { FileDropZone } from "@/features/tools/core/FileDropZone";
import { Panel } from "@/features/tools/kit/ui";
import { TemplateGallery } from "@/features/tools/kit/templates/TemplateGallery";
import { ColorField, SmallButton, SplitTool } from "../../design/design-ui";
import { ErrorText, ExportButton } from "../../design/icon-ui";
import { canvasFits, canvasToBlob, makeCanvas } from "../shared/image-io";
import { CANVAS_BY_ID, CANVAS_PRESETS, COLLAGE_TEMPLATE_BY_ID, COLLAGE_TEMPLATES, type CollageTemplate } from "./collage-templates";
import { cellRects, relPx } from "./collage-layout";
import { drawCollage, emptyCell, type CellState } from "./collage-draw";
import { PHOTO_ACCEPT, PHOTO_DRAG, PhotoList, previewStyle, tooBigError, usePhotos, type Photo } from "./compose-ui";
import { dragFocus, fitWithin, ratioLabel } from "./geometry";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import { errorText } from "../shared/user-error";

const CUSTOM = "custom";
const PREVIEW_MAX = 1100;

/** Puts unused photos into empty cells, in order. */
function fillEmpty(cells: CellState[], photos: Photo[]): CellState[] {
  const used = new Set(cells.map((c) => c.photoId).filter(Boolean));
  const free = photos.filter((p) => !used.has(p.id));
  return cells.map((c) => (c.photoId || !free.length ? c : { ...emptyCell(), photoId: free.shift()!.id }));
}

function LayoutThumb({ template }: { template: CollageTemplate }) {
  const size = CANVAS_BY_ID.get(template.canvas)!;
  const ar = size.width / size.height;
  const w = ar >= 1 ? 100 : 100 * ar;
  const h = ar >= 1 ? 100 / ar : 100;
  const g = 1.6;
  return (
    <svg viewBox="0 0 100 100" className="h-full w-full p-2" aria-hidden="true">
      <rect x={(100 - w) / 2} y={(100 - h) / 2} width={w} height={h} fill="#fff" stroke="#1a1625" strokeWidth={1} />
      {template.cells.map(([x, y, cw, ch], i) => (
        <rect
          key={i}
          x={(100 - w) / 2 + (x / template.cols) * w + g / 2}
          y={(100 - h) / 2 + (y / template.rows) * h + g / 2}
          width={(cw / template.cols) * w - g}
          height={(ch / template.rows) * h - g}
          rx={1}
          fill={i === 0 ? "#c4b5fd" : "#ddd6fe"}
        />
      ))}
    </svg>
  );
}

/** Photo collage maker: 25 layouts, drag photos into cells, pan and zoom each one, spacing, corners, background, export. */
export default function CollageMaker({ template }: { template?: string }) {
  const t = useT();
  const first = (template && COLLAGE_TEMPLATE_BY_ID.get(template)) || COLLAGE_TEMPLATES[1];
  const { photos, errors, loading, add, remove, move } = usePhotos(60);
  const [tplId, setTplId] = useState(first.id);
  const [cells, setCells] = useState<CellState[]>(() => first.cells.map(emptyCell));
  const [canvasId, setCanvasId] = useState(first.canvas);
  const [customW, setCustomW] = useState(2000);
  const [customH, setCustomH] = useState(2000);
  const [spacing, setSpacing] = useState(1.2);
  const [border, setBorder] = useState(1.2);
  const [radius, setRadius] = useState(0);
  const [bg, setBg] = useState("#ffffff");
  const [tab, setTab] = useState<"layouts" | "style">("layouts");
  const [selected, setSelected] = useState(0);
  const [quality, setQuality] = useState(92);
  const [error, setError] = useState("");
  const ref = useRef<HTMLCanvasElement>(null);
  const overlay = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; cell: number } | null>(null);

  const tpl = COLLAGE_TEMPLATE_BY_ID.get(tplId) ?? COLLAGE_TEMPLATES[0];
  const preset = canvasId === CUSTOM ? undefined : CANVAS_BY_ID.get(canvasId);
  const W = preset ? preset.width : Math.round(customW);
  const H = preset ? preset.height : Math.round(customH);
  const sizeOk = W >= 100 && H >= 100 && W <= 12000 && H <= 12000 && canvasFits(W, H);
  const gapPx = relPx(spacing, W, H);
  const borderPx = relPx(border, W, H);
  const radiusPx = relPx(radius, W, H);
  const rects = useMemo(() => cellRects(tpl.cells, tpl.cols, tpl.rows, W, H, gapPx, borderPx), [tpl, W, H, gapPx, borderPx]);
  const bitmaps = useMemo(() => new Map(photos.map((p) => [p.id, p.bitmap])), [photos]);
  const used = useMemo(() => new Set(cells.map((c) => c.photoId).filter((x): x is string => !!x)), [cells]);
  const sel = Math.min(selected, tpl.cells.length - 1);
  const selCell = cells[sel];
  const filled = cells.filter((c) => c.photoId && bitmaps.has(c.photoId)).length;

  useEffect(() => {
    const c = ref.current;
    if (!c || !sizeOk) return;
    const d = fitWithin(W, H, PREVIEW_MAX);
    c.width = d.width;
    c.height = d.height;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(d.width / W, 0, 0, d.height / H, 0, 0);
    drawCollage(ctx, W, H, rects, cells, bitmaps, { background: bg, radius: radiusPx, placeholders: true });
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }, [W, H, rects, cells, bitmaps, bg, radiusPx, sizeOk]);

  const applyTemplate = (next: CollageTemplate) => {
    setTplId(next.id);
    setCanvasId(next.canvas);
    setSelected(0);
    setCells((prev) => fillEmpty(next.cells.map((_, i) => prev[i] ?? emptyCell()), photos));
  };

  const addFiles = async (files: File[]) => {
    const added = await add(files);
    if (added.length) setCells((prev) => fillEmpty(prev, added));
  };

  const removePhoto = (id: string) => {
    remove(id);
    setCells((prev) => prev.map((c) => (c.photoId === id ? emptyCell() : c)));
  };

  const setCell = (i: number, patch: Partial<CellState>) => setCells((prev) => prev.map((c, j) => (j === i ? { ...c, ...patch } : c)));

  const shuffle = () => {
    const ids = photos.map((p) => p.id);
    for (let i = ids.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [ids[i], ids[j]] = [ids[j], ids[i]];
    }
    setCells(tpl.cells.map((_, i) => ({ ...emptyCell(), photoId: ids[i] ?? null })));
  };

  /** Canvas pixels per overlay (CSS) pixel. */
  const scale = () => W / (overlay.current?.clientWidth || W);

  const onPointerDown = (i: number) => (e: React.PointerEvent) => {
    setSelected(i);
    if (!cells[i]?.photoId) return;
    (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
    drag.current = { x: e.clientX, y: e.clientY, cell: i };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const cell = cells[d.cell];
    const bmp = cell?.photoId ? bitmaps.get(cell.photoId) : undefined;
    const r = rects[d.cell];
    if (!bmp || !r) return;
    const k = scale();
    const f = dragFocus(bmp.width, bmp.height, r.w, r.h, cell.zoom, { x: cell.fx, y: cell.fy }, (e.clientX - d.x) * k, (e.clientY - d.y) * k);
    drag.current = { ...d, x: e.clientX, y: e.clientY };
    setCell(d.cell, { fx: f.x, fy: f.y });
  };
  const endDrag = () => {
    drag.current = null;
  };

  const onDropCell = (i: number) => async (e: React.DragEvent) => {
    e.preventDefault();
    setSelected(i);
    const id = e.dataTransfer.getData(PHOTO_DRAG);
    if (id) {
      setCell(i, { ...emptyCell(), photoId: id });
      return;
    }
    const files = Array.from(e.dataTransfer.files).filter((f) => f.type.startsWith("image/") || /\.(heic|heif|avif)$/i.test(f.name));
    if (!files.length) return;
    const added = await add(files);
    if (added.length) setCells((prev) => fillEmpty(prev.map((c, j) => (j === i ? { ...emptyCell(), photoId: added[0].id } : c)), added.slice(1)));
  };

  const exportAs = async (type: "image/png" | "image/jpeg") => {
    if (!sizeOk) throw new Error(errorText(tooBigError(W, H), t));
    if (!filled) throw new Error(t("Add at least one photo first."));
    const canvas = makeCanvas(W, H);
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error(t("This browser couldn't create a drawing canvas."));
    drawCollage(ctx, W, H, rects, cells, bitmaps, { background: bg, radius: radiusPx, placeholders: false });
    return canvasToBlob(canvas, type, quality / 100);
  };

  const fileBase = `collage-${tpl.id}-${W}x${H}`;

  return (
    <SplitTool
      wide
      controls={
        <>
          <FileDropZone
            compact={photos.length > 0}
            multiple
            accept={PHOTO_ACCEPT}
            title={photos.length ? msg("Add more photos") : msg("Choose photos")}
            subtitle={msg("Drop photos here or click to browse. They fill the cells in order.")}
            onFiles={addFiles}
            onRejected={(f) => f.length && setError(t("{name}: not an image this tool can open.", { name: f.map((x) => x.name).join(", ") }))}
          />
          {loading && <p className="text-xs text-ink-muted">{t("Opening photos…")}</p>}
          {errors.map((m) => (
            <ErrorText key={m}>{m}</ErrorText>
          ))}
          {photos.length > 0 && (
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="mr-auto font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ink-soft">
                  {t("Photos · {count} (drag onto a cell)", { count: photos.length })}
                </span>
                <SmallButton onClick={() => setCells((prev) => fillEmpty(prev, photos))}>{t("Fill empty cells")}</SmallButton>
                <SmallButton onClick={shuffle}>
                  <Shuffle size={12} aria-hidden="true" /> {t("Shuffle")}
                </SmallButton>
              </div>
              <PhotoList photos={photos} onMove={move} onRemove={removePhoto} highlight={used} label={msg("Photos")} />
            </div>
          )}
          <SegmentedControl
            label={msg("Panel")}
            size="sm"
            value={tab}
            onChange={setTab}
            options={[
              { value: "layouts", label: t("Layouts · {count}", { count: COLLAGE_TEMPLATES.length }) },
              { value: "style", label: msg("Size and style") },
            ]}
          />
          {tab === "layouts" ? (
            <TemplateGallery title={msg("Collage layouts")} templates={COLLAGE_TEMPLATES} selectedId={tplId} onSelect={applyTemplate} compact previewClassName="aspect-square" renderPreview={(item) => <LayoutThumb template={item} />} />
          ) : (
            <div className="space-y-3">
              <Field label={msg("Canvas size")} htmlFor="cm-size">
                <Select
                  id="cm-size"
                  value={canvasId}
                  onChange={setCanvasId}
                  options={[...CANVAS_PRESETS.map((p) => ({ value: p.id, label: p.label })), { value: CUSTOM, label: msg("Custom size") }]}
                />
              </Field>
              {canvasId === CUSTOM && (
                <div className="grid grid-cols-2 gap-3">
                  <Field label={msg("Width (px)")} htmlFor="cm-w">
                    <NumberInput id="cm-w" value={customW} min={100} max={12000} onChange={setCustomW} />
                  </Field>
                  <Field label={msg("Height (px)")} htmlFor="cm-h">
                    <NumberInput id="cm-h" value={customH} min={100} max={12000} onChange={setCustomH} />
                  </Field>
                </div>
              )}
              <Field label={msg("Spacing between photos")} htmlFor="cm-gap">
                <RangeInput id="cm-gap" min={0} max={6} step={0.1} value={spacing} onChange={setSpacing} format={() => `${gapPx}px`} />
              </Field>
              <Field label={msg("Outer border")} htmlFor="cm-border">
                <RangeInput id="cm-border" min={0} max={8} step={0.1} value={border} onChange={setBorder} format={() => `${borderPx}px`} />
              </Field>
              <Field label={msg("Corner radius")} htmlFor="cm-radius">
                <RangeInput id="cm-radius" min={0} max={8} step={0.1} value={radius} onChange={setRadius} format={() => `${radiusPx}px`} />
              </Field>
              <ColorField id="cm-bg" label={t("Background colour")} value={bg} onChange={setBg} />
              <div className="flex flex-wrap gap-1.5">
                {["#ffffff", "#000000", "#fffaf0", "#f1f5f9", "#1a1625", "#ffd45c", "#9bebc2", "#c4b5fd"].map((c) => (
                  <button
                    key={c}
                    type="button"
                    aria-label={t("Background {color}", { color: c })}
                    onClick={() => setBg(c)}
                    className="h-7 w-7 rounded-md border-2 border-ink"
                    style={{ background: c }}
                  />
                ))}
              </div>
              <Field label={msg("JPG quality")} htmlFor="cm-q">
                <RangeInput id="cm-q" min={50} max={100} value={quality} onChange={setQuality} format={(v) => `${v}%`} />
              </Field>
            </div>
          )}
        </>
      }
    >
      <Panel title={t("Preview · {size} · {ratio} · {filled}/{total} filled", { size: `${W}×${H}`, ratio: ratioLabel(W, H), filled, total: tpl.cells.length })} bodyClassName="bg-cream p-2">
        {sizeOk ? (
          <div className="flex justify-center">
            <div className="relative" style={previewStyle(W, H, 52)}>
              <canvas ref={ref} role="img" aria-label={t("Collage preview, {name} layout", { name: tpl.name })} className="block h-full w-full rounded-md border-2 border-ink" />
              <div ref={overlay} className="absolute inset-0" onPointerMove={onPointerMove} onPointerUp={endDrag} onPointerCancel={endDrag}>
                {rects.map((r, i) => (
                  <button
                    key={i}
                    type="button"
                    aria-label={cells[i]?.photoId ? t("Cell {number}, drag to move the photo", { number: i + 1 }) : t("Cell {number}, empty", { number: i + 1 })}
                    aria-pressed={i === sel}
                    onPointerDown={onPointerDown(i)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={onDropCell(i)}
                    className={`absolute touch-none ${cells[i]?.photoId ? "cursor-move" : "cursor-pointer"} ${i === sel ? "outline outline-2 outline-offset-[-2px] outline-violet" : ""}`}
                    style={{ left: `${(r.x / W) * 100}%`, top: `${(r.y / H) * 100}%`, width: `${(r.w / W) * 100}%`, height: `${(r.h / H) * 100}%` }}
                  />
                ))}
              </div>
            </div>
          </div>
        ) : (
          <p className="p-6 text-center text-sm text-ink-muted">{t("{width} × {height} px is larger than this browser can draw (about 16,000 px a side or 160 million pixels). Use a canvas between 100 and 12,000 px a side.", { width: String(W), height: String(H) })}</p>
        )}
      </Panel>
      {selCell && (
        <Panel title={t("Cell {number}", { number: sel + 1 })} bodyClassName="grid gap-3 p-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
          <Field label={msg("Photo in this cell")} htmlFor="cm-cell-photo">
            <Select
              id="cm-cell-photo"
              value={selCell.photoId ?? ""}
              onChange={(v) => setCell(sel, { ...emptyCell(), photoId: v || null })}
              options={[{ value: "", label: msg("Empty") }, ...photos.map((p, i) => ({ value: p.id, label: `${i + 1}. ${p.name}` }))]}
            />
          </Field>
          <Field label={msg("Zoom")} htmlFor="cm-zoom">
            <RangeInput id="cm-zoom" min={1} max={4} step={0.05} value={selCell.zoom} onChange={(v) => setCell(sel, { zoom: v })} format={(v) => `${v.toFixed(2)}×`} />
          </Field>
          <div className="flex gap-1.5">
            <SmallButton onClick={() => setCell(sel, { zoom: 1, fx: 0.5, fy: 0.5 })} disabled={!selCell.photoId}>
              {t("Centre")}
            </SmallButton>
            <SmallButton onClick={() => setCell(sel, emptyCell())} disabled={!selCell.photoId} ariaLabel={t("Empty this cell")}>
              <Trash2 size={12} aria-hidden="true" /> {t("Empty")}
            </SmallButton>
          </div>
        </Panel>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <ExportButton primary label={t("Download JPG")} fileName={`${fileBase}.jpg`} onError={setError} disabled={!sizeOk || !filled} make={() => exportAs("image/jpeg")} />
        <ExportButton label="PNG" fileName={`${fileBase}.png`} onError={setError} disabled={!sizeOk || !filled} make={() => exportAs("image/png")} />
        <span className="min-w-0 flex-1 text-[11px] text-ink-muted">{t("Click a cell to select it, drag inside it to move the photo. Empty cells export as background.")}</span>
      </div>
      <ErrorText>{error}</ErrorText>
    </SplitTool>
  );
}
