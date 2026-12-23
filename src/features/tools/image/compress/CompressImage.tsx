"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Download, ImageDown, Loader2, Trash2, X } from "lucide-react";
import { FileDropZone } from "@/features/tools/core/FileDropZone";
import { Checkbox, ColorInput, Field, NumberInput, Notice, PrimaryButton, RangeInput, Select } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { Panel, Workbench, downloadFile } from "@/features/tools/kit/ui";
import { bytes, pct } from "@/features/tools/kit/format";
import { cn } from "@/lib/utils";
import { canEncodeWebp } from "../shared/image-io";
import { ACCEPT, FORMAT_LABEL, TARGET_CHIPS, kbLabel, outputName, saving, type FormatChoice } from "./compress-core";
import { compressFile, type CompressResult, type CompressSettings } from "./compress-browser";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import { errorText } from "../shared/user-error";

type Item = {
  id: string;
  file: File;
  originalUrl: string;
  status: "waiting" | "working" | "done" | "error";
  result?: CompressResult & { url: string; name: string };
  error?: string;
};

const MAX_SIDES = [0, 4096, 2560, 1920, 1600, 1280, 1080, 800, 600] as const;

let nextId = 0;

export default function CompressImage({
  initialMode = "target",
  initialTargetKb = 100,
  initialFormat = "keep",
}: {
  initialMode?: "target" | "quality";
  initialTargetKb?: number;
  initialFormat?: FormatChoice;
}) {
  const t = useT();
  const [items, setItems] = useState<Item[]>([]);
  const [mode, setMode] = useState<"target" | "quality">(initialMode);
  const [targetKb, setTargetKb] = useState(initialTargetKb);
  const [quality, setQuality] = useState(75);
  const [format, setFormat] = useState<FormatChoice>(initialFormat);
  const [maxSide, setMaxSide] = useState(0);
  const [allowResize, setAllowResize] = useState(true);
  const [background, setBackground] = useState("#ffffff");
  const [running, setRunning] = useState(false);
  const [stale, setStale] = useState(false);
  const [rejected, setRejected] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [webp, setWebp] = useState(true);
  const itemsRef = useRef(items);
  itemsRef.current = items;

  useEffect(() => {
    setWebp(canEncodeWebp());
  }, []);

  // Free every object URL when the tool closes.
  useEffect(
    () => () => {
      for (const it of itemsRef.current) {
        URL.revokeObjectURL(it.originalUrl);
        if (it.result) URL.revokeObjectURL(it.result.url);
      }
    },
    []
  );

  const settings: CompressSettings = { mode, targetKb, quality, format, maxSide, allowResize, background, webp };
  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  const run = useCallback(async (only?: Set<string>) => {
    setRunning(true);
    setStale(false);
    const s = settingsRef.current;
    const taken = new Set<string>();
    for (const it of itemsRef.current) {
      if (only && !only.has(it.id)) {
        if (it.result) taken.add(it.result.name.toLowerCase());
        continue;
      }
      setItems((list) => list.map((x) => (x.id === it.id ? { ...x, status: "working", error: undefined } : x)));
      try {
        const r = await compressFile(it.file, s);
        const name = outputName(it.file.name, r.format, taken);
        const url = URL.createObjectURL(r.blob);
        setItems((list) =>
          list.map((x) => {
            if (x.id !== it.id) return x;
            if (x.result) URL.revokeObjectURL(x.result.url);
            return { ...x, status: "done", result: { ...r, url, name } };
          })
        );
      } catch (e) {
        setItems((list) => list.map((x) => (x.id === it.id ? { ...x, status: "error", error: e instanceof Error ? errorText(e, t) : String(e) } : x)));
      }
    }
    setRunning(false);
  }, [t]);

  const addFiles = (files: File[]) => {
    setRejected(null);
    const added = files.map((file) => ({ id: `img-${nextId++}`, file, originalUrl: URL.createObjectURL(file), status: "waiting" as const }));
    setItems((list) => [...list, ...added]);
    itemsRef.current = [...itemsRef.current, ...added];
    setSelected((s) => s ?? added[0]?.id ?? null);
    void run(new Set(added.map((a) => a.id)));
  };

  const remove = (id: string) => {
    setItems((list) => {
      const it = list.find((x) => x.id === id);
      if (it) {
        URL.revokeObjectURL(it.originalUrl);
        if (it.result) URL.revokeObjectURL(it.result.url);
      }
      return list.filter((x) => x.id !== id);
    });
    setSelected((s) => (s === id ? null : s));
  };

  const clearAll = () => {
    for (const it of items) {
      URL.revokeObjectURL(it.originalUrl);
      if (it.result) URL.revokeObjectURL(it.result.url);
    }
    setItems([]);
    setSelected(null);
  };

  // Any setting change means the results no longer match what's shown.
  const change =
    <T,>(set: (v: T) => void) =>
    (v: T) => {
      set(v);
      if (items.length) setStale(true);
    };

  const done = items.filter((it) => it.status === "done" && it.result);
  const before = done.reduce((n, it) => n + it.file.size, 0);
  const after = done.reduce((n, it) => n + it.result!.blob.size, 0);
  const overTarget = done.filter((it) => !it.result!.fits).length;

  const downloadAll = async () => {
    const { default: JSZip } = await import("jszip");
    const zip = new JSZip();
    for (const it of done) zip.file(it.result!.name, it.result!.blob);
    downloadFile(await zip.generateAsync({ type: "blob" }), "compressed-images.zip", "application/zip");
  };

  const current = items.find((it) => it.id === selected) ?? done[0];

  const formatOptions: { value: FormatChoice; label: string }[] = [
    { value: "keep", label: msg("Same as original") },
    { value: "image/jpeg", label: msg("JPG (smallest for photos)") },
    ...(webp ? [{ value: "image/webp" as const, label: msg("WebP (smaller than JPG)") }] : []),
    { value: "image/png", label: msg("PNG (lossless, keeps transparency)") },
  ];

  return (
    <Workbench>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="min-w-0 space-y-4">
          {items.length === 0 ? (
            <FileDropZone
              multiple
              accept={ACCEPT}
              title={msg("Drop images to compress")}
              subtitle={msg("JPG, PNG, WebP, AVIF, GIF or BMP. Add as many as you like.")}
              formatsLabel={msg("Images · Compressed on your device, never uploaded")}
              onFiles={addFiles}
              onRejected={(files) => {
                const names = files.map((f) => f.name).join(", ");
                setRejected(files.length === 1 ? t("{names} isn't an image this tool can open.", { names }) : t("{names} aren't images this tool can open.", { names }));
              }}
            />
          ) : (
            <Panel
              title={items.length === 1 ? t("1 image") : t("{count} images", { count: items.length })}
              actions={
                <>
                  {done.length > 1 && (
                    <button type="button" onClick={downloadAll} className="inline-flex items-center gap-1.5 rounded-lg border-2 border-ink bg-white px-2.5 py-1 text-xs font-bold text-ink shadow-chunky-sm">
                      <Download size={13} aria-hidden="true" />
                      {t("All (ZIP)")}
                    </button>
                  )}
                  <button type="button" onClick={clearAll} className="inline-flex items-center gap-1.5 rounded-lg border-2 border-ink bg-white px-2.5 py-1 text-xs font-bold text-ink shadow-chunky-sm">
                    <Trash2 size={13} aria-hidden="true" />
                    {t("Clear")}
                  </button>
                </>
              }
              bodyClassName="p-0"
            >
              {done.length > 0 && (
                <p className="border-b-2 border-ink/10 px-3 py-2 text-sm text-ink" aria-live="polite">
                  <strong>{bytes(before)}</strong> → <strong>{bytes(after)}</strong>
                  {before > 0 && <> · {after <= before ? t("{percent} smaller", { percent: pct(saving(before, after), 0) }) : t("{percent} larger", { percent: pct(-saving(before, after), 0) })}</>}
                  {mode === "target" && overTarget > 0 && <span className="text-red-700"> · {t("{count} over {size}", { count: overTarget, size: kbLabel(targetKb) })}</span>}
                </p>
              )}
              <ul className="kp-scroll max-h-[340px] divide-y-2 divide-ink/10 overflow-y-auto">
                {items.map((it) => (
                  <ItemRow key={it.id} item={it} active={current?.id === it.id} onSelect={() => setSelected(it.id)} onRemove={() => remove(it.id)} targetKb={mode === "target" ? targetKb : null} />
                ))}
              </ul>
              <div className="border-t-2 border-ink/10 p-2">
                <FileDropZone compact multiple accept={ACCEPT} title={msg("Add more images")} onFiles={addFiles} onRejected={(files) => setRejected(t("{names} can't be opened here.", { names: files.map((f) => f.name).join(", ") }))} />
              </div>
            </Panel>
          )}
          {rejected && <Notice tone="warning">{rejected}</Notice>}
          {current?.result && <Compare item={current} />}
        </div>

        <Panel title={msg("Settings")} bodyClassName="space-y-4">
          <SegmentedControl
            label={msg("Compress by")}
            value={mode}
            onChange={change(setMode)}
            options={[
              { value: "target", label: msg("Target size") },
              { value: "quality", label: msg("Quality") },
            ]}
          />
          {mode === "target" ? (
            <>
              <Field label={msg("Target size")} htmlFor="ci-target" hint={msg("Each image is made as good as possible while staying under this size.")}>
                <NumberInput id="ci-target" value={targetKb} min={5} max={51200} step={5} suffix="KB" onChange={change((v: number) => setTargetKb(Math.max(5, Math.round(v))))} />
              </Field>
              <div className="flex flex-wrap gap-1.5" role="group" aria-label={t("Common target sizes")}>
                {TARGET_CHIPS.map((kb) => (
                  <button
                    key={kb}
                    type="button"
                    onClick={() => change(setTargetKb)(kb)}
                    aria-pressed={targetKb === kb}
                    className={cn("rounded-full border-2 border-ink px-2.5 py-0.5 text-xs font-bold", targetKb === kb ? "bg-ink text-cream" : "bg-white text-ink")}
                  >
                    {kbLabel(kb)}
                  </button>
                ))}
              </div>
              <Checkbox id="ci-resize" checked={allowResize} onChange={change(setAllowResize)} label={msg("Reduce dimensions if needed")} />
            </>
          ) : (
            <Field label={msg("Quality")} htmlFor="ci-quality" hint={msg("75 is a good balance for photos. PNG ignores this: it is lossless.")}>
              <RangeInput id="ci-quality" value={quality} min={10} max={100} onChange={change(setQuality)} />
            </Field>
          )}
          <Field label={msg("Save as")} htmlFor="ci-format">
            <Select id="ci-format" value={format} onChange={change(setFormat)} options={formatOptions} />
          </Field>
          <Field label={msg("Max width or height")} htmlFor="ci-side" hint={msg("Large photos shrink a lot when you also lower their pixel size.")}>
            <Select id="ci-side" value={String(maxSide)} onChange={change((v: string) => setMaxSide(Number(v)))} options={MAX_SIDES.map((s) => ({ value: String(s), label: s ? `${s} px` : msg("Keep original size") }))} />
          </Field>
          {format !== "image/png" && format !== "image/webp" && (
            <Field label={msg("Background for transparent areas")} htmlFor="ci-bg" hint={msg("JPG can't store transparency, so see-through pixels get this colour.")}>
              <ColorInput id="ci-bg" value={background} onChange={change(setBackground)} />
            </Field>
          )}
          {stale && items.length > 0 && <Notice tone="info">{t("Settings changed. Press Compress again to update the results.")}</Notice>}
          <PrimaryButton onClick={() => run()} disabled={!items.length || running}>
            {running ? <Loader2 size={18} className="animate-spin" aria-hidden="true" /> : <ImageDown size={18} aria-hidden="true" />}
            {running ? t("Compressing…") : items.length > 1 ? t("Compress {count} images", { count: items.length }) : t("Compress image")}
          </PrimaryButton>
          <p className="text-[11px] leading-relaxed text-ink-muted">{t("Images are compressed in this browser tab. Re-saving also removes hidden metadata such as GPS location.")}</p>
        </Panel>
      </div>
    </Workbench>
  );
}

function ItemRow({ item, active, onSelect, onRemove, targetKb }: { item: Item; active: boolean; onSelect: () => void; onRemove: () => void; targetKb: number | null }) {
  const t = useT();
  const r = item.result;
  return (
    <li className={cn("flex items-center gap-3 px-3 py-2", active && "bg-cream")}>
      <button type="button" onClick={onSelect} className="flex min-w-0 flex-1 items-center gap-3 text-left" aria-label={t("Show {name}", { name: item.file.name })} aria-current={active}>
        {/* eslint-disable-next-line @next/next/no-img-element -- local object URL */}
        <img src={item.originalUrl} alt="" className="kp-checker h-11 w-11 shrink-0 rounded-md border-2 border-ink object-cover" />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-bold text-ink">{item.file.name}</span>
          <span className="block text-xs text-ink-soft">
            {item.status === "working" && t("Compressing…")}
            {item.status === "waiting" && bytes(item.file.size)}
            {item.status === "error" && <span className="text-red-700">{item.error}</span>}
            {item.status === "done" && r && (
              <>
                {bytes(item.file.size)} → <strong className="text-ink">{bytes(r.blob.size)}</strong>
                {!r.keptOriginal && ` · ${t("{percent} smaller", { percent: pct(saving(item.file.size, r.blob.size), 0) })}`}
                {` · ${r.width}×${r.height}`}
                {r.width !== r.originalWidth && ` ${t("(was {width}×{height})", { width: String(r.originalWidth), height: String(r.originalHeight) })}`}
                {` · ${FORMAT_LABEL[r.format]}`}
              </>
            )}
          </span>
          {item.status === "done" && r && (
            <span className="block text-[11px] text-ink-muted">
              {r.keptOriginal
                ? t("Already well compressed: the original is kept, re-saving would only make it bigger.")
                : !r.fits && targetKb
                  ? t('Couldn\'t reach {size} without ruining it. This is the smallest version; turn on "Reduce dimensions" or pick a smaller max size.', { size: kbLabel(targetKb) })
                  : r.flattened
                    ? t("Transparent areas were filled because JPG has no transparency.")
                    : null}
            </span>
          )}
        </span>
      </button>
      {r && (
        <button
          type="button"
          onClick={() => downloadFile(r.blob, r.name, r.format)}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border-2 border-ink bg-violet px-2.5 py-1 text-xs font-bold text-white shadow-chunky-sm"
          aria-label={t("Download {name}", { name: r.name })}
        >
          <Download size={13} aria-hidden="true" />
          <span className="hidden sm:inline">{t("Download")}</span>
        </button>
      )}
      <button type="button" onClick={onRemove} className="shrink-0 rounded-md p-1 text-ink-muted hover:text-ink" aria-label={t("Remove {name}", { name: item.file.name })}>
        <X size={16} aria-hidden="true" />
      </button>
    </li>
  );
}

/** Before / after with a draggable divider, so quality loss is easy to judge. */
function Compare({ item }: { item: Item }) {
  const t = useT();
  const [split, setSplit] = useState(50);
  const r = item.result!;
  return (
    <Panel title={t("Compare · {name}", { name: item.file.name })} bodyClassName="space-y-2">
      <div className="kp-checker relative mx-auto max-h-[420px] w-full overflow-hidden rounded-lg border-2 border-ink" style={{ aspectRatio: `${r.width} / ${r.height}`, maxWidth: `calc(420px * ${r.width / r.height})` }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- local object URL */}
        <img src={r.url} alt={t("Compressed {name}", { name: item.file.name })} className="absolute inset-0 h-full w-full object-contain" />
        <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- local object URL */}
          <img src={item.originalUrl} alt={t("Original {name}", { name: item.file.name })} className="h-full w-full object-contain" />
        </div>
        <div className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow-[0_0_0_1px_rgba(0,0,0,0.4)]" style={{ left: `${split}%` }} />
        <span className="absolute left-2 top-2 rounded bg-ink/80 px-1.5 py-0.5 font-mono text-[10px] font-bold text-cream">{t("Original {size}", { size: bytes(item.file.size) })}</span>
        <span className="absolute right-2 top-2 rounded bg-ink/80 px-1.5 py-0.5 font-mono text-[10px] font-bold text-cream">{t("Compressed {size}", { size: bytes(r.blob.size) })}</span>
      </div>
      <label htmlFor="ci-split" className="sr-only">
        {t("Compare position")}
      </label>
      <input id="ci-split" type="range" min={0} max={100} value={split} onChange={(e) => setSplit(Number(e.target.value))} className="w-full accent-violet" />
      <p className="text-center text-[11px] text-ink-muted">{t("Drag to compare. Zoom the page in to check fine detail.")}</p>
    </Panel>
  );
}
