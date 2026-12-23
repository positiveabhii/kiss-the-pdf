"use client";

import { useState } from "react";
import { Shuffle } from "lucide-react";
import { Field, NumberInput, RangeInput } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { PreviewTool } from "@/features/tools/kit/PreviewTool";
import { DownloadButton } from "@/features/tools/kit/ui";
import { canvasToBlob, loadSvg, makeCanvas } from "./canvas";
import { ColorField, SmallButton } from "./design-ui";
import { blobBorderRadius, blobSvg, type BlobFill } from "./gen-blob";
import { svgImgSrc } from "./svg-input";
import { BLOB_TEMPLATES, type BlobTemplate } from "./templates/blobs";
import { TemplatePicker } from "./templates/ui";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const templateSvg = (t: BlobTemplate) =>
  blobSvg({ seed: t.seed, points: t.points, contrast: t.contrast, size: 200 }, t.fill === "solid" ? { kind: "solid", color: t.from } : { kind: "gradient", from: t.from, to: t.to, angle: t.angle }, { stroke: t.stroke, strokeWidth: t.strokeW / 2 });

const newSeed = () => Math.floor(Math.random() * 100000);

async function toPng(svg: string, size: number): Promise<Blob> {
  const img = await loadSvg(svg.replace(/width="\d+" height="\d+"/, `width="${size}" height="${size}"`));
  const { canvas, ctx } = makeCanvas(size, size);
  ctx.drawImage(img, 0, 0, size, size);
  return canvasToBlob(canvas);
}

export default function BlobGenerator() {
  const t = useT();
  const t0 = BLOB_TEMPLATES[0];
  const [seed, setSeed] = useState(t0.seed);
  const [points, setPoints] = useState(t0.points);
  const [contrast, setContrast] = useState(t0.contrast);
  const [kind, setKind] = useState<BlobFill["kind"]>(t0.fill);
  const [from, setFrom] = useState(t0.from);
  const [to, setTo] = useState(t0.to);
  const [angle, setAngle] = useState(t0.angle);
  const [strokeW, setStrokeW] = useState(t0.strokeW);
  const [stroke, setStroke] = useState(t0.stroke);
  const [templateId, setTemplateId] = useState<string | undefined>(t0.id);
  const applyTemplate = (t: BlobTemplate) => {
    setTemplateId(t.id);
    setSeed(t.seed);
    setPoints(t.points);
    setContrast(t.contrast);
    setKind(t.fill);
    setFrom(t.from);
    setTo(t.to);
    setAngle(t.angle);
    setStrokeW(t.strokeW);
    setStroke(t.stroke);
  };
  const [pngSize, setPngSize] = useState(1024);

  const fill: BlobFill = kind === "solid" ? { kind, color: from } : { kind, from, to, angle };
  const svg = blobSvg({ seed, points, contrast, size: 400 }, fill, { stroke, strokeWidth: strokeW });
  const radius = blobBorderRadius(seed, contrast);
  const bgCss = kind === "solid" ? from : `linear-gradient(${angle}deg, ${from}, ${to})`;

  return (
    <PreviewTool
      background="checker"
      controls={
        <>
          <TemplatePicker
            title={msg("Blob templates")}
            templates={BLOB_TEMPLATES}
            selectedId={templateId}
            onSelect={applyTemplate}
            previewClassName="aspect-square"
            renderPreview={(t) => (
              <div className="kp-checker flex h-full w-full items-center justify-center p-2">
                {/* eslint-disable-next-line @next/next/no-img-element -- generated SVG */}
                <img src={svgImgSrc(templateSvg(t))} alt="" loading="lazy" className="h-full w-full object-contain" />
              </div>
            )}
          />
          <div className="flex flex-wrap items-end gap-2">
            <Field label={msg("Seed")} htmlFor="blob-seed">
              <NumberInput id="blob-seed" value={seed} min={0} max={999999} onChange={(v) => setSeed(Math.round(v))} />
            </Field>
            <SmallButton onClick={() => setSeed(newSeed())} className="mb-1">
              <Shuffle size={13} />{" "}{t("New shape")}
            </SmallButton>
          </div>
          <Field label={msg("Points (complexity)")} htmlFor="blob-points">
            <RangeInput id="blob-points" min={3} max={14} value={points} onChange={setPoints} />
          </Field>
          <Field label={msg("Randomness")} htmlFor="blob-contrast" hint={msg("0 is a perfect circle; higher is more irregular.")}>
            <RangeInput id="blob-contrast" min={0} max={1} step={0.05} value={contrast} onChange={setContrast} format={(v) => `${Math.round(v * 100)}%`} />
          </Field>
          <SegmentedControl
            label={msg("Fill")}
            size="sm"
            value={kind}
            onChange={setKind}
            options={[
              { value: "solid", label: msg("Solid") },
              { value: "gradient", label: msg("Gradient") },
            ]}
          />
          <div className="grid grid-cols-2 gap-3">
            <ColorField id="blob-from" label={kind === "solid" ? msg("Colour") : msg("From")} value={from} onChange={setFrom} />
            {kind === "gradient" && <ColorField id="blob-to" label={msg("To")} value={to} onChange={setTo} />}
          </div>
          {kind === "gradient" && (
            <Field label={msg("Gradient angle")} htmlFor="blob-angle">
              <RangeInput id="blob-angle" min={0} max={360} value={angle} onChange={setAngle} format={(v) => `${v}°`} />
            </Field>
          )}
          <Field label={msg("Outline")} htmlFor="blob-stroke">
            <RangeInput id="blob-stroke" min={0} max={20} value={strokeW} onChange={setStrokeW} format={(v) => `${v}px`} />
          </Field>
          {strokeW > 0 && <ColorField id="blob-stroke-color" label={msg("Outline colour")} value={stroke} onChange={setStroke} />}
          <div className="flex flex-wrap items-end gap-2 border-t-2 border-ink/10 pt-3">
            <DownloadButton data={svg} fileName={`blob-${seed}.svg`} mime="image/svg+xml" label="SVG" />
            <DownloadButton data={() => toPng(svg, pngSize)} fileName={`blob-${seed}.png`} label="PNG" />
            <label htmlFor="blob-png" className="sr-only">
              {t("PNG size")}
            </label>
            <select id="blob-png" value={pngSize} onChange={(e) => setPngSize(Number(e.target.value))} className="rounded-lg border-2 border-ink bg-white px-2 py-1 text-xs font-bold">
              {[256, 512, 1024, 2048, 4096].map((s) => (
                <option key={s} value={s}>
                  {s} px
                </option>
              ))}
            </select>
          </div>
        </>
      }
      preview={
        <div className="flex h-full w-full items-center justify-center gap-6">
          {/* eslint-disable-next-line @next/next/no-img-element -- generated SVG */}
          <img src={svgImgSrc(svg)} alt={t("Generated blob")} className="h-full max-h-[340px] w-auto max-w-[60%] object-contain" />
          <div className="hidden h-[45%] w-[22%] border-2 border-ink sm:block" style={{ borderRadius: radius, background: bgCss }} title={t("CSS border-radius version")} aria-label={t("CSS border-radius version")} role="img" />
        </div>
      }
      outputs={[
        { label: "SVG", code: svg, fileName: `blob-${seed}.svg`, mime: "image/svg+xml" },
        { label: msg("CSS border-radius"), code: `border-radius: ${radius};\nbackground: ${bgCss};` },
        { label: msg("SVG path"), code: svg.match(/ d="([^"]+)"/)?.[1] ?? "" },
      ]}
    />
  );
}
