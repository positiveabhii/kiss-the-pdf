"use client";

import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { Checkbox, Field, Notice, RangeInput } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { FileDropZone } from "@/features/tools/core/FileDropZone";
import { Panel } from "@/features/tools/kit/ui";
import { ColorField, SplitTool } from "./design-ui";
import { canvasToBlob, loadImage, makeCanvas } from "./canvas";
import { parseColor } from "./color";
import { extractSignature, padBox, type Box, type Pixels } from "./img-signature";
import { ErrorText, ExportButton } from "./icon-ui";

const MAX_SIDE = 2000;
const INKS: Record<string, string> = { black: "#111111", blue: "#1b3a9c" };

function toCanvas(px: Pixels, crop: Box): HTMLCanvasElement {
  const { canvas, ctx } = makeCanvas(crop.w, crop.h);
  ctx.putImageData(new ImageData(new Uint8ClampedArray(px.data), px.width, px.height), -crop.x, -crop.y, crop.x, crop.y, crop.w, crop.h);
  return canvas;
}

/** Lifts a handwritten signature off a photo or scan into a transparent PNG. */
export default function SignatureExtractor() {
  const [source, setSource] = useState<{ pixels: Pixels; url: string; name: string } | null>(null);
  const [error, setError] = useState("");
  const [threshold, setThreshold] = useState(18);
  const [softness, setSoftness] = useState(12);
  const [evenLighting, setEvenLighting] = useState(true);
  const [inkMode, setInkMode] = useState<"black" | "blue" | "original" | "custom">("black");
  const [custom, setCustom] = useState("#5b3df5");
  const [smooth, setSmooth] = useState(true);
  const [autoCrop, setAutoCrop] = useState(true);
  const [margin, setMargin] = useState(12);
  const [backdrop, setBackdrop] = useState<"checker" | "white" | "dark">("checker");
  const ref = useRef<HTMLCanvasElement>(null);

  const live = useMemo(() => ({ threshold, softness, evenLighting, inkMode, custom, smooth }), [threshold, softness, evenLighting, inkMode, custom, smooth]);
  const opts = useDeferredValue(live);
  const result = useMemo(() => {
    if (!source) return null;
    const hex = opts.inkMode === "original" ? null : opts.inkMode === "custom" ? opts.custom : INKS[opts.inkMode];
    const ink = hex ? parseColor(hex) : null;
    return extractSignature(source.pixels, { ...opts, ink: ink ? { r: ink.r, g: ink.g, b: ink.b } : null });
  }, [source, opts]);

  const crop: Box | null = result
    ? autoCrop && result.box
      ? padBox(result.box, margin, result.pixels.width, result.pixels.height)
      : { x: 0, y: 0, w: result.pixels.width, h: result.pixels.height }
    : null;

  useEffect(() => {
    const c = ref.current;
    if (!c || !result || !crop) return;
    const out = toCanvas(result.pixels, crop);
    c.width = out.width;
    c.height = out.height;
    c.getContext("2d")?.drawImage(out, 0, 0);
  }, [result, crop?.x, crop?.y, crop?.w, crop?.h]); // eslint-disable-line react-hooks/exhaustive-deps -- crop is derived from these numbers

  const onFile = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    setError("");
    try {
      const img = await loadImage(f);
      const k = Math.min(1, MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
      const w = Math.max(1, Math.round(img.naturalWidth * k));
      const h = Math.max(1, Math.round(img.naturalHeight * k));
      const { canvas, ctx } = makeCanvas(w, h);
      ctx.drawImage(img, 0, 0, w, h);
      const data = ctx.getImageData(0, 0, w, h);
      if (source) URL.revokeObjectURL(source.url);
      setSource({ pixels: { data: data.data, width: w, height: h }, url: URL.createObjectURL(await canvasToBlob(canvas, "image/jpeg", 0.85)), name: f.name });
    } catch (e) {
      setError(e instanceof Error ? e.message : "This photo couldn't be read.");
    }
  };

  const stage = backdrop === "checker" ? "kp-checker" : backdrop === "white" ? "bg-white" : "bg-ink";
  const baseName = source ? `${source.name.replace(/\.[^.]+$/, "")}-signature.png` : "signature.png";

  return (
    <SplitTool
      controls={
        <>
          <FileDropZone
            compact
            accept="image/png,image/jpeg,image/webp,image/heic,image/heif,image/bmp,image/gif"
            title={source ? `Replace ${source.name}` : "Choose a photo of your signature"}
            onFiles={onFile}
            onRejected={() => setError("Use a JPG, PNG or WebP photo or scan.")}
          />
          <ErrorText>{error}</ErrorText>
          <p className="text-[11px] text-ink-muted">Sign on plain white paper with a dark pen, then take the photo straight on in good light.</p>
          <Field label="Threshold" htmlFor="sig-th" hint="Raise it if paper texture or shadows show up; lower it if thin strokes disappear.">
            <RangeInput id="sig-th" min={4} max={60} value={threshold} onChange={setThreshold} format={(v) => `${v}%`} />
          </Field>
          <Field label="Edge softness" htmlFor="sig-soft">
            <RangeInput id="sig-soft" min={0} max={40} value={softness} onChange={setSoftness} format={(v) => `${v}%`} />
          </Field>
          <div className="flex flex-col gap-2">
            <Checkbox id="sig-even" label="Even out shadows and uneven light" checked={evenLighting} onChange={setEvenLighting} />
            <Checkbox id="sig-smooth" label="Smooth jagged edges" checked={smooth} onChange={setSmooth} />
          </div>
          <SegmentedControl
            label="Ink colour"
            size="sm"
            value={inkMode}
            onChange={setInkMode}
            options={[
              { value: "black", label: "Black" },
              { value: "blue", label: "Blue" },
              { value: "original", label: "Original" },
              { value: "custom", label: "Custom" },
            ]}
          />
          {inkMode === "custom" && <ColorField id="sig-ink" label="Custom ink" value={custom} onChange={setCustom} />}
          <Checkbox id="sig-crop" label="Crop to the signature" checked={autoCrop} onChange={setAutoCrop} />
          {autoCrop && (
            <Field label="Margin" htmlFor="sig-margin">
              <RangeInput id="sig-margin" min={0} max={80} value={margin} onChange={setMargin} format={(v) => `${v}px`} />
            </Field>
          )}
        </>
      }
    >
      {source && result ? (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            <Panel title="Before" bodyClassName="p-0">
              <div className="flex h-[clamp(160px,30dvh,320px)] items-center justify-center bg-cream p-3">
                {/* eslint-disable-next-line @next/next/no-img-element -- local preview */}
                <img src={source.url} alt="Original photo" className="max-h-full max-w-full object-contain" />
              </div>
            </Panel>
            <Panel
              title="After"
              bodyClassName="p-0"
              actions={
                <SegmentedControl
                  size="sm"
                  value={backdrop}
                  onChange={setBackdrop}
                  label="Preview background"
                  options={[
                    { value: "checker", label: "Grid" },
                    { value: "white", label: "White" },
                    { value: "dark", label: "Dark" },
                  ]}
                />
              }
            >
              <div className={`flex h-[clamp(160px,30dvh,320px)] items-center justify-center p-3 ${stage}`}>
                <canvas ref={ref} role="img" aria-label="Extracted signature" className="max-h-full max-w-full object-contain" />
              </div>
            </Panel>
          </div>
          {!result.box && <Notice tone="warning">No ink found. Lower the threshold, or use a photo with darker ink.</Notice>}
          <div className="flex flex-wrap items-center gap-2">
            <ExportButton primary label="Download transparent PNG" fileName={baseName} disabled={!result.box} onError={setError} make={() => canvasToBlob(toCanvas(result.pixels, crop!))} />
            {crop && (
              <span className="font-mono text-[11px] text-ink-muted">
                {crop.w}×{crop.h} px
              </span>
            )}
          </div>
          <Notice>
            The photo is processed on your device and never uploaded. To sign a PDF with it, open Upload Signature and choose this PNG.
          </Notice>
        </>
      ) : (
        <Panel title="Preview">
          <p className="py-10 text-center text-sm text-ink-muted">Choose a photo or scan of a handwritten signature. The background turns transparent and the ink stays.</p>
        </Panel>
      )}
    </SplitTool>
  );
}
