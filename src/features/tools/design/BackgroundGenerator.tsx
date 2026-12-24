"use client";

import { useEffect, useRef, useState } from "react";
import { Shuffle } from "lucide-react";
import { Checkbox, Field, NumberInput, RangeInput, Select } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { DownloadButton, Panel } from "@/features/tools/kit/ui";
import { num } from "@/features/tools/kit/format";
import { assertCanvasSize, canvasToBlob, makeCanvas, seeded } from "./canvas";
import { ColorField, GroupLabel, SmallButton, SplitTool } from "./design-ui";
import { PATTERN_KINDS } from "./gen-pattern";
import { drawGrain, drawLinear, drawMesh, drawPattern, drawRadial } from "./gen-render";
import type { MeshPoint } from "./gen-mesh";
import { BACKGROUND_TEMPLATES, type BackgroundState, type BackgroundTemplate } from "./templates/backgrounds";
import { LazyCanvas, TemplatePicker } from "./templates/ui";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

type State = BackgroundState;

const PRESETS: { group: string; items: { label: string; w: number; h: number }[] }[] = [
  { group: msg("Phone"), items: [{ label: "iPhone", w: 1179, h: 2556 }, { label: "Android", w: 1080, h: 2400 }] },
  { group: msg("Desktop"), items: [{ label: msg("Full HD"), w: 1920, h: 1080 }, { label: "QHD", w: 2560, h: 1440 }, { label: "MacBook", w: 2880, h: 1800 }, { label: "4K", w: 3840, h: 2160 }] },
  {
    group: msg("Social"),
    items: [
      { label: msg("Square post"), w: 1080, h: 1080 },
      { label: msg("Story / Reel"), w: 1080, h: 1920 },
      { label: msg("X header"), w: 1500, h: 500 },
      { label: msg("LinkedIn banner"), w: 1584, h: 396 },
      { label: msg("YouTube banner"), w: 2560, h: 1440 },
      { label: msg("Zoom / Meet"), w: 1920, h: 1080 },
    ],
  },
];

const THEMES: [string, string, string][] = [
  ["#5b3df5", "#ff9ccf", "#ffd45c"],
  ["#0f2027", "#2c5364", "#7fdbe0"],
  ["#ff8a6b", "#ffd45c", "#fff8e7"],
  ["#1a1a1a", "#3a2d7a", "#c8bcff"],
  ["#9bebc2", "#7fdbe0", "#a9c8ff"],
  ["#2b1055", "#d53369", "#ffb36b"],
];

function meshFromSeed(seed: number, colors: string[]): MeshPoint[] {
  const r = seeded(seed);
  return Array.from({ length: 5 }, (_, i) => ({ x: r(), y: r(), color: colors[i % colors.length] }));
}

async function render(ctx: CanvasRenderingContext2D, w: number, h: number, s: State, scale: number) {
  const stops = s.colors;
  if (s.base === "solid") {
    ctx.fillStyle = stops[0];
    ctx.fillRect(0, 0, w, h);
  } else if (s.base === "linear") drawLinear(ctx, w, h, s.angle, stops);
  else if (s.base === "radial") drawRadial(ctx, w, h, stops);
  else drawMesh(ctx, meshFromSeed(s.seed, stops), w, h, s.softness);

  if (s.pattern !== "none") {
    const size = Math.max(4, s.patternSize * scale);
    await drawPattern(ctx, { kind: s.pattern, size, stroke: Math.max(0.5, size / 10), fg: s.patternColor, bg: "transparent", rotation: 0 }, w, h, s.patternOpacity);
  }
  if (s.vignette) {
    const g = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.25, w / 2, h / 2, Math.hypot(w, h) / 2);
    g.addColorStop(0, "rgba(0,0,0,0)");
    g.addColorStop(1, "rgba(0,0,0,0.45)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }
  drawGrain(ctx, w, h, s.grain, s.seed);
}

async function exportImage(s: State, w: number, h: number, type: "image/png" | "image/jpeg"): Promise<Blob> {
  assertCanvasSize(w, h);
  const { canvas, ctx } = makeCanvas(w, h);
  await render(ctx, w, h, s, 1);
  return canvasToBlob(canvas, type, 0.92);
}

export default function BackgroundGenerator() {
  const t = useT();
  const first = BACKGROUND_TEMPLATES[0];
  const [s, setS] = useState<State>(first.state);
  const [w, setW] = useState(first.size.w);
  const [h, setH] = useState(first.size.h);
  const [preset, setPreset] = useState(first.size.label);
  const [templateId, setTemplateId] = useState<string | undefined>(first.id);
  const applyTemplate = (t: BackgroundTemplate) => {
    setTemplateId(t.id);
    setS({ ...t.state, colors: [...t.state.colors] });
    setW(t.size.w);
    setH(t.size.h);
    setPreset(t.size.label);
  };
  const [fmt, setFmt] = useState<"png" | "jpg">("png");
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const set = <K extends keyof State>(k: K, v: State[K]) => setS((p) => ({ ...p, [k]: v }));

  useEffect(() => {
    const c = canvasRef.current;
    if (!c || !(w > 0 && h > 0)) return;
    let live = true;
    const k = 560 / Math.max(w, h);
    const pw = Math.max(2, Math.round(w * k));
    const ph = Math.max(2, Math.round(h * k));
    const { canvas: off, ctx } = makeCanvas(pw, ph);
    void render(ctx, pw, ph, s, k).then(() => {
      if (!live) return;
      c.width = pw;
      c.height = ph;
      c.getContext("2d")?.drawImage(off, 0, 0);
    });
    return () => {
      live = false;
    };
  }, [s, w, h]);

  const ratio = w / h;
  const previewH = "clamp(240px, 52dvh, 540px)";

  return (
    <SplitTool
      title={msg("Background")}
      controls={
        <>
          <TemplatePicker
            title={msg("Wallpaper templates")}
            templates={BACKGROUND_TEMPLATES}
            selectedId={templateId}
            onSelect={applyTemplate}
            previewClassName="aspect-[16/10]"
            renderPreview={(t) => (
              <div className="flex h-full w-full items-center justify-center bg-ink/5">
                <div className={t.size.w / t.size.h > 1.6 ? "w-full overflow-hidden" : "h-full overflow-hidden"} style={{ aspectRatio: `${t.size.w} / ${t.size.h}` }}>
                  <LazyCanvas
                    width={Math.max(24, Math.round((128 * t.size.w) / Math.max(t.size.w, t.size.h)))}
                    height={Math.max(24, Math.round((128 * t.size.h) / Math.max(t.size.w, t.size.h)))}
                    drawKey={t.id}
                    draw={(ctx, cw, ch) => render(ctx, cw, ch, t.state, cw / t.size.w)}
                  />
                </div>
              </div>
            )}
          />
          <div className="space-y-2">
            <GroupLabel>{t("Size")}</GroupLabel>
            {PRESETS.map((g) => (
              <div key={g.group} className="flex flex-wrap items-center gap-1.5">
                <span className="w-16 font-mono text-[10px] font-bold uppercase text-ink-muted">{g.group}</span>
                {g.items.map((p) => (
                  <SmallButton key={p.label} active={preset === p.label && w === p.w && h === p.h} title={`${p.w} × ${p.h}`} onClick={() => { setW(p.w); setH(p.h); setPreset(p.label); }}>
                    {t(p.label)}
                  </SmallButton>
                ))}
              </div>
            ))}
            <div className="flex flex-wrap items-center gap-2">
              <label htmlFor="bg-w" className="sr-only">{t("Width")}</label>
              <NumberInput id="bg-w" value={w} min={16} max={8192} onChange={(v) => setW(Math.round(v))} suffix="×" />
              <label htmlFor="bg-h" className="sr-only">{t("Height")}</label>
              <NumberInput id="bg-h" value={h} min={16} max={8192} onChange={(v) => setH(Math.round(v))} suffix="px" />
            </div>
          </div>
          <SegmentedControl
            label={msg("Base")}
            size="sm"
            value={s.base}
            onChange={(v) => set("base", v)}
            options={[
              { value: "mesh", label: msg("Mesh") },
              { value: "linear", label: msg("Linear") },
              { value: "radial", label: msg("Radial") },
              { value: "solid", label: msg("Solid") },
            ]}
          />
          <div className="space-y-2">
            <GroupLabel>{t("Themes")}</GroupLabel>
            <div className="flex flex-wrap gap-1.5">
              {THEMES.map((theme, i) => (
                <button key={i} type="button" aria-label={t("Theme {n}", { n: i + 1 })} onClick={() => set("colors", theme)} className="h-8 w-12 rounded-lg border-2 border-ink" style={{ background: `linear-gradient(135deg, ${theme.join(", ")})` }} />
              ))}
            </div>
          </div>
          <div className="grid gap-2">
            {(s.base === "solid" ? [0] : [0, 1, 2]).map((i) => (
              <ColorField
                key={i}
                id={`bg-c${i}`}
                label={s.base === "solid" ? msg("Colour") : t("Colour {n}", { n: i + 1 })}
                value={s.colors[i]}
                onChange={(c) => set("colors", s.colors.map((x, j) => (j === i ? c : x)) as State["colors"])}
              />
            ))}
          </div>
          {s.base === "linear" && (
            <Field label={msg("Angle")} htmlFor="bg-angle">
              <RangeInput id="bg-angle" min={0} max={360} value={s.angle} onChange={(v) => set("angle", v)} format={(v) => `${v}°`} />
            </Field>
          )}
          {s.base === "mesh" && (
            <>
              <SmallButton onClick={() => set("seed", Math.floor(Math.random() * 1e6))}>
                <Shuffle size={13} />{" "}{t("Shuffle layout")}
              </SmallButton>
              <Field label={msg("Softness")} htmlFor="bg-soft">
                <RangeInput id="bg-soft" min={0.15} max={1.2} step={0.05} value={s.softness} onChange={(v) => set("softness", v)} format={(v) => `${Math.round(v * 100)}%`} />
              </Field>
            </>
          )}
          <div className="space-y-3 border-t-2 border-ink/10 pt-3">
            <Field label={msg("Pattern overlay")} htmlFor="bg-pattern">
              <Select id="bg-pattern" value={s.pattern} onChange={(v) => set("pattern", v)} options={[{ value: "none", label: msg("None") }, ...PATTERN_KINDS.map((k) => ({ value: k.value, label: k.label }))]} />
            </Field>
            {s.pattern !== "none" && (
              <>
                <ColorField id="bg-pc" label={msg("Pattern colour")} value={s.patternColor} onChange={(v) => set("patternColor", v)} />
                <Field label={msg("Pattern size")} htmlFor="bg-ps">
                  <RangeInput id="bg-ps" min={8} max={240} value={s.patternSize} onChange={(v) => set("patternSize", v)} format={(v) => `${v}px`} />
                </Field>
                <Field label={msg("Pattern opacity")} htmlFor="bg-po">
                  <RangeInput id="bg-po" min={0.03} max={1} step={0.01} value={s.patternOpacity} onChange={(v) => set("patternOpacity", v)} format={(v) => `${Math.round(v * 100)}%`} />
                </Field>
              </>
            )}
            <Field label={msg("Grain")} htmlFor="bg-grain">
              <RangeInput id="bg-grain" min={0} max={0.6} step={0.02} value={s.grain} onChange={(v) => set("grain", v)} format={(v) => `${Math.round(v * 100)}%`} />
            </Field>
            <Checkbox id="bg-vignette" label={msg("Vignette (darker edges)")} checked={s.vignette} onChange={(v) => set("vignette", v)} />
          </div>
        </>
      }
    >
      <Panel title={t("Preview · {width} × {height} px", { width: num(w, 0), height: num(h, 0) })} bodyClassName="p-0">
        <div className="kp-checker flex items-center justify-center p-4" style={{ height: previewH }}>
          <canvas
            ref={canvasRef}
            role="img"
            aria-label={t("Background preview")}
            className="block rounded-lg border-2 border-ink shadow-chunky-sm"
            style={{ aspectRatio: `${w} / ${h}`, width: `min(100%, calc((${previewH} - 36px) * ${ratio}))` }}
          />
        </div>
      </Panel>
      <div className="flex flex-wrap items-center gap-3">
        <SegmentedControl
          size="sm"
          label={msg("Format")}
          value={fmt}
          onChange={setFmt}
          options={[
            { value: "png", label: "PNG" },
            { value: "jpg", label: "JPG" },
          ]}
        />
        <DownloadButton primary data={() => exportImage(s, w, h, fmt === "png" ? "image/png" : "image/jpeg")} fileName={`background-${w}x${h}.${fmt}`} label={t("Download {format}", { format: fmt.toUpperCase() })} className="self-end" />
      </div>
    </SplitTool>
  );
}
