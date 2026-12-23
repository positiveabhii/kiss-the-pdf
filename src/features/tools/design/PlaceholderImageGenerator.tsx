"use client";

import { useState } from "react";
import { ArrowLeftRight } from "lucide-react";
import { Checkbox, Field, NumberInput, Select, TextArea } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { CopyButton, Panel } from "@/features/tools/kit/ui";
import { ColorField, GroupLabel, SmallButton, SplitTool } from "./design-ui";
import { assertCanvasSize, canvasToBlob, loadSvg, makeCanvas, supportsWebp, type RasterType } from "./canvas";
import { PLACEHOLDER_PRESETS, autoFontSize, placeholderLabel, placeholderSvg, svgDataUri } from "./img-placeholder";
import { FONT_STACKS, stackFor } from "./icon-render";
import { ErrorText, ExportButton } from "./icon-ui";
import { PLACEHOLDER_TEMPLATES, type PlaceholderTemplate } from "./templates/placeholders";
import { TemplatePicker } from "./templates/ui";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const thumbSvg = (t: PlaceholderTemplate) =>
  placeholderSvg({ width: t.w, height: t.h, bg: t.bg, fg: t.fg, text: t.text, fontSize: 0, font: stackFor(t.font), weight: t.bold ? 700 : 400, border: t.border, cross: t.cross });

type Format = "png" | "jpg" | "webp" | "svg";
const MIME: Record<Exclude<Format, "svg">, RasterType> = { png: "image/png", jpg: "image/jpeg", webp: "image/webp" };

/** Placeholder images of any size with custom colours and text. */
export default function PlaceholderImageGenerator() {
  const t = useT();
  const [w, setW] = useState(1200);
  const [h, setH] = useState(630);
  const [bg, setBg] = useState("#e7e2d6");
  const [fg, setFg] = useState("#5a5446");
  const [text, setText] = useState("");
  const [fontSize, setFontSize] = useState(0);
  const [font, setFont] = useState("sans");
  const [bold, setBold] = useState(true);
  const [border, setBorder] = useState(false);
  const [cross, setCross] = useState(false);
  const [templateId, setTemplateId] = useState<string | undefined>();
  const [ownText, setOwnText] = useState(false);
  const applyTemplate = (t: PlaceholderTemplate) => {
    setTemplateId(t.id);
    setW(t.w);
    setH(t.h);
    setBg(t.bg);
    setFg(t.fg);
    if (!ownText) setText(t.text);
    setFontSize(0);
    setFont(t.font);
    setBold(t.bold);
    setBorder(t.border);
    setCross(t.cross);
  };
  const [format, setFormat] = useState<Format>("png");
  const [error, setError] = useState("");

  const width = Math.max(1, Math.min(8000, Math.round(w) || 1));
  const height = Math.max(1, Math.min(8000, Math.round(h) || 1));
  const opts = { width, height, bg, fg, text, fontSize, font: stackFor(font), weight: bold ? 700 : 400, border, cross };
  const svg = placeholderSvg(opts);
  const uri = svgDataUri(svg);
  const autoSize = autoFontSize(width, height, placeholderLabel(opts));
  const name = `placeholder-${width}x${height}.${format}`;

  const make = async (): Promise<Blob | string> => {
    if (format === "svg") return new Blob([svg], { type: "image/svg+xml" });
    if (format === "webp" && !supportsWebp()) throw new Error(msg("This browser can't save WebP. Choose PNG or JPG."));
    assertCanvasSize(width, height);
    const img = await loadSvg(svg);
    const { canvas, ctx } = makeCanvas(width, height);
    ctx.drawImage(img, 0, 0, width, height);
    return canvasToBlob(canvas, MIME[format], 0.92);
  };

  return (
    <SplitTool
      controls={
        <>
          <TemplatePicker
            title={msg("Placeholder templates")}
            templates={PLACEHOLDER_TEMPLATES}
            selectedId={templateId}
            onSelect={applyTemplate}
            previewClassName="aspect-[4/3]"
            renderPreview={(t) => (
              <div className="kp-checker flex h-full w-full items-center justify-center p-1.5">
                {/* eslint-disable-next-line @next/next/no-img-element -- generated SVG data URI */}
                <img src={svgDataUri(thumbSvg(t))} alt="" loading="lazy" className="max-h-full max-w-full object-contain shadow-chunky-sm" />
              </div>
            )}
          />
          <div className="flex items-end gap-2">
            <Field label={msg("Width")} htmlFor="ph-w">
              <NumberInput id="ph-w" min={1} max={8000} value={w} onChange={setW} suffix="px" />
            </Field>
            <button type="button" aria-label={t("Swap width and height")} onClick={() => (setW(h), setH(w))} className="mb-2 rounded-md p-1.5 text-ink hover:bg-butter-soft">
              <ArrowLeftRight size={15} />
            </button>
            <Field label={msg("Height")} htmlFor="ph-h">
              <NumberInput id="ph-h" min={1} max={8000} value={h} onChange={setH} suffix="px" />
            </Field>
          </div>
          <div className="space-y-1.5">
            <GroupLabel>{t("Presets")}</GroupLabel>
            <div className="flex flex-wrap gap-1.5">
              {PLACEHOLDER_PRESETS.map((p) => (
                <SmallButton key={p.label} active={w === p.w && h === p.h} onClick={() => (setW(p.w), setH(p.h))} title={`${p.w}×${p.h}`}>
                  {t(p.label)}
                </SmallButton>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <ColorField id="ph-bg" label={msg("Background")} value={bg} onChange={setBg} />
            <ColorField id="ph-fg" label={msg("Text")} value={fg} onChange={setFg} />
          </div>
          <Field label={msg("Text")} htmlFor="ph-text" hint={t("Leave empty to show {size}. New lines are kept.", { size: `${width}×${height}` })}>
            <TextArea id="ph-text" rows={2} value={text} onChange={(e) => (setText(e.target.value), setOwnText(true))} placeholder={`${width}×${height}`} className="min-h-[56px]" />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label={msg("Font")} htmlFor="ph-font">
              <Select id="ph-font" value={font} onChange={setFont} options={FONT_STACKS.map((f) => ({ value: f.value, label: f.label }))} />
            </Field>
            <Field label={msg("Font size")} htmlFor="ph-fs" hint={fontSize ? undefined : t("Auto: {size} px", { size: autoSize })}>
              <NumberInput id="ph-fs" min={0} max={1000} value={fontSize} onChange={(v) => setFontSize(Math.max(0, v))} suffix="px" />
            </Field>
          </div>
          <div className="flex flex-wrap gap-4">
            <Checkbox id="ph-bold" label={msg("Bold")} checked={bold} onChange={setBold} />
            <Checkbox id="ph-border" label={msg("Dashed border")} checked={border} onChange={setBorder} />
            <Checkbox id="ph-cross" label={msg("Wireframe cross")} checked={cross} onChange={setCross} />
          </div>
          <SegmentedControl
            label={msg("Format")}
            size="sm"
            value={format}
            onChange={setFormat}
            options={[
              { value: "png", label: "PNG" },
              { value: "jpg", label: "JPG" },
              { value: "webp", label: "WebP" },
              { value: "svg", label: "SVG" },
            ]}
          />
        </>
      }
    >
      <Panel title={t("Preview · {size}", { size: `${width}×${height}` })} bodyClassName="p-0">
        <div className="kp-checker flex h-[clamp(220px,42dvh,460px)] items-center justify-center p-4">
          {/* eslint-disable-next-line @next/next/no-img-element -- generated SVG data URI */}
          <img src={uri} alt={t("Placeholder {width} by {height}", { width: String(width), height: String(height) })} className="max-h-full max-w-full border-2 border-ink object-contain shadow-chunky-sm" />
        </div>
      </Panel>
      <div className="flex flex-wrap items-center gap-2">
        <ExportButton primary label={t("Download {format}", { format: format.toUpperCase() })} fileName={name} onError={setError} make={make} />
        <CopyButton text={uri} label={msg("Copy SVG data URI")} />
        <CopyButton text={`<img src="${uri.replace(/"/g, "%22")}" width="${width}" height="${height}" alt="">`} label={msg("Copy <img> tag")} />
      </div>
      <ErrorText>{error}</ErrorText>
    </SplitTool>
  );
}
