"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AlignCenter, AlignLeft, AlignRight, ArrowDown, ArrowUp, Copy, Plus, Trash2 } from "lucide-react";
import { Checkbox, Field, Notice, RangeInput, Select, TextArea } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { Panel } from "@/features/tools/kit/ui";
import { cn } from "@/lib/utils";
import { AiAssist } from "../../ai-kit/AiAssist";
import { ColorField, GroupLabel, SmallButton, SplitTool } from "../../design/design-ui";
import { ErrorText } from "../../design/icon-ui";
import { ensureFonts, FONT_OPTIONS } from "../../social/tpl-visual-fonts";
import { canEncodeWebp, drawScaled, makeCanvas } from "../shared/image-io";
import { outputFormat } from "../compress/compress-core";
import { editedName, fitInside, sizeError, type OutputFormat } from "./edit-core";
import { FormatPicker, ImagePicker, PREVIEW_CANVAS, PreviewBox, SaveButton, encodeCanvas, useSingleImage } from "./edit-ui";
import { suggestTextAction } from "./text-ai";
import { DEFAULT_LAYER, TEXT_STYLES, clampUnit, hitLayer, type Align, type TextLayer } from "./text-core";
import { drawLayer, drawSelection, measureLayer } from "./text-draw";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import { errorText } from "../shared/user-error";

const PREVIEW_SIDE = 1000;
let nextId = 1;
const newLayer = (over: Partial<TextLayer> = {}): TextLayer => ({ ...DEFAULT_LAYER, id: nextId++, ...over });

/** Text on a photo: several layers, drag to place, bundled fonts, outline, shadow and background box. */
export default function AddTextToImage() {
  const t = useT();
  const [layers, setLayers] = useState<TextLayer[]>(() => [newLayer()]);
  const [selectedId, setSelectedId] = useState<number>(() => layers[0].id);
  const [format, setFormat] = useState<OutputFormat>("image/jpeg");
  const [quality, setQuality] = useState(0.92);
  const [error, setError] = useState("");
  const [fontTick, setFontTick] = useState(0);
  const { img, open } = useSingleImage(setError, (l) => setFormat(outputFormat(l.type, "keep", canEncodeWebp())));
  const ref = useRef<HTMLCanvasElement>(null);
  const drag = useRef<{ id: number; dx: number; dy: number } | null>(null);

  const sel = layers.find((l) => l.id === selectedId) ?? layers[0];
  const update = (patch: Partial<TextLayer>) => setLayers((ls) => ls.map((l) => (l.id === sel?.id ? { ...l, ...patch } : l)));

  const fit = useMemo(() => (img ? fitInside(img.width, img.height, PREVIEW_SIDE, PREVIEW_SIDE) : null), [img]);
  const scaledBase = useMemo(() => (img && fit ? drawScaled(img.bitmap, fit.width, fit.height) : null), [img, fit]);
  const fontKey = layers.map((l) => l.font).join("|");

  useEffect(() => {
    let alive = true;
    ensureFonts(fontKey.split("|")).then(() => alive && setFontTick((n) => n + 1));
    return () => {
      alive = false;
    };
  }, [fontKey]);

  useEffect(() => {
    const c = ref.current;
    if (!c || !img || !fit || !scaledBase) return;
    void fontTick;
    c.width = fit.width;
    c.height = fit.height;
    const ctx = c.getContext("2d")!;
    ctx.drawImage(scaledBase, 0, 0);
    ctx.setTransform(fit.scale, 0, 0, fit.scale, 0, 0);
    let selLay = null;
    for (const l of layers) {
      const lay = drawLayer(ctx, l, img.width, img.height);
      if (l.id === sel?.id) selLay = lay;
    }
    if (selLay) drawSelection(ctx, selLay, fit.scale);
  }, [img, fit, scaledBase, layers, sel?.id, fontTick]);

  const toImage = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * img!.width, y: ((e.clientY - r.top) / r.height) * img!.height };
  };
  const onDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!img) return;
    const p = toImage(e);
    const ctx = makeCanvas(1, 1).getContext("2d")!;
    const slop = (12 / e.currentTarget.getBoundingClientRect().width) * img.width;
    const hit = [...layers].reverse().find((l) => hitLayer(measureLayer(ctx, l, img.width, img.height), p.x, p.y, slop));
    if (!hit) return;
    setSelectedId(hit.id);
    drag.current = { id: hit.id, dx: hit.x - p.x / img.width, dy: hit.y - p.y / img.height };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const d = drag.current;
    if (!d || !img) return;
    const p = toImage(e);
    setLayers((ls) => ls.map((l) => (l.id === d.id ? { ...l, x: clampUnit(p.x / img.width + d.dx), y: clampUnit(p.y / img.height + d.dy) } : l)));
  };
  const onUp = () => {
    drag.current = null;
  };
  const onKey = (e: React.KeyboardEvent) => {
    if (!sel) return;
    const step = e.shiftKey ? 0.05 : 0.01;
    const moves: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    const m = moves[e.key];
    if (!m) return;
    e.preventDefault();
    update({ x: clampUnit(sel.x + m[0]), y: clampUnit(sel.y + m[1]) });
  };

  const add = () => {
    const l = newLayer({ ...(sel ? { font: sel.font, color: sel.color } : {}), text: "New text", y: Math.min(0.9, (sel?.y ?? 0.5) + 0.15) });
    setLayers((ls) => [...ls, l]);
    setSelectedId(l.id);
  };
  const duplicate = () => {
    if (!sel) return;
    const l = { ...sel, id: nextId++, x: clampUnit(sel.x + 0.03), y: clampUnit(sel.y + 0.03) };
    setLayers((ls) => [...ls, l]);
    setSelectedId(l.id);
  };
  const removeSel = () => {
    if (!sel) return;
    const rest = layers.filter((l) => l.id !== sel.id);
    setLayers(rest);
    if (rest.length) setSelectedId(rest[rest.length - 1].id);
  };
  const moveSel = (dir: -1 | 1) =>
    setLayers((ls) => {
      const i = ls.findIndex((l) => l.id === sel?.id);
      const j = i + dir;
      if (i < 0 || j < 0 || j >= ls.length) return ls;
      const out = [...ls];
      [out[i], out[j]] = [out[j], out[i]];
      return out;
    });

  const save = async () => {
    if (!img) throw new Error(t("Choose an image first."));
    const problem = sizeError(img.width, img.height);
    if (problem) throw new Error(errorText(problem, t));
    await ensureFonts(layers.map((l) => l.font));
    const canvas = makeCanvas(img.width, img.height);
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(img.bitmap, 0, 0);
    for (const l of layers) drawLayer(ctx, l, img.width, img.height);
    return { data: await encodeCanvas(canvas, format, quality), name: editedName(img.file.name, "text", format) };
  };

  const layerIndex = sel ? layers.findIndex((l) => l.id === sel.id) : -1;

  return (
    <SplitTool
      wide
      title={t("Text on image")}
      controls={
        <>
          <ImagePicker hasImage={!!img} name={img?.file.name} onFiles={open} onError={setError} title={msg("Choose an image to add text to")} />
          <ErrorText>{error}</ErrorText>

          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <GroupLabel className="mr-auto">{t("Text layers")}</GroupLabel>
              <SmallButton onClick={add} ariaLabel={t("Add a text layer")}>
                <Plus size={13} /> {t("Add")}
              </SmallButton>
              <SmallButton onClick={duplicate} disabled={!sel} ariaLabel={t("Duplicate the selected layer")}>
                <Copy size={13} />
              </SmallButton>
              <SmallButton onClick={() => moveSel(1)} disabled={layerIndex < 0 || layerIndex >= layers.length - 1} ariaLabel={t("Bring the selected layer forward")}>
                <ArrowUp size={13} />
              </SmallButton>
              <SmallButton onClick={() => moveSel(-1)} disabled={layerIndex <= 0} ariaLabel={t("Send the selected layer back")}>
                <ArrowDown size={13} />
              </SmallButton>
              <SmallButton onClick={removeSel} disabled={!sel} ariaLabel={t("Delete the selected layer")}>
                <Trash2 size={13} />
              </SmallButton>
            </div>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label={t("Choose a layer")}>
              {layers.map((l, i) => (
                <button
                  key={l.id}
                  type="button"
                  aria-pressed={l.id === sel?.id}
                  onClick={() => setSelectedId(l.id)}
                  className={cn("max-w-[160px] truncate rounded-lg border-2 border-ink px-2 py-1 text-xs font-bold", l.id === sel?.id ? "bg-ink text-white" : "bg-white text-ink hover:bg-butter-soft")}
                >
                  {i + 1}. {l.text.split("\n")[0] || t("(empty)")}
                </button>
              ))}
            </div>
          </div>

          {sel ? (
            <div className="space-y-3">
              <div className="flex items-start gap-2">
                <div className="min-w-0 flex-1">
                  <Field label={msg("Text")} htmlFor="tt-text" hint={msg("Press Enter for a new line.")}>
                    <TextArea id="tt-text" rows={2} value={sel.text} onChange={(e) => update({ text: e.target.value })} />
                  </Field>
                </div>
                <div className="pt-5">
                  <AiAssist
                    title={msg("AI text ideas")}
                    actions={[
                      {
                        ...suggestTextAction(sel.text, (text) => update({ text })),
                        render: (list: string[]) => (
                          <ul className="space-y-2">
                            {list.map((option, i) => (
                              <li key={i} className="flex items-start gap-2 rounded-lg border-2 border-ink/15 p-2 text-[13px] text-ink">
                                <span className="min-w-0 flex-1 whitespace-pre-line">{option}</span>
                                <button type="button" onClick={() => update({ text: option })} className="shrink-0 rounded-md border-2 border-ink bg-white px-2 py-0.5 text-[11px] font-bold hover:bg-butter-soft">
                                  {t("Use")}
                                </button>
                              </li>
                            ))}
                          </ul>
                        ),
                      },
                    ]}
                  />
                </div>
              </div>
              <div>
                <GroupLabel className="mb-1.5">{t("Quick styles")}</GroupLabel>
                <div className="flex flex-wrap gap-1.5">
                  {TEXT_STYLES.map((st) => (
                    <SmallButton key={st.name} onClick={() => update(st.style)}>
                      {t(st.name)}
                    </SmallButton>
                  ))}
                </div>
              </div>
              <Field label={msg("Font")} htmlFor="tt-font">
                <Select id="tt-font" value={sel.font} onChange={(v) => update({ font: v })} options={FONT_OPTIONS} />
              </Field>
              <div className="flex flex-wrap gap-x-4 gap-y-2">
                <Checkbox id="tt-bold" label={msg("Bold")} checked={sel.bold} onChange={(v) => update({ bold: v })} />
                <Checkbox id="tt-italic" label={msg("Italic")} checked={sel.italic} onChange={(v) => update({ italic: v })} />
                <Checkbox id="tt-upper" label={msg("ALL CAPS")} checked={sel.uppercase} onChange={(v) => update({ uppercase: v })} />
              </div>
              <Field label={msg("Size")} htmlFor="tt-size" hint={msg("Text height as a share of the image's shorter side.")}>
                <RangeInput id="tt-size" min={1} max={40} step={0.5} value={sel.size} onChange={(v) => update({ size: v })} format={(v) => `${v}%`} />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <ColorField id="tt-color" label={t("Text colour")} value={sel.color} onChange={(v) => update({ color: v })} />
                <SegmentedControl<Align>
                  label={msg("Align")}
                  size="sm"
                  value={sel.align}
                  onChange={(v) => update({ align: v })}
                  options={[
                    { value: "left", label: msg("Left"), icon: <AlignLeft size={13} /> },
                    { value: "center", label: msg("Centre"), icon: <AlignCenter size={13} /> },
                    { value: "right", label: msg("Right"), icon: <AlignRight size={13} /> },
                  ]}
                />
              </div>
              <Field label={msg("Line spacing")} htmlFor="tt-lh">
                <RangeInput id="tt-lh" min={0.8} max={2} step={0.05} value={sel.lineHeight} onChange={(v) => update({ lineHeight: v })} format={(v) => `${v.toFixed(2)}×`} />
              </Field>
              <Field label={msg("Outline")} htmlFor="tt-outline">
                <RangeInput id="tt-outline" min={0} max={25} step={1} value={sel.outline} onChange={(v) => update({ outline: v })} format={(v) => (v ? `${v}%` : t("Off"))} />
              </Field>
              {sel.outline > 0 && <ColorField id="tt-outline-color" label={t("Outline colour")} value={sel.outlineColor} onChange={(v) => update({ outlineColor: v })} />}
              <Checkbox id="tt-shadow" label={msg("Drop shadow")} checked={sel.shadow} onChange={(v) => update({ shadow: v })} />
              {sel.shadow && <ColorField id="tt-shadow-color" label={t("Shadow colour")} value={sel.shadowColor} onChange={(v) => update({ shadowColor: v })} />}
              <Checkbox id="tt-box" label={msg("Background box")} checked={sel.box} onChange={(v) => update({ box: v })} />
              {sel.box && (
                <>
                  <ColorField id="tt-box-color" label={t("Box colour")} value={sel.boxColor} onChange={(v) => update({ boxColor: v })} />
                  <Field label={msg("Box opacity")} htmlFor="tt-box-op">
                    <RangeInput id="tt-box-op" min={0} max={100} step={1} value={sel.boxOpacity} onChange={(v) => update({ boxOpacity: v })} format={(v) => `${v}%`} />
                  </Field>
                  <div className="grid grid-cols-2 gap-3">
                    <Field label={msg("Box padding")} htmlFor="tt-box-pad">
                      <RangeInput id="tt-box-pad" min={0} max={100} step={1} value={sel.boxPadding} onChange={(v) => update({ boxPadding: v })} format={(v) => `${v}%`} />
                    </Field>
                    <Field label={msg("Box corners")} htmlFor="tt-box-r">
                      <RangeInput id="tt-box-r" min={0} max={100} step={1} value={sel.boxRadius} onChange={(v) => update({ boxRadius: v })} format={(v) => `${v}%`} />
                    </Field>
                  </div>
                </>
              )}
              <Field label={msg("Rotation")} htmlFor="tt-rot">
                <RangeInput id="tt-rot" min={-180} max={180} step={1} value={sel.rotation} onChange={(v) => update({ rotation: v })} format={(v) => `${v}°`} />
              </Field>
              <Field label={msg("Opacity")} htmlFor="tt-op">
                <RangeInput id="tt-op" min={5} max={100} step={1} value={sel.opacity} onChange={(v) => update({ opacity: v })} format={(v) => `${v}%`} />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label={msg("Horizontal position")} htmlFor="tt-x">
                  <RangeInput id="tt-x" min={0} max={1} step={0.005} value={sel.x} onChange={(v) => update({ x: v })} format={(v) => `${Math.round(v * 100)}%`} />
                </Field>
                <Field label={msg("Vertical position")} htmlFor="tt-y">
                  <RangeInput id="tt-y" min={0} max={1} step={0.005} value={sel.y} onChange={(v) => update({ y: v })} format={(v) => `${Math.round(v * 100)}%`} />
                </Field>
              </div>
            </div>
          ) : (
            <p className="text-xs text-ink-muted">{t("Add a text layer to start.")}</p>
          )}
          <div className="space-y-3 border-t-2 border-ink/10 pt-3">
            <FormatPicker id="tt" format={format} onFormat={setFormat} quality={quality} onQuality={setQuality} />
            <SaveButton label={t("Download image")} make={save} disabled={!img} onError={setError} />
          </div>
        </>
      }
    >
      <Panel title={msg("Preview")}>
        {img ? (
          <div className="space-y-2">
            <PreviewBox>
              <canvas
                ref={ref}
                tabIndex={0}
                role="img"
                aria-label={t("Image with text. Drag a text layer to move it, or use the arrow keys to move the selected layer.")}
                className={cn(PREVIEW_CANVAS, "cursor-move touch-none focus:outline-none focus-visible:ring-2 focus-visible:ring-violet")}
                onPointerDown={onDown}
                onPointerMove={onMove}
                onPointerUp={onUp}
                onPointerCancel={onUp}
                onKeyDown={onKey}
              />
            </PreviewBox>
            <p className="text-[11px] text-ink-muted">
              {img.width} × {img.height} px · {t("Drag text to move it. With the preview focused, arrow keys nudge the selected layer (Shift for bigger steps).")}
            </p>
          </div>
        ) : (
          <Notice>{t("Choose a photo, then type your text and drag it into place. The fonts are bundled with this site and everything happens on your device.")}</Notice>
        )}
      </Panel>
    </SplitTool>
  );
}
