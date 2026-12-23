"use client";

import { useEffect, useRef, useState } from "react";
import { FileUp, X } from "lucide-react";
import { Checkbox, Field, Notice, NumberInput, RangeInput } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { DownloadButton, Panel } from "@/features/tools/kit/ui";
import { bytes, num } from "@/features/tools/kit/format";
import { cn } from "@/lib/utils";
import { assertCanvasSize, canvasToBlob, loadSvg, makeCanvas, RASTER_EXT, supportsWebp, svgSize, withSize, type RasterType } from "./canvas";
import { ColorField, SplitTool } from "./design-ui";
import { SvgDrop, type SvgFile } from "./svg-input";
import { fitRect, outputSize, rasterName, type SizeMode } from "./svg-raster";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

type Fmt = "png" | "jpg" | "webp";
const MIME: Record<Fmt, RasterType> = { png: "image/png", jpg: "image/jpeg", webp: "image/webp" };

type Opts = { fmt: Fmt; mode: SizeMode; scale: number; width: number; height: number; transparent: boolean; bg: string; quality: number };

async function rasterize(markup: string, o: Opts): Promise<{ blob: Blob; width: number; height: number }> {
  let natural = svgSize(markup);
  if (!natural) {
    // No width/height/viewBox: let the browser decide (usually 300×150).
    const probe = await loadSvg(markup);
    natural = { width: probe.naturalWidth || 300, height: probe.naturalHeight || 150 };
  }
  const out = outputSize(natural, o);
  assertCanvasSize(out.width, out.height);
  const rect = o.mode === "exact" ? fitRect(natural, out) : { x: 0, y: 0, width: out.width, height: out.height };
  const img = await loadSvg(withSize(markup, Math.max(1, Math.round(rect.width)), Math.max(1, Math.round(rect.height))));
  const { canvas, ctx } = makeCanvas(out.width, out.height);
  if (!o.transparent || o.fmt === "jpg") {
    ctx.fillStyle = o.bg;
    ctx.fillRect(0, 0, out.width, out.height);
  }
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, rect.x, rect.y, rect.width, rect.height);
  const blob = await canvasToBlob(canvas, MIME[o.fmt], o.quality / 100);
  return { blob, ...out };
}

/** SVG → PNG/JPG/WebP at any scale or size. `format` presets the output (variant pages). */
export default function SvgToPng({ format = "png" }: { format?: string }) {
  const t = useT();
  const initial: Fmt = format === "jpg" || format === "webp" ? format : "png";
  const [files, setFiles] = useState<SvgFile[]>([]);
  const [sel, setSel] = useState(0);
  const [o, setO] = useState<Opts>({ fmt: initial, mode: "scale", scale: 2, width: 1024, height: 1024, transparent: initial !== "jpg", bg: "#ffffff", quality: 92 });
  const [preview, setPreview] = useState<{ url: string; width: number; height: number; size: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [webpOk] = useState(() => (typeof document === "undefined" ? true : supportsWebp()));
  const addRef = useRef<HTMLInputElement>(null);
  const set = <K extends keyof Opts>(k: K, v: Opts[K]) => setO((p) => ({ ...p, [k]: v }));

  const file = files[Math.min(sel, files.length - 1)];

  useEffect(() => {
    if (!file) return;
    let url = "";
    let live = true;
    rasterize(file.markup, o)
      .then((r) => {
        if (!live) return;
        url = URL.createObjectURL(r.blob);
        setPreview({ url, width: r.width, height: r.height, size: r.blob.size });
        setError(null);
      })
      .catch((e) => {
        if (!live) return;
        setPreview(null);
        setError(e instanceof Error ? e.message : String(e));
      });
    return () => {
      live = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [file, o]);

  if (!file) return <SvgDrop multiple title={msg("Drop SVG files")} onFiles={(f) => { setFiles(f); setSel(0); }} />;

  const ext = RASTER_EXT[MIME[o.fmt]];
  const outName = (n: string) => rasterName(n, ext, o.mode === "scale" ? o.scale : undefined);
  const zip = async () => {
    const JSZip = (await import("jszip")).default;
    const z = new JSZip();
    const used = new Set<string>();
    for (const f of files) {
      let n = outName(f.name);
      for (let i = 2; used.has(n); i++) n = outName(f.name).replace(/(\.\w+)$/, `-${i}$1`);
      used.add(n);
      z.file(n, (await rasterize(f.markup, o)).blob);
    }
    return z.generateAsync({ type: "blob" });
  };

  return (
    <SplitTool
      title={msg("Export settings")}
      controls={
        <>
          <SegmentedControl
            label={msg("Format")}
            size="sm"
            value={o.fmt}
            onChange={(v) => setO((p) => ({ ...p, fmt: v, transparent: v === "jpg" ? false : p.transparent }))}
            options={[
              { value: "png", label: "PNG" },
              { value: "jpg", label: "JPG" },
              { value: "webp", label: "WebP" },
            ]}
          />
          {o.fmt === "webp" && !webpOk && <Notice tone="warning">{t("This browser can’t encode WebP, so it will save PNG data instead. Use Chrome, Edge, Firefox or Safari 17+.")}</Notice>}
          <SegmentedControl
            label={msg("Size")}
            size="sm"
            value={o.mode}
            onChange={(v) => set("mode", v)}
            options={[
              { value: "scale", label: msg("Scale") },
              { value: "width", label: msg("Width") },
              { value: "height", label: msg("Height") },
              { value: "exact", label: msg("Exact box") },
            ]}
          />
          {o.mode === "scale" ? (
            <Field label={msg("Scale")} htmlFor="s2p-scale">
              <div className="flex flex-wrap items-center gap-1.5">
                {[1, 2, 3, 4, 8].map((s) => (
                  <button key={s} type="button" aria-pressed={o.scale === s} onClick={() => set("scale", s)} className={cn("rounded-lg border-2 border-ink px-2.5 py-1 text-xs font-bold", o.scale === s ? "bg-ink text-white" : "bg-white text-ink")}>
                    {s}×
                  </button>
                ))}
                <NumberInput id="s2p-scale" value={o.scale} min={0.1} max={32} step={0.1} onChange={(v) => set("scale", v)} suffix="×" />
              </div>
            </Field>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {o.mode !== "height" && (
                <Field label={msg("Width")} htmlFor="s2p-w">
                  <NumberInput id="s2p-w" value={o.width} min={1} max={16384} onChange={(v) => set("width", Math.round(v))} suffix="px" />
                </Field>
              )}
              {o.mode !== "width" && (
                <Field label={msg("Height")} htmlFor="s2p-h">
                  <NumberInput id="s2p-h" value={o.height} min={1} max={16384} onChange={(v) => set("height", Math.round(v))} suffix="px" />
                </Field>
              )}
            </div>
          )}
          {o.fmt !== "jpg" && <Checkbox id="s2p-transparent" label={msg("Transparent background")} checked={o.transparent} onChange={(v) => set("transparent", v)} />}
          {(!o.transparent || o.fmt === "jpg") && <ColorField id="s2p-bg" label={msg("Background")} value={o.bg} onChange={(v) => set("bg", v)} />}
          {o.fmt !== "png" && (
            <Field label={msg("Quality")} htmlFor="s2p-q">
              <RangeInput id="s2p-q" min={30} max={100} value={o.quality} onChange={(v) => set("quality", v)} format={(v) => `${v}%`} />
            </Field>
          )}
          <p className="text-[11px] text-ink-muted">{t("External images and web fonts referenced by the SVG don’t load during conversion; text uses fonts installed on this device.")}</p>
        </>
      }
    >
      <Panel
        title={preview ? `${num(preview.width, 0)} × ${num(preview.height, 0)} px · ${bytes(preview.size)}` : msg("Preview")}
        bodyClassName="p-0"
        actions={
          preview ? (
            <DownloadButton data={async () => (await rasterize(file.markup, o)).blob} fileName={outName(file.name)} label={t("Download {format}", { format: o.fmt.toUpperCase() })} />
          ) : undefined
        }
      >
        <div className="kp-checker flex h-[clamp(220px,46dvh,480px)] items-center justify-center p-4">
          {error ? (
            <Notice tone="error">{t(error)}</Notice>
          ) : preview ? (
            // eslint-disable-next-line @next/next/no-img-element -- local object URL of the rendered image
            <img src={preview.url} alt={t("Converted {name}", { name: file.name })} className="max-h-full max-w-full object-contain" />
          ) : (
            <p className="text-sm text-ink-muted">{t("Rendering…")}</p>
          )}
        </div>
      </Panel>

      {files.length > 1 && (
        <Panel title={t("{count} files", { count: files.length })} bodyClassName="p-0" actions={<DownloadButton data={zip} fileName={`svg-to-${o.fmt}.zip`} label={msg("Download all (ZIP)")} />}>
          <ul className="kp-scroll max-h-32 divide-y divide-ink/10 overflow-auto">
            {files.map((f, i) => (
              <li key={`${f.name}-${i}`}>
                <button type="button" onClick={() => setSel(i)} className={cn("flex w-full items-center gap-2 px-3 py-1.5 text-left text-xs", i === sel ? "bg-butter-soft" : "hover:bg-cream")}>
                  <span className="min-w-0 flex-1 truncate font-semibold text-ink">{f.name}</span>
                  <span className="font-mono text-ink-muted">→ {outName(f.name)}</span>
                </button>
              </li>
            ))}
          </ul>
        </Panel>
      )}

      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => addRef.current?.click()} className="inline-flex items-center gap-1.5 rounded-lg border-2 border-ink bg-white px-2.5 py-1 text-xs font-bold text-ink">
          <FileUp size={13} />{" "}{t("Add files")}
        </button>
        <button type="button" onClick={() => { setFiles([]); setPreview(null); }} className="inline-flex items-center gap-1.5 rounded-lg border-2 border-ink bg-white px-2.5 py-1 text-xs font-bold text-ink">
          <X size={13} />{" "}{t("Start over")}
        </button>
        <input
          ref={addRef}
          type="file"
          multiple
          accept=".svg,image/svg+xml"
          className="sr-only"
          tabIndex={-1}
          onChange={async (e) => {
            const list = Array.from(e.target.files ?? []);
            e.target.value = "";
            const added = await Promise.all(list.map(async (f) => ({ name: f.name, markup: await f.text() })));
            setFiles((x) => [...x, ...added]);
          }}
        />
      </div>
    </SplitTool>
  );
}
