"use client";

import { useEffect, useMemo, useState } from "react";
import JsBarcode from "jsbarcode";
import { Checkbox, ColorInput, Field, Notice, RangeInput, Select, TextArea, TextInput } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { DownloadButton, Panel } from "@/features/tools/kit/ui";
import { TemplateGallery } from "@/features/tools/kit/templates/TemplateGallery";
import { cn } from "@/lib/utils";
import { FORMATS, validateBarcode, type BarcodeFormat, type Validation } from "./barcode-core";
import { FIELD_ORDER, fittedBarHeight, LABEL_TEMPLATES, labelSvg, mergeFields, newInfo, parseBarcodeSvg, type LabelField, type LabelTemplate } from "./barcode-labels";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

type Opts = { width: number; height: number; displayValue: boolean; fontSize: number; margin: number; lineColor: string; background: string };

function renderSvg(value: string, format: BarcodeFormat, o: Opts): string {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  JsBarcode(svg, value, { format, ...o, font: "Arial, Helvetica, sans-serif", textMargin: 4 });
  svg.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  return new XMLSerializer().serializeToString(svg);
}

function renderPng(value: string, format: BarcodeFormat, o: Opts, scale = 3): Promise<Blob> {
  const canvas = document.createElement("canvas");
  JsBarcode(canvas, value, { format, ...o, width: o.width * scale, height: o.height * scale, fontSize: o.fontSize * scale, margin: o.margin * scale, textMargin: 4 * scale, font: "Arial, Helvetica, sans-serif" });
  return new Promise((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error(msg("Couldn't create the PNG.")))), "image/png"));
}

/** Rasterises an SVG string at `width` px (labels print at 600 dpi). */
async function svgToPng(svg: string, width: number, height: number): Promise<Blob> {
  const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(img, 0, 0, width, height);
    return await new Promise((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error(msg("Couldn't create the PNG.")))), "image/png"));
  } finally {
    URL.revokeObjectURL(url);
  }
}

type Fields = Partial<Record<LabelField, string>>;

/** The label SVG for one value: the barcode is redrawn with a bar height that fills the label's barcode box. */
function labelFor(value: string, format: BarcodeFormat, o: Opts, tpl: LabelTemplate, fields: Fields): { svg: string; moduleMm: number } {
  const first = parseBarcodeSvg(renderSvg(value, format, o));
  const info = newInfo();
  labelSvg(tpl, fields, null, info);
  const art = first ? parseBarcodeSvg(renderSvg(value, format, { ...o, height: fittedBarHeight(info, first, o.height) })) : null;
  const svg = labelSvg(tpl, fields, art, info);
  return { svg, moduleMm: art ? (info.barcodeW / art.w) * o.width : 0 };
}

const sampleFields = (t: LabelTemplate): Fields => Object.fromEntries(FIELD_ORDER.map((f) => [f, t.fields[f]?.sample ?? ""]));

const DPI = 600;
const px = (mm: number) => Math.round((mm / 25.4) * DPI);
const labelPng = (tpl: LabelTemplate, svg: string) => svgToPng(svg, px(tpl.w), px(tpl.h));

function trySvg(value: string, format: BarcodeFormat, o: Opts): string {
  try {
    return renderSvg(value, format, o);
  } catch {
    return "";
  }
}

const safeName = (s: string) => s.replace(/[^\w.-]+/g, "_").slice(0, 60) || "barcode";

/** Barcode generator: Code 128, EAN-13, EAN-8, UPC-A, UPC-E, Code 39, ITF-14, MSI and Codabar, with check digits and bulk export. */
export default function BarcodeGenerator({ format: initialFormat = "CODE128" }: { format?: string }) {
  const t = useT();
  const [format, setFormat] = useState<BarcodeFormat>(FORMATS.some((f) => f.id === initialFormat) ? (initialFormat as BarcodeFormat) : "CODE128");
  const [mode, setMode] = useState<"single" | "bulk">("single");
  const [value, setValue] = useState(() => FORMATS.find((f) => f.id === format)!.sample);
  const [bulk, setBulk] = useState("");
  const [o, setO] = useState<Opts>({ width: 2, height: 90, displayValue: true, fontSize: 18, margin: 10, lineColor: "#000000", background: "#ffffff" });
  const set = <K extends keyof Opts>(k: K, v: Opts[K]) => setO((p) => ({ ...p, [k]: v }));
  const fmt = FORMATS.find((f) => f.id === format)!;
  const [labelId, setLabelId] = useState<string | null>(null);
  const [fields, setFields] = useState<Partial<Record<LabelField, string>>>({});
  const label = LABEL_TEMPLATES.find((tpl) => tpl.id === labelId) ?? null;
  const pickLabel = (tpl: LabelTemplate) => {
    setLabelId(tpl.id);
    setFields((v) => mergeFields(tpl, v));
  };

  const chooseFormat = (f: BarcodeFormat) => {
    setFormat(f);
    setValue(FORMATS.find((x) => x.id === f)!.sample);
  };

  const single: Validation = useMemo(() => validateBarcode(format, value), [format, value]);
  const rows = useMemo(
    () =>
      bulk
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean)
        .slice(0, 500)
        .map((l) => ({ input: l, v: validateBarcode(format, l) })),
    [bulk, format]
  );

  const [svg, setSvg] = useState("");
  const [renderError, setRenderError] = useState<string | null>(null);
  useEffect(() => {
    if (mode !== "single" || !single.ok) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- clearing the preview for invalid input
      setSvg("");
      return;
    }
    try {
      setSvg(renderSvg(single.value, format, o));
      setRenderError(null);
    } catch (e) {
      setSvg("");
      setRenderError(e instanceof Error ? e.message : String(e));
    }
  }, [single, format, o, mode]);

  const okRows = rows.filter((r) => r.v.ok) as { input: string; v: { ok: true; value: string } }[];
  const zip = async (kind: "png" | "svg") => {
    const { default: JSZip } = await import("jszip");
    const z = new JSZip();
    const used = new Map<string, number>();
    for (const r of okRows) {
      const base = safeName(r.v.value);
      const n = used.get(base) ?? 0;
      used.set(base, n + 1);
      const name = `${base}${n ? `-${n + 1}` : ""}.${kind}`;
      if (label) {
        const ls = labelFor(r.v.value, format, o, label, fields).svg;
        z.file(name, kind === "svg" ? ls : await labelPng(label, ls));
      } else z.file(name, kind === "svg" ? renderSvg(r.v.value, format, o) : await renderPng(r.v.value, format, o));
    }
    return z.generateAsync({ type: "blob" });
  };

  // Labels and thumbnails need the DOM (jsbarcode draws into an element), so they are built after render.
  const [labelOut, setLabelOut] = useState({ svg: "", moduleMm: 0 });
  const [thumbs, setThumbs] = useState<Map<string, string>>(new Map());
  const thumbValue = single.ok ? single.value : FORMATS.find((f) => f.id === format)!.sample;
  useEffect(() => {
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- derived from jsbarcode, which needs the DOM
      setLabelOut(label && svg && single.ok ? labelFor(single.value, format, o, label, fields) : { svg: "", moduleMm: 0 });
    } catch {
      setLabelOut({ svg: "", moduleMm: 0 });
    }
  }, [label, svg, single, format, o, fields]);
  useEffect(() => {
    const map = new Map<string, string>();
    try {
      const v = validateBarcode(format, thumbValue);
      for (const tpl of LABEL_TEMPLATES) map.set(tpl.id, v.ok ? labelFor(v.value, format, o, tpl, sampleFields(tpl)).svg : labelSvg(tpl, sampleFields(tpl), null));
    } catch {
      /* invalid value: keep the old thumbnails */
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- derived from jsbarcode, which needs the DOM
    if (map.size) setThumbs(map);
  }, [format, thumbValue, o]);
  const shownSvg = label ? (svg ? labelOut.svg : "") : svg;
  const fileBase = `${safeName(single.ok ? single.value : "barcode")}${label ? `-${label.id}` : ""}`;

  return (
    <div className="grid w-full gap-4 text-left lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      <div className="kp-scroll min-w-0 space-y-4 rounded-xl border-2 border-ink bg-white p-4 shadow-chunky-sm lg:max-h-[calc(100dvh-170px)] lg:overflow-auto">
        <Field label={msg("Barcode type")} htmlFor="bc-format" hint={fmt.hint}>
          <Select id="bc-format" value={format} onChange={chooseFormat} options={FORMATS.map((f) => ({ value: f.id, label: f.label }))} />
        </Field>
        <SegmentedControl
          size="sm"
          value={mode}
          onChange={setMode}
          options={[
            { value: "single", label: msg("One barcode") },
            { value: "bulk", label: msg("Bulk (one per line)") },
          ]}
        />
        {mode === "single" ? (
          <Field label={msg("Value")} htmlFor="bc-value">
            <TextInput id="bc-value" value={value} onChange={(e) => setValue(e.target.value)} className="font-mono" spellCheck={false} />
          </Field>
        ) : (
          <Field label={t("Values · {count}", { count: rows.length })} htmlFor="bc-bulk" hint={msg("Up to 500 values, one per line. Invalid lines are listed and skipped.")}>
            <TextArea id="bc-bulk" rows={7} value={bulk} onChange={(e) => setBulk(e.target.value)} placeholder={`${fmt.sample}\n…`} className="kp-scroll font-mono text-[13px]" />
          </Field>
        )}
        <div className="grid grid-cols-2 gap-3 border-t-2 border-ink/10 pt-3">
          <Field label={msg("Bar width")} htmlFor="bc-w">
            <RangeInput id="bc-w" min={1} max={5} value={o.width} onChange={(v) => set("width", v)} format={(v) => `${v}px`} />
          </Field>
          <Field label={msg("Height")} htmlFor="bc-h">
            <RangeInput id="bc-h" min={30} max={200} value={o.height} onChange={(v) => set("height", v)} format={(v) => `${v}px`} />
          </Field>
          <Field label={msg("Margin")} htmlFor="bc-m">
            <RangeInput id="bc-m" min={0} max={40} value={o.margin} onChange={(v) => set("margin", v)} />
          </Field>
          <Field label={msg("Text size")} htmlFor="bc-fs">
            <RangeInput id="bc-fs" min={10} max={32} value={o.fontSize} onChange={(v) => set("fontSize", v)} />
          </Field>
          <Field label={msg("Bars")} htmlFor="bc-fg">
            <ColorInput id="bc-fg" value={o.lineColor} onChange={(v) => set("lineColor", v)} />
          </Field>
          <Field label={msg("Background")} htmlFor="bc-bg">
            <ColorInput id="bc-bg" value={o.background} onChange={(v) => set("background", v)} />
          </Field>
        </div>
        <Checkbox id="bc-text" label={msg("Show the number under the bars")} checked={o.displayValue} onChange={(v) => set("displayValue", v)} />
        <div className="space-y-3 border-t-2 border-ink/10 pt-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setLabelId(null)}
              aria-pressed={!label}
              className={cn("rounded-full border-2 border-ink px-3 py-1 text-[11px] font-bold", !label ? "bg-ink text-white" : "bg-white text-ink hover:bg-butter-soft")}
            >
              {t("Barcode only")}
            </button>
            <span className="text-[11px] text-ink-muted">{t("or put it on a printable label:")}</span>
          </div>
          <TemplateGallery
            title={msg("Label layouts")}
            templates={LABEL_TEMPLATES}
            selectedId={labelId ?? undefined}
            onSelect={pickLabel}
            columns="grid-cols-2 sm:grid-cols-3"
            previewClassName="aspect-[4/3] p-1.5"
            renderPreview={(tpl) => <div className="flex h-full w-full items-center justify-center [&>svg]:h-full [&>svg]:w-full" aria-hidden="true" dangerouslySetInnerHTML={{ __html: thumbs.get(tpl.id) ?? "" }} />}
          />
          {label && (
            <div className="grid gap-3 sm:grid-cols-2">
              {FIELD_ORDER.filter((f) => label.fields[f]).map((f) => {
                const spec = label.fields[f]!;
                return (
                  <div key={f} className={cn(spec.multiline && "sm:col-span-2")}>
                    <Field label={spec.label} htmlFor={`bc-l-${f}`}>
                      {spec.multiline ? (
                        <TextArea id={`bc-l-${f}`} rows={3} value={fields[f] ?? ""} onChange={(e) => setFields((v) => ({ ...v, [f]: e.target.value }))} />
                      ) : (
                        <TextInput id={`bc-l-${f}`} value={fields[f] ?? ""} maxLength={60} onChange={(e) => setFields((v) => ({ ...v, [f]: e.target.value }))} />
                      )}
                    </Field>
                  </div>
                );
              })}
              <p className="text-[11px] text-ink-muted sm:col-span-2">
                {t("{width} × {height} mm. PNG exports at 600 dpi ({pxWidth} × {pxHeight} px); SVG keeps the exact size for label printers.", { width: String(label.w), height: String(label.h), pxWidth: String(px(label.w)), pxHeight: String(px(label.h)) })}
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="min-w-0 space-y-3">
        {mode === "single" ? (
          <>
            <Panel title={label ? `${label.name} · ${fmt.label}` : t("{format} preview", { format: fmt.label })}>
              <div className="kp-scroll flex min-h-[180px] items-center justify-center overflow-auto rounded-lg bg-cream p-4">
                {shownSvg ? (
                  <div
                    className={cn("max-w-full", label ? "w-full [&>svg]:mx-auto [&>svg]:block [&>svg]:h-auto [&>svg]:max-h-[min(440px,50dvh)] [&>svg]:w-full [&>svg]:drop-shadow-[3px_3px_0_var(--color-ink)]" : "[&>svg]:h-auto [&>svg]:max-w-full")}
                    dangerouslySetInnerHTML={{ __html: shownSvg }}
                    role="img"
                    aria-label={label ? t("{label} with {format} barcode for {value}", { label: label.name, format: fmt.label, value: single.ok ? single.value : "" }) : t("{format} barcode for {value}", { format: fmt.label, value: single.ok ? single.value : "" })}
                  />
                ) : (
                  <p className="text-sm text-ink-muted">{t("Enter a valid value to see the barcode.")}</p>
                )}
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <DownloadButton
                  primary
                  data={() => (label ? labelPng(label, labelOut.svg) : renderPng((single as { value: string }).value, format, o))}
                  fileName={`${fileBase}.png`}
                  label="PNG"
                  className={!svg ? "pointer-events-none opacity-40" : ""}
                />
                <DownloadButton primary data={() => shownSvg} fileName={`${fileBase}.svg`} mime="image/svg+xml" label="SVG" className={`bg-white !text-ink ${!svg ? "pointer-events-none opacity-40" : ""}`} />
              </div>
            </Panel>
            {!single.ok && <Notice tone="warning">{t(single.error)}</Notice>}
            {label && labelOut.moduleMm > 0 && labelOut.moduleMm < 0.17 && (
              <Notice tone="warning">
                {t("The narrowest bar on this label is {size} mm, below the 0.17 mm most scanners need. Shorten the value, raise the bar width, or pick a larger label.", { size: labelOut.moduleMm.toFixed(2) })}
              </Notice>
            )}
            {single.ok && single.note && <Notice>{t(single.note)}</Notice>}
            {renderError && <Notice tone="error">{renderError}</Notice>}
          </>
        ) : (
          <Panel
            title={t("{valid} valid of {total}", { valid: okRows.length, total: rows.length })}
            actions={
              okRows.length ? (
                <>
                  <DownloadButton data={() => zip("png")} fileName={`barcodes-${format.toLowerCase()}-png.zip`} label={msg("ZIP of PNG")} />
                  <DownloadButton data={() => zip("svg")} fileName={`barcodes-${format.toLowerCase()}-svg.zip`} label={msg("ZIP of SVG")} />
                </>
              ) : undefined
            }
          >
            <div className="kp-scroll grid max-h-[calc(100dvh-260px)] gap-2 overflow-auto sm:grid-cols-2">
              {rows.length === 0 && <p className="text-sm text-ink-muted">{t("Paste values on the left, one per line.")}</p>}
              {rows.slice(0, 60).map((r, i) => (
                <div key={i} className="flex min-h-20 flex-col items-center justify-center rounded-lg border-2 border-ink/20 bg-white p-2">
                  {r.v.ok ? (
                    <div className="max-w-full [&>svg]:h-auto [&>svg]:max-w-full" dangerouslySetInnerHTML={{ __html: trySvg(r.v.value, format, { ...o, height: 50 }) }} />
                  ) : (
                    <p className="text-center text-xs text-coral">
                      <span className="font-mono font-bold">{r.input}</span>: {t(r.v.error)}
                    </p>
                  )}
                </div>
              ))}
            </div>
            {rows.length > 60 && <p className="mt-2 text-xs text-ink-muted">{t("Showing the first 60. The ZIP includes all {count} valid barcodes.", { count: okRows.length })}</p>}
            {label && <p className="mt-2 text-xs text-ink-muted">{t("ZIP downloads put every barcode on the {name} layout with the label text you set.", { name: label.name })}</p>}
          </Panel>
        )}
        <p className="text-[11px] text-ink-muted">{t("Retail barcodes (EAN/UPC) only scan in shops if the number is registered to your company with GS1. For your own stock, events or libraries, Code 128 is the usual choice.")}</p>
      </div>
    </div>
  );
}
