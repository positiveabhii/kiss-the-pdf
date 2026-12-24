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
import { TemplateGallery } from "@/features/tools/kit/templates/TemplateGallery";
import { fitWithin, sizeError } from "./image-core";
import { postTextAction, templateFillAction } from "./images-ai";
import { POST_TEMPLATE_BY_ID, POST_TEMPLATES, type PostTemplate } from "./post-templates";
import { drawPost, LAYOUT_FIELDS, POST_LAYOUTS, type PostDesign, type PostLayout } from "./tpl-visual-post";
import { ensureFonts, FONT_OPTIONS } from "./tpl-visual-fonts";
import { PATTERN_LABELS, PATTERNS, type Pattern } from "./tpl-visual-patterns";
import { CanvasThumb, EditorTabs, revealPreview, TabPanel, ThumbFrame } from "./tpl-visual-ui";
import { GuideOverlay, PresetSelect, sizeFromUrl } from "./image-ui";
import { SIZE_BY_ID, ratioLabel } from "./platforms";
import { msg } from "@/i18n/msg";
import { useT } from "@/i18n/client";

type Design = PostDesign;

/** Quick colour themes: background, gradient end, text, accent and text on accent (all AA). */
const THEMES: { name: string; bg: string; bg2: string; fg: string; accent: string; accentInk: string }[] = [
  { name: msg("Violet"), bg: "#5b3df5", bg2: "#2a1a8a", fg: "#ffffff", accent: "#ffd45c", accentInk: "#1a1625" },
  { name: msg("Paper"), bg: "#fffaf0", bg2: "#f3ead7", fg: "#1a1625", accent: "#be123c", accentInk: "#ffffff" },
  { name: msg("Night"), bg: "#0f172a", bg2: "#1e3a8a", fg: "#f8fafc", accent: "#38bdf8", accentInk: "#1a1625" },
  { name: msg("Mint"), bg: "#9bebc2", bg2: "#ffd45c", fg: "#10231a", accent: "#1a1625", accentInk: "#ffffff" },
  { name: msg("Red"), bg: "#b91c1c", bg2: "#7f1d1d", fg: "#ffffff", accent: "#facc15", accentInk: "#111111" },
];

const TEXT_KEYS = ["headline", "subtext", "handle", "eyebrow", "cta", "badge"] as const;

function fromTemplate(tp: PostTemplate): Design {
  return { layout: tp.layout, ...tp.sample, ...tp.style, focusX: 0.5, focusY: 0.5, scale: 1 };
}

function startTemplate(layout?: string, template?: string): PostTemplate {
  if (template && POST_TEMPLATE_BY_ID.has(template)) return POST_TEMPLATE_BY_ID.get(template)!;
  if (layout === "quote") return POST_TEMPLATE_BY_ID.get("quote-paper")!;
  if (layout === "left") return POST_TEMPLATE_BY_ID.get("yt-vlog")!;
  if (layout === "band") return POST_TEMPLATE_BY_ID.get("weekend-sale")!;
  return POST_TEMPLATE_BY_ID.get("announcement")!;
}

/** Designs a post image from 30+ templates (or from scratch) at any social size. */
export default function PostImageMaker({ preset, layout, template }: { preset?: string; layout?: string; template?: string }) {
  const t = useT();
  const first = useMemo(() => startTemplate(layout, template), [layout, template]);
  const initialPreset = useMemo(() => sizeFromUrl() ?? (preset && SIZE_BY_ID.has(preset) ? preset : "instagram-portrait"), [preset]);
  const [presetId, setPresetId] = useState(initialPreset);
  const [customW, setCustomW] = useState(1200);
  const [customH, setCustomH] = useState(1200);
  const [d, setD] = useState<Design>(() => fromTemplate(first));
  const [templateId, setTemplateId] = useState(first.id);
  const [sample, setSample] = useState(first.sample);
  const [keepText, setKeepText] = useState(true);
  const [tab, setTab] = useState<"templates" | "edit">("templates");
  const [photo, setPhoto] = useState<HTMLImageElement | null>(null);
  const [photoName, setPhotoName] = useState("");
  const [showSafe, setShowSafe] = useState(true);
  const [fontTick, setFontTick] = useState(0);
  const [error, setError] = useState("");
  const ref = useRef<HTMLCanvasElement>(null);
  const set = <K extends keyof Design>(k: K, v: Design[K]) => setD((prev) => ({ ...prev, [k]: v }));

  const p = presetId === "custom" ? undefined : SIZE_BY_ID.get(presetId);
  const customError = presetId === "custom" ? sizeError(customW, customH) : "";
  const W = p ? p.width : Math.round(customW);
  const H = p ? p.height : Math.round(customH);
  const ok = !customError;
  const fields = LAYOUT_FIELDS[d.layout];
  const current = POST_TEMPLATE_BY_ID.get(templateId);

  useEffect(() => {
    let alive = true;
    ensureFonts([d.font, d.bodyFont]).then(() => alive && setFontTick((n) => n + 1));
    return () => {
      alive = false;
    };
  }, [d.font, d.bodyFont]);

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
  }, [d, photo, p, W, H, ok, fontTick]);

  /** Applies a template's look; text the user has edited stays unless they turn that off. */
  const applyTemplate = (tp: PostTemplate) => {
    setTemplateId(tp.id);
    setD((prev) => {
      const next: Design = { ...fromTemplate(tp), focusX: prev.focusX, focusY: prev.focusY, scale: prev.scale };
      if (keepText) for (const k of TEXT_KEYS) if (prev[k] !== sample[k] && prev[k].trim()) next[k] = prev[k];
      if (photo && prev.bgType === "photo") {
        next.bgType = "photo";
        next.dim = Math.max(prev.dim, 0.35);
      }
      return next;
    });
    setSample(tp.sample);
    revealPreview("pm-preview");
  };

  const exportAs = async (type: "image/png" | "image/jpeg") => {
    if (!ok) throw new Error(customError);
    await ensureFonts([d.font, d.bodyFont]);
    const { canvas, ctx } = makeCanvas(W, H);
    drawPost(ctx, W, H, d, photo, p);
    return canvasToBlob(canvas, type, 0.92);
  };
  const fileBase = `${slugName(d.headline, "post")}-${W}x${H}`;
  const formatLabel = p ? `${p.label} ${W}×${H}` : `custom ${W}×${H} image`;
  const thumbW = ok ? W : 1080;
  const thumbH = ok ? H : 1350;

  return (
    <SplitTool
      wide
      controls={
        <>
          <div className="flex flex-wrap items-center gap-2">
            <AiAssist
              title={msg("AI post text")}
              actions={[
                {
                  ...templateFillAction(
                    {
                      template: current?.name ?? "Custom design",
                      useCase: current?.description ?? "a social media post",
                      layout: d.layout,
                      format: formatLabel,
                      fields,
                      sample: { headline: d.headline, subtext: d.subtext, eyebrow: d.eyebrow, cta: d.cta, badge: d.badge },
                    },
                    (r) => setD((prev) => ({ ...prev, ...r }))
                  ),
                  render: (r: { headline: string; subtext: string; eyebrow: string; cta: string; badge: string }) => (
                    <div className="space-y-1.5">
                      {r.eyebrow && <p className="font-mono text-[10.5px] font-bold uppercase text-ink-muted">{r.eyebrow}</p>}
                      <p className="font-display text-[17px] font-extrabold leading-tight text-ink">{r.headline}</p>
                      {r.subtext && <p className="whitespace-pre-line text-[13px] text-ink-soft">{r.subtext}</p>}
                      {(r.cta || r.badge) && <p className="text-[12px] text-ink">{[r.badge.replace(/\n/g, " "), r.cta].filter(Boolean).join(" · ")}</p>}
                    </div>
                  ),
                },
                {
                  ...postTextAction({ headline: d.headline, subtext: d.subtext, handle: d.handle, format: formatLabel, layout: d.layout }, (r) => setD((prev) => ({ ...prev, headline: r.headline, subtext: r.subtext }))),
                  render: (r: { headline: string; subtext: string }) => (
                    <div className="space-y-1.5">
                      <p className="font-display text-[17px] font-extrabold leading-tight text-ink">{r.headline}</p>
                      {r.subtext && <p className="text-[13px] text-ink-soft">{r.subtext}</p>}
                      <p className="font-mono text-[10px] text-ink-muted">{t("Headline {count} characters", { count: r.headline.length })}</p>
                    </div>
                  ),
                },
              ]}
            />
            <span className="min-w-0 flex-1 text-[11px] leading-snug text-ink-muted">{t("Fill the template for your business, or write a headline.")}</span>
          </div>
          <Field label={msg("Size")} htmlFor="pm-size">
            <PresetSelect id="pm-size" value={presetId} onChange={setPresetId} />
          </Field>
          {presetId === "custom" && (
            <div className="grid grid-cols-2 gap-3">
              <Field label={msg("Width (px)")} htmlFor="pm-cw">
                <NumberInput id="pm-cw" value={customW} min={16} max={8192} onChange={setCustomW} />
              </Field>
              <Field label={msg("Height (px)")} htmlFor="pm-ch">
                <NumberInput id="pm-ch" value={customH} min={16} max={8192} onChange={setCustomH} />
              </Field>
            </div>
          )}
          <EditorTabs
            idBase="pm"
            value={tab}
            onChange={setTab}
            tabs={[
              { id: "templates", label: t("Templates · {count}", { count: POST_TEMPLATES.length }) },
              { id: "edit", label: msg("Text and style") },
            ]}
          />
          <TabPanel idBase="pm" id="templates" active={tab === "templates"}>
            <Checkbox id="pm-keep" label={msg("Keep the text I've typed when switching")} checked={keepText} onChange={setKeepText} />
            <TemplateGallery
              title={msg("Post templates")}
              templates={POST_TEMPLATES}
              selectedId={templateId}
              onSelect={applyTemplate}
              compact
              previewClassName={thumbW > thumbH * 1.2 ? "aspect-video" : thumbH > thumbW * 1.4 ? "aspect-[3/4]" : "aspect-[4/5]"}
              renderPreview={(tp) => (
                <ThumbFrame>
                  <CanvasThumb
                    width={thumbW}
                    height={thumbH}
                    fonts={[tp.style.font, tp.style.bodyFont]}
                    drawKey={`${tp.id}-${thumbW}x${thumbH}-${presetId}`}
                    draw={(ctx) => drawPost(ctx, thumbW, thumbH, fromTemplate(tp), null, p)}
                    className="rounded-[3px] shadow-sm"
                  />
                </ThumbFrame>
              )}
            />
          </TabPanel>
          <TabPanel idBase="pm" id="edit" active={tab === "edit"}>
            <Field label={msg("Layout")} htmlFor="pm-layout">
              <Select id="pm-layout" value={d.layout} onChange={(v) => set("layout", v as PostLayout)} options={POST_LAYOUTS.map((l) => ({ value: l.value, label: `${t(l.label)}: ${t(l.hint)}` }))} />
            </Field>
            {fields.eyebrow && (
              <Field label={msg("Label above the headline")} htmlFor="pm-eyebrow">
                <TextInput id="pm-eyebrow" value={d.eyebrow} placeholder={t("e.g. New, Tip #3, Now hiring")} onChange={(e) => set("eyebrow", e.target.value)} />
              </Field>
            )}
            {fields.badge && (
              <Field label={fields.badge} htmlFor="pm-badge">
                <TextArea id="pm-badge" rows={2} value={d.badge} onChange={(e) => set("badge", e.target.value)} className="min-h-[48px]" />
              </Field>
            )}
            <Field label={fields.headLabel} htmlFor="pm-head">
              <TextArea id="pm-head" rows={2} value={d.headline} onChange={(e) => set("headline", e.target.value)} className="min-h-[56px]" />
            </Field>
            <Field label={fields.subLabel} htmlFor="pm-sub">
              {fields.multiline ? (
                <TextArea id="pm-sub" rows={4} value={d.subtext} onChange={(e) => set("subtext", e.target.value)} />
              ) : (
                <TextInput id="pm-sub" value={d.subtext} onChange={(e) => set("subtext", e.target.value)} />
              )}
            </Field>
            {fields.cta && (
              <Field label={msg("Button text")} htmlFor="pm-cta">
                <TextInput id="pm-cta" value={d.cta} placeholder={t("e.g. Shop now")} onChange={(e) => set("cta", e.target.value)} />
              </Field>
            )}
            <Field label={msg("Handle or website")} htmlFor="pm-handle">
              <TextInput id="pm-handle" value={d.handle} onChange={(e) => set("handle", e.target.value)} />
            </Field>
            <Field label={msg("Text size")} htmlFor="pm-scale">
              <RangeInput id="pm-scale" min={0.6} max={1.5} step={0.05} value={d.scale} onChange={(v) => set("scale", v)} format={(v) => `${Math.round(v * 100)}%`} />
            </Field>

            <div className="space-y-3 border-t-2 border-ink/10 pt-3">
              <SegmentedControl
                label={msg("Background")}
                size="sm"
                value={d.bgType}
                onChange={(v) => set("bgType", v)}
                options={[
                  { value: "solid", label: msg("Colour") },
                  { value: "gradient", label: msg("Gradient") },
                  { value: "photo", label: msg("Photo") },
                ]}
              />
              {d.bgType === "photo" && (
                <>
                  <div className="flex items-center gap-2">
                    <div className="min-w-0 flex-1">
                      <FileDropZone
                        compact
                        accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
                        title={photoName ? t("Replace {name}", { name: photoName }) : msg("Choose a background photo")}
                        onFiles={async (f) => {
                          try {
                            setPhoto(await loadImage(f[0]));
                            setPhotoName(f[0].name);
                            setError("");
                          } catch (e) {
                            setError(e instanceof Error ? e.message : msg("This photo couldn't be read."));
                          }
                        }}
                        onRejected={() => setError(msg("Use a PNG, JPG, WebP, GIF or AVIF photo."))}
                      />
                    </div>
                    {photo && (
                      <button type="button" aria-label={t("Remove photo")} onClick={() => (setPhoto(null), setPhotoName(""))} className="rounded-md p-1.5 hover:bg-coral-soft">
                        <X size={16} />
                      </button>
                    )}
                  </div>
                  <Field label={msg("Darken photo")} htmlFor="pm-dim">
                    <RangeInput id="pm-dim" min={0} max={0.85} step={0.05} value={d.dim} onChange={(v) => set("dim", v)} format={(v) => `${Math.round(v * 100)}%`} />
                  </Field>
                  <div className="space-y-3">
                    <Field label={msg("Photo focus (left–right)")} htmlFor="pm-fx">
                      <RangeInput id="pm-fx" min={0} max={1} step={0.01} value={d.focusX} onChange={(v) => set("focusX", v)} format={(v) => `${Math.round(v * 100)}%`} />
                    </Field>
                    <Field label={msg("Photo focus (top–bottom)")} htmlFor="pm-fy">
                      <RangeInput id="pm-fy" min={0} max={1} step={0.01} value={d.focusY} onChange={(v) => set("focusY", v)} format={(v) => `${Math.round(v * 100)}%`} />
                    </Field>
                  </div>
                </>
              )}
              <div className="flex flex-wrap gap-1.5">
                {THEMES.map((theme) => (
                  <SmallButton key={theme.name} onClick={() => setD((prev) => ({ ...prev, bg: theme.bg, bg2: theme.bg2, fg: theme.fg, accent: theme.accent, accentInk: theme.accentInk, decoA: theme.accent, decoB: theme.bg2 }))}>
                    <span className="h-3 w-3 rounded-sm border border-ink" style={{ background: `linear-gradient(135deg, ${theme.bg}, ${theme.bg2})` }} aria-hidden="true" />
                    {t(theme.name)}
                  </SmallButton>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-3">
                {d.bgType !== "photo" && <ColorField id="pm-bg" label={msg("Background")} value={d.bg} onChange={(v) => set("bg", v)} />}
                {d.bgType === "gradient" && <ColorField id="pm-bg2" label={msg("Gradient end")} value={d.bg2} onChange={(v) => set("bg2", v)} />}
                <ColorField id="pm-fg" label={msg("Text")} value={d.fg} onChange={(v) => set("fg", v)} />
                <ColorField id="pm-accent" label={msg("Accent")} value={d.accent} onChange={(v) => set("accent", v)} />
                <ColorField id="pm-accent-ink" label={msg("Text on accent")} value={d.accentInk} onChange={(v) => set("accentInk", v)} />
                {(d.layout === "card" || d.layout === "review") && (
                  <>
                    <ColorField id="pm-panel" label={msg("Card")} value={d.panel} onChange={(v) => set("panel", v)} />
                    <ColorField id="pm-panel-ink" label={msg("Text on card")} value={d.panelInk} onChange={(v) => set("panelInk", v)} />
                  </>
                )}
              </div>
              {d.bgType === "gradient" && (
                <Field label={msg("Gradient angle")} htmlFor="pm-angle">
                  <RangeInput id="pm-angle" min={0} max={360} value={d.angle} onChange={(v) => set("angle", v)} format={(v) => `${v}°`} />
                </Field>
              )}
              {d.bgType !== "photo" && (
                <div className="grid grid-cols-2 items-end gap-3">
                  <Field label={msg("Pattern")} htmlFor="pm-deco">
                    <Select id="pm-deco" value={d.deco} onChange={(v) => set("deco", v as Pattern)} options={PATTERNS.map((x) => ({ value: x, label: PATTERN_LABELS[x] }))} />
                  </Field>
                  {d.deco !== "none" && <ColorField id="pm-deco-a" label={msg("Pattern colour")} value={d.decoA} onChange={(v) => set("decoA", v)} />}
                </div>
              )}
              <div className="grid grid-cols-2 gap-3">
                <Field label={msg("Headline font")} htmlFor="pm-font">
                  <Select id="pm-font" value={d.font} onChange={(v) => set("font", v)} options={FONT_OPTIONS} />
                </Field>
                <Field label={msg("Body font")} htmlFor="pm-body-font">
                  <Select id="pm-body-font" value={d.bodyFont} onChange={(v) => set("bodyFont", v)} options={FONT_OPTIONS} />
                </Field>
              </div>
              <div className="flex flex-wrap gap-4">
                <Checkbox id="pm-outline" label={msg("Text outline")} checked={d.outline} onChange={(v) => set("outline", v)} />
                <Checkbox id="pm-upper" label={msg("Headline in capitals")} checked={d.uppercase} onChange={(v) => set("uppercase", v)} />
              </div>
            </div>
          </TabPanel>
        </>
      }
    >
      <Panel
        title={`${t("Preview")} · ${W}×${H}${ok ? ` · ${ratioLabel(W, H)}` : ""}`}
        bodyClassName="bg-cream p-2"
        actions={p?.safe ? <Checkbox id="pm-safe" label={msg("Safe area")} checked={showSafe} onChange={setShowSafe} /> : undefined}
      >
        {ok ? (
          <div className="flex justify-center">
            <div className="relative" style={{ aspectRatio: `${W} / ${H}`, width: `min(100%, calc(56dvh * ${(W / H).toFixed(4)}))` }}>
              <canvas id="pm-preview" ref={ref} role="img" aria-label={t("Post image: {text}", { text: d.headline })} className="block h-full w-full rounded-md border-2 border-ink" />
              <GuideOverlay width={W} height={H} preset={p} showSafe={showSafe} showRound={false} />
            </div>
          </div>
        ) : (
          <p className="p-6 text-center text-sm text-ink-muted">{t(customError)}</p>
        )}
      </Panel>
      <div className="flex flex-wrap items-center gap-2">
        <ExportButton primary label={t("Download PNG")} fileName={`${fileBase}.png`} onError={setError} disabled={!ok} make={() => exportAs("image/png")} />
        <ExportButton label="JPG" fileName={`${fileBase}.jpg`} onError={setError} disabled={!ok} make={() => exportAs("image/jpeg")} />
        <span className="min-w-0 flex-1 text-[11px] text-ink-muted">
          {current ? `${t("Template: {name}.", { name: current.name })} ` : ""}{t("Fonts are bundled with the site. The safe-area guide is not exported.")}
        </span>
      </div>
      {d.bgType === "photo" && !photo && <p className="text-[11px] text-ink-muted">{t("Choose a background photo; until then the colour is used.")}</p>}
      <ErrorText>{error}</ErrorText>
    </SplitTool>
  );
}
