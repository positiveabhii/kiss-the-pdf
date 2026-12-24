"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Clipboard } from "lucide-react";
import { Field, Notice, RangeInput, Select, TextInput } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { FileDropZone } from "@/features/tools/core/FileDropZone";
import { Panel } from "@/features/tools/kit/ui";
import { TemplateGallery } from "@/features/tools/kit/templates/TemplateGallery";
import { ColorField, SmallButton, SplitTool } from "../../design/design-ui";
import { ErrorText, ExportButton } from "../../design/icon-ui";
import { canvasFits, canvasToBlob, makeCanvas } from "../shared/image-io";
import { PHOTO_ACCEPT, previewStyle, tooBigError, usePasteImages, usePhotos } from "./compose-ui";
import { baseName, fitWithin } from "./geometry";
import { cssBackground, drawShot } from "./screenshot-draw";
import {
  SHOT_SIZE_BY_ID,
  SHOT_SIZES,
  SHOT_TEMPLATE_BY_ID,
  SHOT_TEMPLATES,
  hasBar,
  shotLayout,
  type Background,
  type Frame,
  type Pattern,
  type ShotStyle,
  type ShotTemplate,
} from "./screenshot-templates";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import { errorText } from "../shared/user-error";

const FRAMES: { value: Frame; label: string }[] = [
  { value: "none", label: msg("No frame") },
  { value: "browser-light", label: msg("Browser, light") },
  { value: "browser-dark", label: msg("Browser, dark") },
  { value: "window-light", label: msg("Window, light") },
  { value: "window-dark", label: msg("Window, dark") },
  { value: "outline", label: msg("Outline") },
];
const PATTERNS: { value: Pattern; label: string }[] = [
  { value: "none", label: msg("None") },
  { value: "dots", label: msg("Dots") },
  { value: "grid", label: msg("Grid") },
  { value: "diagonal", label: msg("Stripes") },
];

/** A light sample screenshot drawn in the template thumbnails. */
function Thumb({ template }: { template: ShotTemplate }) {
  const s = template.style;
  const dark = s.frame.endsWith("dark");
  const bar = hasBar(s.frame);
  return (
    <div className={`flex h-full w-full items-center justify-center ${s.bg.kind === "transparent" ? "kp-checker" : ""}`} style={{ background: cssBackground(s.bg) }}>
      <div
        className="w-[72%] overflow-hidden bg-white"
        style={{
          borderRadius: `${Math.max(1, s.radius * 0.9)}px`,
          boxShadow: s.shadow ? `0 ${3 * s.shadow}px ${10 * s.shadow}px rgba(15,12,30,${0.2 + 0.3 * s.shadow})` : undefined,
          outline: s.frame === "outline" ? "2px solid #1a1625" : undefined,
        }}
      >
        {bar && (
          <div className="flex h-2.5 items-center gap-[2px] px-1" style={{ background: dark ? "#1f2433" : "#eef0f4" }}>
            <span className="h-1 w-1 rounded-full bg-[#f0607a]" />
            <span className="h-1 w-1 rounded-full bg-[#ffd45c]" />
            <span className="h-1 w-1 rounded-full bg-[#4ade80]" />
          </div>
        )}
        <div className="space-y-1 p-1.5" style={{ background: dark ? "#111827" : "#ffffff" }}>
          <div className="h-1.5 w-2/3 rounded-sm" style={{ background: dark ? "#374151" : "#c4b5fd" }} />
          <div className="h-1 w-full rounded-sm" style={{ background: dark ? "#1f2937" : "#e5e7eb" }} />
          <div className="h-1 w-5/6 rounded-sm" style={{ background: dark ? "#1f2937" : "#e5e7eb" }} />
          <div className="h-3 w-full rounded-sm" style={{ background: dark ? "#1f2937" : "#f3f4f6" }} />
        </div>
      </div>
    </div>
  );
}

const colorsOf = (bg: Background): string[] => (bg.kind === "solid" ? [bg.color] : bg.kind === "transparent" ? [] : bg.colors);

/** Puts a screenshot on a background with padding, rounded corners, a shadow and an optional window frame. */
export default function ScreenshotBeautifier({ template }: { template?: string }) {
  const t = useT();
  const first = (template && SHOT_TEMPLATE_BY_ID.get(template)) || SHOT_TEMPLATES[0];
  const { photos, errors, add, clear } = usePhotos(1);
  const photo = photos[0];
  const [tplId, setTplId] = useState(first.id);
  const [style, setStyle] = useState<ShotStyle>(first.style);
  const [title, setTitle] = useState("example.com");
  const [sizeId, setSizeId] = useState("auto");
  const [scale, setScale] = useState(1);
  const [format, setFormat] = useState<"image/png" | "image/jpeg">("image/png");
  const [tab, setTab] = useState<"styles" | "edit">("styles");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState("");
  const ref = useRef<HTMLCanvasElement>(null);
  const set = <K extends keyof ShotStyle>(k: K, v: ShotStyle[K]) => setStyle((p) => ({ ...p, [k]: v }));

  const open = async (files: File[]) => {
    clear();
    setCopied("");
    await add(files.slice(0, 1));
  };
  usePasteImages((f) => void open(f));

  const size = SHOT_SIZE_BY_ID.get(sizeId);
  const layout = useMemo(() => (photo ? shotLayout(photo.width, photo.height, style, size && size.width ? size : undefined, scale) : null), [photo, style, size, scale]);
  const fits = !!layout && canvasFits(layout.width, layout.height);
  const transparent = style.bg.kind === "transparent";

  useEffect(() => {
    const c = ref.current;
    if (!c || !photo || !layout || !fits) return;
    const d = fitWithin(layout.width, layout.height, 1100);
    c.width = d.width;
    c.height = d.height;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const k = d.width / layout.width;
    ctx.setTransform(k, 0, 0, d.height / layout.height, 0, 0);
    drawShot(ctx, photo.bitmap, layout, style, title, k);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }, [photo, layout, style, title, fits]);

  const render = async (type: "image/png" | "image/jpeg") => {
    if (!photo || !layout) throw new Error(t("Open or paste a screenshot first."));
    if (!fits) throw new Error(errorText(tooBigError(layout.width, layout.height), t));
    const canvas = makeCanvas(layout.width, layout.height);
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error(t("This browser couldn't create a drawing canvas."));
    drawShot(ctx, photo.bitmap, layout, style, title, 1);
    if (type === "image/jpeg" && transparent) {
      // JPG has no alpha: paint white behind what was drawn.
      ctx.globalCompositeOperation = "destination-over";
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, layout.width, layout.height);
      ctx.globalCompositeOperation = "source-over";
    }
    return canvasToBlob(canvas, type, 0.92);
  };

  const copy = async () => {
    try {
      if (typeof ClipboardItem === "undefined" || !navigator.clipboard?.write) throw new Error(t("This browser can't copy images to the clipboard. Download the PNG instead."));
      const blob = await render("image/png");
      await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
      setCopied(t("Copied. Paste it into a post, chat or document."));
      setError("");
    } catch (e) {
      setError(errorText(e, t, msg("The image couldn't be copied.")));
    }
  };

  const applyTemplate = (next: ShotTemplate) => {
    setTplId(next.id);
    setStyle(next.style);
  };

  const colors = colorsOf(style.bg);
  const setColor = (i: number, c: string) =>
    setStyle((p) => {
      const bg = p.bg;
      if (bg.kind === "solid") return { ...p, bg: { kind: "solid", color: c } };
      if (bg.kind === "linear" || bg.kind === "radial") return { ...p, bg: { ...bg, colors: bg.colors.map((x, j) => (j === i ? c : x)) } };
      return p;
    });
  const setKind = (kind: Background["kind"]) =>
    setStyle((p) => {
      const cs = colorsOf(p.bg);
      const a = cs[0] ?? "#5b3df5";
      const b = cs[1] ?? "#f0607a";
      const bg: Background =
        kind === "solid" ? { kind, color: a } : kind === "linear" ? { kind, colors: [a, b, ...cs.slice(2)], angle: p.bg.kind === "linear" ? p.bg.angle : 135 } : kind === "radial" ? { kind, colors: [a, b] } : { kind };
      return { ...p, bg };
    });

  const fileBase = `${baseName(photo?.name ?? "screenshot")}-framed`;

  return (
    <SplitTool
      wide
      controls={
        <>
          <FileDropZone
            compact={!!photo}
            accept={PHOTO_ACCEPT}
            title={photo ? t("Replace {name}", { name: photo.name }) : msg("Choose a screenshot")}
            subtitle={msg("Drop a screenshot, click to browse, or paste one with Ctrl+V (Cmd+V on a Mac).")}
            onFiles={(f) => void open(f)}
            onRejected={(f) => f.length && setError(t("{name}: not an image this tool can open.", { name: f[0].name }))}
          />
          {errors.map((m) => (
            <ErrorText key={m}>{m}</ErrorText>
          ))}
          <Field label={msg("Output size")} htmlFor="sb-size">
            <Select id="sb-size" value={sizeId} onChange={setSizeId} options={SHOT_SIZES.map((s) => ({ value: s.id, label: s.label }))} />
          </Field>
          {sizeId !== "auto" && (
            <SegmentedControl
              label={msg("Pixel density")}
              size="sm"
              value={scale}
              onChange={setScale}
              options={[
                { value: 1, label: "1×" },
                { value: 2, label: msg("2× (sharper)") },
              ]}
            />
          )}
          <SegmentedControl
            label={msg("Panel")}
            size="sm"
            value={tab}
            onChange={setTab}
            options={[
              { value: "styles", label: t("Styles · {count}", { count: SHOT_TEMPLATES.length }) },
              { value: "edit", label: msg("Customise") },
            ]}
          />
          {tab === "styles" ? (
            <TemplateGallery title={msg("Background and frame styles")} templates={SHOT_TEMPLATES} selectedId={tplId} onSelect={applyTemplate} compact previewClassName="aspect-[4/3]" renderPreview={(item) => <Thumb template={item} />} />
          ) : (
            <div className="space-y-3">
              <Field label={msg("Frame")} htmlFor="sb-frame">
                <Select id="sb-frame" value={style.frame} onChange={(v) => set("frame", v)} options={FRAMES} />
              </Field>
              {hasBar(style.frame) && (
                <Field label={style.frame.startsWith("browser") ? msg("Address bar text") : msg("Window title")} htmlFor="sb-title">
                  <TextInput id="sb-title" value={title} maxLength={120} onChange={(e) => setTitle(e.target.value)} placeholder={t("Leave empty for none")} />
                </Field>
              )}
              <Field label={msg("Background")} htmlFor="sb-kind">
                <Select
                  id="sb-kind"
                  value={style.bg.kind}
                  onChange={setKind}
                  options={[
                    { value: "linear", label: msg("Linear gradient") },
                    { value: "radial", label: msg("Radial glow") },
                    { value: "solid", label: msg("Solid colour") },
                    { value: "transparent", label: msg("Transparent (PNG)") },
                  ]}
                />
              </Field>
              {colors.length > 0 && (
                <div className="grid grid-cols-2 gap-3">
                  {colors.map((c, i) => (
                    <ColorField key={i} id={`sb-c${i}`} label={colors.length === 1 ? t("Colour") : i === 0 ? t("Start colour") : i === colors.length - 1 ? t("End colour") : t("Middle colour")} value={c} onChange={(v) => setColor(i, v)} />
                  ))}
                </div>
              )}
              {style.bg.kind === "linear" && (
                <Field label={msg("Gradient angle")} htmlFor="sb-angle">
                  <RangeInput
                    id="sb-angle"
                    min={0}
                    max={360}
                    value={style.bg.angle}
                    onChange={(v) => setStyle((p) => (p.bg.kind === "linear" ? { ...p, bg: { ...p.bg, angle: v } } : p))}
                    format={(v) => `${v}°`}
                  />
                </Field>
              )}
              {!transparent && (
                <Field label={msg("Pattern")} htmlFor="sb-pattern">
                  <Select id="sb-pattern" value={style.pattern} onChange={(v) => set("pattern", v)} options={PATTERNS} />
                </Field>
              )}
              <Field label={msg("Padding")} htmlFor="sb-pad">
                <RangeInput id="sb-pad" min={0} max={25} step={0.5} value={style.padding} onChange={(v) => set("padding", v)} format={(v) => `${v}%`} />
              </Field>
              <Field label={msg("Corner radius")} htmlFor="sb-radius">
                <RangeInput id="sb-radius" min={0} max={6} step={0.1} value={style.radius} onChange={(v) => set("radius", v)} format={(v) => `${v}%`} />
              </Field>
              <Field label={msg("Shadow")} htmlFor="sb-shadow">
                <RangeInput id="sb-shadow" min={0} max={1} step={0.05} value={style.shadow} onChange={(v) => set("shadow", v)} format={(v) => `${Math.round(v * 100)}%`} />
              </Field>
            </div>
          )}
        </>
      }
    >
      <Panel title={layout ? t("Preview · {size}", { size: `${layout.width}×${layout.height}` }) : msg("Preview")} bodyClassName={`p-2 ${transparent ? "kp-checker" : "bg-cream"}`}>
        {photo && layout && fits ? (
          <div className="flex justify-center">
            <div style={previewStyle(layout.width, layout.height)}>
              <canvas ref={ref} role="img" aria-label={t("Framed screenshot preview")} className="block h-full w-full" />
            </div>
          </div>
        ) : layout && !fits ? (
          <p className="p-6 text-center text-sm text-ink-muted">{errorText(tooBigError(layout.width, layout.height), t)}</p>
        ) : (
          <p className="p-8 text-center text-sm text-ink-muted">{t("Paste a screenshot (Ctrl+V or Cmd+V) or open one to style it.")}</p>
        )}
      </Panel>
      <div className="flex flex-wrap items-center gap-2">
        <ExportButton primary label={t("Download {format}", { format: format === "image/png" ? "PNG" : "JPG" })} fileName={`${fileBase}.${format === "image/png" ? "png" : "jpg"}`} onError={setError} disabled={!photo || !fits} make={() => render(format)} />
        <SegmentedControl
          size="sm"
          value={format}
          onChange={setFormat}
          options={[
            { value: "image/png", label: "PNG" },
            { value: "image/jpeg", label: "JPG" },
          ]}
        />
        <SmallButton onClick={() => void copy()} disabled={!photo || !fits}>
          <Clipboard size={12} aria-hidden="true" /> {t("Copy image")}
        </SmallButton>
        <span className="min-w-0 flex-1 text-[11px] text-ink-muted" aria-live="polite">
          {copied}
        </span>
      </div>
      {transparent && format === "image/jpeg" && <Notice>{t("JPG has no transparency, so the background is saved white. Choose PNG to keep it transparent.")}</Notice>}
      <ErrorText>{error}</ErrorText>
    </SplitTool>
  );
}
