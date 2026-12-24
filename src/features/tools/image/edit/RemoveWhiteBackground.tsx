"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Pipette, ScanLine } from "lucide-react";
import { Checkbox, Field, Notice, RangeInput } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { Panel } from "@/features/tools/kit/ui";
import { cn } from "@/lib/utils";
import { ColorField, SmallButton, SplitTool } from "../../design/design-ui";
import { ErrorText } from "../../design/icon-ui";
import { drawScaled, makeCanvas } from "../shared/image-io";
import { edgeColour, opaqueBounds, removeBackground, type RemoveMode } from "./background-core";
import { editedName, fitInside, hexToRgb, rgbToHexString, sizeError, type OutputFormat } from "./edit-core";
import { FormatPicker, ImagePicker, PREVIEW_CANVAS, PreviewBox, SaveButton, encodeCanvas, useSingleImage } from "./edit-ui";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import { errorText } from "../shared/user-error";

const PREVIEW_SIDE = 1000;
type Backdrop = "checker" | "white" | "dark";

/** Makes one solid background colour transparent: click to pick it, tolerance, edge flood fill or everywhere, soft edges, PNG/WebP. */
export default function RemoveWhiteBackground({ start }: { start?: string }) {
  const t = useT();
  const detect = start === "detect";
  const [color, setColor] = useState("#ffffff");
  const [tolerance, setTolerance] = useState(12);
  const [feather, setFeather] = useState(8);
  const [mode, setMode] = useState<RemoveMode>("edges");
  const [cleanEdges, setCleanEdges] = useState(true);
  const [crop, setCrop] = useState(false);
  const [backdrop, setBackdrop] = useState<Backdrop>("checker");
  const [format, setFormat] = useState<OutputFormat>("image/png");
  const [quality, setQuality] = useState(1);
  const [error, setError] = useState("");
  const [removed, setRemoved] = useState(0);
  const { img, open } = useSingleImage(setError, (l) => {
    if (!detect) return;
    const s = fitInside(l.width, l.height, 400, 400);
    const c = drawScaled(l.bitmap, s.width, s.height);
    const d = c.getContext("2d", { willReadFrequently: true })!.getImageData(0, 0, s.width, s.height);
    setColor(rgbToHexString(...edgeColour(d)));
  });
  const ref = useRef<HTMLCanvasElement>(null);

  const base = useMemo(() => {
    if (!img) return null;
    const s = fitInside(img.width, img.height, PREVIEW_SIDE, PREVIEW_SIDE);
    const c = drawScaled(img.bitmap, s.width, s.height);
    return c.getContext("2d", { willReadFrequently: true })!.getImageData(0, 0, s.width, s.height);
  }, [img]);

  const opts = useMemo(() => ({ color: hexToRgb(color), tolerance, feather, mode, cleanEdges }), [color, tolerance, feather, mode, cleanEdges]);

  useEffect(() => {
    const c = ref.current;
    if (!c || !base) return;
    const id = requestAnimationFrame(() => {
      const copy = new ImageData(new Uint8ClampedArray(base.data), base.width, base.height);
      const n = removeBackground(copy, opts);
      c.width = base.width;
      c.height = base.height;
      c.getContext("2d")!.putImageData(copy, 0, 0);
      setRemoved(n / (base.width * base.height));
    });
    return () => cancelAnimationFrame(id);
  }, [base, opts]);

  const pickAt = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!base) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = Math.min(base.width - 1, Math.max(0, Math.floor(((e.clientX - r.left) / r.width) * base.width)));
    const y = Math.min(base.height - 1, Math.max(0, Math.floor(((e.clientY - r.top) / r.height) * base.height)));
    const i = (y * base.width + x) * 4;
    setColor(rgbToHexString(base.data[i], base.data[i + 1], base.data[i + 2]));
  };
  const autoDetect = () => base && setColor(rgbToHexString(...edgeColour(base)));

  const save = async () => {
    if (!img) throw new Error(t("Choose an image first."));
    const problem = sizeError(img.width, img.height);
    if (problem) throw new Error(errorText(problem, t));
    const canvas = makeCanvas(img.width, img.height);
    const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
    ctx.drawImage(img.bitmap, 0, 0);
    const data = ctx.getImageData(0, 0, img.width, img.height);
    removeBackground(data, opts);
    let out = canvas;
    const box = crop ? opaqueBounds(data) : null;
    if (crop && !box) throw new Error(t("Nothing would be left: every pixel matched the background. Lower the tolerance."));
    if (box) {
      out = makeCanvas(box.w, box.h);
      out.getContext("2d")!.putImageData(data, -box.x, -box.y);
    } else ctx.putImageData(data, 0, 0);
    return { data: await encodeCanvas(out, format, quality), name: editedName(img.file.name, "transparent", format) };
  };

  return (
    <SplitTool
      wide
      title={t("Background")}
      controls={
        <>
          <ImagePicker hasImage={!!img} name={img?.file.name} onFiles={open} onError={setError} title={msg("Choose a logo, signature or product photo")} />
          <ErrorText>{error}</ErrorText>
          <div className="space-y-2">
            <ColorField id="rb-color" label={t("Background colour to remove")} value={color} onChange={setColor} />
            <div className="flex flex-wrap gap-1.5">
              <SmallButton onClick={autoDetect} disabled={!base}>
                <ScanLine size={13} /> {t("Detect from edges")}
              </SmallButton>
              <SmallButton onClick={() => setColor("#ffffff")} active={color === "#ffffff"}>
                {t("White")}
              </SmallButton>
              <SmallButton onClick={() => setColor("#000000")} active={color === "#000000"}>
                {t("Black")}
              </SmallButton>
            </div>
            <p className="flex items-center gap-1.5 text-[11px] text-ink-muted">
              <Pipette size={12} aria-hidden="true" /> {t("Or click the background in the preview to pick its exact colour.")}
            </p>
          </div>
          <Field label={msg("Tolerance")} htmlFor="rb-tol" hint={msg("Raise it if specks of background remain; lower it if parts of the subject disappear.")}>
            <RangeInput id="rb-tol" min={0} max={60} step={1} value={tolerance} onChange={setTolerance} format={(v) => `${v}`} />
          </Field>
          <Field label={msg("Edge softness")} htmlFor="rb-feather" hint={msg("Fades the pixels just beyond the tolerance for smooth, anti-aliased edges.")}>
            <RangeInput id="rb-feather" min={0} max={40} step={1} value={feather} onChange={setFeather} format={(v) => (v ? `${v}` : t("Hard"))} />
          </Field>
          <SegmentedControl
            label={msg("Remove")}
            value={mode}
            onChange={setMode}
            options={[
              { value: "edges", label: msg("Connected to the edges") },
              { value: "all", label: msg("Everywhere") },
            ]}
          />
          <p className="text-[11px] text-ink-muted">
            {mode === "edges"
              ? t("Only background that touches the border is removed, so white inside the subject stays.")
              : t("Every pixel of this colour is removed, including holes in letters and gaps in a signature.")}
          </p>
          <Checkbox id="rb-clean" label={msg("Clean up edge halo")} checked={cleanEdges} onChange={setCleanEdges} />
          <Checkbox id="rb-crop" label={msg("Crop to the remaining content")} checked={crop} onChange={setCrop} />
          <div className="space-y-3 border-t-2 border-ink/10 pt-3">
            <FormatPicker id="rb" format={format} onFormat={setFormat} quality={quality} onQuality={setQuality} only={["image/png", "image/webp"]} />
            <SaveButton label={t("Download transparent {format}", { format: format === "image/webp" ? "WebP" : "PNG" })} make={save} disabled={!img} onError={setError} />
          </div>
        </>
      }
    >
      <Panel
        title={msg("Preview")}
        actions={
          img && (
            <SegmentedControl
              size="sm"
              value={backdrop}
              onChange={setBackdrop}
              options={[
                { value: "checker", label: msg("Checker") },
                { value: "white", label: msg("White") },
                { value: "dark", label: msg("Dark") },
              ]}
            />
          )
        }
      >
        {img ? (
          <div className="space-y-2">
            <PreviewBox background={backdrop}>
              <canvas ref={ref} className={cn(PREVIEW_CANVAS, "cursor-crosshair")} role="img" aria-label={t("Preview with the background removed. Click the background to pick its colour.")} onClick={pickAt} />
            </PreviewBox>
            <p className="text-[11px] text-ink-muted">
              {img.width} × {img.height} px · {t("{percent}% of pixels removed. Check the result on White and Dark too: leftover specks and halos show up there.", { percent: Math.round(removed * 100) })}
            </p>
          </div>
        ) : (
          <Notice>
            {t("Works best on logos, signatures, scanned stamps, icons and product shots on a plain, evenly lit background. It removes one colour; it does not recognise people or objects, so it is not suited to busy photos.")}
          </Notice>
        )}
      </Panel>
    </SplitTool>
  );
}
