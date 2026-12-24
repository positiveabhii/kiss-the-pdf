"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Checkbox, Field, Notice, NumberInput, RangeInput } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { FileDropZone } from "@/features/tools/core/FileDropZone";
import { Panel, downloadFile } from "@/features/tools/kit/ui";
import { bytes } from "@/features/tools/kit/format";
import { SmallButton, SplitTool } from "../../design/design-ui";
import { ErrorText, ExportButton } from "../../design/icon-ui";
import { canEncodeWebp, canvasToBlob, makeCanvas } from "../shared/image-io";
import { PHOTO_ACCEPT, previewStyle, usePasteImages, usePhotos } from "./compose-ui";
import { baseName, fitWithin, type Rect } from "./geometry";
import { MAX_TILES, gridPostTiles, gridTiles, postingOrder, sizeTileCount, sizeTiles, tileName, type GridShape, type Tile } from "./split-layout";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import { errorText } from "../shared/user-error";

type Format = "image/jpeg" | "image/png" | "image/webp";
const EXT: Record<Format, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
type SplitBy = "grid" | "size";
type Order = "reading" | "posting";

const clampInt = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, Math.round(v)));

/**
 * Splits an image into tiles (rows × columns or a fixed tile size) and
 * downloads them as a ZIP. With `preset="instagram"` it becomes a 3-column
 * profile grid maker: crop, tile shape and posting order.
 */
export default function ImageSplitter({ preset }: { preset?: string }) {
  const t = useT();
  const grid = preset === "instagram";
  const { photos, errors, add, clear } = usePhotos(1);
  const photo = photos[0];
  const [splitBy, setSplitBy] = useState<SplitBy>("grid");
  const [rows, setRows] = useState(grid ? 3 : 2);
  const [cols, setCols] = useState(grid ? 3 : 2);
  const [tileW, setTileW] = useState(512);
  const [tileH, setTileH] = useState(512);
  const [keepPartial, setKeepPartial] = useState(true);
  const [shape, setShape] = useState<GridShape>("4:5");
  const [focus, setFocus] = useState({ x: 0.5, y: 0.5 });
  const [zoom, setZoom] = useState(1);
  const [order, setOrder] = useState<Order>(grid ? "posting" : "reading");
  const [format, setFormat] = useState<Format>(grid ? "image/jpeg" : "image/png");
  const [quality, setQuality] = useState(92);
  const [error, setError] = useState("");
  const [result, setResult] = useState("");
  const [webp] = useState(() => (typeof document === "undefined" ? true : canEncodeWebp()));
  const ref = useRef<HTMLCanvasElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number } | null>(null);

  const open = async (files: File[]) => {
    clear();
    setResult("");
    setFocus({ x: 0.5, y: 0.5 });
    setZoom(1);
    await add(files.slice(0, 1));
  };
  usePasteImages((f) => void open(f));

  // Tiles in source pixels, plus each tile's output size.
  const plan = useMemo(() => {
    if (!photo) return null;
    if (grid) {
      const g = gridPostTiles(photo.width, photo.height, rows, shape, focus.x, focus.y, zoom);
      return { view: g.crop, tiles: g.tiles, out: () => ({ w: g.tileW, h: g.tileH }), count: g.tiles.length, tooMany: false };
    }
    const count = splitBy === "grid" ? rows * cols : sizeTileCount(photo.width, photo.height, tileW, tileH, keepPartial);
    const tooMany = count > MAX_TILES;
    const tiles = tooMany ? [] : splitBy === "grid" ? gridTiles(photo.width, photo.height, rows, cols) : sizeTiles(photo.width, photo.height, tileW, tileH, keepPartial);
    const view: Rect = { x: 0, y: 0, w: photo.width, h: photo.height };
    return { view, tiles, out: (tile: Tile) => ({ w: tile.w, h: tile.h }), count, tooMany };
  }, [photo, grid, rows, cols, shape, focus, zoom, splitBy, tileW, tileH, keepPartial]);

  const ordered = useMemo(() => (plan ? (order === "posting" ? postingOrder(plan.tiles) : plan.tiles) : []), [plan, order]);
  const number = useMemo(() => new Map(ordered.map((tile, i) => [`${tile.row}-${tile.col}`, i + 1])), [ordered]);
  const tooSmall = !grid && plan ? plan.tiles.some((tile) => tile.w < 1 || tile.h < 1) : false;

  useEffect(() => {
    const c = ref.current;
    if (!c || !photo || !plan) return;
    const v = plan.view;
    const d = fitWithin(v.w, v.h, 1100);
    c.width = d.width;
    c.height = d.height;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(photo.bitmap, v.x, v.y, v.w, v.h, 0, 0, d.width, d.height);
    const k = d.width / v.w;
    ctx.lineWidth = Math.max(1, d.width / 500);
    const showNums = plan.tiles.length <= 120;
    for (const tile of plan.tiles) {
      const x = (tile.x - v.x) * k;
      const y = (tile.y - v.y) * k;
      const w = tile.w * k;
      const h = tile.h * k;
      ctx.strokeStyle = "rgba(255,255,255,0.95)";
      ctx.strokeRect(x, y, w, h);
      ctx.strokeStyle = "rgba(26,22,37,0.6)";
      ctx.setLineDash([4, 4]);
      ctx.strokeRect(x, y, w, h);
      ctx.setLineDash([]);
      if (showNums) {
        const n = String(number.get(`${tile.row}-${tile.col}`) ?? "");
        const fs = Math.max(10, Math.min(28, Math.min(w, h) / 4));
        ctx.font = `700 ${fs}px ui-monospace, monospace`;
        const tw = ctx.measureText(n).width + fs * 0.6;
        ctx.fillStyle = "rgba(26,22,37,0.8)";
        ctx.fillRect(x + 4, y + 4, tw, fs * 1.3);
        ctx.fillStyle = "#fff";
        ctx.textBaseline = "top";
        ctx.fillText(n, x + 4 + fs * 0.3, y + 4 + fs * 0.15);
      }
    }
  }, [photo, plan, number]);

  const render = async (tile: Tile): Promise<Blob> => {
    if (!photo || !plan) throw new Error(t("Open an image first."));
    const o = plan.out(tile);
    const canvas = makeCanvas(o.w, o.h);
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error(t("This browser couldn't create a drawing canvas."));
    if (format === "image/jpeg") {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, o.w, o.h);
    }
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(photo.bitmap, tile.x, tile.y, tile.w, tile.h, 0, 0, canvas.width, canvas.height);
    return canvasToBlob(canvas, format, quality / 100);
  };

  const nameFor = (tile: Tile, i: number) => tileName(photo?.name ?? "image", tile, EXT[format], order === "posting" ? { n: i + 1, total: ordered.length } : undefined);

  const zip = async () => {
    if (!plan || plan.tooMany) throw new Error(t("That makes more than {max} tiles. Use fewer rows and columns or larger tiles.", { max: MAX_TILES }));
    const { default: JSZip } = await import("jszip");
    const z = new JSZip();
    let total = 0;
    for (let i = 0; i < ordered.length; i++) {
      const blob = await render(ordered[i]);
      total += blob.size;
      z.file(nameFor(ordered[i], i), blob);
    }
    const out = await z.generateAsync({ type: "blob" });
    setResult(t("{count} tiles · {size} before zipping", { count: ordered.length, size: bytes(total) }));
    return out;
  };

  const downloadOne = async (tile: Tile) => {
    try {
      const i = ordered.indexOf(tile);
      downloadFile(await render(tile), nameFor(tile, i), format);
    } catch (e) {
      setError(errorText(e, t, msg("The tile couldn't be saved.")));
    }
  };

  const onPointerDown = (e: React.PointerEvent) => {
    if (!grid || !photo) return;
    (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
    drag.current = { x: e.clientX, y: e.clientY };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || !photo || !plan) return;
    const el = box.current;
    const k = el ? plan.view.w / el.clientWidth : 1;
    // Move the crop by the dragged distance in source pixels, keeping the focus where it can still move the crop.
    const hx = plan.view.w / 2 / photo.width;
    const hy = plan.view.h / 2 / photo.height;
    const f = {
      x: Math.min(1 - hx, Math.max(hx, (plan.view.x + plan.view.w / 2 - (e.clientX - d.x) * k) / photo.width)),
      y: Math.min(1 - hy, Math.max(hy, (plan.view.y + plan.view.h / 2 - (e.clientY - d.y) * k) / photo.height)),
    };
    drag.current = { x: e.clientX, y: e.clientY };
    setFocus(f);
  };

  const v = plan?.view;
  const base = baseName(photo?.name ?? "image");
  const tileSize = plan && plan.tiles[0] ? plan.out(plan.tiles[0]) : null;

  return (
    <SplitTool
      wide
      controls={
        <>
          <FileDropZone
            compact={!!photo}
            accept={PHOTO_ACCEPT}
            title={photo ? t("Replace {name}", { name: photo.name }) : grid ? msg("Choose a photo for your grid") : msg("Choose an image to split")}
            subtitle={msg("Drop an image, click to browse, or paste with Ctrl+V.")}
            onFiles={(f) => void open(f)}
            onRejected={(f) => f.length && setError(t("{name}: not an image this tool can open.", { name: f[0].name }))}
          />
          {errors.map((m) => (
            <ErrorText key={m}>{m}</ErrorText>
          ))}
          {grid ? (
            <>
              <Field label={msg("Rows")} htmlFor="is-rows" hint={msg("Three columns, as on a profile grid.")}>
                <NumberInput id="is-rows" value={rows} min={1} max={10} onChange={(n) => setRows(clampInt(n, 1, 10))} />
              </Field>
              <SegmentedControl
                label={msg("Tile shape")}
                size="sm"
                value={shape}
                onChange={setShape}
                options={[
                  { value: "1:1", label: msg("Square 1:1") },
                  { value: "4:5", label: msg("Portrait 4:5") },
                  { value: "3:4", label: msg("Portrait 3:4") },
                ]}
              />
              <Field label={msg("Zoom")} htmlFor="is-zoom" hint={msg("Drag the preview to choose which part of the photo is used.")}>
                <RangeInput id="is-zoom" min={1} max={3} step={0.05} value={zoom} onChange={setZoom} format={(z) => `${z.toFixed(2)}×`} />
              </Field>
              <SmallButton onClick={() => (setFocus({ x: 0.5, y: 0.5 }), setZoom(1))}>{t("Centre the crop")}</SmallButton>
            </>
          ) : (
            <>
              <SegmentedControl
                label={msg("Split by")}
                size="sm"
                value={splitBy}
                onChange={setSplitBy}
                options={[
                  { value: "grid", label: msg("Rows × columns") },
                  { value: "size", label: msg("Tile size") },
                ]}
              />
              {splitBy === "grid" ? (
                <div className="grid grid-cols-2 gap-3">
                  <Field label={msg("Rows")} htmlFor="is-rows">
                    <NumberInput id="is-rows" value={rows} min={1} max={20} onChange={(n) => setRows(clampInt(n, 1, 20))} />
                  </Field>
                  <Field label={msg("Columns")} htmlFor="is-cols">
                    <NumberInput id="is-cols" value={cols} min={1} max={20} onChange={(n) => setCols(clampInt(n, 1, 20))} />
                  </Field>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <Field label={msg("Tile width (px)")} htmlFor="is-tw">
                      <NumberInput id="is-tw" value={tileW} min={16} max={16000} onChange={(n) => setTileW(clampInt(n, 16, 16000))} />
                    </Field>
                    <Field label={msg("Tile height (px)")} htmlFor="is-th">
                      <NumberInput id="is-th" value={tileH} min={16} max={16000} onChange={(n) => setTileH(clampInt(n, 16, 16000))} />
                    </Field>
                  </div>
                  <Checkbox id="is-partial" label={msg("Keep smaller tiles at the right and bottom edges")} checked={keepPartial} onChange={setKeepPartial} />
                </>
              )}
              <div className="flex flex-wrap gap-1.5">
                {[
                  [1, 2],
                  [2, 1],
                  [2, 2],
                  [3, 3],
                  [4, 4],
                ].map(([r, c]) => (
                  <SmallButton key={`${r}x${c}`} active={splitBy === "grid" && rows === r && cols === c} onClick={() => (setSplitBy("grid"), setRows(r), setCols(c))}>
                    {r} × {c}
                  </SmallButton>
                ))}
              </div>
            </>
          )}
          <SegmentedControl
            label={msg("File order")}
            size="sm"
            value={order}
            onChange={setOrder}
            options={[
              { value: "reading", label: msg("Reading order") },
              { value: "posting", label: msg("Posting order") },
            ]}
          />
          <p className="text-[11px] text-ink-muted">
            {order === "posting"
              ? t("Posting order numbers the bottom-right tile 1 and the top-left tile last, because a profile grid shows the newest post first.")
              : t("Reading order goes left to right, top to bottom. Files are named by row and column.")}
          </p>
          <SegmentedControl
            label={msg("Format")}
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
            <Field label={msg("Quality")} htmlFor="is-q">
              <RangeInput id="is-q" min={50} max={100} value={quality} onChange={setQuality} format={(q) => `${q}%`} />
            </Field>
          )}
        </>
      }
    >
      <Panel
        title={photo && plan ? `${t("{count} tiles", { count: plan.count })}${tileSize ? ` · ${t("{size} px each", { size: `${tileSize.w}×${tileSize.h}` })}` : ""}` : msg("Preview")}
        bodyClassName="bg-cream p-2"
      >
        {photo && v && !plan?.tooMany ? (
          <div className="flex justify-center">
            <div
              ref={box}
              className={`relative ${grid ? "cursor-move touch-none" : ""}`}
              style={previewStyle(v.w, v.h)}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={() => (drag.current = null)}
              onPointerCancel={() => (drag.current = null)}
            >
              <canvas ref={ref} role="img" aria-label={t("{name} with the split lines", { name: photo.name })} className="block h-full w-full border-2 border-ink" />
              {!grid && plan && plan.tiles.length <= 100 && (
                <div className="absolute inset-0">
                  {plan.tiles.map((tile) => (
                    <button
                      key={`${tile.row}-${tile.col}`}
                      type="button"
                      aria-label={t("Download tile row {row}, column {column}", { row: tile.row + 1, column: tile.col + 1 })}
                      title={t("Download this tile")}
                      onClick={() => void downloadOne(tile)}
                      className="absolute hover:bg-violet/20 focus-visible:bg-violet/20 focus-visible:outline-none"
                      style={{ left: `${(tile.x / v.w) * 100}%`, top: `${(tile.y / v.h) * 100}%`, width: `${(tile.w / v.w) * 100}%`, height: `${(tile.h / v.h) * 100}%` }}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : photo && plan?.tooMany ? (
          <p className="p-6 text-center text-sm text-ink-muted">
            {t("That makes {count} tiles; the most is {max}. Use fewer rows and columns or larger tiles.", { count: plan.count, max: MAX_TILES })}
          </p>
        ) : (
          <p className="p-8 text-center text-sm text-ink-muted">{grid ? t("Open a wide or tall photo to split it into a 3-column grid.") : t("Open an image to see where it will be cut.")}</p>
        )}
      </Panel>
      {grid && photo && tileSize && tileSize.w < 1080 && (
        <Notice>{t("This photo gives tiles {width} px wide. They are not enlarged; a larger photo gives sharper tiles (1080 px wide is the usual upload size).", { width: String(tileSize.w) })}</Notice>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <ExportButton primary label={t("Download all as ZIP")} fileName={`${base}-${grid ? "grid" : "tiles"}.zip`} onError={setError} disabled={!photo || !plan || plan.tooMany || tooSmall} make={zip} />
        <span className="min-w-0 flex-1 text-[11px] text-ink-muted">
          {result || (grid ? t("Upload the files in number order, 1 first.") : photo ? t("Click a tile in the preview to download just that one.") : "")}
        </span>
      </div>
      <ErrorText>{error}</ErrorText>
    </SplitTool>
  );
}
