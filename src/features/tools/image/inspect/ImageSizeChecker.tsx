"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "@/i18n/link";
import { Check, Trash2, X, XCircle } from "lucide-react";
import { FileDropZone } from "@/features/tools/core/FileDropZone";
import { Checkbox, Field, Notice, NumberInput, Select, SecondaryButton } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { Chip, CopyButton, Panel } from "@/features/tools/kit/ui";
import { num } from "@/features/tools/kit/format";
import { SplitTool } from "../../design/design-ui";
import { RASTER_ACCEPT, loadImage, openError } from "../shared/image-io";
import { aspectRatio, checkIssues, extensionFormat, megapixels, printSize, sniffFormat, storedDpi, toKb, type DimMode, type KbBase, type Target } from "./size-core";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import { errorText } from "../shared/user-error";

type Info = {
  id: number;
  file: File;
  url: string;
  format: string | null;
  extFormat: string | null;
  width?: number;
  height?: number;
  dpi: number | null;
  note: string;
  ready: boolean;
};

const MAX_FILES = 100;
const FORMATS = ["JPEG", "PNG", "WebP"] as const;
const QUICK_KB = [20, 50, 100, 200, 500, 1024];
let nextId = 1;

const sizeText = (b: number, base: KbBase) => {
  const kb = toKb(b, base);
  return kb >= base ? `${num(kb / base, 2)} MB (${num(kb, 0)} KB)` : `${num(kb, kb < 10 ? 2 : 1)} KB`;
};

/** Check pixel size, file size and format of images against a form's limits. */
export default function ImageSizeChecker() {
  const [items, setItems] = useState<Info[]>([]);
  const t = useT();
  const [target, setT] = useState<Target>({ maxKb: 0, minKb: 0, width: 0, height: 0, dimMode: "exact", formats: [], base: 1024 });
  const [error, setError] = useState("");
  const set = <K extends keyof Target>(k: K, v: Target[K]) => setT((p) => ({ ...p, [k]: v }));
  const itemsRef = useRef(items);
  useEffect(() => {
    itemsRef.current = items;
  }, [items]);
  useEffect(() => () => itemsRef.current.forEach((i) => URL.revokeObjectURL(i.url)), []);

  const patch = (id: number, p: Partial<Info>) => setItems((cur) => cur.map((i) => (i.id === id ? { ...i, ...p } : i)));

  const inspect = useCallback(async (info: Info) => {
    const head = new Uint8Array(await info.file.slice(0, 256 * 1024).arrayBuffer());
    const format = sniffFormat(head);
    const dpi = storedDpi(head);
    try {
      const img = await loadImage(info.file);
      img.bitmap.close();
      patch(info.id, { format, dpi, width: img.width, height: img.height, ready: true });
    } catch {
      patch(info.id, { format, dpi, ready: true, note: `${errorText(openError(info.file), t)} ${t("File size and format are still shown.")}` });
    }
  }, [t]);

  const add = (files: File[]) => {
    setError("");
    const room = MAX_FILES - items.length;
    if (room <= 0) return setError(t("Up to {max} images at a time. Clear the list to check more.", { max: MAX_FILES }));
    if (files.length > room) setError(t("Only the first {count} images were added (up to {max} at a time).", { count: room, max: MAX_FILES }));
    const added = files.slice(0, room).map((file): Info => ({ id: nextId++, file, url: URL.createObjectURL(file), format: null, extFormat: extensionFormat(file.name), dpi: null, note: "", ready: false }));
    setItems((cur) => [...cur, ...added]);
    added.forEach((i) => void inspect(i));
  };

  const remove = (id: number) =>
    setItems((cur) => {
      const gone = cur.find((i) => i.id === id);
      if (gone) URL.revokeObjectURL(gone.url);
      return cur.filter((i) => i.id !== id);
    });
  const clear = () => {
    items.forEach((i) => URL.revokeObjectURL(i.url));
    setItems([]);
  };

  const toggleFormat = (f: string, on: boolean) => set("formats", FORMATS.filter((x) => (x === f ? on : target.formats.includes(x))));

  const verdicts = items.map((i) => ({ i, v: checkIssues({ bytes: i.file.size, width: i.width, height: i.height, format: i.format }, target) }));
  const active = verdicts.some((x) => x.v.active);
  const passed = verdicts.filter((x) => x.i.ready && x.v.pass).length;

  const report = () =>
    [
      ["File", "Width (px)", "Height (px)", `Size (KB, 1 KB = ${target.base} bytes)`, "Format", "Result"].join("\t"),
      ...verdicts.map(({ i, v }) => [i.file.name, i.width ?? "", i.height ?? "", num(toKb(i.file.size, target.base), 1), i.format ?? "Unknown", !v.active ? "" : v.pass ? "Pass" : `Fail: ${v.issues.map((x) => x.message.message).join("; ")}`].join("\t")),
    ].join("\n");

  return (
    <SplitTool
      wide
      title={t("Images and limits")}
      controls={
        <>
          <FileDropZone
            multiple
            compact={items.length > 0}
            accept={`${RASTER_ACCEPT},.heic,.heif,.tif,.tiff,image/heic,image/heif,image/tiff`}
            title={items.length ? msg("Add more images") : msg("Drop images to check")}
            formatsLabel={msg("JPG · PNG · WebP · HEIC · GIF · BMP · Checked on your device")}
            onFiles={add}
            onRejected={() => setError(t("Only image files can be checked."))}
          />

          <div className="space-y-3 rounded-lg border-2 border-ink bg-cream p-3">
            <p className="font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ink">{t("Required by the form (optional)")}</p>
            <div className="grid grid-cols-2 gap-3">
              <Field label={msg("Max size (KB)")} htmlFor="isc-max">
                <NumberInput id="isc-max" min={0} value={target.maxKb} onChange={(v) => set("maxKb", Math.max(0, v || 0))} />
              </Field>
              <Field label={msg("Min size (KB)")} htmlFor="isc-min">
                <NumberInput id="isc-min" min={0} value={target.minKb} onChange={(v) => set("minKb", Math.max(0, v || 0))} />
              </Field>
            </div>
            <div className="flex flex-wrap gap-1" role="group" aria-label={t("Quick maximum size")}>
              {QUICK_KB.map((kb) => (
                <Chip key={kb} active={target.maxKb === kb} onClick={() => set("maxKb", target.maxKb === kb ? 0 : kb)}>
                  {kb >= 1024 ? "1 MB" : `${kb} KB`}
                </Chip>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field label={msg("Width (px)")} htmlFor="isc-w">
                <NumberInput id="isc-w" min={0} value={target.width} onChange={(v) => set("width", Math.max(0, Math.round(v || 0)))} />
              </Field>
              <Field label={msg("Height (px)")} htmlFor="isc-h">
                <NumberInput id="isc-h" min={0} value={target.height} onChange={(v) => set("height", Math.max(0, Math.round(v || 0)))} />
              </Field>
            </div>
            <SegmentedControl<DimMode>
              label={msg("Pixel size must be")}
              size="sm"
              value={target.dimMode}
              onChange={(v) => set("dimMode", v)}
              options={[
                { value: "exact", label: msg("Exactly") },
                { value: "max", label: msg("At most") },
                { value: "min", label: msg("At least") },
              ]}
            />
            <fieldset className="space-y-1">
              <legend className="font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ink-soft">{t("Allowed formats")}</legend>
              <div className="flex flex-wrap gap-x-4 gap-y-1">
                {FORMATS.map((f) => (
                  <Checkbox key={f} id={`isc-f-${f}`} label={f === "JPEG" ? "JPG / JPEG" : f} checked={target.formats.includes(f)} onChange={(on) => toggleFormat(f, on)} />
                ))}
              </div>
              <p className="text-[11px] text-ink-muted">{t("None ticked = any format.")}</p>
            </fieldset>
            <Field label={msg("1 KB equals")} htmlFor="isc-base" hint={msg("Most upload forms and Windows count 1 KB as 1024 bytes; some sites use 1000.")}>
              <Select<"1024" | "1000"> id="isc-base" value={String(target.base) as "1024" | "1000"} onChange={(v) => set("base", Number(v) as KbBase)} options={[{ value: "1024", label: msg("1024 bytes") }, { value: "1000", label: msg("1000 bytes") }]} />
            </Field>
          </div>
        </>
      }
    >
      {error && <Notice tone="error">{error}</Notice>}
      {items.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          {active && (
            <span className={`rounded-full border-2 border-ink px-3 py-1 text-xs font-bold ${passed === items.length ? "bg-mint" : "bg-coral-soft"}`}>
              {items.length === 1 ? t("{passed} of 1 image passes", { passed }) : t("{passed} of {count} images pass", { passed, count: items.length })}
            </span>
          )}
          <CopyButton text={report} label={msg("Copy report")} />
          <SecondaryButton onClick={clear}>
            <Trash2 size={13} /> {t("Clear all")}
          </SecondaryButton>
        </div>
      )}
      <Panel title={items.length === 0 ? msg("Results") : items.length === 1 ? t("1 image") : t("{count} images", { count: items.length })} bodyClassName="kp-scroll max-h-[min(66vh,640px)] space-y-3 overflow-auto">
        {!items.length ? (
          <p className="py-12 text-center text-sm text-ink-muted">{t("Add one or more images to see their pixel size, file size in KB, format, aspect ratio and print size. Enter a form's limits on the left to get pass or fail for each file.")}</p>
        ) : (
          verdicts.map(({ i, v }) => {
            const ar = i.width && i.height ? aspectRatio(i.width, i.height) : null;
            const sizeIssue = v.issues.some((x) => x.field === "size");
            const dimIssue = v.issues.some((x) => x.field === "width" || x.field === "height");
            const formatIssue = v.issues.some((x) => x.field === "format");
            const mismatch = i.format && i.extFormat && i.format !== i.extFormat;
            return (
              <article key={i.id} className="rounded-lg border-2 border-ink bg-white p-3" aria-label={i.file.name}>
                <header className="flex items-start gap-2">
                  {/* eslint-disable-next-line @next/next/no-img-element -- local object URL preview */}
                  <img src={i.url} alt="" className="kp-checker h-12 w-12 shrink-0 rounded border border-ink/30 object-contain" />
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-sm font-bold text-ink">{i.file.name}</h3>
                    <p className="text-xs text-ink-soft">
                      {i.width && i.height ? `${i.width} × ${i.height} px` : i.ready ? t("Pixel size unknown") : t("Reading…")} · {sizeText(i.file.size, target.base)} · {i.format ?? t("Unknown format")}
                    </p>
                  </div>
                  {v.active && i.ready && (
                    <span className={`inline-flex shrink-0 items-center gap-1 rounded-full border-2 border-ink px-2 py-0.5 text-[11px] font-bold ${v.pass ? "bg-mint" : "bg-coral-soft"}`}>
                      {v.pass ? <Check size={12} aria-hidden="true" /> : <XCircle size={12} aria-hidden="true" />} {v.pass ? t("Pass") : t("Fail")}
                    </span>
                  )}
                  <button type="button" aria-label={t("Remove {name}", { name: i.file.name })} onClick={() => remove(i.id)} className="shrink-0 rounded-md p-1 hover:bg-coral-soft">
                    <X size={14} />
                  </button>
                </header>
                {v.active && !v.pass && i.ready && (
                  <div className="mt-2 space-y-1 rounded-md bg-coral-soft/60 p-2 text-xs text-ink">
                    <ul className="list-inside list-disc">
                      {v.issues.map((x) => (
                        <li key={x.message.message}>{errorText(x.message, t)}</li>
                      ))}
                    </ul>
                    <p className="flex flex-wrap gap-x-3 font-bold">
                      {sizeIssue && <Link href="/compress-image" className="text-violet underline">{t("Reduce the file size")}</Link>}
                      {dimIssue && <Link href="/resize-image" className="text-violet underline">{t("Resize to the right pixels")}</Link>}
                      {formatIssue && <Link href="/image-converter" className="text-violet underline">{t("Convert the format")}</Link>}
                    </p>
                  </div>
                )}
                {i.note && <p className="mt-2 text-[11px] text-ink-muted">{i.note}</p>}
                {mismatch && (
                  <p className="mt-2 text-[11px] text-ink">
                    {t("The file name ends in .{extension} but the file is really {format}. Some upload forms reject this; convert it to the format the form asks for.", { extension: i.file.name.split(".").pop() ?? "", format: i.format ?? "" })}
                  </p>
                )}
                {i.width && i.height && ar && (
                  <dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-xs sm:grid-cols-3">
                    <div>
                      <dt className="text-ink-muted">{t("Aspect ratio")}</dt>
                      <dd className="font-bold text-ink">
                        {ar.exact}
                        {ar.nearest ? ` ${t("(about {ratio})", { ratio: ar.nearest })}` : ""} · {num(ar.decimal, 3)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-ink-muted">{t("Megapixels")}</dt>
                      <dd className="font-bold text-ink">{num(megapixels(i.width, i.height), 2)} MP</dd>
                    </div>
                    <div>
                      <dt className="text-ink-muted">{t("Exact size")}</dt>
                      <dd className="font-bold text-ink">{t("{count} bytes", { count: i.file.size })}</dd>
                    </div>
                    <div>
                      <dt className="text-ink-muted">{t("DPI in file")}</dt>
                      <dd className="font-bold text-ink">{i.dpi ? `${i.dpi} dpi` : t("Not set")}</dd>
                    </div>
                    {[72, 150, 300].map((dpi) => {
                      const p = printSize(i.width!, i.height!, dpi);
                      return (
                        <div key={dpi}>
                          <dt className="text-ink-muted">{t("Print at {dpi} dpi", { dpi: String(dpi) })}</dt>
                          <dd className="font-bold text-ink">
                            {num(p.cmW, 1)} × {num(p.cmH, 1)} cm · {num(p.inW, 2)} × {num(p.inH, 2)} in
                          </dd>
                        </div>
                      );
                    })}
                  </dl>
                )}
              </article>
            );
          })
        )}
      </Panel>
    </SplitTool>
  );
}
