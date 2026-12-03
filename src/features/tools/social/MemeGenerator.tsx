"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { X } from "lucide-react";
import { Checkbox, Field, NumberInput, RangeInput, Select, TextArea, TextInput } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { FileDropZone } from "@/features/tools/core/FileDropZone";
import { Panel } from "@/features/tools/kit/ui";
import { AiAssist } from "../ai-kit/AiAssist";
import { ColorField, SplitTool } from "../design/design-ui";
import { ErrorText, ExportButton } from "../design/icon-ui";
import { canvasToBlob, loadImage, makeCanvas, slugName } from "../design/canvas";
import { FONT_STACKS, stackFor } from "../design/icon-render";
import { fitFontSize, wrapText } from "../design/img-og";
import { captionBarHeight, fitWithin, memeText, sizeError } from "./image-core";
import { memeCaptionsAction, type MemeCaption } from "./images-ai";
import { imageForAi } from "./image-ui";

type Mode = "meme" | "caption";

type Meme = {
  mode: Mode;
  top: string;
  bottom: string;
  caption: string;
  uppercase: boolean;
  fill: string;
  stroke: string;
  strokeScale: number;
  sizeScale: number;
  position: "above" | "below";
  bar: string;
  ink: string;
  font: string;
  captionSize: number;
  align: CanvasTextAlign;
};

const MEME_FONT = "Impact, Anton, 'Haettenschweiler', 'Arial Narrow Bold', 'Arial Black', sans-serif";
const MAX_SIDE = 2400;

type Source = { img: HTMLImageElement | null; blankW: number; blankH: number; blankColor: string };

/** Size of the picture area (before any caption bar). */
function baseSize(src: Source) {
  return src.img ? fitWithin(src.img.naturalWidth, src.img.naturalHeight, MAX_SIDE) : { width: src.blankW, height: src.blankH };
}

/** Lines and bar height for caption mode at a given picture width. */
function captionLayout(ctx: CanvasRenderingContext2D, m: Meme, w: number) {
  const size = Math.max(12, (w * m.captionSize) / 100);
  const pad = Math.round(size * 0.9);
  ctx.font = `600 ${size}px ${stackFor(m.font)}`;
  const lines = m.caption.trim() ? wrapText(m.caption.trim(), w - pad * 2, (s) => ctx.measureText(s).width).lines : [];
  return { size, pad, lines, bar: captionBarHeight(lines.length, size, 1.28, pad) };
}

/** Output size for the current settings (caption mode adds the bar). */
export function outputSize(ctx: CanvasRenderingContext2D, m: Meme, src: Source) {
  const b = baseSize(src);
  if (m.mode === "meme") return b;
  return { width: b.width, height: b.height + captionLayout(ctx, m, b.width).bar };
}

export function drawMeme(ctx: CanvasRenderingContext2D, m: Meme, src: Source) {
  const { width: w, height: h } = baseSize(src);
  const layout = m.mode === "caption" ? captionLayout(ctx, m, w) : null;
  const imgY = layout && m.position === "above" ? layout.bar : 0;
  const totalH = h + (layout?.bar ?? 0);
  ctx.clearRect(0, 0, w, totalH);
  if (src.img) {
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(src.img, 0, imgY, w, h);
  } else {
    ctx.fillStyle = src.blankColor;
    ctx.fillRect(0, imgY, w, h);
  }

  if (layout) {
    if (!layout.bar) return;
    const barY = m.position === "above" ? 0 : h;
    ctx.fillStyle = m.bar;
    ctx.fillRect(0, barY, w, layout.bar);
    ctx.font = `600 ${layout.size}px ${stackFor(m.font)}`;
    ctx.fillStyle = m.ink;
    ctx.textAlign = m.align;
    ctx.textBaseline = "top";
    const x = m.align === "center" ? w / 2 : m.align === "right" ? w - layout.pad : layout.pad;
    const lh = layout.size * 1.28;
    layout.lines.forEach((l, i) => ctx.fillText(l, x, barY + layout.pad + i * lh + (lh - layout.size) / 2));
    return;
  }

  const maxW = w * 0.92;
  const draw = (raw: string, where: "top" | "bottom") => {
    const text = memeText(raw.trim(), m.uppercase);
    if (!text) return;
    const measureAt = (size: number) => {
      ctx.font = `${size}px ${MEME_FONT}`;
      return (s: string) => ctx.measureText(s).width;
    };
    const size = Math.round(fitFontSize(text, maxW, 3, (h / 7) * m.sizeScale, Math.max(12, h / 28), measureAt));
    ctx.font = `${size}px ${MEME_FONT}`;
    const lines = wrapText(text, maxW, (s) => ctx.measureText(s).width, 3).lines;
    const lh = size * 1.08;
    const margin = h * 0.03;
    const startY = where === "top" ? margin : h - margin - lines.length * lh;
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.lineJoin = "round";
    ctx.miterLimit = 2;
    ctx.lineWidth = Math.max(2, (size / 7) * m.strokeScale);
    ctx.strokeStyle = m.stroke;
    ctx.fillStyle = m.fill;
    lines.forEach((l, i) => {
      if (m.strokeScale > 0) ctx.strokeText(l, w / 2, startY + i * lh);
      ctx.fillText(l, w / 2, startY + i * lh);
    });
  };
  draw(m.top, "top");
  draw(m.bottom, "bottom");
}

/** Classic top/bottom meme text, or a clean caption bar above or below a picture. */
export default function MemeGenerator({ mode }: { mode?: string }) {
  const startMode: Mode = mode === "caption" ? "caption" : "meme";
  const [m, setM] = useState<Meme>({
    mode: startMode,
    top: "When the code works on the first try",
    bottom: "Suspicious, but I'll take it",
    caption: "When the code works on the first try and you have no idea why.",
    uppercase: true,
    fill: "#ffffff",
    stroke: "#000000",
    strokeScale: 1,
    sizeScale: 1,
    position: "above",
    bar: "#ffffff",
    ink: "#111111",
    font: "sans",
    captionSize: 5,
    align: "left",
  });
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [name, setName] = useState("");
  const [blankW, setBlankW] = useState(1080);
  const [blankH, setBlankH] = useState(1080);
  const [blankColor, setBlankColor] = useState("#5b3df5");
  const [sendImage, setSendImage] = useState(false);
  const [error, setError] = useState("");
  const ref = useRef<HTMLCanvasElement>(null);
  const set = <K extends keyof Meme>(k: K, v: Meme[K]) => setM((p) => ({ ...p, [k]: v }));

  const blankError = img ? "" : sizeError(blankW, blankH);
  const src: Source = { img, blankW: Math.round(blankW), blankH: Math.round(blankH), blankColor };
  const dims = useMemo(
    () => (blankError ? { width: 1, height: 1 } : outputSize(makeCanvas(1, 1).ctx, m, { img, blankW: Math.round(blankW), blankH: Math.round(blankH), blankColor })),
    [m, img, blankW, blankH, blankColor, blankError]
  );

  useEffect(() => {
    const c = ref.current;
    if (!c || blankError) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    c.width = dims.width;
    c.height = dims.height;
    drawMeme(ctx, m, { img, blankW: Math.round(blankW), blankH: Math.round(blankH), blankColor });
  }, [m, img, blankW, blankH, blankColor, blankError, dims]);

  const exportAs = async (type: "image/png" | "image/jpeg") => {
    if (blankError) throw new Error(blankError);
    const probe = makeCanvas(1, 1).ctx;
    const s = outputSize(probe, m, src);
    const { canvas, ctx } = makeCanvas(s.width, s.height);
    drawMeme(ctx, m, src);
    return canvasToBlob(canvas, type, 0.92);
  };
  const applyCaption = (c: MemeCaption) =>
    setM((p) => (p.mode === "caption" ? { ...p, caption: [c.top, c.bottom].filter(Boolean).join(" ") } : { ...p, top: c.top, bottom: c.bottom }));
  const fileBase = slugName(m.mode === "caption" ? m.caption : `${m.top} ${m.bottom}`, "meme");

  return (
    <SplitTool
      wide
      controls={
        <>
          <div className="flex flex-wrap items-center gap-2">
            <AiAssist
              title="AI captions"
              actions={[
                {
                  ...memeCaptionsAction({ mode: m.mode, hasImage: Boolean(img), sendImage, image: () => (img ? imageForAi(img, 768) : Promise.resolve([])), apply: applyCaption }),
                  render: (list: MemeCaption[]) => (
                    <ul className="space-y-2">
                      {list.map((c, i) => (
                        <li key={i} className="flex items-start gap-2 rounded-lg border-2 border-ink/15 p-2 text-[13px] text-ink">
                          <span className="min-w-0 flex-1">
                            {c.top}
                            {c.bottom && <span className="block font-semibold">{c.bottom}</span>}
                          </span>
                          <button type="button" onClick={() => applyCaption(c)} className="shrink-0 rounded-md border-2 border-ink bg-white px-2 py-0.5 text-[11px] font-bold hover:bg-butter-soft">
                            Use
                          </button>
                        </li>
                      ))}
                    </ul>
                  ),
                },
              ]}
            />
            <Checkbox id="mg-send" label="Let AI see the picture" checked={sendImage} onChange={setSendImage} />
          </div>
          <SegmentedControl
            label="Style"
            size="sm"
            value={m.mode}
            onChange={(v) => set("mode", v)}
            options={[
              { value: "meme", label: "Top and bottom text" },
              { value: "caption", label: "Caption bar" },
            ]}
          />
          <div className="flex items-center gap-2">
            <div className="min-w-0 flex-1">
              <FileDropZone
                compact
                accept="image/png,image/jpeg,image/webp,image/gif,image/avif,image/bmp"
                title={name ? `Replace ${name}` : "Choose a picture"}
                onFiles={async (f) => {
                  try {
                    setImg(await loadImage(f[0]));
                    setName(f[0].name);
                    setError("");
                  } catch (e) {
                    setError(e instanceof Error ? e.message : "This picture couldn't be opened.");
                  }
                }}
                onRejected={() => setError("Use a PNG, JPG, WebP, GIF, AVIF or BMP image.")}
              />
            </div>
            {img && (
              <button type="button" aria-label="Remove picture" onClick={() => (setImg(null), setName(""))} className="rounded-md p-1.5 hover:bg-coral-soft">
                <X size={16} />
              </button>
            )}
          </div>
          {!img && (
            <div className="grid grid-cols-3 gap-2">
              <Field label="Blank width" htmlFor="mg-bw">
                <NumberInput id="mg-bw" value={blankW} min={16} max={8192} onChange={setBlankW} />
              </Field>
              <Field label="Blank height" htmlFor="mg-bh">
                <NumberInput id="mg-bh" value={blankH} min={16} max={8192} onChange={setBlankH} />
              </Field>
              <ColorField id="mg-bc" label="Colour" value={blankColor} onChange={setBlankColor} />
            </div>
          )}

          {m.mode === "meme" ? (
            <>
              <Field label="Top text" htmlFor="mg-top">
                <TextInput id="mg-top" value={m.top} onChange={(e) => set("top", e.target.value)} />
              </Field>
              <Field label="Bottom text" htmlFor="mg-bottom">
                <TextInput id="mg-bottom" value={m.bottom} onChange={(e) => set("bottom", e.target.value)} />
              </Field>
              <Field label="Text size" htmlFor="mg-size">
                <RangeInput id="mg-size" min={0.4} max={1.6} step={0.05} value={m.sizeScale} onChange={(v) => set("sizeScale", v)} format={(v) => `${Math.round(v * 100)}%`} />
              </Field>
              <Field label="Outline" htmlFor="mg-stroke">
                <RangeInput id="mg-stroke" min={0} max={2} step={0.1} value={m.strokeScale} onChange={(v) => set("strokeScale", v)} format={(v) => (v ? `${v.toFixed(1)}×` : "Off")} />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <ColorField id="mg-fill" label="Text colour" value={m.fill} onChange={(v) => set("fill", v)} />
                <ColorField id="mg-outline" label="Outline colour" value={m.stroke} onChange={(v) => set("stroke", v)} />
              </div>
              <Checkbox id="mg-upper" label="ALL CAPS" checked={m.uppercase} onChange={(v) => set("uppercase", v)} />
            </>
          ) : (
            <>
              <Field label="Caption" htmlFor="mg-caption">
                <TextArea id="mg-caption" rows={3} value={m.caption} onChange={(e) => set("caption", e.target.value)} />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <SegmentedControl
                  label="Position"
                  size="sm"
                  value={m.position}
                  onChange={(v) => set("position", v)}
                  options={[
                    { value: "above", label: "Above" },
                    { value: "below", label: "Below" },
                  ]}
                />
                <SegmentedControl
                  label="Align"
                  size="sm"
                  value={m.align}
                  onChange={(v) => set("align", v)}
                  options={[
                    { value: "left", label: "Left" },
                    { value: "center", label: "Centre" },
                  ]}
                />
                <ColorField id="mg-bar" label="Bar colour" value={m.bar} onChange={(v) => set("bar", v)} />
                <ColorField id="mg-ink" label="Text colour" value={m.ink} onChange={(v) => set("ink", v)} />
              </div>
              <Field label="Text size" htmlFor="mg-csize">
                <RangeInput id="mg-csize" min={2.5} max={9} step={0.25} value={m.captionSize} onChange={(v) => set("captionSize", v)} format={(v) => `${v}%`} />
              </Field>
              <Field label="Font" htmlFor="mg-font">
                <Select id="mg-font" value={m.font} onChange={(v) => set("font", v)} options={FONT_STACKS.map((f) => ({ value: f.value, label: f.label }))} />
              </Field>
              <div className="flex flex-wrap gap-1.5">
                <button type="button" onClick={() => setM((p) => ({ ...p, bar: "#ffffff", ink: "#111111" }))} className="rounded-lg border-2 border-ink bg-white px-2.5 py-1 text-xs font-bold text-ink">
                  White bar
                </button>
                <button type="button" onClick={() => setM((p) => ({ ...p, bar: "#111111", ink: "#ffffff" }))} className="rounded-lg border-2 border-ink bg-ink px-2.5 py-1 text-xs font-bold text-white">
                  Black bar
                </button>
              </div>
            </>
          )}
        </>
      }
    >
      <Panel title={`Preview · ${dims.width}×${dims.height}`} bodyClassName="bg-cream p-2">
        {blankError ? (
          <p className="p-6 text-center text-sm text-ink-muted">{blankError}</p>
        ) : (
          <div className="flex justify-center">
            <canvas
              ref={ref}
              role="img"
              aria-label={m.mode === "caption" ? `Picture with caption: ${m.caption}` : `Meme: ${m.top} ${m.bottom}`}
              className="kp-checker block h-auto rounded-md border-2 border-ink"
              style={{ width: `min(100%, calc(60dvh * ${(dims.width / dims.height).toFixed(4)}))` }}
            />
          </div>
        )}
      </Panel>
      <div className="flex flex-wrap items-center gap-2">
        <ExportButton primary label="Download PNG" fileName={`${fileBase}.png`} onError={setError} disabled={Boolean(blankError)} make={() => exportAs("image/png")} />
        <ExportButton label="JPG" fileName={`${fileBase}.jpg`} onError={setError} disabled={Boolean(blankError)} make={() => exportAs("image/jpeg")} />
        <span className="min-w-0 flex-1 text-[11px] text-ink-muted">
          {img ? `Large pictures are scaled to ${MAX_SIDE.toLocaleString()} px on the long side. ` : "No picture yet: a blank background is used. "}No watermark.
        </span>
      </div>
      <ErrorText>{error}</ErrorText>
    </SplitTool>
  );
}
