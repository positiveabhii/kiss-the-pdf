"use client";

import { useEffect, useRef, useState } from "react";
import { RotateCcw, X } from "lucide-react";
import { Checkbox, Field, NumberInput, RangeInput, Select } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { FileDropZone } from "@/features/tools/core/FileDropZone";
import { Panel } from "@/features/tools/kit/ui";
import { ColorField, GroupLabel, SmallButton, SplitTool } from "../design/design-ui";
import { ErrorText, ExportButton } from "../design/icon-ui";
import { canvasToBlob, loadImage, makeCanvas } from "../design/canvas";
import { coverCrop } from "./image-core";
import { IMAGE_SIZES, PLATFORM_NAMES } from "./platforms";

type Shape = "circle" | "rounded" | "square";

type Avatar = {
  shape: Shape;
  zoom: number;
  focusX: number;
  focusY: number;
  bg: string;
  ring: number;
  ringColor: string;
  ringColor2: string;
  ringGradient: boolean;
  gap: boolean;
  transparent: boolean;
};

const ROUND_SIZES = IMAGE_SIZES.filter((s) => s.round);

function shapePath(ctx: CanvasRenderingContext2D, x: number, size: number, shape: Shape) {
  ctx.beginPath();
  if (shape === "circle") ctx.arc(x + size / 2, x + size / 2, size / 2, 0, Math.PI * 2);
  else if (shape === "rounded") ctx.roundRect(x, x, size, size, size * 0.22);
  else ctx.rect(x, x, size, size);
}

/** Draws the avatar into a size×size canvas. */
export function drawAvatar(ctx: CanvasRenderingContext2D, size: number, img: HTMLImageElement | null, a: Avatar, opaque: boolean) {
  ctx.clearRect(0, 0, size, size);
  if (opaque || !a.transparent || a.shape === "square") {
    ctx.fillStyle = a.bg;
    ctx.fillRect(0, 0, size, size);
  }
  const ringW = size * a.ring;
  const gapW = a.ring > 0 && a.gap ? ringW * 0.6 : 0;
  ctx.save();
  if (ringW > 0) {
    shapePath(ctx, 0, size, a.shape);
    if (a.ringGradient) {
      const g = ctx.createLinearGradient(0, size, size, 0);
      g.addColorStop(0, a.ringColor);
      g.addColorStop(1, a.ringColor2);
      ctx.fillStyle = g;
    } else ctx.fillStyle = a.ringColor;
    ctx.fill();
  }
  const inner = ringW + gapW;
  shapePath(ctx, inner, size - 2 * inner, a.shape);
  ctx.fillStyle = a.bg;
  ctx.fill();
  ctx.clip();
  if (img) {
    const d = size - 2 * inner;
    const c = coverCrop(img.naturalWidth, img.naturalHeight, d, d, a.focusX, a.focusY, a.zoom);
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, c.x, c.y, c.w, c.h, inner, inner, d, d);
  }
  ctx.restore();
}

/** Square, rounded or round profile pictures with an optional ring, at each platform's size. */
export default function ProfilePictureMaker({ shape }: { shape?: string }) {
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [a, setA] = useState<Avatar>({
    shape: shape === "rounded" || shape === "square" ? shape : "circle",
    zoom: 1,
    focusX: 0.5,
    focusY: 0.42,
    bg: "#ffd45c",
    ring: 0,
    ringColor: "#5b3df5",
    ringColor2: "#ff9ccf",
    ringGradient: true,
    gap: true,
    transparent: shape !== "square",
  });
  const [sizeId, setSizeId] = useState("instagram-profile");
  const [custom, setCustom] = useState(1000);
  const ref = useRef<HTMLCanvasElement>(null);
  const smallRefs = useRef<(HTMLCanvasElement | null)[]>([]);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const set = <K extends keyof Avatar>(k: K, v: Avatar[K]) => setA((p) => ({ ...p, [k]: v }));

  const out = sizeId === "custom" ? Math.round(custom) : (ROUND_SIZES.find((s) => s.id === sizeId)?.width ?? 1080);
  const sizeBad = !(out >= 32 && out <= 4096);

  useEffect(() => {
    const c = ref.current;
    if (c) {
      c.width = 600;
      c.height = 600;
      const ctx = c.getContext("2d");
      if (ctx) drawAvatar(ctx, 600, img, a, false);
    }
    [110, 56, 32].forEach((s, i) => {
      const sc = smallRefs.current[i];
      if (!sc) return;
      const dpr = 2;
      sc.width = s * dpr;
      sc.height = s * dpr;
      const ctx = sc.getContext("2d");
      if (ctx) drawAvatar(ctx, s * dpr, img, a, false);
    });
  }, [img, a]);

  const open = async (files: File[]) => {
    try {
      setImg(await loadImage(files[0]));
      setName(files[0].name);
      setError("");
      setA((p) => ({ ...p, zoom: 1, focusX: 0.5, focusY: 0.42 }));
    } catch (e) {
      setError(e instanceof Error ? e.message : "This photo couldn't be opened.");
    }
  };

  const exportAs = async (type: "image/png" | "image/jpeg") => {
    if (sizeBad) throw new Error("Choose a size between 32 and 4,096 px.");
    const { canvas, ctx } = makeCanvas(out, out);
    drawAvatar(ctx, out, img, a, type === "image/jpeg");
    return canvasToBlob(canvas, type, 0.92);
  };
  const base = `${(name.replace(/\.[^.]+$/, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "profile")}-${a.shape}-${out}`;

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!drag.current || !img) return;
    const box = e.currentTarget.getBoundingClientRect();
    const c = coverCrop(img.naturalWidth, img.naturalHeight, 600, 600, a.focusX, a.focusY, a.zoom);
    const dx = ((e.clientX - drag.current.x) / box.width) * (c.w / img.naturalWidth);
    const dy = ((e.clientY - drag.current.y) / box.height) * (c.h / img.naturalHeight);
    drag.current = { x: e.clientX, y: e.clientY };
    setA((p) => ({ ...p, focusX: Math.min(1, Math.max(0, p.focusX - dx)), focusY: Math.min(1, Math.max(0, p.focusY - dy)) }));
  };
  const onKey = (e: React.KeyboardEvent) => {
    const step = e.shiftKey ? 0.1 : 0.02;
    const m = ({ ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] } as Record<string, [number, number]>)[e.key];
    if (!m) return;
    e.preventDefault();
    setA((p) => ({ ...p, focusX: Math.min(1, Math.max(0, p.focusX + m[0])), focusY: Math.min(1, Math.max(0, p.focusY + m[1])) }));
  };

  return (
    <SplitTool
      controls={
        <>
          <div className="flex items-center gap-2">
            <div className="min-w-0 flex-1">
              <FileDropZone compact accept="image/png,image/jpeg,image/webp,image/gif,image/avif,image/bmp" title={name ? `Replace ${name}` : "Choose a photo"} onFiles={open} onRejected={() => setError("Use a PNG, JPG, WebP, GIF, AVIF or BMP image.")} />
            </div>
            {img && (
              <button type="button" aria-label="Remove photo" onClick={() => (setImg(null), setName(""))} className="rounded-md p-1.5 hover:bg-coral-soft">
                <X size={16} />
              </button>
            )}
          </div>
          <SegmentedControl
            label="Shape"
            size="sm"
            value={a.shape}
            onChange={(v) => set("shape", v)}
            options={[
              { value: "circle", label: "Circle" },
              { value: "rounded", label: "Rounded" },
              { value: "square", label: "Square" },
            ]}
          />
          <Field label="Zoom" htmlFor="pp-zoom">
            <RangeInput id="pp-zoom" min={1} max={4} step={0.05} value={a.zoom} onChange={(v) => set("zoom", v)} format={(v) => `${v.toFixed(2)}×`} />
          </Field>
          <div className="flex flex-wrap items-center gap-2">
            <SmallButton onClick={() => setA((p) => ({ ...p, zoom: 1, focusX: 0.5, focusY: 0.42 }))}>
              <RotateCcw size={12} aria-hidden="true" /> Reset position
            </SmallButton>
            <span className="text-[11px] text-ink-muted">Drag the preview or use arrow keys to centre your face.</span>
          </div>
          <ColorField id="pp-bg" label="Background" value={a.bg} onChange={(v) => set("bg", v)} />
          <div className="space-y-3 border-t-2 border-ink/10 pt-3">
            <Field label="Ring width" htmlFor="pp-ring">
              <RangeInput id="pp-ring" min={0} max={0.12} step={0.005} value={a.ring} onChange={(v) => set("ring", v)} format={(v) => (v ? `${(v * 100).toFixed(1)}%` : "Off")} />
            </Field>
            {a.ring > 0 && (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <ColorField id="pp-ring1" label={a.ringGradient ? "Ring start" : "Ring colour"} value={a.ringColor} onChange={(v) => set("ringColor", v)} />
                  {a.ringGradient && <ColorField id="pp-ring2" label="Ring end" value={a.ringColor2} onChange={(v) => set("ringColor2", v)} />}
                </div>
                <div className="flex flex-wrap gap-4">
                  <Checkbox id="pp-grad" label="Gradient ring" checked={a.ringGradient} onChange={(v) => set("ringGradient", v)} />
                  <Checkbox id="pp-gap" label="Gap inside ring" checked={a.gap} onChange={(v) => set("gap", v)} />
                </div>
              </>
            )}
          </div>
          <div className="space-y-3 border-t-2 border-ink/10 pt-3">
            <Field label="Output size" htmlFor="pp-size">
              <Select
                id="pp-size"
                value={sizeId}
                onChange={setSizeId}
                options={[...ROUND_SIZES.map((s) => ({ value: s.id, label: `${PLATFORM_NAMES[s.platform]} · ${s.width}×${s.height}` })), { value: "custom", label: "Custom" }]}
              />
            </Field>
            {sizeId === "custom" && (
              <Field label="Side (px)" htmlFor="pp-custom" hint="32 to 4,096 px.">
                <NumberInput id="pp-custom" value={custom} min={32} max={4096} onChange={setCustom} />
              </Field>
            )}
            {a.shape !== "square" && <Checkbox id="pp-transparent" label="Transparent corners (PNG)" checked={a.transparent} onChange={(v) => set("transparent", v)} />}
          </div>
        </>
      }
    >
      <Panel title={`Preview · ${out}×${out}`} bodyClassName="bg-cream p-3">
        <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-end sm:justify-center">
          <div
            className="kp-checker relative aspect-square w-full max-w-[min(100%,46dvh)] cursor-grab touch-none select-none overflow-hidden rounded-md border-2 border-ink outline-none focus-visible:ring-2 focus-visible:ring-violet"
            tabIndex={0}
            role="img"
            aria-label={`Profile picture preview, ${a.shape}. Drag or use the arrow keys to move the photo.`}
            onPointerDown={(e) => {
              (e.target as Element).setPointerCapture?.(e.pointerId);
              drag.current = { x: e.clientX, y: e.clientY };
            }}
            onPointerMove={onPointerMove}
            onPointerUp={() => (drag.current = null)}
            onPointerCancel={() => (drag.current = null)}
            onKeyDown={onKey}
          >
            <canvas ref={ref} className="block h-full w-full" />
            {!img && <span className="pointer-events-none absolute inset-x-0 bottom-3 text-center text-xs font-semibold text-ink">Choose a photo to start</span>}
          </div>
          <div className="flex items-end gap-3" aria-hidden="true">
            {[110, 56, 32].map((s, i) => (
              <div key={s} className="flex flex-col items-center gap-1">
                <canvas
                  ref={(el) => {
                    smallRefs.current[i] = el;
                  }}
                  style={{ width: s, height: s }}
                  className={a.shape === "circle" ? "rounded-full" : a.shape === "rounded" ? "rounded-[22%]" : ""}
                />
                <span className="font-mono text-[10px] text-ink-muted">{s}px</span>
              </div>
            ))}
          </div>
        </div>
        <GroupLabel className="mt-3 text-center">How it looks in feeds and comments</GroupLabel>
      </Panel>
      <div className="flex flex-wrap items-center gap-2">
        <ExportButton primary label="Download PNG" fileName={`${base}.png`} onError={setError} disabled={sizeBad} make={() => exportAs("image/png")} />
        <ExportButton label="JPG" fileName={`${base}.jpg`} onError={setError} disabled={sizeBad} make={() => exportAs("image/jpeg")} />
        <span className="min-w-0 flex-1 text-[11px] text-ink-muted">Exports are re-drawn, so location and camera data in the original are not included.</span>
      </div>
      <ErrorText>{error}</ErrorText>
    </SplitTool>
  );
}
