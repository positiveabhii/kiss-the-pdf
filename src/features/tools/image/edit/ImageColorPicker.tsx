"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Trash2, X } from "lucide-react";
import { Notice } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { CopyButton, Panel } from "@/features/tools/kit/ui";
import { GroupLabel, SmallButton, SplitTool } from "../../design/design-ui";
import { ErrorText } from "../../design/icon-ui";
import { drawScaled, makeCanvas } from "../shared/image-io";
import { fitInside } from "./edit-core";
import { ImagePicker, PreviewBox, useSingleImage } from "./edit-ui";
import { asCssVariables, clampPx, formats, inkOn, sampleAt, type Picked } from "./picker-core";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const PREVIEW_SIDE = 1100;
const LOUPE_CELLS = 11;
const LOUPE_PX = 132;
const MAX_PICKS = 60;

type Point = { x: number; y: number };

/** Click or hover anywhere on an image to read the exact pixel colour, with a magnifier and a list of picked colours. */
export default function ImageColorPicker() {
  const t = useT();
  const [error, setError] = useState("");
  const [cursor, setCursor] = useState<Point | null>(null);
  const { img, open } = useSingleImage(setError, () => setCursor(null));
  const [size, setSize] = useState<1 | 3 | 5>(1);
  const [picks, setPicks] = useState<Picked[]>([]);
  const view = useRef<HTMLCanvasElement>(null);
  const loupe = useRef<HTMLCanvasElement>(null);

  /** Full-size pixels live in an offscreen canvas; small regions are read on demand. */
  const source = useMemo(() => {
    if (!img) return null;
    const c = makeCanvas(img.width, img.height);
    const ctx = c.getContext("2d", { willReadFrequently: true })!;
    ctx.drawImage(img.bitmap, 0, 0);
    return ctx;
  }, [img]);
  const fit = useMemo(() => (img ? fitInside(img.width, img.height, PREVIEW_SIDE, PREVIEW_SIDE) : null), [img]);

  useEffect(() => {
    const c = view.current;
    if (!c || !img || !fit) return;
    c.width = fit.width;
    c.height = fit.height;
    c.getContext("2d")!.drawImage(drawScaled(img.bitmap, fit.width, fit.height), 0, 0);
  }, [img, fit]);

  // Paste an image from the clipboard.
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const file = [...(e.clipboardData?.files ?? [])].find((f) => f.type.startsWith("image/"));
      if (file) open([file]);
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  });

  const read = (p: Point) => {
    if (!source || !img) return null;
    const half = Math.floor(LOUPE_CELLS / 2);
    const x0 = Math.max(0, p.x - half);
    const y0 = Math.max(0, p.y - half);
    const w = Math.min(img.width, p.x + half + 1) - x0;
    const h = Math.min(img.height, p.y + half + 1) - y0;
    const region = source.getImageData(x0, y0, w, h);
    return { region, x0, y0, colour: sampleAt(region, p.x - x0, p.y - y0, size) };
  };
  const hover = cursor ? read(cursor) : null;

  useEffect(() => {
    const c = loupe.current;
    if (!c) return;
    const ctx = c.getContext("2d")!;
    ctx.clearRect(0, 0, LOUPE_PX, LOUPE_PX);
    if (!hover || !cursor) return;
    const cell = LOUPE_PX / LOUPE_CELLS;
    const half = Math.floor(LOUPE_CELLS / 2);
    const { region, x0, y0 } = hover;
    for (let j = 0; j < LOUPE_CELLS; j++) {
      for (let i = 0; i < LOUPE_CELLS; i++) {
        const sx = cursor.x - half + i - x0;
        const sy = cursor.y - half + j - y0;
        if (sx < 0 || sy < 0 || sx >= region.width || sy >= region.height) continue;
        const k = (sy * region.width + sx) * 4;
        ctx.fillStyle = `rgba(${region.data[k]}, ${region.data[k + 1]}, ${region.data[k + 2]}, ${region.data[k + 3] / 255})`;
        ctx.fillRect(i * cell, j * cell, cell, cell);
      }
    }
    ctx.strokeStyle = "rgba(0, 0, 0, 0.12)";
    ctx.lineWidth = 1;
    for (let i = 1; i < LOUPE_CELLS; i++) {
      ctx.beginPath();
      ctx.moveTo(i * cell, 0);
      ctx.lineTo(i * cell, LOUPE_PX);
      ctx.moveTo(0, i * cell);
      ctx.lineTo(LOUPE_PX, i * cell);
      ctx.stroke();
    }
    const box = Math.floor(size / 2);
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#ffffff";
    ctx.strokeRect((half - box) * cell, (half - box) * cell, cell * size, cell * size);
    ctx.strokeStyle = "#111111";
    ctx.strokeRect((half - box) * cell - 2, (half - box) * cell - 2, cell * size + 4, cell * size + 4);
  });

  const toImage = (e: React.MouseEvent<HTMLCanvasElement>): Point | null => {
    if (!img) return null;
    const r = e.currentTarget.getBoundingClientRect();
    return { x: clampPx(((e.clientX - r.left) / r.width) * img.width, img.width), y: clampPx(((e.clientY - r.top) / r.height) * img.height, img.height) };
  };
  const pick = (p: Point | null) => {
    const res = p && read(p);
    if (!res) return;
    setPicks((list) => [res.colour, ...list].slice(0, MAX_PICKS));
  };
  const onKey = (e: React.KeyboardEvent) => {
    if (!img) return;
    const step = e.shiftKey ? 10 : 1;
    const cur = cursor ?? { x: Math.floor(img.width / 2), y: Math.floor(img.height / 2) };
    const moves: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    if (moves[e.key]) {
      e.preventDefault();
      setCursor({ x: clampPx(cur.x + moves[e.key][0], img.width), y: clampPx(cur.y + moves[e.key][1], img.height) });
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      pick(cur);
    }
  };

  const hoverFormats = hover ? formats(hover.colour) : null;
  const allHex = picks.map((c) => formats(c).hex).join("\n");

  return (
    <SplitTool
      wide
      title={t("Colour picker")}
      controls={
        <>
          <ImagePicker hasImage={!!img} name={img?.file.name} onFiles={open} onError={setError} title={msg("Choose an image, or paste one")} />
          <ErrorText>{error}</ErrorText>
          <SegmentedControl
            label={msg("Sample")}
            size="sm"
            value={size}
            onChange={setSize}
            options={[
              { value: 1, label: msg("1 pixel") },
              { value: 3, label: msg("3 × 3 average") },
              { value: 5, label: msg("5 × 5 average") },
            ]}
          />
          <div className="space-y-2">
            <GroupLabel>{t("Under the cursor")}</GroupLabel>
            <div className="flex items-start gap-3">
              <canvas ref={loupe} width={LOUPE_PX} height={LOUPE_PX} className="kp-checker shrink-0 rounded-lg border-2 border-ink" aria-hidden="true" />
              <div className="min-w-0 flex-1 space-y-1.5" aria-live="polite">
                {hover && hoverFormats && cursor ? (
                  <>
                    <div className="h-10 rounded-lg border-2 border-ink" style={{ background: hoverFormats.rgb }} />
                    <p className="font-mono text-sm font-bold text-ink">{hoverFormats.hex}</p>
                    <p className="font-mono text-[11px] text-ink-soft">{hoverFormats.rgb}</p>
                    <p className="font-mono text-[11px] text-ink-soft">{hoverFormats.hsl}</p>
                    <p className="font-mono text-[11px] text-ink-muted">
                      x {cursor.x}, y {cursor.y}
                    </p>
                  </>
                ) : (
                  <p className="text-xs text-ink-muted">{img ? t("Move over the image to magnify it. Click to keep a colour.") : t("Open an image to start.")}</p>
                )}
              </div>
            </div>
          </div>
          <div className="space-y-2 border-t-2 border-ink/10 pt-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <GroupLabel className="mr-auto">{t("Picked · {count}", { count: picks.length })}</GroupLabel>
              <CopyButton text={allHex} label={msg("Copy HEX list")} />
              <CopyButton text={picks.length ? asCssVariables([...picks].reverse()) : ""} label={msg("Copy CSS")} />
              <SmallButton onClick={() => setPicks([])} disabled={!picks.length} ariaLabel={t("Clear picked colours")}>
                <Trash2 size={13} />
              </SmallButton>
            </div>
            {picks.length ? (
              <ul className="space-y-1.5">
                {picks.map((c, i) => {
                  const f = formats(c);
                  return (
                    <li key={`${i}-${f.hex}`} className="flex items-center gap-2 rounded-lg border-2 border-ink/15 p-1.5">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border-2 border-ink text-[10px] font-bold" style={{ background: f.rgb, color: inkOn(c) }} aria-hidden="true">
                        {picks.length - i}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-mono text-xs font-bold text-ink">{f.hex}</p>
                        <p className="truncate font-mono text-[10px] text-ink-muted">{f.rgb} · {f.hsl}</p>
                      </div>
                      <CopyButton text={f.hex} label={t("Copy {label}", { label: f.hex })} size="icon" />
                      <CopyButton text={f.rgb} label={msg("Copy RGB")} size="icon" className="hidden sm:inline-flex" />
                      <CopyButton text={f.hsl} label={msg("Copy HSL")} size="icon" className="hidden sm:inline-flex" />
                      <button type="button" aria-label={t("Remove {name}", { name: f.hex })} onClick={() => setPicks((l) => l.filter((_, j) => j !== i))} className="rounded-md p-1.5 hover:bg-coral-soft">
                        <X size={14} />
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="text-xs text-ink-muted">{t("Colours you click appear here, newest first.")}</p>
            )}
          </div>
        </>
      }
    >
      <Panel title={img ? `${img.file.name} · ${img.width} × ${img.height} px` : msg("Image")}>
        {img ? (
          <div className="space-y-2">
            <PreviewBox>
              <canvas
                ref={view}
                tabIndex={0}
                role="img"
                aria-label={t("Image. Move the pointer or use the arrow keys to inspect a pixel; click or press Enter to keep its colour.")}
                className="block h-auto max-h-[66dvh] w-auto max-w-full cursor-crosshair touch-none focus:outline-none focus-visible:ring-2 focus-visible:ring-violet"
                onPointerMove={(e) => setCursor(toImage(e))}
                onPointerDown={(e) => setCursor(toImage(e))}
                onClick={(e) => pick(toImage(e))}
                onKeyDown={onKey}
              />
            </PreviewBox>
            <p className="text-[11px] text-ink-muted">{t("Colours are read from the full-size image, not the scaled preview. Arrow keys move one pixel (Shift: ten); Enter keeps the colour.")}</p>
          </div>
        ) : (
          <Notice>{t("Open or paste a screenshot, photo or design. The image is read on this device only. For a palette of the main colours instead of one exact pixel, use the Color Extractor.")}</Notice>
        )}
      </Panel>
    </SplitTool>
  );
}
