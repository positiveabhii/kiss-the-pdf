"use client";

import { useEffect, useRef, useState } from "react";
import { Plus, Shuffle, X } from "lucide-react";
import { Field, NumberInput, RangeInput } from "@/features/tools/core/ui";
import { PreviewTool } from "@/features/tools/kit/PreviewTool";
import { DownloadButton } from "@/features/tools/kit/ui";
import { assertCanvasSize, canvasToBlob, makeCanvas } from "./canvas";
import { ColorField, GroupLabel, SmallButton } from "./design-ui";
import { meshCss, randomMesh, type MeshPoint } from "./gen-mesh";
import { drawGrain, drawMesh } from "./gen-render";
import { AiPreviewBox, DesignAiRow } from "./ai-preview";
import { meshAction } from "./design-ai";
import { MESH_TEMPLATES, type MeshTemplate } from "./templates/meshes";
import { LazyCanvas, TemplatePicker } from "./templates/ui";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const SIZES = [
  { label: "1920 × 1080", w: 1920, h: 1080 },
  { label: "1080 × 1080", w: 1080, h: 1080 },
  { label: "1080 × 1920", w: 1080, h: 1920 },
  { label: "3840 × 2160", w: 3840, h: 2160 },
  { label: "1200 × 630", w: 1200, h: 630 },
];

const PREVIEW_H = "clamp(220px, 40dvh, 440px)";

async function meshPng(points: MeshPoint[], w: number, h: number, softness: number, grain: number): Promise<Blob> {
  assertCanvasSize(w, h);
  const { canvas, ctx } = makeCanvas(w, h);
  drawMesh(ctx, points, w, h, softness);
  drawGrain(ctx, w, h, grain);
  return canvasToBlob(canvas);
}

export default function MeshGradientGenerator() {
  const t = useT();
  const [points, setPoints] = useState<MeshPoint[]>(MESH_TEMPLATES[0].points);
  const [softness, setSoftness] = useState(MESH_TEMPLATES[0].softness);
  const [grain, setGrain] = useState(MESH_TEMPLATES[0].grain);
  const [templateId, setTemplateId] = useState<string | undefined>(MESH_TEMPLATES[0].id);
  const applyTemplate = (t: MeshTemplate) => {
    setTemplateId(t.id);
    setPoints(t.points.map((p) => ({ ...p })));
    setSoftness(t.softness);
    setGrain(t.grain);
  };
  const [w, setW] = useState(1920);
  const [h, setH] = useState(1080);
  const [drag, setDrag] = useState<number | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);

  // Live preview at low resolution (the mesh is smooth, so it scales up cleanly).
  useEffect(() => {
    const c = canvasRef.current;
    if (!c || !(w > 0 && h > 0)) return;
    const k = 360 / Math.max(w, h);
    c.width = Math.max(2, Math.round(w * k));
    c.height = Math.max(2, Math.round(h * k));
    const ctx = c.getContext("2d");
    if (!ctx) return;
    drawMesh(ctx, points, c.width, c.height, softness);
    drawGrain(ctx, c.width, c.height, grain);
  }, [points, softness, grain, w, h]);

  const move = (e: React.PointerEvent) => {
    if (drag === null || !boxRef.current) return;
    const r = boxRef.current.getBoundingClientRect();
    const x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    const y = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
    setPoints((p) => p.map((pt, i) => (i === drag ? { ...pt, x: Math.round(x * 1000) / 1000, y: Math.round(y * 1000) / 1000 } : pt)));
  };
  const update = (i: number, patch: Partial<MeshPoint>) => setPoints((p) => p.map((pt, j) => (j === i ? { ...pt, ...patch } : pt)));
  const ratio = w / h;

  return (
    <PreviewTool
      background="cream"
      previewHeight={PREVIEW_H}
      controls={
        <>
          <TemplatePicker
            title={msg("Mesh templates")}
            templates={MESH_TEMPLATES}
            selectedId={templateId}
            onSelect={applyTemplate}
            previewClassName="aspect-[16/10]"
            renderPreview={(t) => (
              <LazyCanvas
                width={128}
                height={80}
                drawKey={t.id}
                draw={(ctx, cw, ch) => {
                  drawMesh(ctx, t.points, cw, ch, t.softness);
                  drawGrain(ctx, cw, ch, t.grain);
                }}
              />
            )}
          />
          <DesignAiRow
            title={msg("AI mesh gradient")}
            hint={msg("Describe a mood to place the colour points.")}
            actions={[
              {
                ...meshAction({ points, softness, grain }, (r) => {
                  setPoints(r.points);
                  setSoftness(r.softness);
                  setGrain(r.grain);
                }),
                render: (r) => <AiPreviewBox style={{ background: meshCss(r.points, r.softness) }} caption={t("CSS approximation; the PNG export is smoother.")} />,
              },
            ]}
          />
          <div className="flex flex-wrap gap-2">
            <SmallButton onClick={() => setPoints(randomMesh(Math.floor(Math.random() * 1e6), points.length))}>
              <Shuffle size={13} />{" "}{t("Randomise")}
            </SmallButton>
            <SmallButton disabled={points.length >= 8} onClick={() => setPoints((p) => [...p, { x: 0.5, y: 0.5, color: randomMesh(Date.now() % 1e6, 1)[0].color }])}>
              <Plus size={13} />{" "}{t("Add point")}
            </SmallButton>
          </div>
          <div className="space-y-2">
            <GroupLabel>{t("Colour points · drag them in the preview")}</GroupLabel>
            {points.map((p, i) => (
              <div key={i} className="flex items-end gap-2">
                <ColorField id={`mesh-c-${i}`} label={t("Point {n}", { n: i + 1 })} value={p.color} onChange={(c) => update(i, { color: c })} className="flex-1" />
                <button type="button" aria-label={t("Remove point {n}", { n: i + 1 })} disabled={points.length <= 2} onClick={() => setPoints((x) => x.filter((_, j) => j !== i))} className="mb-1.5 rounded-md p-1 text-ink hover:bg-coral-soft disabled:opacity-30">
                  <X size={15} />
                </button>
              </div>
            ))}
          </div>
          <Field label={msg("Softness")} htmlFor="mesh-soft">
            <RangeInput id="mesh-soft" min={0.15} max={1.2} step={0.05} value={softness} onChange={setSoftness} format={(v) => `${Math.round(v * 100)}%`} />
          </Field>
          <Field label={msg("Grain")} htmlFor="mesh-grain" hint={msg("A little grain hides colour banding on large screens.")}>
            <RangeInput id="mesh-grain" min={0} max={0.6} step={0.02} value={grain} onChange={setGrain} format={(v) => `${Math.round(v * 100)}%`} />
          </Field>
          <div className="space-y-2 border-t-2 border-ink/10 pt-3">
            <GroupLabel>{t("Image size")}</GroupLabel>
            <div className="flex flex-wrap gap-1.5">
              {SIZES.map((s) => (
                <SmallButton key={s.label} active={w === s.w && h === s.h} onClick={() => { setW(s.w); setH(s.h); }}>
                  {t(s.label)}
                </SmallButton>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <label htmlFor="mesh-w" className="sr-only">{t("Width")}</label>
              <NumberInput id="mesh-w" value={w} min={16} max={8192} onChange={(v) => setW(Math.round(v))} suffix="×" />
              <label htmlFor="mesh-h" className="sr-only">{t("Height")}</label>
              <NumberInput id="mesh-h" value={h} min={16} max={8192} onChange={(v) => setH(Math.round(v))} suffix="px" />
            </div>
            <DownloadButton primary data={() => meshPng(points, w, h, softness, grain)} fileName={`mesh-gradient-${w}x${h}.png`} label={msg("Download PNG")} />
          </div>
        </>
      }
      preview={
        <div
          ref={boxRef}
          className="relative touch-none overflow-hidden rounded-xl border-2 border-ink shadow-chunky"
          style={{ aspectRatio: `${w} / ${h}`, width: `min(100%, calc((${PREVIEW_H} - 48px) * ${ratio}))` }}
          onPointerMove={move}
          onPointerUp={() => setDrag(null)}
          onPointerLeave={() => setDrag(null)}
        >
          <canvas ref={canvasRef} className="block h-full w-full" aria-label={t("Mesh gradient preview")} role="img" />
          {points.map((p, i) => (
            <button
              key={i}
              type="button"
              aria-label={t("Point {n}: use arrow keys to move", { n: i + 1 })}
              onPointerDown={(e) => {
                (e.target as HTMLElement).releasePointerCapture?.(e.pointerId);
                setDrag(i);
              }}
              onKeyDown={(e) => {
                const d = e.shiftKey ? 0.1 : 0.02;
                const m: Record<string, [number, number]> = { ArrowLeft: [-d, 0], ArrowRight: [d, 0], ArrowUp: [0, -d], ArrowDown: [0, d] };
                const mv = m[e.key];
                if (!mv) return;
                e.preventDefault();
                update(i, { x: Math.min(1, Math.max(0, p.x + mv[0])), y: Math.min(1, Math.max(0, p.y + mv[1])) });
              }}
              className="absolute h-5 w-5 -translate-x-1/2 -translate-y-1/2 cursor-grab rounded-full border-2 border-white shadow-[0_0_0_2px_#1a1a1a] focus:outline-none focus-visible:ring-4 focus-visible:ring-violet active:cursor-grabbing"
              style={{ left: `${p.x * 100}%`, top: `${p.y * 100}%`, background: p.color }}
            />
          ))}
        </div>
      }
      outputs={[{ label: msg("CSS (approximation)"), code: meshCss(points, softness) }]}
    />
  );
}
