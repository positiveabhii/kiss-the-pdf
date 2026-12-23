"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AlertTriangle, ImageIcon, RotateCcw } from "lucide-react";
import { Field, Notice, RangeInput, TextArea } from "@/features/tools/core/ui";
import { FileDropZone } from "@/features/tools/core/FileDropZone";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { DownloadButton, Panel } from "@/features/tools/kit/ui";
import { cn } from "@/lib/utils";
import { rgbToHex } from "./color";
import { parseColorList } from "./color-palette";
import { DEFICIENCIES, confusedPairs, simulate, simulatePixels, type Deficiency } from "./color-vision";
import { assertCanvasSize, canvasToBlob, loadImage, makeCanvas, slugName } from "./canvas";
import { GroupLabel, SmallButton, SplitTool } from "./design-ui";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const PREVIEW_MAX = 720;
const SAMPLE_PALETTE = "#d62728\n#2ca02c\n#1f77b4\n#ff7f0e\n#9467bd\n#8c564b\n#e377c2\n#7f7f7f";

/** A small built-in chart so people can try the tool without a file. */
function sampleImage(): ImageData {
  const { ctx } = makeCanvas(640, 400);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, 640, 400);
  ctx.fillStyle = "#1a1a1a";
  ctx.font = "bold 22px system-ui, sans-serif";
  ctx.fillText("Quarterly results", 28, 42);
  const bars = ["#d62728", "#2ca02c", "#1f77b4", "#ff7f0e", "#9467bd", "#e377c2"];
  bars.forEach((c, i) => {
    const h = [210, 160, 250, 120, 190, 230][i];
    ctx.fillStyle = c;
    ctx.fillRect(40 + i * 96, 360 - h, 70, h);
  });
  ctx.fillStyle = "#2ca02c";
  ctx.beginPath();
  ctx.arc(560, 60, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#d62728";
  ctx.beginPath();
  ctx.arc(510, 60, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#1a1a1a";
  ctx.font = "14px system-ui, sans-serif";
  ctx.fillText("Red = loss   Green = gain", 400, 105);
  return ctx.getImageData(0, 0, 640, 400);
}

function SimCanvas({ src, type, severity, label }: { src: ImageData; type: Deficiency | "normal"; severity: number; label: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    c.width = src.width;
    c.height = src.height;
    const data = type === "normal" ? src.data : simulatePixels(src.data, type, severity);
    c.getContext("2d")?.putImageData(new ImageData(new Uint8ClampedArray(data), src.width, src.height), 0, 0);
  }, [src, type, severity]);
  return <canvas ref={ref} role="img" aria-label={label} className="block h-auto max-h-[34dvh] w-full object-contain" />;
}

export default function ColorBlindnessSimulator({ mode: mode0 = "image" }: { mode?: string }) {
  const t = useT();
  const [mode, setMode] = useState<"image" | "palette">(mode0 === "palette" ? "palette" : "image");
  const [types, setTypes] = useState<Deficiency[]>(["protanopia", "deuteranopia", "tritanopia"]);
  const [severity, setSeverity] = useState(60);
  const [src, setSrc] = useState<ImageData | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [palette, setPalette] = useState(SAMPLE_PALETTE);

  const sev = severity / 100;
  const anomalous = types.some((t) => t.endsWith("maly"));
  const toggle = (t: Deficiency) => setTypes((list) => (list.includes(t) ? list.filter((x) => x !== t) : [...list, t]));

  const open = async (f: File) => {
    setError(null);
    try {
      const img = await loadImage(f);
      const scale = Math.min(1, PREVIEW_MAX / Math.max(img.naturalWidth, img.naturalHeight));
      const { ctx } = makeCanvas(img.naturalWidth * scale, img.naturalHeight * scale);
      ctx.drawImage(img, 0, 0, ctx.canvas.width, ctx.canvas.height);
      setSrc(ctx.getImageData(0, 0, ctx.canvas.width, ctx.canvas.height));
      setFile(f);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  /** Full-resolution export of one simulation. */
  const exportFull = async (type: Deficiency | "normal"): Promise<Blob> => {
    let data: ImageData;
    if (file) {
      const img = await loadImage(file);
      assertCanvasSize(img.naturalWidth, img.naturalHeight);
      const { ctx } = makeCanvas(img.naturalWidth, img.naturalHeight);
      ctx.drawImage(img, 0, 0);
      data = ctx.getImageData(0, 0, img.naturalWidth, img.naturalHeight);
    } else data = src!;
    const { canvas, ctx } = makeCanvas(data.width, data.height);
    const px = type === "normal" ? data.data : simulatePixels(data.data, type, sev);
    ctx.putImageData(new ImageData(new Uint8ClampedArray(px), data.width, data.height), 0, 0);
    return canvasToBlob(canvas);
  };

  const colors = useMemo(() => parseColorList(palette).slice(0, 24), [palette]);
  const stem = file ? slugName(file.name.replace(/\.[^.]+$/, "")) : "sample";

  const panels: (Deficiency | "normal")[] = ["normal", ...DEFICIENCIES.map((d) => d.value).filter((d) => types.includes(d))];
  const labelOf = (kind: Deficiency | "normal") => (kind === "normal" ? t("Normal vision") : t(DEFICIENCIES.find((d) => d.value === kind)!.label));

  return (
    <SplitTool
      wide
      title={msg("Simulate")}
      controls={
        <>
          <SegmentedControl
            label={msg("Check")}
            size="sm"
            value={mode}
            onChange={setMode}
            options={[
              { value: "image", label: msg("An image") },
              { value: "palette", label: msg("A palette") },
            ]}
          />
          <div className="space-y-2">
            <GroupLabel>{t("Vision types")}</GroupLabel>
            <div className="space-y-1.5">
              {DEFICIENCIES.map((d) => (
                <label key={d.value} htmlFor={`cbs-${d.value}`} className="flex cursor-pointer items-start gap-2 text-sm text-ink">
                  <input id={`cbs-${d.value}`} type="checkbox" checked={types.includes(d.value)} onChange={() => toggle(d.value)} className="mt-0.5 h-4 w-4 accent-violet" />
                  <span>
                    <span className="font-bold">{t(d.label)}</span> <span className="text-ink-muted">· {t(d.short)}</span>
                    <span className="block text-[11px] text-ink-muted">{t(d.about)}</span>
                  </span>
                </label>
              ))}
            </div>
            <div className="flex gap-2">
              <SmallButton onClick={() => setTypes(DEFICIENCIES.map((d) => d.value))}>{t("All")}</SmallButton>
              <SmallButton onClick={() => setTypes(["protanopia", "deuteranopia", "tritanopia"])}>{t("Common three")}</SmallButton>
            </div>
          </div>
          {anomalous && (
            <Field label={msg("Severity (for the “-anomaly” types)")} htmlFor="cbs-sev">
              <RangeInput id="cbs-sev" min={10} max={100} value={severity} onChange={setSeverity} format={(v) => `${v}%`} />
            </Field>
          )}
          <p className="text-[11px] leading-relaxed text-ink-muted">
            {t("Uses the Machado, Oliveira and Fernandes (2009) model in linear RGB. It is a good approximation for design checks, not a medical test: real colour vision varies from person to person.")}
          </p>
        </>
      }
    >
      {mode === "image" ? (
        !src ? (
          <div className="space-y-3">
            <FileDropZone accept="image/*" title={msg("Drop an image")} subtitle={msg("Screenshot, chart, UI mock-up or photo")} onFiles={(f) => void open(f[0])} onRejected={() => setError(msg("That file isn't an image."))} />
            <SmallButton onClick={() => setSrc(sampleImage())}>
              <ImageIcon size={13} />{" "}{t("Try a sample chart")}
            </SmallButton>
            {error && <Notice tone="error">{t(error)}</Notice>}
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-2">
              <SmallButton
                onClick={() => {
                  setSrc(null);
                  setFile(null);
                }}
              >
                <RotateCcw size={13} />{" "}{t("Another image")}
              </SmallButton>
              {file && <span className="truncate text-xs text-ink-muted">{file.name}</span>}
            </div>
            <div className="kp-scroll grid gap-3 overflow-auto sm:grid-cols-2 lg:max-h-[calc(100dvh-250px)]">
              {panels.map((kind) => (
                <Panel key={kind} title={labelOf(kind)} bodyClassName="p-0" actions={<DownloadButton label="PNG" fileName={`${stem}-${kind}.png`} data={() => exportFull(kind)} />}>
                  <div className="kp-checker">
                    <SimCanvas src={src} type={kind} severity={sev} label={t("{vision} simulation", { vision: labelOf(kind) })} />
                  </div>
                </Panel>
              ))}
            </div>
          </>
        )
      ) : (
        <>
          <Field label={msg("Colours (one per line, or separated by commas)")} htmlFor="cbs-pal">
            <TextArea id="cbs-pal" value={palette} onChange={(e) => setPalette(e.target.value)} rows={4} className="font-mono" spellCheck={false} />
          </Field>
          {colors.length === 0 ? (
            <Notice tone="warning">{t("Enter at least one colour, for example #d62728.")}</Notice>
          ) : (
            <Panel title={t("{count} colours", { count: colors.length })} bodyClassName="p-0">
              <div className="kp-scroll overflow-auto lg:max-h-[calc(100dvh-420px)]">
                <table className="w-full border-collapse text-left text-[12px]">
                  <thead className="sticky top-0 z-10 bg-butter-soft">
                    <tr>
                      {panels.map((t) => (
                        <th key={t} scope="col" className="whitespace-nowrap border-b-2 border-ink px-2 py-1.5 font-display text-[10.5px] font-bold uppercase tracking-wide text-ink">
                          {labelOf(t)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {colors.map((c, i) => (
                      <tr key={i}>
                        {panels.map((t) => {
                          const s = t === "normal" ? c : simulate(c, t, sev);
                          const h = rgbToHex(s, false);
                          return (
                            <td key={t} className="p-1">
                              <div className="flex h-9 min-w-[78px] items-end rounded-md border-2 border-ink px-1 font-mono text-[10px] font-bold" style={{ background: h, color: (s.r * 299 + s.g * 587 + s.b * 114) / 1000 > 140 ? "#000" : "#fff" }}>
                                {h}
                              </div>
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Panel>
          )}
          {colors.length > 1 && (
            <Panel title={msg("Hard-to-tell-apart pairs")} bodyClassName="p-3">
              {(() => {
                const rows = panels
                  .filter((t): t is Deficiency => t !== "normal")
                  .map((t) => ({ t, pairs: confusedPairs(colors, t, 0.06, sev) }))
                  .filter((r) => r.pairs.length);
                if (!rows.length) return <p className="text-sm font-semibold text-ink">{t("No pair becomes confusable for the selected vision types. Nice palette.")}</p>;
                return (
                  <ul className="space-y-2">
                    {rows.map(({ t, pairs }) => (
                      <li key={t} className="text-sm text-ink">
                        <span className="inline-flex items-center gap-1 font-bold">
                          <AlertTriangle size={13} className="text-coral" aria-hidden="true" /> {labelOf(t)}:
                        </span>{" "}
                        <span className="inline-flex flex-wrap gap-1.5 align-middle">
                          {pairs.map(([a, b]) => (
                            <span key={`${a}-${b}`} className={cn("inline-flex items-center gap-1 rounded-md border-2 border-ink bg-white px-1.5 py-0.5 font-mono text-[11px]")}>
                              <span className="h-3 w-3 rounded-sm border border-ink" style={{ background: rgbToHex(colors[a], false) }} />
                              {rgbToHex(colors[a], false)} / <span className="h-3 w-3 rounded-sm border border-ink" style={{ background: rgbToHex(colors[b], false) }} />
                              {rgbToHex(colors[b], false)}
                            </span>
                          ))}
                        </span>
                      </li>
                    ))}
                  </ul>
                );
              })()}
              <p className="mt-2 text-[11px] text-ink-muted">{t("Don’t rely on colour alone: add labels, patterns or icons where these pairs carry meaning.")}</p>
            </Panel>
          )}
        </>
      )}
    </SplitTool>
  );
}
