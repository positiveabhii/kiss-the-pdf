"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { X } from "lucide-react";
import { Checkbox, Field, NumberInput, RangeInput, Select, TextArea, TextInput } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { FileDropZone } from "@/features/tools/core/FileDropZone";
import { Panel } from "@/features/tools/kit/ui";
import { AiAssist } from "../ai-kit/AiAssist";
import { ColorField, SmallButton, SplitTool } from "../design/design-ui";
import { ErrorText, ExportButton } from "../design/icon-ui";
import { canvasToBlob, loadImage, makeCanvas, slugName } from "../design/canvas";
import { FONT_STACKS, stackFor } from "../design/icon-render";
import { fitFontSize, wrapText } from "../design/img-og";
import { coverCrop, fitWithin, safeRect, sizeError, type Rect } from "./image-core";
import { postTextAction } from "./images-ai";
import { GuideOverlay, PresetSelect, sizeFromUrl } from "./image-ui";
import { SIZE_BY_ID, ratioLabel, type ImageSize } from "./platforms";

export type PostLayout = "centered" | "left" | "band" | "quote";
type BgType = "solid" | "gradient" | "photo";

type Design = {
  layout: PostLayout;
  headline: string;
  subtext: string;
  handle: string;
  bgType: BgType;
  bg: string;
  bg2: string;
  angle: number;
  dim: number;
  focusX: number;
  focusY: number;
  fg: string;
  accent: string;
  font: string;
  outline: boolean;
  scale: number;
};

const THEMES: { name: string; bg: string; bg2: string; fg: string; accent: string }[] = [
  { name: "Violet", bg: "#5b3df5", bg2: "#ff9ccf", fg: "#ffffff", accent: "#ffd45c" },
  { name: "Paper", bg: "#fffaf0", bg2: "#f3ead7", fg: "#1a1625", accent: "#ff8a6b" },
  { name: "Night", bg: "#0f172a", bg2: "#1e3a8a", fg: "#f8fafc", accent: "#38bdf8" },
  { name: "Mint", bg: "#9bebc2", bg2: "#ffd45c", fg: "#10231a", accent: "#1a1625" },
  { name: "Red", bg: "#e11d48", bg2: "#f59e0b", fg: "#ffffff", accent: "#111111" },
];

const DEFAULTS: Record<PostLayout, Pick<Design, "headline" | "subtext" | "handle">> = {
  centered: { headline: "5 habits that saved us 10 hours a week", subtext: "Swipe for the full list", handle: "@yourbrand" },
  left: { headline: "I tried every budget app so you don't have to", subtext: "", handle: "Your Channel" },
  band: { headline: "Weekend sale: 30% off every plant", subtext: "In store and online, Saturday and Sunday", handle: "yourshop.com" },
  quote: { headline: "Small steps every day beat big plans once a year.", subtext: "Your Name", handle: "@yourname" },
};

const font = (d: Design, weight: number, size: number, italic = false) => `${italic ? "italic " : ""}${weight} ${Math.round(size)}px ${stackFor(d.font)}`;

/** Draws wrapped lines; returns the height used. */
function lines(ctx: CanvasRenderingContext2D, list: string[], x: number, y: number, lh: number, color: string, align: CanvasTextAlign, strokeW = 0) {
  ctx.textAlign = align;
  ctx.textBaseline = "top";
  list.forEach((l, i) => {
    if (strokeW > 0) {
      ctx.lineJoin = "round";
      ctx.lineWidth = strokeW;
      ctx.strokeStyle = "#000000";
      ctx.strokeText(l, x, y + i * lh);
    }
    ctx.fillStyle = color;
    ctx.fillText(l, x, y + i * lh);
  });
  return list.length * lh;
}

/** Paints a whole post image at w×h. `area` is the safe text area. */
export function drawPost(ctx: CanvasRenderingContext2D, w: number, h: number, d: Design, photo: HTMLImageElement | null, preset: ImageSize | undefined) {
  ctx.clearRect(0, 0, w, h);
  // Background
  if (d.bgType === "photo" && photo) {
    const c = coverCrop(photo.naturalWidth, photo.naturalHeight, w, h, d.focusX, d.focusY);
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(photo, c.x, c.y, c.w, c.h, 0, 0, w, h);
    if (d.dim > 0) {
      ctx.fillStyle = `rgba(0,0,0,${d.dim})`;
      ctx.fillRect(0, 0, w, h);
    }
  } else if (d.bgType === "gradient") {
    const rad = ((d.angle - 90) * Math.PI) / 180;
    const len = Math.abs(w * Math.cos(rad)) + Math.abs(h * Math.sin(rad));
    const g = ctx.createLinearGradient(w / 2 - (Math.cos(rad) * len) / 2, h / 2 - (Math.sin(rad) * len) / 2, w / 2 + (Math.cos(rad) * len) / 2, h / 2 + (Math.sin(rad) * len) / 2);
    g.addColorStop(0, d.bg);
    g.addColorStop(1, d.bg2);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  } else {
    ctx.fillStyle = d.bg;
    ctx.fillRect(0, 0, w, h);
  }

  const u = (Math.sqrt(w * h) / 1080) * d.scale;
  const pad = 64 * Math.sqrt(w * h) / 1080;
  const safe: Rect = preset?.safe ? safeRect(w, h, preset.safe, preset.width, preset.height) : { x: 0, y: 0, w, h };
  const area: Rect = { x: safe.x + pad, y: safe.y + pad, w: Math.max(40, safe.w - 2 * pad), h: Math.max(40, safe.h - 2 * pad) };
  const stroke = d.outline ? Math.max(3, 10 * u) : 0;
  const measureAt = (weight: number, italic = false) => (size: number) => {
    ctx.font = font(d, weight, size, italic);
    return (s: string) => ctx.measureText(s).width;
  };
  const wrap = (text: string, weight: number, size: number, maxW: number, maxLines: number, italic = false) => wrapText(text, maxW, measureAt(weight, italic)(size), maxLines).lines;
  const handleSize = 30 * u;

  const drawHandle = (x: number, y: number, align: CanvasTextAlign, color: string) => {
    if (!d.handle.trim()) return;
    ctx.font = font(d, 700, handleSize);
    ctx.textAlign = align;
    ctx.textBaseline = "top";
    ctx.fillStyle = color;
    ctx.fillText(d.handle, x, y);
  };

  if (d.layout === "band") {
    const maxW = area.w;
    const size = fitFontSize(d.headline, maxW, 3, 84 * u, 24 * u, measureAt(800));
    const head = d.headline.trim() ? wrap(d.headline, 800, size, maxW, 3) : [];
    const sub = d.subtext.trim() ? wrap(d.subtext, 500, 32 * u, maxW, 2) : [];
    const blockH = head.length * size * 1.12 + (sub.length ? 18 * u + sub.length * 32 * u * 1.3 : 0);
    const bandTop = Math.min(h - pad, safe.y + safe.h) - blockH - 2 * pad * 0.8;
    ctx.fillStyle = d.accent;
    ctx.fillRect(0, bandTop, w, h - bandTop);
    const bandFg = d.fg;
    let y = bandTop + pad * 0.8;
    ctx.font = font(d, 800, size);
    y += lines(ctx, head, area.x, y, size * 1.12, bandFg, "left");
    if (sub.length) {
      ctx.font = font(d, 500, 32 * u);
      lines(ctx, sub, area.x, y + 18 * u, 32 * u * 1.3, bandFg, "left");
    }
    if (d.handle.trim()) {
      ctx.font = font(d, 700, handleSize);
      const tw = ctx.measureText(d.handle).width + 36 * u;
      ctx.fillStyle = d.accent;
      ctx.beginPath();
      ctx.roundRect(area.x, area.y, tw, handleSize + 24 * u, (handleSize + 24 * u) / 2);
      ctx.fill();
      drawHandle(area.x + 18 * u, area.y + 12 * u, "left", d.fg);
    }
    return;
  }

  if (d.layout === "quote") {
    const cx = area.x + area.w / 2;
    const size = fitFontSize(d.headline, area.w, 6, 72 * u, 22 * u, measureAt(600, true));
    const head = d.headline.trim() ? wrap(d.headline, 600, size, area.w, 6, true) : [];
    const markSize = 180 * u;
    const sub = d.subtext.trim() ? `— ${d.subtext.trim()}` : "";
    const total = markSize * 0.55 + head.length * size * 1.25 + (sub ? 36 * u + 34 * u : 0);
    let y = area.y + Math.max(0, (area.h - total - (d.handle.trim() ? handleSize + 30 * u : 0)) / 2);
    ctx.font = `900 ${Math.round(markSize)}px Georgia, 'Times New Roman', serif`;
    ctx.fillStyle = d.accent;
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillText("“", cx, y - markSize * 0.12);
    y += markSize * 0.55;
    ctx.font = font(d, 600, size, true);
    y += lines(ctx, head, cx, y, size * 1.25, d.fg, "center", stroke);
    if (sub) {
      ctx.font = font(d, 700, 34 * u);
      ctx.fillStyle = d.fg;
      ctx.fillText(wrap(sub, 700, 34 * u, area.w, 1)[0] ?? "", cx, y + 36 * u);
    }
    drawHandle(cx, area.y + area.h - handleSize, "center", d.fg);
    return;
  }

  const left = d.layout === "left";
  const maxLines = left ? 4 : 5;
  const maxW = left ? area.w * (w > h * 1.3 ? 0.72 : 1) : area.w;
  const size = fitFontSize(d.headline, maxW, maxLines, (left ? 120 : 96) * u, 24 * u, measureAt(900));
  const head = d.headline.trim() ? wrap(d.headline, 900, size, maxW, maxLines) : [];
  const subSize = 36 * u;
  const sub = d.subtext.trim() ? wrap(d.subtext, 500, subSize, maxW, 3) : [];
  const lh = size * 1.08;
  const total = head.length * lh + (sub.length ? 24 * u + sub.length * subSize * 1.3 : 0);
  const handleRoom = d.handle.trim() ? handleSize + 30 * u : 0;
  let y = area.y + Math.max(0, (area.h - handleRoom - total) / 2);
  const x = left ? area.x + 22 * u : area.x + area.w / 2;
  const align: CanvasTextAlign = left ? "left" : "center";
  if (left && head.length) {
    ctx.fillStyle = d.accent;
    ctx.fillRect(area.x, y, 10 * u, head.length * lh - (lh - size));
  }
  ctx.font = font(d, 900, size);
  y += lines(ctx, head, x, y, lh, d.fg, align, stroke);
  if (sub.length) {
    ctx.font = font(d, 500, subSize);
    lines(ctx, sub, x, y + 24 * u, subSize * 1.3, d.fg, align, stroke ? stroke * 0.6 : 0);
  }
  drawHandle(left ? area.x : area.x + area.w / 2, area.y + area.h - handleSize, align, d.accent);
}

/** Designs a post image (headline, subtext, handle on colour, gradient or photo) at any social size. */
export default function PostImageMaker({ preset, layout }: { preset?: string; layout?: string }) {
  const initialLayout: PostLayout = layout === "left" || layout === "band" || layout === "quote" ? layout : "centered";
  const initialPreset = useMemo(() => sizeFromUrl() ?? (preset && SIZE_BY_ID.has(preset) ? preset : "instagram-portrait"), [preset]);
  const [presetId, setPresetId] = useState(initialPreset);
  const [customW, setCustomW] = useState(1200);
  const [customH, setCustomH] = useState(1200);
  const [d, setD] = useState<Design>({
    layout: initialLayout,
    ...DEFAULTS[initialLayout],
    bgType: "gradient",
    ...THEMES[initialLayout === "quote" ? 1 : initialLayout === "left" ? 4 : 0],
    angle: 135,
    dim: 0.45,
    focusX: 0.5,
    focusY: 0.5,
    font: initialLayout === "quote" ? "serif" : "sans",
    outline: initialLayout === "left",
    scale: 1,
  });
  const [photo, setPhoto] = useState<HTMLImageElement | null>(null);
  const [photoName, setPhotoName] = useState("");
  const [showSafe, setShowSafe] = useState(true);
  const [error, setError] = useState("");
  const ref = useRef<HTMLCanvasElement>(null);
  const set = <K extends keyof Design>(k: K, v: Design[K]) => setD((p) => ({ ...p, [k]: v }));

  const p = presetId === "custom" ? undefined : SIZE_BY_ID.get(presetId);
  const customError = presetId === "custom" ? sizeError(customW, customH) : "";
  const W = p ? p.width : Math.round(customW);
  const H = p ? p.height : Math.round(customH);
  const ok = !customError;

  useEffect(() => {
    const c = ref.current;
    if (!c || !ok) return;
    const s = fitWithin(W, H, 1100);
    c.width = s.width;
    c.height = s.height;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    // Draw at full scale geometry into a scaled context so the preview matches the export.
    ctx.setTransform(s.width / W, 0, 0, s.height / H, 0, 0);
    drawPost(ctx, W, H, d, photo, p);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }, [d, photo, p, W, H, ok]);

  const exportAs = async (type: "image/png" | "image/jpeg") => {
    if (!ok) throw new Error(customError);
    const { canvas, ctx } = makeCanvas(W, H);
    drawPost(ctx, W, H, d, photo, p);
    return canvasToBlob(canvas, type, 0.92);
  };
  const fileBase = `${slugName(d.headline, "post")}-${W}x${H}`;
  const formatLabel = p ? `${p.label} ${W}×${H}` : `custom ${W}×${H} image`;

  return (
    <SplitTool
      wide
      controls={
        <>
          <div className="flex flex-wrap items-center gap-2">
            <AiAssist
              title="AI post text"
              actions={[
                {
                  ...postTextAction({ headline: d.headline, subtext: d.subtext, handle: d.handle, format: formatLabel, layout: d.layout }, (r) => setD((prev) => ({ ...prev, headline: r.headline, subtext: r.subtext }))),
                  render: (r: { headline: string; subtext: string }) => (
                    <div className="space-y-1.5">
                      <p className="font-display text-[17px] font-extrabold leading-tight text-ink">{r.headline}</p>
                      {r.subtext && <p className="text-[13px] text-ink-soft">{r.subtext}</p>}
                      <p className="font-mono text-[10px] text-ink-muted">Headline {r.headline.length} characters</p>
                    </div>
                  ),
                },
              ]}
            />
            <span className="min-w-0 flex-1 text-[11px] leading-snug text-ink-muted">Describe the post to get a headline and supporting line.</span>
          </div>
          <Field label="Size" htmlFor="pm-size">
            <PresetSelect id="pm-size" value={presetId} onChange={setPresetId} />
          </Field>
          {presetId === "custom" && (
            <div className="grid grid-cols-2 gap-3">
              <Field label="Width (px)" htmlFor="pm-cw">
                <NumberInput id="pm-cw" value={customW} min={16} max={8192} onChange={setCustomW} />
              </Field>
              <Field label="Height (px)" htmlFor="pm-ch">
                <NumberInput id="pm-ch" value={customH} min={16} max={8192} onChange={setCustomH} />
              </Field>
            </div>
          )}
          <SegmentedControl
            label="Layout"
            size="sm"
            value={d.layout}
            onChange={(v) => set("layout", v)}
            options={[
              { value: "centered", label: "Centred" },
              { value: "left", label: "Bold left" },
              { value: "band", label: "Bottom band" },
              { value: "quote", label: "Quote" },
            ]}
          />
          <Field label={d.layout === "quote" ? "Quote" : "Headline"} htmlFor="pm-head">
            <TextArea id="pm-head" rows={2} value={d.headline} onChange={(e) => set("headline", e.target.value)} className="min-h-[56px]" />
          </Field>
          <Field label={d.layout === "quote" ? "Attribution" : "Supporting text"} htmlFor="pm-sub">
            <TextInput id="pm-sub" value={d.subtext} onChange={(e) => set("subtext", e.target.value)} />
          </Field>
          <Field label="Handle or website" htmlFor="pm-handle">
            <TextInput id="pm-handle" value={d.handle} onChange={(e) => set("handle", e.target.value)} />
          </Field>
          <Field label="Text size" htmlFor="pm-scale">
            <RangeInput id="pm-scale" min={0.6} max={1.5} step={0.05} value={d.scale} onChange={(v) => set("scale", v)} format={(v) => `${Math.round(v * 100)}%`} />
          </Field>

          <div className="space-y-3 border-t-2 border-ink/10 pt-3">
            <SegmentedControl
              label="Background"
              size="sm"
              value={d.bgType}
              onChange={(v) => set("bgType", v)}
              options={[
                { value: "solid", label: "Colour" },
                { value: "gradient", label: "Gradient" },
                { value: "photo", label: "Photo" },
              ]}
            />
            {d.bgType === "photo" && (
              <>
                <div className="flex items-center gap-2">
                  <div className="min-w-0 flex-1">
                    <FileDropZone
                      compact
                      accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
                      title={photoName ? `Replace ${photoName}` : "Choose a background photo"}
                      onFiles={async (f) => {
                        try {
                          setPhoto(await loadImage(f[0]));
                          setPhotoName(f[0].name);
                          setError("");
                        } catch (e) {
                          setError(e instanceof Error ? e.message : "This photo couldn't be read.");
                        }
                      }}
                      onRejected={() => setError("Use a PNG, JPG, WebP, GIF or AVIF photo.")}
                    />
                  </div>
                  {photo && (
                    <button type="button" aria-label="Remove photo" onClick={() => (setPhoto(null), setPhotoName(""))} className="rounded-md p-1.5 hover:bg-coral-soft">
                      <X size={16} />
                    </button>
                  )}
                </div>
                <Field label="Darken photo" htmlFor="pm-dim">
                  <RangeInput id="pm-dim" min={0} max={0.85} step={0.05} value={d.dim} onChange={(v) => set("dim", v)} format={(v) => `${Math.round(v * 100)}%`} />
                </Field>
                <div className="space-y-3">
                  <Field label="Photo focus (left–right)" htmlFor="pm-fx">
                    <RangeInput id="pm-fx" min={0} max={1} step={0.01} value={d.focusX} onChange={(v) => set("focusX", v)} format={(v) => `${Math.round(v * 100)}%`} />
                  </Field>
                  <Field label="Photo focus (top–bottom)" htmlFor="pm-fy">
                    <RangeInput id="pm-fy" min={0} max={1} step={0.01} value={d.focusY} onChange={(v) => set("focusY", v)} format={(v) => `${Math.round(v * 100)}%`} />
                  </Field>
                </div>
              </>
            )}
            <div className="flex flex-wrap gap-1.5">
              {THEMES.map((t) => (
                <SmallButton key={t.name} onClick={() => setD((prev) => ({ ...prev, bg: t.bg, bg2: t.bg2, fg: t.fg, accent: t.accent }))}>
                  <span className="h-3 w-3 rounded-sm border border-ink" style={{ background: `linear-gradient(135deg, ${t.bg}, ${t.bg2})` }} aria-hidden="true" />
                  {t.name}
                </SmallButton>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-3">
              {d.bgType !== "photo" && <ColorField id="pm-bg" label="Background" value={d.bg} onChange={(v) => set("bg", v)} />}
              {d.bgType === "gradient" && <ColorField id="pm-bg2" label="Gradient end" value={d.bg2} onChange={(v) => set("bg2", v)} />}
              <ColorField id="pm-fg" label="Text" value={d.fg} onChange={(v) => set("fg", v)} />
              <ColorField id="pm-accent" label="Accent" value={d.accent} onChange={(v) => set("accent", v)} />
            </div>
            {d.bgType === "gradient" && (
              <Field label="Gradient angle" htmlFor="pm-angle">
                <RangeInput id="pm-angle" min={0} max={360} value={d.angle} onChange={(v) => set("angle", v)} format={(v) => `${v}°`} />
              </Field>
            )}
            <div className="grid grid-cols-2 items-end gap-3">
              <Field label="Font" htmlFor="pm-font">
                <Select id="pm-font" value={d.font} onChange={(v) => set("font", v)} options={FONT_STACKS.map((f) => ({ value: f.value, label: f.label }))} />
              </Field>
              <Checkbox id="pm-outline" label="Text outline" checked={d.outline} onChange={(v) => set("outline", v)} />
            </div>
          </div>
        </>
      }
    >
      <Panel
        title={`Preview · ${W}×${H}${ok ? ` · ${ratioLabel(W, H)}` : ""}`}
        bodyClassName="bg-cream p-2"
        actions={p?.safe ? <Checkbox id="pm-safe" label="Safe area" checked={showSafe} onChange={setShowSafe} /> : undefined}
      >
        {ok ? (
          <div className="flex justify-center">
            <div className="relative" style={{ aspectRatio: `${W} / ${H}`, width: `min(100%, calc(56dvh * ${(W / H).toFixed(4)}))` }}>
              <canvas ref={ref} role="img" aria-label={`Post image: ${d.headline}`} className="block h-full w-full rounded-md border-2 border-ink" />
              <GuideOverlay width={W} height={H} preset={p} showSafe={showSafe} showRound={false} />
            </div>
          </div>
        ) : (
          <p className="p-6 text-center text-sm text-ink-muted">{customError}</p>
        )}
      </Panel>
      <div className="flex flex-wrap items-center gap-2">
        <ExportButton primary label="Download PNG" fileName={`${fileBase}.png`} onError={setError} disabled={!ok} make={() => exportAs("image/png")} />
        <ExportButton label="JPG" fileName={`${fileBase}.jpg`} onError={setError} disabled={!ok} make={() => exportAs("image/jpeg")} />
        <span className="min-w-0 flex-1 text-[11px] text-ink-muted">Fonts come from your device. The safe-area guide is not exported.</span>
      </div>
      {d.bgType === "photo" && !photo && <p className="text-[11px] text-ink-muted">Choose a background photo; until then the colour is used.</p>}
      <ErrorText>{error}</ErrorText>
    </SplitTool>
  );
}
