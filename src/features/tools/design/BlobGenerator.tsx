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

const newSeed = () => Math.floor(Math.random() * 100000);

async function toPng(svg: string, size: number): Promise<Blob> {
  const img = await loadSvg(svg.replace(/width="\d+" height="\d+"/, `width="${size}" height="${size}"`));
  const { canvas, ctx } = makeCanvas(size, size);
  ctx.drawImage(img, 0, 0, size, size);
  return canvasToBlob(canvas);
}

export default function BlobGenerator() {
  const [seed, setSeed] = useState(4127);
  const [points, setPoints] = useState(6);
  const [contrast, setContrast] = useState(0.45);
  const [kind, setKind] = useState<BlobFill["kind"]>("gradient");
  const [from, setFrom] = useState("#5b3df5");
  const [to, setTo] = useState("#ff9ccf");
  const [angle, setAngle] = useState(135);
  const [strokeW, setStrokeW] = useState(0);
  const [stroke, setStroke] = useState("#1a1a1a");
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
          <div className="flex flex-wrap items-end gap-2">
            <Field label="Seed" htmlFor="blob-seed">
              <NumberInput id="blob-seed" value={seed} min={0} max={999999} onChange={(v) => setSeed(Math.round(v))} />
            </Field>
            <SmallButton onClick={() => setSeed(newSeed())} className="mb-1">
              <Shuffle size={13} /> New shape
            </SmallButton>
          </div>
          <Field label="Points (complexity)" htmlFor="blob-points">
            <RangeInput id="blob-points" min={3} max={14} value={points} onChange={setPoints} />
          </Field>
          <Field label="Randomness" htmlFor="blob-contrast" hint="0 is a perfect circle; higher is more irregular.">
            <RangeInput id="blob-contrast" min={0} max={1} step={0.05} value={contrast} onChange={setContrast} format={(v) => `${Math.round(v * 100)}%`} />
          </Field>
          <SegmentedControl
            label="Fill"
            size="sm"
            value={kind}
            onChange={setKind}
            options={[
              { value: "solid", label: "Solid" },
              { value: "gradient", label: "Gradient" },
            ]}
          />
          <div className="grid grid-cols-2 gap-3">
            <ColorField id="blob-from" label={kind === "solid" ? "Colour" : "From"} value={from} onChange={setFrom} />
            {kind === "gradient" && <ColorField id="blob-to" label="To" value={to} onChange={setTo} />}
          </div>
          {kind === "gradient" && (
            <Field label="Gradient angle" htmlFor="blob-angle">
              <RangeInput id="blob-angle" min={0} max={360} value={angle} onChange={setAngle} format={(v) => `${v}°`} />
            </Field>
          )}
          <Field label="Outline" htmlFor="blob-stroke">
            <RangeInput id="blob-stroke" min={0} max={20} value={strokeW} onChange={setStrokeW} format={(v) => `${v}px`} />
          </Field>
          {strokeW > 0 && <ColorField id="blob-stroke-color" label="Outline colour" value={stroke} onChange={setStroke} />}
          <div className="flex flex-wrap items-end gap-2 border-t-2 border-ink/10 pt-3">
            <DownloadButton data={svg} fileName={`blob-${seed}.svg`} mime="image/svg+xml" label="SVG" />
            <DownloadButton data={() => toPng(svg, pngSize)} fileName={`blob-${seed}.png`} label="PNG" />
            <label htmlFor="blob-png" className="sr-only">
              PNG size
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
          <img src={svgImgSrc(svg)} alt="Generated blob" className="h-full max-h-[340px] w-auto max-w-[60%] object-contain" />
          <div className="hidden h-[45%] w-[22%] border-2 border-ink sm:block" style={{ borderRadius: radius, background: bgCss }} title="CSS border-radius version" aria-label="CSS border-radius version" role="img" />
        </div>
      }
      outputs={[
        { label: "SVG", code: svg, fileName: `blob-${seed}.svg`, mime: "image/svg+xml" },
        { label: "CSS border-radius", code: `border-radius: ${radius};\nbackground: ${bgCss};` },
        { label: "SVG path", code: svg.match(/ d="([^"]+)"/)?.[1] ?? "" },
      ]}
    />
  );
}
