"use client";

import { useEffect, useRef, useState } from "react";
import { Shuffle } from "lucide-react";
import { Checkbox, Field, NumberInput, RangeInput } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { PreviewTool } from "@/features/tools/kit/PreviewTool";
import { DownloadButton } from "@/features/tools/kit/ui";
import { canvasToBlob, loadSvg, makeCanvas, seeded } from "./canvas";
import { ColorField, SmallButton } from "./design-ui";
import { fillGrain, noiseCss, noiseSvg, svgDataUri, type NoiseOptions } from "./gen-noise";
import { NOISE_TEMPLATES, type NoiseTemplate } from "./templates/noise";
import { LazyCanvas, TemplatePicker } from "./templates/ui";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

/** Shown under transparent overlay templates so the texture is visible in the thumbnail. */
const OVERLAY_DEMO = "linear-gradient(135deg, #6d28d9, #f472b6)";

function NoiseThumb({ t }: { t: NoiseTemplate }) {
  const bg = t.base ?? OVERLAY_DEMO;
  if (t.engine === "svg")
    return <div className="h-full w-full" style={{ background: `url("${svgDataUri(noiseSvg({ ...t.o, size: 160 }))}"), ${bg}`, backgroundSize: "160px 160px, cover" }} />;
  return (
    <div className="h-full w-full" style={{ background: bg }}>
      <LazyCanvas
        width={128}
        height={80}
        drawKey={t.id}
        draw={(ctx, w, h) => {
          const { canvas, ctx: g } = makeCanvas(w * 2, h * 2);
          const img = g.createImageData(w * 2, h * 2);
          fillGrain(img.data, seeded(t.o.seed), { mono: t.o.mono, opacity: t.o.opacity, amount: t.amount });
          g.putImageData(img, 0, 0);
          ctx.drawImage(canvas, 0, 0, w, h);
        }}
      />
    </div>
  );
}

type Engine = "svg" | "grain";

/** Grain PNG: per-pixel random noise (sharp, like film grain). */
async function grainPng(size: number, seed: number, mono: boolean, opacity: number, amount: number, base: string | null): Promise<Blob> {
  const { canvas, ctx } = makeCanvas(size, size);
  const img = ctx.createImageData(size, size);
  fillGrain(img.data, seeded(seed), { mono, opacity, amount });
  if (base) {
    const { canvas: layer, ctx: lctx } = makeCanvas(size, size);
    lctx.putImageData(img, 0, 0);
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, size, size);
    ctx.drawImage(layer, 0, 0);
  } else ctx.putImageData(img, 0, 0);
  return canvasToBlob(canvas);
}

/** feTurbulence PNG: the SVG noise rasterised (soft, organic). */
async function turbulencePng(o: NoiseOptions, base: string | null): Promise<Blob> {
  const img = await loadSvg(noiseSvg(o));
  const { canvas, ctx } = makeCanvas(o.size, o.size);
  if (base) {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, o.size, o.size);
  }
  ctx.drawImage(img, 0, 0, o.size, o.size);
  return canvasToBlob(canvas);
}

/** Noise / grain textures. `engine` presets the mode (the CSS noise variant opens on "svg"). */
export default function NoiseTextureGenerator({ engine: initialEngine = "svg" }: { engine?: string }) {
  const t = useT();
  const [engine, setEngine] = useState<Engine>(initialEngine === "grain" ? "grain" : "svg");
  const [o, setO] = useState<NoiseOptions>({ frequency: 0.75, octaves: 4, opacity: 0.45, type: "fractalNoise", mono: true, size: 200, seed: 7 });
  const [amount, setAmount] = useState(0.8);
  const [useBase, setUseBase] = useState(true);
  const [base, setBase] = useState("#5b3df5");
  const [templateId, setTemplateId] = useState<string | undefined>();
  const applyTemplate = (t: NoiseTemplate) => {
    setTemplateId(t.id);
    setEngine(t.engine);
    setO({ ...t.o });
    setAmount(t.amount);
    setUseBase(t.base !== null);
    if (t.base) setBase(t.base);
  };
  const [grainUrl, setGrainUrl] = useState("");
  const set = <K extends keyof NoiseOptions>(k: K, v: NoiseOptions[K]) => setO((p) => ({ ...p, [k]: v }));
  const urlRef = useRef("");

  // Grain preview as an object URL (regenerated when its options change).
  useEffect(() => {
    if (engine !== "grain") return;
    let live = true;
    void grainPng(Math.min(o.size, 512), o.seed, o.mono, o.opacity, amount, null).then((b) => {
      if (!live) return;
      URL.revokeObjectURL(urlRef.current);
      urlRef.current = URL.createObjectURL(b);
      setGrainUrl(urlRef.current);
    });
    return () => {
      live = false;
    };
  }, [engine, o.size, o.seed, o.mono, o.opacity, amount]);
  useEffect(() => () => URL.revokeObjectURL(urlRef.current), []);

  const baseColor = useBase ? base : null;
  const svg = noiseSvg(o);
  const css = noiseCss(o, baseColor ?? undefined);
  const previewBg = engine === "svg" ? `url("${svgDataUri(svg)}")` : grainUrl ? `url("${grainUrl}")` : "none";

  return (
    <PreviewTool
      background="checker"
      controls={
        <>
          <TemplatePicker
            title={msg("Texture templates")}
            templates={NOISE_TEMPLATES}
            selectedId={templateId}
            onSelect={applyTemplate}
            previewClassName="aspect-[16/10]"
            renderPreview={(t) => <NoiseThumb t={t} />}
          />
          <SegmentedControl
            label={msg("Noise type")}
            size="sm"
            value={engine}
            onChange={setEngine}
            options={[
              { value: "svg", label: msg("Soft (SVG turbulence)") },
              { value: "grain", label: msg("Film grain (pixels)") },
            ]}
          />
          {engine === "svg" ? (
            <>
              <Field label={msg("Frequency")} htmlFor="nz-freq" hint={msg("Higher is finer grain.")}>
                <RangeInput id="nz-freq" min={0.05} max={2} step={0.05} value={o.frequency} onChange={(v) => set("frequency", v)} />
              </Field>
              <Field label={msg("Octaves (detail)")} htmlFor="nz-oct">
                <RangeInput id="nz-oct" min={1} max={8} value={o.octaves} onChange={(v) => set("octaves", v)} />
              </Field>
              <SegmentedControl
                label={msg("Algorithm")}
                size="sm"
                value={o.type}
                onChange={(v) => set("type", v)}
                options={[
                  { value: "fractalNoise", label: msg("Fractal noise") },
                  { value: "turbulence", label: msg("Turbulence") },
                ]}
              />
            </>
          ) : (
            <Field label={msg("Grain spread")} htmlFor="nz-amount">
              <RangeInput id="nz-amount" min={0.1} max={1} step={0.05} value={amount} onChange={setAmount} format={(v) => `${Math.round(v * 100)}%`} />
            </Field>
          )}
          <Field label={msg("Opacity")} htmlFor="nz-op">
            <RangeInput id="nz-op" min={0.02} max={1} step={0.01} value={o.opacity} onChange={(v) => set("opacity", v)} format={(v) => `${Math.round(v * 100)}%`} />
          </Field>
          <div className="grid grid-cols-2 items-end gap-3">
            <Field label={msg("Tile size")} htmlFor="nz-size">
              <NumberInput id="nz-size" value={o.size} min={16} max={2048} onChange={(v) => set("size", Math.round(Math.min(2048, Math.max(16, v))))} suffix="px" />
            </Field>
            <SmallButton onClick={() => set("seed", Math.floor(Math.random() * 10000))} className="mb-1 justify-center">
              <Shuffle size={13} />{" "}{t("New seed")}
            </SmallButton>
          </div>
          <Checkbox id="nz-mono" label={msg("Monochrome")} checked={o.mono} onChange={(v) => set("mono", v)} />
          <Checkbox id="nz-base" label={msg("Include a background colour")} checked={useBase} onChange={setUseBase} />
          {useBase && <ColorField id="nz-base-color" label={msg("Background")} value={base} onChange={setBase} />}
          <div className="flex flex-wrap gap-2 border-t-2 border-ink/10 pt-3">
            <DownloadButton
              data={() => (engine === "grain" ? grainPng(o.size, o.seed, o.mono, o.opacity, amount, baseColor) : turbulencePng(o, baseColor))}
              fileName={`noise-${o.size}.png`}
              label={msg("PNG tile")}
            />
            <DownloadButton data={svg} fileName="noise.svg" mime="image/svg+xml" label={msg("SVG tile")} />
          </div>
        </>
      }
      preview={
        <div
          className="relative h-full w-full rounded-xl border-2 border-ink shadow-chunky"
          style={{
            backgroundColor: baseColor ?? "transparent",
            backgroundImage: baseColor ? previewBg : `${previewBg}, ${OVERLAY_DEMO}`,
            backgroundSize: baseColor ? `${o.size}px ${o.size}px` : `${o.size}px ${o.size}px, cover`,
          }}
          role="img"
          aria-label={t("Noise texture preview")}
        >
          {!baseColor && (
            <span className="absolute bottom-2 left-2 rounded bg-white/90 px-1.5 py-0.5 text-[10.5px] font-semibold text-ink">{t("Transparent tile, shown over a sample gradient")}</span>
          )}
        </div>
      }
      outputs={
        engine === "svg"
          ? [
              { label: "CSS", code: css },
              { label: "SVG", code: svg, fileName: "noise.svg", mime: "image/svg+xml" },
            ]
          : [
              {
                label: "CSS",
                code: `${baseColor ? `background-color: ${baseColor};\n` : ""}background-image: url("noise-${o.size}.png");\nbackground-size: ${o.size}px ${o.size}px;\n/* Download the PNG tile and serve it next to your CSS. */`,
              },
            ]
      }
    />
  );
}
