"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ImageIcon, RotateCcw } from "lucide-react";
import { Field, Notice, RangeInput } from "@/features/tools/core/ui";
import { FileDropZone } from "@/features/tools/core/FileDropZone";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { Chip, CopyButton, DownloadButton, Panel } from "@/features/tools/kit/ui";
import { num } from "@/features/tools/kit/format";
import { formatRgb, readableOn, rgbToHex, rgbToOklch, type RGB } from "./color";
import { toCssVars, toJson, toTailwindV4 } from "./color-palette";
import { dominantColors, type Cluster } from "./color-vision";
import { loadImage, makeCanvas, slugName } from "./canvas";
import { GroupLabel, SmallButton, SplitTool } from "./design-ui";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const ANALYSIS_MAX = 220;
const PREVIEW_MAX = 900;

function sampleScene(): HTMLCanvasElement {
  const { canvas, ctx } = makeCanvas(600, 400);
  const sky = ctx.createLinearGradient(0, 0, 0, 260);
  sky.addColorStop(0, "#2b2d6e");
  sky.addColorStop(1, "#f28c6a");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 600, 400);
  ctx.fillStyle = "#ffd45c";
  ctx.beginPath();
  ctx.arc(420, 230, 60, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#3b5d50";
  ctx.beginPath();
  ctx.moveTo(0, 300);
  ctx.quadraticCurveTo(160, 180, 330, 290);
  ctx.quadraticCurveTo(470, 360, 600, 260);
  ctx.lineTo(600, 400);
  ctx.lineTo(0, 400);
  ctx.fill();
  ctx.fillStyle = "#1d3330";
  ctx.fillRect(0, 350, 600, 50);
  return canvas;
}

export default function ColorExtractor({ count: count0 = 6 }: { count?: number }) {
  const t = useT();
  const [source, setSource] = useState<CanvasImageSource & { width: number; height: number } | null>(null);
  const [name, setName] = useState("image");
  const [count, setCount] = useState(Math.min(16, Math.max(2, count0)));
  const [sort, setSort] = useState<"share" | "light" | "hue">("share");
  const [fmt, setFmt] = useState<"css" | "tailwind" | "json" | "list">("css");
  const [picked, setPicked] = useState<RGB | null>(null);
  const [error, setError] = useState<string | null>(null);
  const previewRef = useRef<HTMLCanvasElement>(null);

  const open = async (f: File) => {
    setError(null);
    try {
      const img = await loadImage(f);
      setSource(Object.assign(img, { width: img.naturalWidth, height: img.naturalHeight }));
      setName(slugName(f.name.replace(/\.[^.]+$/, "")));
      setPicked(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  // Small copy for k-means; the preview canvas is drawn separately at a readable size.
  const pixels = useMemo(() => {
    if (!source) return null;
    const s = Math.min(1, ANALYSIS_MAX / Math.max(source.width, source.height));
    const { ctx } = makeCanvas(source.width * s, source.height * s);
    ctx.drawImage(source, 0, 0, ctx.canvas.width, ctx.canvas.height);
    return ctx.getImageData(0, 0, ctx.canvas.width, ctx.canvas.height).data;
  }, [source]);

  const clusters: Cluster[] = useMemo(() => (pixels ? dominantColors(pixels, count, { seed: 7 }) : []), [pixels, count]);

  const sorted = useMemo(() => {
    const list = [...clusters];
    if (sort === "light") list.sort((a, b) => rgbToOklch(b.color).l - rgbToOklch(a.color).l);
    if (sort === "hue") list.sort((a, b) => rgbToOklch(a.color).h - rgbToOklch(b.color).h);
    return list;
  }, [clusters, sort]);

  useEffect(() => {
    const c = previewRef.current;
    if (!c || !source) return;
    const s = Math.min(1, PREVIEW_MAX / Math.max(source.width, source.height));
    c.width = Math.max(1, Math.round(source.width * s));
    c.height = Math.max(1, Math.round(source.height * s));
    c.getContext("2d")?.drawImage(source, 0, 0, c.width, c.height);
  }, [source]);

  const pickAt = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const c = previewRef.current;
    if (!c) return;
    const rect = c.getBoundingClientRect();
    const x = Math.floor(((e.clientX - rect.left) / rect.width) * c.width);
    const y = Math.floor(((e.clientY - rect.top) / rect.height) * c.height);
    const d = c.getContext("2d")?.getImageData(x, y, 1, 1).data;
    if (d) setPicked({ r: d[0], g: d[1], b: d[2] });
  };

  const swatches = sorted.map((c, i) => ({ name: `${name}-${i + 1}`, hex: rgbToHex(c.color, false) }));
  const code =
    fmt === "css" ? toCssVars(swatches) : fmt === "tailwind" ? toTailwindV4(swatches) : fmt === "json" ? toJson(swatches) : swatches.map((s) => s.hex).join("\n");

  return (
    <SplitTool
      wide
      title={msg("Image")}
      controls={
        <>
          {!source ? (
            <>
              <FileDropZone accept="image/*" title={msg("Drop an image")} subtitle={msg("Photo, logo, artwork or screenshot")} onFiles={(f) => void open(f[0])} onRejected={() => setError(msg("That file isn't an image."))} />
              <SmallButton
                onClick={() => {
                  setSource(sampleScene());
                  setName("sample");
                }}
              >
                <ImageIcon size={13} />{" "}{t("Try a sample image")}
              </SmallButton>
              {error && <Notice tone="error">{t(error)}</Notice>}
            </>
          ) : (
            <>
              <div className="space-y-1.5">
                <GroupLabel>{t("Click the image to pick any pixel")}</GroupLabel>
                <canvas ref={previewRef} onClick={pickAt} className="block h-auto max-h-[38dvh] w-full cursor-crosshair rounded-lg border-2 border-ink object-contain" aria-label={t("Uploaded image; click to pick a colour")} />
              </div>
              {picked && (
                <div className="flex items-center gap-2 rounded-lg border-2 border-ink bg-white p-2">
                  <span className="h-8 w-8 shrink-0 rounded-md border-2 border-ink" style={{ background: rgbToHex(picked, false) }} aria-hidden="true" />
                  <span className="min-w-0 flex-1 font-mono text-xs">
                    {rgbToHex(picked, false).toUpperCase()} · {formatRgb(picked)}
                  </span>
                  <CopyButton text={rgbToHex(picked, false)} size="icon" label={msg("Copy picked HEX")} />
                </div>
              )}
              <SmallButton
                onClick={() => {
                  setSource(null);
                  setPicked(null);
                }}
              >
                <RotateCcw size={13} />{" "}{t("Another image")}
              </SmallButton>
            </>
          )}
          <Field label={msg("Number of colours")} htmlFor="ce-count">
            <RangeInput id="ce-count" min={2} max={16} value={count} onChange={setCount} />
          </Field>
          <SegmentedControl
            label={msg("Sort by")}
            size="sm"
            value={sort}
            onChange={setSort}
            options={[
              { value: "share", label: msg("Most used") },
              { value: "light", label: msg("Lightness") },
              { value: "hue", label: msg("Hue") },
            ]}
          />
        </>
      }
    >
      {!source ? (
        <Panel title={msg("Palette")}>
          <p className="text-sm text-ink-muted">{t("Add an image to extract its main colours. The image is analysed in your browser and never uploaded.")}</p>
        </Panel>
      ) : (
        <>
          <div className="flex h-20 overflow-hidden rounded-xl border-2 border-ink shadow-chunky-sm" role="img" aria-label={sorted.map((c) => `${rgbToHex(c.color, false)} ${Math.round(c.share * 100)}%`).join(", ")}>
            {sorted.map((c, i) => (
              <span key={i} style={{ background: rgbToHex(c.color, false), flexGrow: Math.max(c.share, 0.02) }} />
            ))}
          </div>
          <Panel title={t("{count} colours", { count: sorted.length })} bodyClassName="p-0">
            <ul className="kp-scroll grid max-h-[34dvh] gap-px overflow-auto bg-ink/10 sm:grid-cols-2">
              {sorted.map((c, i) => {
                const hex = rgbToHex(c.color, false);
                return (
                  <li key={i} className="flex items-center gap-2 bg-white px-2 py-1.5">
                    <span className="flex h-9 w-12 shrink-0 items-end justify-end rounded-md border-2 border-ink p-0.5 font-mono text-[9px] font-bold" style={{ background: hex, color: readableOn(c.color) }}>
                      {num(c.share * 100, 1)}%
                    </span>
                    <span className="min-w-0 flex-1 font-mono text-[12px] leading-tight text-ink">
                      <span className="block font-bold">{hex.toUpperCase()}</span>
                      <span className="block truncate text-ink-muted">{formatRgb(c.color)}</span>
                    </span>
                    <CopyButton text={hex} size="icon" label={t("Copy {value}", { value: hex })} />
                    <CopyButton text={formatRgb(c.color)} size="icon" label={t("Copy {value}", { value: formatRgb(c.color) })} />
                  </li>
                );
              })}
            </ul>
          </Panel>
          <Panel
            title={
              <span className="flex flex-wrap gap-1.5 normal-case tracking-normal">
                {(
                  [
                    ["css", "CSS"],
                    ["tailwind", "Tailwind v4"],
                    ["json", "JSON"],
                    ["list", msg("HEX list")],
                  ] as const
                ).map(([v, l]) => (
                  <Chip key={v} active={fmt === v} onClick={() => setFmt(v)}>
                    {t(l)}
                  </Chip>
                ))}
              </span>
            }
            bodyClassName="p-0"
            actions={
              <>
                <DownloadButton data={code} fileName={`${name}-palette.${fmt === "json" ? "json" : fmt === "list" ? "txt" : "css"}`} />
                <CopyButton text={code} />
              </>
            }
          >
            <pre className="kp-scroll max-h-[20dvh] overflow-auto whitespace-pre p-3 font-mono text-[12.5px] leading-relaxed text-ink">{code}</pre>
          </Panel>
        </>
      )}
    </SplitTool>
  );
}
