"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Checkbox, Field, Notice, RangeInput } from "@/features/tools/core/ui";
import { Panel } from "@/features/tools/kit/ui";
import { ColorField, GroupLabel, SmallButton, SplitTool } from "../../design/design-ui";
import { ErrorText } from "../../design/icon-ui";
import { drawScaled, makeCanvas } from "../shared/image-io";
import { defaultBorder, layoutBorder, type BorderSettings, type Rect } from "./border-core";
import { editedName, fitInside, rgba, sizeProblem, type OutputFormat } from "./edit-core";
import { FormatPicker, ImagePicker, PREVIEW_CANVAS, PreviewBox, SaveButton, encodeCanvas, useSingleImage } from "./edit-ui";

const PREVIEW_SIDE = 900;

function roundRect(ctx: CanvasRenderingContext2D, r: Rect, ox = 0, oy = 0) {
  const x = r.x - ox;
  const y = r.y - oy;
  const rr = Math.max(0, Math.min(r.r, r.w / 2, r.h / 2));
  ctx.beginPath();
  if (rr <= 0) ctx.rect(x, y, r.w, r.h);
  else {
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + r.w, y, x + r.w, y + r.h, rr);
    ctx.arcTo(x + r.w, y + r.h, x, y + r.h, rr);
    ctx.arcTo(x, y + r.h, x, y, rr);
    ctx.arcTo(x, y, x + r.w, y, rr);
    ctx.closePath();
  }
}

function scaleSettings(s: BorderSettings, k: number): BorderSettings {
  return { ...s, border: s.border * k, padding: s.padding * k, radius: s.radius * k, shadowSize: s.shadowSize * k, margin: s.margin * k };
}

/** Draws the framed image into a new canvas. `source` is drawn at w × h. */
function renderBorder(source: CanvasImageSource, w: number, h: number, s: BorderSettings): HTMLCanvasElement {
  const lay = layoutBorder(w, h, s);
  const { frame, mat, image } = lay;
  const fc = makeCanvas(frame.w, frame.h);
  const f = fc.getContext("2d")!;
  roundRect(f, frame, frame.x, frame.y);
  f.clip();
  if (s.border > 0) {
    f.fillStyle = s.borderColor;
    f.fillRect(0, 0, frame.w, frame.h);
  }
  if (s.padding > 0) {
    roundRect(f, mat, frame.x, frame.y);
    f.fillStyle = s.paddingColor;
    f.fill();
  }
  f.save();
  roundRect(f, image, frame.x, frame.y);
  f.clip();
  f.imageSmoothingQuality = "high";
  f.drawImage(source, image.x - frame.x, image.y - frame.y, w, h);
  f.restore();

  const out = makeCanvas(lay.width, lay.height);
  const ctx = out.getContext("2d")!;
  if (!s.transparent) {
    ctx.fillStyle = s.background;
    ctx.fillRect(0, 0, lay.width, lay.height);
  }
  if (lay.shadow) {
    ctx.shadowColor = rgba(s.shadowColor, s.shadowOpacity / 100);
    ctx.shadowBlur = lay.shadow.blur;
    ctx.shadowOffsetY = lay.shadow.offsetY;
  }
  ctx.drawImage(fc, frame.x, frame.y);
  return out;
}

/** Border, padding, rounded corners, drop shadow and square canvas for a photo; PNG keeps the transparent corners. */
export default function AddBorderToImage({ mode }: { mode?: string }) {
  const round = mode === "round";
  const [s, setS] = useState<BorderSettings>(() => defaultBorder(1200, 1200, round));
  const [format, setFormat] = useState<OutputFormat>("image/png");
  const [quality, setQuality] = useState(0.92);
  const [error, setError] = useState("");
  const { img, open } = useSingleImage(setError, (l) => setS((p) => ({ ...defaultBorder(l.width, l.height, round), ...keepStyle(p) })));
  const ref = useRef<HTMLCanvasElement>(null);
  const set = <K extends keyof BorderSettings>(k: K, v: BorderSettings[K]) => setS((p) => ({ ...p, [k]: v }));

  const fit = useMemo(() => (img ? fitInside(img.width, img.height, PREVIEW_SIDE, PREVIEW_SIDE) : null), [img]);
  const base = useMemo(() => (img && fit ? drawScaled(img.bitmap, fit.width, fit.height) : null), [img, fit]);
  const out = img ? layoutBorder(img.width, img.height, s) : null;
  const problem = out ? sizeProblem(out.width, out.height) : "";

  useEffect(() => {
    const c = ref.current;
    if (!c || !base || !fit) return;
    const id = requestAnimationFrame(() => {
      const r = renderBorder(base, fit.width, fit.height, scaleSettings(s, fit.scale));
      c.width = r.width;
      c.height = r.height;
      c.getContext("2d")!.drawImage(r, 0, 0);
    });
    return () => cancelAnimationFrame(id);
  }, [base, fit, s]);

  const short = img ? Math.min(img.width, img.height) : 1200;
  const maxPx = Math.max(50, Math.round(short * 0.25));
  const fullRadius = img ? Math.ceil(Math.min(img.width, img.height) / 2 + s.border + s.padding) : 600;

  const save = async () => {
    if (!img) throw new Error("Choose an image first.");
    if (problem) throw new Error(problem);
    const canvas = renderBorder(img.bitmap, img.width, img.height, s);
    return { data: await encodeCanvas(canvas, format, quality, s.transparent ? "#ffffff" : s.background), name: editedName(img.file.name, round ? "rounded" : "border", format) };
  };

  const px = (v: number) => `${Math.round(v)} px`;
  return (
    <SplitTool
      wide
      title={round ? "Rounded corners" : "Border"}
      controls={
        <>
          <ImagePicker hasImage={!!img} name={img?.file.name} onFiles={open} onError={setError} title={round ? "Choose an image to round" : "Choose an image to frame"} />
          <ErrorText>{error || problem}</ErrorText>
          <div className="space-y-3">
            <GroupLabel>Corners</GroupLabel>
            <Field label="Corner radius" htmlFor="bd-radius">
              <RangeInput id="bd-radius" min={0} max={fullRadius} step={1} value={Math.min(s.radius, fullRadius)} onChange={(v) => set("radius", v)} format={px} />
            </Field>
            <div className="flex flex-wrap gap-1.5">
              <SmallButton onClick={() => set("radius", 0)}>Square corners</SmallButton>
              <SmallButton onClick={() => set("radius", Math.round(short * 0.05))}>Soft</SmallButton>
              <SmallButton onClick={() => set("radius", Math.round(short * 0.12))}>Round</SmallButton>
              <SmallButton onClick={() => set("radius", fullRadius)}>Pill / circle</SmallButton>
            </div>
          </div>
          <div className="space-y-3 border-t-2 border-ink/10 pt-3">
            <GroupLabel>Border</GroupLabel>
            <Field label="Border width" htmlFor="bd-border">
              <RangeInput id="bd-border" min={0} max={maxPx} step={1} value={Math.min(s.border, maxPx)} onChange={(v) => set("border", v)} format={(v) => (v ? px(v) : "None")} />
            </Field>
            {s.border > 0 && <ColorField id="bd-border-color" label="Border colour" value={s.borderColor} onChange={(v) => set("borderColor", v)} />}
            <Field label="Padding" htmlFor="bd-padding" hint="Space between the photo and the border, like a mount in a picture frame.">
              <RangeInput id="bd-padding" min={0} max={maxPx} step={1} value={Math.min(s.padding, maxPx)} onChange={(v) => set("padding", v)} format={(v) => (v ? px(v) : "None")} />
            </Field>
            {s.padding > 0 && <ColorField id="bd-padding-color" label="Padding colour" value={s.paddingColor} onChange={(v) => set("paddingColor", v)} />}
          </div>
          <div className="space-y-3 border-t-2 border-ink/10 pt-3">
            <GroupLabel>Shadow and canvas</GroupLabel>
            <Checkbox id="bd-shadow" label="Drop shadow" checked={s.shadow} onChange={(v) => set("shadow", v)} />
            {s.shadow && (
              <>
                <Field label="Shadow size" htmlFor="bd-shadow-size">
                  <RangeInput id="bd-shadow-size" min={1} max={maxPx} step={1} value={Math.min(s.shadowSize, maxPx)} onChange={(v) => set("shadowSize", v)} format={px} />
                </Field>
                <div className="grid grid-cols-2 gap-3">
                  <ColorField id="bd-shadow-color" label="Shadow colour" value={s.shadowColor} onChange={(v) => set("shadowColor", v)} />
                  <Field label="Shadow strength" htmlFor="bd-shadow-op">
                    <RangeInput id="bd-shadow-op" min={5} max={100} step={1} value={s.shadowOpacity} onChange={(v) => set("shadowOpacity", v)} format={(v) => `${v}%`} />
                  </Field>
                </div>
              </>
            )}
            <Field label="Outer space" htmlFor="bd-margin" hint="Empty space around the frame.">
              <RangeInput id="bd-margin" min={0} max={maxPx} step={1} value={Math.min(s.margin, maxPx)} onChange={(v) => set("margin", v)} format={(v) => (v ? px(v) : "None")} />
            </Field>
            <Checkbox id="bd-square" label="Square canvas (fit to 1:1)" checked={s.square} onChange={(v) => set("square", v)} />
            <Checkbox id="bd-transparent" label="Transparent background" checked={s.transparent} onChange={(v) => set("transparent", v)} />
            {!s.transparent && <ColorField id="bd-bg" label="Background colour" value={s.background} onChange={(v) => set("background", v)} />}
          </div>
          <div className="space-y-3 border-t-2 border-ink/10 pt-3">
            <FormatPicker id="bd" format={format} onFormat={setFormat} quality={quality} onQuality={setQuality} />
            {format === "image/jpeg" && s.transparent && <p className="text-[11px] text-ink-muted">JPG has no transparency, so transparent corners and space become white. Choose PNG or WebP to keep them.</p>}
            <SaveButton label="Download image" make={save} disabled={!img || !!problem} onError={setError} />
          </div>
        </>
      }
    >
      <Panel title="Preview">
        {img && out ? (
          <div className="space-y-2">
            <PreviewBox>
              <canvas ref={ref} className={PREVIEW_CANVAS} role="img" aria-label="Framed image preview" />
            </PreviewBox>
            <p className="text-[11px] text-ink-muted">
              Original {img.width} × {img.height} px → result {out.width} × {out.height} px. The checkerboard shows transparent areas.
            </p>
          </div>
        ) : (
          <Notice>{round ? "Choose an image to round its corners. PNG and WebP keep the corners transparent." : "Choose an image to add a border, padding, rounded corners or a shadow."} Everything happens on your device.</Notice>
        )}
      </Panel>
    </SplitTool>
  );
}

/** Colours and switches carry over when a new image is opened; sizes are recalculated for it. */
function keepStyle(s: BorderSettings): Partial<BorderSettings> {
  return { borderColor: s.borderColor, paddingColor: s.paddingColor, shadow: s.shadow, shadowColor: s.shadowColor, shadowOpacity: s.shadowOpacity, square: s.square, background: s.background, transparent: s.transparent };
}

