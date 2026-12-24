"use client";

import { useEffect, useRef, useState } from "react";
import { RotateCcw, X } from "lucide-react";
import { Checkbox, Field, NumberInput, RangeInput, Select, TextInput } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { FileDropZone } from "@/features/tools/core/FileDropZone";
import { Panel } from "@/features/tools/kit/ui";
import { ColorField, GroupLabel, SmallButton, SplitTool } from "../design/design-ui";
import { ErrorText, ExportButton } from "../design/icon-ui";
import { canvasToBlob, loadImage, makeCanvas } from "../design/canvas";
import { TemplateGallery } from "@/features/tools/kit/templates/TemplateGallery";
import { coverCrop } from "./image-core";
import { AVATAR_TEMPLATE_BY_ID, AVATAR_TEMPLATES, type AvatarTemplate } from "./avatar-templates";
import { drawAvatar, PHOTO_LOOKS, RING_STYLES, type Avatar, type PhotoLook, type RingStyle } from "./tpl-visual-avatar";
import { ensureFont } from "./tpl-visual-fonts";
import { PATTERN_LABELS, PATTERNS, type Pattern } from "./tpl-visual-patterns";
import { CanvasThumb, EditorTabs, revealPreview, TabPanel, ThumbFrame } from "./tpl-visual-ui";
import { IMAGE_SIZES, PLATFORM_NAMES } from "./platforms";
import { msg } from "@/i18n/msg";
import { useT } from "@/i18n/client";

const ROUND_SIZES = IMAGE_SIZES.filter((s) => s.round);

const fromTemplate = (tp: AvatarTemplate, prev: Pick<Avatar, "shape" | "zoom" | "focusX" | "focusY" | "transparent">): Avatar => ({
  ...tp.style,
  shape: tp.style.shape ?? prev.shape,
  zoom: prev.zoom,
  focusX: prev.focusX,
  focusY: prev.focusY,
  transparent: prev.transparent,
});

/** Square, rounded or round profile pictures with an optional ring, at each platform's size. */
export default function ProfilePictureMaker({ shape }: { shape?: string }) {
  const t = useT();
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [templateId, setTemplateId] = useState("ring-sunset");
  const [tab, setTab] = useState<"templates" | "edit">("templates");
  const [fontTick, setFontTick] = useState(0);
  const [a, setA] = useState<Avatar>(() =>
    fromTemplate(AVATAR_TEMPLATE_BY_ID.get("ring-sunset")!, {
      shape: shape === "rounded" || shape === "square" ? shape : "circle",
      zoom: 1,
      focusX: 0.5,
      focusY: 0.42,
      transparent: shape !== "square",
    })
  );
  const [sizeId, setSizeId] = useState("instagram-profile");
  const [custom, setCustom] = useState(1000);
  const ref = useRef<HTMLCanvasElement>(null);
  const smallRefs = useRef<(HTMLCanvasElement | null)[]>([]);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const set = <K extends keyof Avatar>(k: K, v: Avatar[K]) => setA((p) => ({ ...p, [k]: v }));

  const out = sizeId === "custom" ? Math.round(custom) : (ROUND_SIZES.find((s) => s.id === sizeId)?.width ?? 1080);
  const sizeBad = !(out >= 32 && out <= 4096);

  // The status banner uses a bundled font; redraw once it has loaded.
  useEffect(() => {
    let alive = true;
    ensureFont("inter").then(() => alive && setFontTick((n) => n + 1));
    return () => {
      alive = false;
    };
  }, []);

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
  }, [img, a, fontTick]);

  const applyTemplate = (tp: AvatarTemplate) => {
    setTemplateId(tp.id);
    setA((prev) => fromTemplate(tp, prev));
    revealPreview("pp-preview");
  };

  const open = async (files: File[]) => {
    try {
      setImg(await loadImage(files[0]));
      setName(files[0].name);
      setError("");
      setA((p) => ({ ...p, zoom: 1, focusX: 0.5, focusY: 0.42 }));
    } catch (e) {
      setError(e instanceof Error ? e.message : msg("This photo couldn't be opened."));
    }
  };

  const exportAs = async (type: "image/png" | "image/jpeg") => {
    if (sizeBad) throw new Error(msg("Choose a size between 32 and 4,096 px."));
    await ensureFont("inter");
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
              <FileDropZone compact accept="image/png,image/jpeg,image/webp,image/gif,image/avif,image/bmp" title={name ? t("Replace {name}", { name }) : msg("Choose a photo")} onFiles={open} onRejected={() => setError(msg("Use a PNG, JPG, WebP, GIF, AVIF or BMP image."))} />
            </div>
            {img && (
              <button type="button" aria-label={t("Remove photo")} onClick={() => (setImg(null), setName(""))} className="rounded-md p-1.5 hover:bg-coral-soft">
                <X size={16} />
              </button>
            )}
          </div>
          <EditorTabs
            idBase="pp"
            value={tab}
            onChange={setTab}
            tabs={[
              { id: "templates", label: t("Templates · {count}", { count: AVATAR_TEMPLATES.length }) },
              { id: "edit", label: msg("Adjust") },
            ]}
          />
          <TabPanel idBase="pp" id="templates" active={tab === "templates"}>
            <p className="text-[11px] leading-snug text-ink-muted">
              {t("Templates keep your photo, zoom and position. Backgrounds show behind a cut-out photo (a PNG with a transparent background).")}
            </p>
            <TemplateGallery
              title={msg("Profile picture templates")}
              templates={AVATAR_TEMPLATES}
              selectedId={templateId}
              onSelect={applyTemplate}
              compact
              previewClassName="aspect-square"
              renderPreview={(tp) => (
                <ThumbFrame>
                  <CanvasThumb
                    width={240}
                    height={240}
                    fonts={["inter"]}
                    drawKey={`${tp.id}-${name}-${a.shape}-${a.zoom}-${a.focusX}-${a.focusY}`}
                    draw={(ctx) => drawAvatar(ctx, 240, img, fromTemplate(tp, a), false)}
                    max={240}
                    className="max-h-[86%] max-w-[86%]"
                  />
                </ThumbFrame>
              )}
            />
          </TabPanel>
          <TabPanel idBase="pp" id="edit" active={tab === "edit"}>
            <SegmentedControl
              label={msg("Shape")}
              size="sm"
              value={a.shape}
              onChange={(v) => set("shape", v)}
              options={[
                { value: "circle", label: msg("Circle") },
                { value: "rounded", label: msg("Rounded") },
                { value: "square", label: msg("Square") },
              ]}
            />
            <Field label={msg("Zoom")} htmlFor="pp-zoom">
              <RangeInput id="pp-zoom" min={1} max={4} step={0.05} value={a.zoom} onChange={(v) => set("zoom", v)} format={(v) => `${v.toFixed(2)}×`} />
            </Field>
            <div className="flex flex-wrap items-center gap-2">
              <SmallButton onClick={() => setA((p) => ({ ...p, zoom: 1, focusX: 0.5, focusY: 0.42 }))}>
                <RotateCcw size={12} aria-hidden="true" /> {t("Reset position")}
              </SmallButton>
              <span className="text-[11px] text-ink-muted">{t("Drag the preview or use arrow keys to centre your face.")}</span>
            </div>
            <Field label={msg("Photo look")} htmlFor="pp-look">
              <Select id="pp-look" value={a.look} onChange={(v) => set("look", v as PhotoLook)} options={PHOTO_LOOKS} />
            </Field>
            {a.look === "duotone" && (
              <div className="grid grid-cols-2 gap-3">
                <ColorField id="pp-duo1" label={msg("Shadows")} value={a.duoDark} onChange={(v) => set("duoDark", v)} />
                <ColorField id="pp-duo2" label={msg("Highlights")} value={a.duoLight} onChange={(v) => set("duoLight", v)} />
              </div>
            )}
            <div className="space-y-3 border-t-2 border-ink/10 pt-3">
              <div className="grid grid-cols-2 gap-3">
                <ColorField id="pp-bg" label={a.bgGradient ? msg("Background start") : msg("Background")} value={a.bg} onChange={(v) => set("bg", v)} />
                {a.bgGradient && <ColorField id="pp-bg2" label={msg("Background end")} value={a.bg2} onChange={(v) => set("bg2", v)} />}
              </div>
              <Checkbox id="pp-bggrad" label={msg("Gradient background")} checked={a.bgGradient} onChange={(v) => set("bgGradient", v)} />
              <div className="grid grid-cols-2 gap-3">
                <Field label={msg("Pattern")} htmlFor="pp-pattern">
                  <Select id="pp-pattern" value={a.pattern} onChange={(v) => set("pattern", v as Pattern)} options={PATTERNS.map((x) => ({ value: x, label: PATTERN_LABELS[x] }))} />
                </Field>
                {a.pattern !== "none" && <ColorField id="pp-pata" label={msg("Pattern colour")} value={a.patA} onChange={(v) => set("patA", v)} />}
              </div>
            </div>
            <div className="space-y-3 border-t-2 border-ink/10 pt-3">
              <Field label={msg("Ring width")} htmlFor="pp-ring">
                <RangeInput id="pp-ring" min={0} max={0.12} step={0.005} value={a.ring} onChange={(v) => set("ring", v)} format={(v) => (v ? `${(v * 100).toFixed(1)}%` : t("Off"))} />
              </Field>
              {a.ring > 0 && (
                <>
                  <SegmentedControl label={msg("Ring style")} size="sm" value={a.ringStyle} onChange={(v) => set("ringStyle", v as RingStyle)} options={RING_STYLES} />
                  <div className="grid grid-cols-2 gap-3">
                    <ColorField id="pp-ring1" label={a.ringGradient ? msg("Ring start") : msg("Ring colour")} value={a.ringColor} onChange={(v) => set("ringColor", v)} />
                    {a.ringGradient && <ColorField id="pp-ring2" label={msg("Ring end")} value={a.ringColor2} onChange={(v) => set("ringColor2", v)} />}
                    {a.gap && <ColorField id="pp-gapc" label={msg("Gap colour")} value={a.gapColor} onChange={(v) => set("gapColor", v)} />}
                  </div>
                  <div className="flex flex-wrap gap-4">
                    <Checkbox id="pp-grad" label={msg("Gradient ring")} checked={a.ringGradient} onChange={(v) => set("ringGradient", v)} />
                    <Checkbox id="pp-gap" label={msg("Gap inside ring")} checked={a.gap} onChange={(v) => set("gap", v)} />
                  </div>
                </>
              )}
            </div>
            <div className="space-y-3 border-t-2 border-ink/10 pt-3">
              <Field label={msg("Status banner")} htmlFor="pp-banner" hint={msg("Curves along the bottom of a round picture. Leave empty for none.")}>
                <TextInput id="pp-banner" value={a.bannerText} maxLength={28} placeholder={t("e.g. Open to new roles")} onChange={(e) => set("bannerText", e.target.value)} />
              </Field>
              {a.bannerText.trim() && (
                <div className="grid grid-cols-2 gap-3">
                  <ColorField id="pp-bannerbg" label={msg("Banner colour")} value={a.bannerBg} onChange={(v) => set("bannerBg", v)} />
                  <ColorField id="pp-bannerink" label={msg("Banner text")} value={a.bannerInk} onChange={(v) => set("bannerInk", v)} />
                </div>
              )}
              <div className="flex flex-wrap items-end gap-3">
                <Checkbox id="pp-dot" label={msg("Status dot")} checked={a.dot} onChange={(v) => set("dot", v)} />
                {a.dot && <ColorField id="pp-dotc" label={msg("Dot colour")} value={a.dotColor} onChange={(v) => set("dotColor", v)} />}
              </div>
            </div>
          </TabPanel>
          <div className="space-y-3 border-t-2 border-ink/10 pt-3">
            <Field label={msg("Output size")} htmlFor="pp-size">
              <Select
                id="pp-size"
                value={sizeId}
                onChange={setSizeId}
                options={[...ROUND_SIZES.map((s) => ({ value: s.id, label: `${PLATFORM_NAMES[s.platform]} · ${s.width}×${s.height}` })), { value: "custom", label: msg("Custom") }]}
              />
            </Field>
            {sizeId === "custom" && (
              <Field label={msg("Side (px)")} htmlFor="pp-custom" hint={msg("32 to 4,096 px.")}>
                <NumberInput id="pp-custom" value={custom} min={32} max={4096} onChange={setCustom} />
              </Field>
            )}
            {a.shape !== "square" && <Checkbox id="pp-transparent" label={msg("Transparent corners (PNG)")} checked={a.transparent} onChange={(v) => set("transparent", v)} />}
          </div>
        </>
      }
    >
      <Panel title={`${t("Preview")} · ${out}×${out}`} bodyClassName="bg-cream p-3">
        <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-end sm:justify-center">
          <div
            className="kp-checker relative aspect-square w-full max-w-[min(100%,46dvh)] cursor-grab touch-none select-none overflow-hidden rounded-md border-2 border-ink outline-none focus-visible:ring-2 focus-visible:ring-violet"
            tabIndex={0}
            role="img"
            aria-label={t("Profile picture preview, {shape}. Drag or use the arrow keys to move the photo.", { shape: t(a.shape === "circle" ? msg("Circle") : a.shape === "rounded" ? msg("Rounded") : msg("Square")) })}
            onPointerDown={(e) => {
              (e.target as Element).setPointerCapture?.(e.pointerId);
              drag.current = { x: e.clientX, y: e.clientY };
            }}
            onPointerMove={onPointerMove}
            onPointerUp={() => (drag.current = null)}
            onPointerCancel={() => (drag.current = null)}
            onKeyDown={onKey}
          >
            <canvas id="pp-preview" ref={ref} className="block h-full w-full" />
            {!img && <span className="pointer-events-none absolute inset-x-0 top-3 text-center text-xs font-semibold text-ink">{t("Choose a photo to start")}</span>}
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
        <GroupLabel className="mt-3 text-center">{t("How it looks in feeds and comments")}</GroupLabel>
      </Panel>
      <div className="flex flex-wrap items-center gap-2">
        <ExportButton primary label={t("Download PNG")} fileName={`${base}.png`} onError={setError} disabled={sizeBad} make={() => exportAs("image/png")} />
        <ExportButton label="JPG" fileName={`${base}.jpg`} onError={setError} disabled={sizeBad} make={() => exportAs("image/jpeg")} />
        <span className="min-w-0 flex-1 text-[11px] text-ink-muted">{t("Exports are re-drawn, so location and camera data in the original are not included.")}</span>
      </div>
      <ErrorText>{error}</ErrorText>
    </SplitTool>
  );
}
