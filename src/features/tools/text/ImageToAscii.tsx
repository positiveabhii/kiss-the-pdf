"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ImageUp } from "lucide-react";
import { Checkbox, Field, RangeInput, Select, TextInput } from "@/features/tools/core/ui";
import { CopyButton, DownloadButton, Panel } from "@/features/tools/kit/ui";
import { cn } from "@/lib/utils";
import { DEFAULT_ASCII, coloredHtml, imageToAscii, type AsciiCharset, type AsciiOptions } from "./ascii-core";
import { Notice, paneHeight, smallBtn } from "./shell";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const CHARSETS: { value: AsciiCharset; label: string }[] = [
  { value: "standard", label: msg("Classic ( .:-=+*#%@)") },
  { value: "detailed", label: msg("Detailed (70 characters)") },
  { value: "blocks", label: msg("Blocks (░▒▓█)") },
  { value: "braille", label: msg("Braille dots (fine detail)") },
  { value: "binary", label: msg("Binary (0 1)") },
  { value: "custom", label: msg("Custom characters") },
];

/** Largest side we sample from; plenty for 400 columns and keeps big photos fast. */
const MAX_SIDE = 1600;

type Pixels = { data: Uint8ClampedArray; width: number; height: number; name: string };

async function loadPixels(file: File): Promise<Pixels> {
  const bitmap = await createImageBitmap(file).catch(() => {
    throw new Error(msg("This file couldn't be read as an image. Try a JPG, PNG, WebP or GIF."));
  });
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();
  return { data: ctx.getImageData(0, 0, width, height).data, width, height, name: file.name.replace(/\.[^.]+$/, "") };
}

/** A built-in sample (a shaded sphere) so the tool can be tried without a file. */
function samplePixels(): Pixels {
  const w = 320;
  const h = 240;
  const data = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = (x - 160) / 100;
      const dy = (y - 120) / 100;
      const d = dx * dx + dy * dy;
      let v = 255;
      let c = [255, 255, 255];
      if (d < 1) {
        const z = Math.sqrt(1 - d);
        const light = Math.max(0, -0.5 * dx - 0.6 * dy + 0.62 * z);
        v = Math.round(40 + 215 * light);
        c = [Math.round(v * 0.55), Math.round(v * 0.45), v];
      }
      data.set([...c, 255], (y * w + x) * 4);
    }
  }
  return { data, width: w, height: h, name: "sphere" };
}

/** Turn a photo or logo into ASCII, block or braille text art, with a coloured HTML export. */
export default function ImageToAscii() {
  const t = useT();
  const [px, setPx] = useState<Pixels | null>(null);
  const [o, setO] = useState<AsciiOptions>(DEFAULT_ASCII);
  const [error, setError] = useState<string | null>(null);
  const [color, setColor] = useState(false);
  const [dark, setDark] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const set = <K extends keyof AsciiOptions>(k: K, v: AsciiOptions[K]) => setO((p) => ({ ...p, [k]: v }));
  const art = useMemo(() => (px ? imageToAscii(px.data, px.width, px.height, o) : null), [px, o]);

  // Fit the art to the preview width.
  const box = useRef<HTMLDivElement>(null);
  const [boxW, setBoxW] = useState(600);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setBoxW(e.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const fontSize = art ? Math.max(3, Math.min(14, (boxW - 24) / (art.columns * 0.6))) : 12;

  const open = async (f: File | undefined) => {
    if (!f) return;
    setError(null);
    try {
      setPx(await loadPixels(f));
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  return (
    <div className="grid w-full gap-3 text-left lg:grid-cols-[320px_minmax(0,1fr)]">
      <Panel title={msg("Image and settings")} className="lg:h-[clamp(420px,calc(100dvh-300px),680px)]" bodyClassName="kp-scroll overflow-auto space-y-3">
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            open(e.dataTransfer.files?.[0]);
          }}
          className="flex flex-col items-center gap-2 rounded-lg border-2 border-dashed border-ink bg-cream p-3 text-center"
        >
          <button type="button" onClick={() => fileRef.current?.click()} className="inline-flex items-center gap-2 rounded-xl border-2 border-ink bg-violet px-3 py-1.5 font-display text-sm font-bold text-white shadow-chunky-sm">
            <ImageUp size={15} aria-hidden="true" />{" "}{t("Choose image")}
          </button>
          <p className="text-xs text-ink-soft">{t("or drop it here · JPG, PNG, WebP, GIF")}</p>
          <button type="button" onClick={() => setPx(samplePixels())} className={smallBtn}>
            {t("Try a sample")}
          </button>
          <input ref={fileRef} type="file" accept="image/*" className="sr-only" tabIndex={-1} aria-hidden="true" onChange={(e) => (open(e.target.files?.[0]), (e.target.value = ""))} />
        </div>
        <Field label={msg("Characters")} htmlFor="ia-set">
          <Select id="ia-set" value={o.charset} onChange={(v) => set("charset", v)} options={CHARSETS} />
        </Field>
        {o.charset === "custom" && (
          <Field label={msg("Light → dark characters")} htmlFor="ia-custom">
            <TextInput id="ia-custom" value={o.custom} onChange={(e) => set("custom", e.target.value)} className="font-mono" />
          </Field>
        )}
        <Field label={t("Width: {count} characters", { count: o.columns })} htmlFor="ia-cols">
          <RangeInput id="ia-cols" value={o.columns} onChange={(v) => set("columns", v)} min={20} max={300} step={5} />
        </Field>
        <Field label={t("Brightness: {value}", { value: o.brightness })} htmlFor="ia-bright">
          <RangeInput id="ia-bright" value={o.brightness} onChange={(v) => set("brightness", v)} min={-100} max={100} step={5} />
        </Field>
        <Field label={t("Contrast: {value}", { value: o.contrast })} htmlFor="ia-contrast">
          <RangeInput id="ia-contrast" value={o.contrast} onChange={(v) => set("contrast", v)} min={-100} max={100} step={5} />
        </Field>
        <div className="flex flex-col gap-2">
          <Checkbox id="ia-invert" label={msg("Invert (for dark backgrounds)")} checked={o.invert} onChange={(v) => set("invert", v)} />
          <Checkbox id="ia-dither" label={msg("Dithering")} checked={o.dither} onChange={(v) => set("dither", v)} />
          <Checkbox id="ia-color" label={msg("Colour preview")} checked={color} onChange={setColor} />
          <Checkbox id="ia-dark" label={msg("Dark preview background")} checked={dark} onChange={setDark} />
        </div>
      </Panel>

      <Panel
        title={art ? t("{columns} × {rows} characters", { columns: String(art.columns), rows: String(art.rows) }) : msg("ASCII art")}
        bodyClassName="p-0"
        className={cn(paneHeight, "lg:h-[clamp(420px,calc(100dvh-300px),680px)]")}
        actions={
          <>
            <DownloadButton data={() => (art ? coloredHtml(art, dark || o.invert ? "#000000" : "#ffffff") : "")} fileName={`${px?.name ?? "ascii"}-art.html`} mime="text/html;charset=utf-8" label=".html" />
            <DownloadButton data={art?.text ?? ""} fileName={`${px?.name ?? "ascii"}-art.txt`} label=".txt" />
            <CopyButton text={art?.text ?? ""} />
          </>
        }
      >
        <div ref={box} className={cn("kp-scroll h-full overflow-auto p-3", dark ? "bg-ink" : "bg-white")}>
          {art ? (
            <pre aria-label={t("ASCII art")} className={cn("m-0 font-mono leading-none", dark ? "text-white" : "text-ink")} style={{ fontSize: `${fontSize}px`, letterSpacing: 0 }}>
              {color
                ? art.text.split("\n").map((line, y) => (
                    <span key={y}>
                      {Array.from(line).map((ch, x) => (
                        <span key={x} style={{ color: art.colors[y]?.[x] }}>
                          {ch}
                        </span>
                      ))}
                      {"\n"}
                    </span>
                  ))
                : art.text}
            </pre>
          ) : (
            <p className="text-sm text-ink-muted">{t("Choose an image to turn it into text art. It is read on your device and never uploaded.")}</p>
          )}
        </div>
      </Panel>
      {error && (
        <div className="lg:col-span-2">
          <Notice tone="error">{t(error)}</Notice>
        </div>
      )}
    </div>
  );
}
