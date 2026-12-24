"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { X } from "lucide-react";
import { Checkbox, Field, NumberInput, RangeInput, Select, TextArea, TextInput } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { FileDropZone } from "@/features/tools/core/FileDropZone";
import { Panel } from "@/features/tools/kit/ui";
import { TemplateGallery } from "@/features/tools/kit/templates/TemplateGallery";
import { AiAssist } from "../ai-kit/AiAssist";
import { ColorField, SplitTool } from "../design/design-ui";
import { ErrorText, ExportButton } from "../design/icon-ui";
import { canvasToBlob, loadImage, makeCanvas, slugName } from "../design/canvas";
import { sizeError } from "./image-core";
import { memeCaptionsAction, type MemeCaption } from "./images-ai";
import { imageForAi } from "./image-ui";
import { MEME_TEMPLATE_BY_ID, MEME_TEMPLATES, type MemeTemplate, type MemeText } from "./meme-templates";
import { drawMeme, MAX_SIDE, MEME_LAYOUTS, memeFonts, memeSize, slotsFor, type Meme, type MemeLayout } from "./tpl-visual-meme";
import { ensureFonts, FONT_OPTIONS } from "./tpl-visual-fonts";
import { PATTERN_LABELS, PATTERNS, type Pattern } from "./tpl-visual-patterns";
import { CanvasThumb, EditorTabs, revealPreview, TabPanel, ThumbFrame } from "./tpl-visual-ui";
import { msg } from "@/i18n/msg";
import { useT } from "@/i18n/client";

const MEME_FONT_OPTIONS = [{ value: "impact", label: msg("Impact (classic meme)") }, ...FONT_OPTIONS];
const TEXT_KEYS = ["top", "bottom", "caption", "name", "handle"] as const;
const TWO_PART: MemeLayout[] = ["classic", "compare", "stack", "poster"];

const fromTemplate = (tp: MemeTemplate): Meme => ({ layout: tp.layout, ...tp.text, labels: [...tp.text.labels], ...tp.style });

function startTemplate(mode?: string, template?: string) {
  if (template && MEME_TEMPLATE_BY_ID.has(template)) return MEME_TEMPLATE_BY_ID.get(template)!;
  return MEME_TEMPLATE_BY_ID.get(mode === "caption" ? "caption-top" : "classic-white")!;
}

type Pic = { img: HTMLImageElement; name: string } | null;

/** Memes from 26 original layouts: classic text, caption bars, comparisons, panels, post cards, posters and more. */
export default function MemeGenerator({ mode, template }: { mode?: string; template?: string }) {
  const t = useT();
  const first = useMemo(() => startTemplate(mode, template), [mode, template]);
  const [m, setM] = useState<Meme>(() => fromTemplate(first));
  const [templateId, setTemplateId] = useState(first.id);
  const [sample, setSample] = useState<MemeText>(first.text);
  const [keepText, setKeepText] = useState(true);
  const [tab, setTab] = useState<"templates" | "edit">("templates");
  const [pics, setPics] = useState<Pic[]>([null, null, null, null]);
  const [blankW, setBlankW] = useState(1080);
  const [blankH, setBlankH] = useState(1080);
  const [sendImage, setSendImage] = useState(false);
  const [fontTick, setFontTick] = useState(0);
  const [error, setError] = useState("");
  const ref = useRef<HTMLCanvasElement>(null);
  const set = <K extends keyof Meme>(k: K, v: Meme[K]) => setM((p) => ({ ...p, [k]: v }));
  const setLabel = (i: number, v: string) => setM((p) => ({ ...p, labels: p.labels.map((l, j) => (j === i ? v : l)) }));

  const slots = slotsFor(m.layout);
  const img = pics[0]?.img ?? null;
  const imgs = useMemo(() => pics.map((p) => p?.img ?? null), [pics]);
  const blankError = img ? "" : sizeError(blankW, blankH);
  const src = useMemo(() => ({ imgs, blankW: Math.round(blankW), blankH: Math.round(blankH) }), [imgs, blankW, blankH]);
  const dims = useMemo(() => {
    void fontTick;
    return blankError ? { width: 1, height: 1 } : memeSize(makeCanvas(1, 1).ctx, m, src);
  }, [m, src, blankError, fontTick]);

  useEffect(() => {
    let alive = true;
    ensureFonts(memeFonts(m)).then(() => alive && setFontTick((n) => n + 1));
    return () => {
      alive = false;
    };
  }, [m.font]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const c = ref.current;
    if (!c || blankError) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    c.width = dims.width;
    c.height = dims.height;
    drawMeme(ctx, m, src);
  }, [m, src, blankError, dims, fontTick]);

  const applyTemplate = (tp: MemeTemplate) => {
    setTemplateId(tp.id);
    setM((prev) => {
      const next = fromTemplate(tp);
      if (keepText) {
        for (const k of TEXT_KEYS) if (prev[k] !== sample[k] && prev[k].trim()) next[k] = prev[k];
        next.labels = next.labels.map((l, i) => (prev.labels[i] !== sample.labels[i] && prev.labels[i].trim() ? prev.labels[i] : l));
      }
      return next;
    });
    setSample(tp.text);
    revealPreview("mg-preview");
  };

  const exportAs = async (type: "image/png" | "image/jpeg") => {
    if (blankError) throw new Error(blankError);
    await ensureFonts(memeFonts(m));
    const s = memeSize(makeCanvas(1, 1).ctx, m, src);
    const { canvas, ctx } = makeCanvas(s.width, s.height);
    drawMeme(ctx, m, src);
    return canvasToBlob(canvas, type, 0.92);
  };
  const applyCaption = (c: MemeCaption) =>
    setM((p) => {
      if (p.layout === "classic" || p.layout === "poster") return { ...p, top: c.top, bottom: c.bottom };
      if (p.layout === "compare" || p.layout === "stack") return { ...p, labels: [c.top, c.bottom, p.labels[2], p.labels[3]] };
      return { ...p, caption: [c.top, c.bottom].filter(Boolean).join(" ") };
    });
  const textForName = m.layout === "classic" || m.layout === "poster" ? `${m.top} ${m.bottom}` : m.layout === "compare" || m.layout === "stack" || m.layout === "grid4" ? m.labels.join(" ") : m.caption;
  const fileBase = slugName(textForName, "meme");

  const openPic = (i: number) => async (f: File[]) => {
    try {
      const loaded = await loadImage(f[0]);
      setPics((p) => p.map((x, j) => (j === i ? { img: loaded, name: f[0].name } : x)));
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : msg("This picture couldn't be opened."));
    }
  };
  const removePic = (i: number) => setPics((p) => p.map((x, j) => (j === i ? null : x)));
  const current = MEME_TEMPLATE_BY_ID.get(templateId);
  const thumbSrc = useMemo(() => ({ imgs, blankW: 1080, blankH: 1080 }), [imgs]);
  const picKey = pics.map((p) => p?.name ?? "-").join("|");

  const colourPair = (barLabel: string, inkLabel: string) => (
    <div className="grid grid-cols-2 gap-3">
      <ColorField id="mg-bar" label={barLabel} value={m.bar} onChange={(v) => set("bar", v)} />
      <ColorField id="mg-ink" label={inkLabel} value={m.ink} onChange={(v) => set("ink", v)} />
    </div>
  );
  const outlineControls = (
    <>
      <Field label={msg("Text size")} htmlFor="mg-size">
        <RangeInput id="mg-size" min={0.4} max={1.6} step={0.05} value={m.sizeScale} onChange={(v) => set("sizeScale", v)} format={(v) => `${Math.round(v * 100)}%`} />
      </Field>
      <Field label={msg("Outline")} htmlFor="mg-stroke">
        <RangeInput id="mg-stroke" min={0} max={2} step={0.1} value={m.strokeScale} onChange={(v) => set("strokeScale", v)} format={(v) => (v ? `${v.toFixed(1)}×` : t("Off"))} />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <ColorField id="mg-fill" label={msg("Text colour")} value={m.fill} onChange={(v) => set("fill", v)} />
        <ColorField id="mg-outline" label={msg("Outline colour")} value={m.stroke} onChange={(v) => set("stroke", v)} />
      </div>
    </>
  );
  const captionSizeControl = (
    <Field label={msg("Text size")} htmlFor="mg-csize">
      <RangeInput id="mg-csize" min={2.5} max={9} step={0.25} value={m.captionSize} onChange={(v) => set("captionSize", v)} format={(v) => `${v}%`} />
    </Field>
  );

  return (
    <SplitTool
      wide
      controls={
        <>
          <div className="flex flex-wrap items-center gap-2">
            <AiAssist
              title={msg("AI captions")}
              actions={[
                {
                  ...memeCaptionsAction({
                    mode: TWO_PART.includes(m.layout) ? "meme" : "caption",
                    hasImage: Boolean(img),
                    sendImage,
                    image: () => (img ? imageForAi(img, 768) : Promise.resolve([])),
                    apply: applyCaption,
                  }),
                  render: (list: MemeCaption[]) => (
                    <ul className="space-y-2">
                      {list.map((c, i) => (
                        <li key={i} className="flex items-start gap-2 rounded-lg border-2 border-ink/15 p-2 text-[13px] text-ink">
                          <span className="min-w-0 flex-1">
                            {c.top}
                            {c.bottom && <span className="block font-semibold">{c.bottom}</span>}
                          </span>
                          <button type="button" onClick={() => applyCaption(c)} className="shrink-0 rounded-md border-2 border-ink bg-white px-2 py-0.5 text-[11px] font-bold hover:bg-butter-soft">
                            {t("Use")}
                          </button>
                        </li>
                      ))}
                    </ul>
                  ),
                },
              ]}
            />
            <Checkbox id="mg-send" label={msg("Let AI see the picture")} checked={sendImage} onChange={setSendImage} />
          </div>
          {Array.from({ length: slots }, (_, i) => (
            <div key={i} className="flex items-center gap-2">
              <div className="min-w-0 flex-1">
                <FileDropZone
                  compact
                  accept="image/png,image/jpeg,image/webp,image/gif,image/avif,image/bmp"
                  title={pics[i] ? t("Replace {name}", { name: pics[i]!.name }) : slots > 1 ? t("Choose picture {n}", { n: i + 1 }) : msg("Choose a picture")}
                  onFiles={openPic(i)}
                  onRejected={() => setError(msg("Use a PNG, JPG, WebP, GIF, AVIF or BMP image."))}
                />
              </div>
              {pics[i] && (
                <button type="button" aria-label={t("Remove picture {n}", { n: i + 1 })} onClick={() => removePic(i)} className="rounded-md p-1.5 hover:bg-coral-soft">
                  <X size={16} />
                </button>
              )}
            </div>
          ))}
          <EditorTabs
            idBase="mg"
            value={tab}
            onChange={setTab}
            tabs={[
              { id: "templates", label: t("Layouts · {count}", { count: MEME_TEMPLATES.length }) },
              { id: "edit", label: msg("Text and style") },
            ]}
          />
          <TabPanel idBase="mg" id="templates" active={tab === "templates"}>
            <Checkbox id="mg-keep" label={msg("Keep the text I've typed when switching")} checked={keepText} onChange={setKeepText} />
            <TemplateGallery
              title={msg("Meme layouts")}
              templates={MEME_TEMPLATES}
              selectedId={templateId}
              onSelect={applyTemplate}
              compact
              previewClassName="aspect-square"
              renderPreview={(tp) => {
                const tm = fromTemplate(tp);
                const g = memeSize(makeCanvas(1, 1).ctx, tm, thumbSrc);
                return (
                  <ThumbFrame>
                    <CanvasThumb
                      width={g.width}
                      height={g.height}
                      fonts={memeFonts(tm)}
                      drawKey={`${tp.id}-${picKey}`}
                      draw={(ctx) => drawMeme(ctx, tm, thumbSrc)}
                      className="rounded-[3px] shadow-sm"
                      max={320}
                    />
                  </ThumbFrame>
                );
              }}
            />
          </TabPanel>
          <TabPanel idBase="mg" id="edit" active={tab === "edit"}>
            <Field label={msg("Layout")} htmlFor="mg-layout">
              <Select id="mg-layout" value={m.layout} onChange={(v) => set("layout", v as MemeLayout)} options={MEME_LAYOUTS.map((l) => ({ value: l.value, label: l.label }))} />
            </Field>

            {(m.layout === "classic" || m.layout === "poster") && (
              <>
                <Field label={m.layout === "poster" ? msg("Title") : msg("Top text")} htmlFor="mg-top">
                  <TextInput id="mg-top" value={m.top} onChange={(e) => set("top", e.target.value)} />
                </Field>
                <Field label={m.layout === "poster" ? msg("Subtitle") : msg("Bottom text")} htmlFor="mg-bottom">
                  <TextInput id="mg-bottom" value={m.bottom} onChange={(e) => set("bottom", e.target.value)} />
                </Field>
              </>
            )}
            {m.layout === "post" && (
              <div className="grid grid-cols-2 gap-3">
                <Field label={msg("Display name")} htmlFor="mg-name">
                  <TextInput id="mg-name" value={m.name} onChange={(e) => set("name", e.target.value)} />
                </Field>
                <Field label={msg("Handle")} htmlFor="mg-handle">
                  <TextInput id="mg-handle" value={m.handle} onChange={(e) => set("handle", e.target.value)} />
                </Field>
              </div>
            )}
            {m.layout === "live" && (
              <Field label={msg("Tag")} htmlFor="mg-tag">
                <TextInput id="mg-tag" value={m.labels[0]} placeholder={t("e.g. Live, Update, Just in")} onChange={(e) => setLabel(0, e.target.value)} />
              </Field>
            )}
            {!["classic", "poster", "stack"].includes(m.layout) && (
              <Field label={m.layout === "compare" || m.layout === "grid4" ? msg("Title (optional)") : m.layout === "post" ? msg("Post text") : m.layout === "live" ? msg("Headline") : msg("Caption")} htmlFor="mg-caption">
                <TextArea id="mg-caption" rows={m.layout === "compare" || m.layout === "grid4" ? 1 : 3} value={m.caption} onChange={(e) => set("caption", e.target.value)} />
              </Field>
            )}
            {(m.layout === "compare" || m.layout === "stack" || m.layout === "grid4") && (
              <div className="grid grid-cols-2 gap-3">
                {Array.from({ length: slots }, (_, i) => (
                  <Field key={i} label={t(m.layout === "grid4" ? msg("Panel {n}") : m.layout === "stack" ? msg("Row {n}") : msg("Label {n}"), { n: i + 1 })} htmlFor={`mg-label-${i}`}>
                    <TextInput id={`mg-label-${i}`} value={m.labels[i]} onChange={(e) => setLabel(i, e.target.value)} />
                  </Field>
                ))}
              </div>
            )}

            {(m.layout === "classic" || m.layout === "grid4") && outlineControls}
            {m.layout === "subtitle" && (
              <>
                {captionSizeControl}
                <div className="grid grid-cols-2 gap-3">
                  <ColorField id="mg-fill" label={msg("Text colour")} value={m.fill} onChange={(v) => set("fill", v)} />
                  <ColorField id="mg-outline" label={msg("Outline colour")} value={m.stroke} onChange={(v) => set("stroke", v)} />
                </div>
              </>
            )}
            {m.layout === "caption" && (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <SegmentedControl
                    label={msg("Position")}
                    size="sm"
                    value={m.position}
                    onChange={(v) => set("position", v)}
                    options={[
                      { value: "above", label: msg("Above") },
                      { value: "below", label: msg("Below") },
                    ]}
                  />
                  <SegmentedControl
                    label={msg("Align")}
                    size="sm"
                    value={m.align}
                    onChange={(v) => set("align", v)}
                    options={[
                      { value: "left", label: msg("Left") },
                      { value: "center", label: msg("Centre") },
                    ]}
                  />
                </div>
                {colourPair(msg("Bar colour"), msg("Text colour"))}
                {captionSizeControl}
                <div className="flex flex-wrap gap-1.5">
                  <button type="button" onClick={() => setM((p) => ({ ...p, bar: "#ffffff", ink: "#111111" }))} className="rounded-lg border-2 border-ink bg-white px-2.5 py-1 text-xs font-bold text-ink">
                    {t("White bar")}
                  </button>
                  <button type="button" onClick={() => setM((p) => ({ ...p, bar: "#111111", ink: "#ffffff" }))} className="rounded-lg border-2 border-ink bg-ink px-2.5 py-1 text-xs font-bold text-white">
                    {t("Black bar")}
                  </button>
                </div>
              </>
            )}
            {(m.layout === "compare" || m.layout === "stack") && colourPair(msg("Background"), msg("Text colour"))}
            {m.layout === "stack" && (
              <Field label={msg("Text size")} htmlFor="mg-size">
                <RangeInput id="mg-size" min={0.4} max={1.6} step={0.05} value={m.sizeScale} onChange={(v) => set("sizeScale", v)} format={(v) => `${Math.round(v * 100)}%`} />
              </Field>
            )}
            {m.layout === "post" && (
              <>
                {colourPair(msg("Card"), msg("Text"))}
                <ColorField id="mg-pata" label={msg("Avatar colour")} value={m.patA} onChange={(v) => set("patA", v)} />
                {captionSizeControl}
              </>
            )}
            {(m.layout === "poster" || m.layout === "polaroid") && (
              <>
                {colourPair(m.layout === "poster" ? msg("Frame") : msg("Paper"), msg("Text colour"))}
                <Field label={msg("Text size")} htmlFor="mg-size">
                  <RangeInput id="mg-size" min={0.4} max={1.6} step={0.05} value={m.sizeScale} onChange={(v) => set("sizeScale", v)} format={(v) => `${Math.round(v * 100)}%`} />
                </Field>
              </>
            )}
            {m.layout === "live" && (
              <>
                {colourPair(msg("Bar"), msg("Headline colour"))}
                <div className="grid grid-cols-2 gap-3">
                  <ColorField id="mg-pata" label={msg("Tag colour")} value={m.patA} onChange={(v) => set("patA", v)} />
                  <ColorField id="mg-fill" label={msg("Tag text")} value={m.fill} onChange={(v) => set("fill", v)} />
                </div>
                {captionSizeControl}
              </>
            )}
            {m.layout === "sticker" && (
              <>
                {colourPair(msg("Sticker"), msg("Text colour"))}
                <ColorField id="mg-outline" label={msg("Sticker edge")} value={m.stroke} onChange={(v) => set("stroke", v)} />
                {captionSizeControl}
              </>
            )}

            <div className="grid grid-cols-2 items-end gap-3">
              <Field label={msg("Font")} htmlFor="mg-font">
                <Select id="mg-font" value={m.font} onChange={(v) => set("font", v)} options={MEME_FONT_OPTIONS} />
              </Field>
              <Checkbox id="mg-upper" label={msg("ALL CAPS")} checked={m.uppercase} onChange={(v) => set("uppercase", v)} />
            </div>

            <div className="space-y-3 border-t-2 border-ink/10 pt-3">
              <p className="text-[11px] text-ink-muted">{t("Picture slots without a photo use this background.")}</p>
              {!img && slots === 1 && m.layout !== "post" && (
                <div className="grid grid-cols-2 gap-3">
                  <Field label={msg("Blank width")} htmlFor="mg-bw">
                    <NumberInput id="mg-bw" value={blankW} min={16} max={8192} onChange={setBlankW} />
                  </Field>
                  <Field label={msg("Blank height")} htmlFor="mg-bh">
                    <NumberInput id="mg-bh" value={blankH} min={16} max={8192} onChange={setBlankH} />
                  </Field>
                </div>
              )}
              <div className="grid grid-cols-2 gap-3">
                <ColorField id="mg-bc" label={msg("Background")} value={m.blankColor} onChange={(v) => set("blankColor", v)} />
                <Field label={msg("Pattern")} htmlFor="mg-pattern">
                  <Select id="mg-pattern" value={m.pattern} onChange={(v) => set("pattern", v as Pattern)} options={PATTERNS.map((x) => ({ value: x, label: PATTERN_LABELS[x] }))} />
                </Field>
                {m.pattern !== "none" && <ColorField id="mg-patb" label={msg("Pattern colour")} value={m.layout === "post" || m.layout === "live" ? m.patB : m.patA} onChange={(v) => set(m.layout === "post" || m.layout === "live" ? "patB" : "patA", v)} />}
              </div>
            </div>
          </TabPanel>
        </>
      }
    >
      <Panel title={`${t("Preview")} · ${dims.width}×${dims.height}`} bodyClassName="bg-cream p-2">
        {blankError ? (
          <p className="p-6 text-center text-sm text-ink-muted">{t(blankError)}</p>
        ) : (
          <div className="flex justify-center">
            <canvas
              id="mg-preview"
              ref={ref}
              role="img"
              aria-label={t("Meme: {text}", { text: textForName })}
              className="kp-checker block h-auto rounded-md border-2 border-ink"
              style={{ width: `min(100%, calc(60dvh * ${(dims.width / dims.height).toFixed(4)}))` }}
            />
          </div>
        )}
      </Panel>
      <div className="flex flex-wrap items-center gap-2">
        <ExportButton primary label={t("Download PNG")} fileName={`${fileBase}.png`} onError={setError} disabled={Boolean(blankError)} make={() => exportAs("image/png")} />
        <ExportButton label="JPG" fileName={`${fileBase}.jpg`} onError={setError} disabled={Boolean(blankError)} make={() => exportAs("image/jpeg")} />
        <span className="min-w-0 flex-1 text-[11px] text-ink-muted">
          {current ? `${t("Layout: {name}.", { name: current.name })} ` : ""}
          {img ? t("Large pictures are scaled to {size} px on the long side.", { size: MAX_SIDE }) : t("No picture yet: an original pattern fills the frame.")} {t("No watermark.")}
        </span>
      </div>
      <ErrorText>{error}</ErrorText>
    </SplitTool>
  );
}
