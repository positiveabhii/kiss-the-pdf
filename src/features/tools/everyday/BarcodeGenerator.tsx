"use client";

import { useEffect, useMemo, useState } from "react";
import JsBarcode from "jsbarcode";
import { Checkbox, ColorInput, Field, Notice, RangeInput, Select, TextArea, TextInput } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { DownloadButton, Panel } from "@/features/tools/kit/ui";
import { FORMATS, validateBarcode, type BarcodeFormat, type Validation } from "./barcode-core";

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
  return new Promise((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error("Couldn't create the PNG."))), "image/png"));
}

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
  const [format, setFormat] = useState<BarcodeFormat>(FORMATS.some((f) => f.id === initialFormat) ? (initialFormat as BarcodeFormat) : "CODE128");
  const [mode, setMode] = useState<"single" | "bulk">("single");
  const [value, setValue] = useState(() => FORMATS.find((f) => f.id === format)!.sample);
  const [bulk, setBulk] = useState("");
  const [o, setO] = useState<Opts>({ width: 2, height: 90, displayValue: true, fontSize: 18, margin: 10, lineColor: "#000000", background: "#ffffff" });
  const set = <K extends keyof Opts>(k: K, v: Opts[K]) => setO((p) => ({ ...p, [k]: v }));
  const fmt = FORMATS.find((f) => f.id === format)!;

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
      z.file(name, kind === "svg" ? renderSvg(r.v.value, format, o) : await renderPng(r.v.value, format, o));
    }
    return z.generateAsync({ type: "blob" });
  };

  return (
    <div className="grid w-full gap-4 text-left lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      <div className="kp-scroll min-w-0 space-y-4 rounded-xl border-2 border-ink bg-white p-4 shadow-chunky-sm lg:max-h-[calc(100dvh-170px)] lg:overflow-auto">
        <Field label="Barcode type" htmlFor="bc-format" hint={fmt.hint}>
          <Select id="bc-format" value={format} onChange={chooseFormat} options={FORMATS.map((f) => ({ value: f.id, label: f.label }))} />
        </Field>
        <SegmentedControl
          size="sm"
          value={mode}
          onChange={setMode}
          options={[
            { value: "single", label: "One barcode" },
            { value: "bulk", label: "Bulk (one per line)" },
          ]}
        />
        {mode === "single" ? (
          <Field label="Value" htmlFor="bc-value">
            <TextInput id="bc-value" value={value} onChange={(e) => setValue(e.target.value)} className="font-mono" spellCheck={false} />
          </Field>
        ) : (
          <Field label={`Values · ${rows.length}`} htmlFor="bc-bulk" hint="Up to 500 values, one per line. Invalid lines are listed and skipped.">
            <TextArea id="bc-bulk" rows={7} value={bulk} onChange={(e) => setBulk(e.target.value)} placeholder={`${fmt.sample}\n…`} className="kp-scroll font-mono text-[13px]" />
          </Field>
        )}
        <div className="grid grid-cols-2 gap-3 border-t-2 border-ink/10 pt-3">
          <Field label="Bar width" htmlFor="bc-w">
            <RangeInput id="bc-w" min={1} max={5} value={o.width} onChange={(v) => set("width", v)} format={(v) => `${v}px`} />
          </Field>
          <Field label="Height" htmlFor="bc-h">
            <RangeInput id="bc-h" min={30} max={200} value={o.height} onChange={(v) => set("height", v)} format={(v) => `${v}px`} />
          </Field>
          <Field label="Margin" htmlFor="bc-m">
            <RangeInput id="bc-m" min={0} max={40} value={o.margin} onChange={(v) => set("margin", v)} />
          </Field>
          <Field label="Text size" htmlFor="bc-fs">
            <RangeInput id="bc-fs" min={10} max={32} value={o.fontSize} onChange={(v) => set("fontSize", v)} />
          </Field>
          <Field label="Bars" htmlFor="bc-fg">
            <ColorInput id="bc-fg" value={o.lineColor} onChange={(v) => set("lineColor", v)} />
          </Field>
          <Field label="Background" htmlFor="bc-bg">
            <ColorInput id="bc-bg" value={o.background} onChange={(v) => set("background", v)} />
          </Field>
        </div>
        <Checkbox id="bc-text" label="Show the number under the bars" checked={o.displayValue} onChange={(v) => set("displayValue", v)} />
      </div>

      <div className="min-w-0 space-y-3">
        {mode === "single" ? (
          <>
            <Panel title={`${fmt.label} preview`}>
              <div className="kp-scroll flex min-h-[180px] items-center justify-center overflow-auto rounded-lg bg-cream p-4">
                {svg ? <div className="max-w-full [&>svg]:h-auto [&>svg]:max-w-full" dangerouslySetInnerHTML={{ __html: svg }} role="img" aria-label={`${fmt.label} barcode for ${single.ok ? single.value : ""}`} /> : <p className="text-sm text-ink-muted">Enter a valid value to see the barcode.</p>}
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <DownloadButton primary data={() => renderPng((single as { value: string }).value, format, o)} fileName={`${safeName(single.ok ? single.value : "barcode")}.png`} label="PNG" className={!svg ? "pointer-events-none opacity-40" : ""} />
                <DownloadButton primary data={() => svg} fileName={`${safeName(single.ok ? single.value : "barcode")}.svg`} mime="image/svg+xml" label="SVG" className={`bg-white !text-ink ${!svg ? "pointer-events-none opacity-40" : ""}`} />
              </div>
            </Panel>
            {!single.ok && <Notice tone="warning">{single.error}</Notice>}
            {single.ok && single.note && <Notice>{single.note}</Notice>}
            {renderError && <Notice tone="error">{renderError}</Notice>}
          </>
        ) : (
          <Panel
            title={`${okRows.length} valid of ${rows.length}`}
            actions={
              okRows.length ? (
                <>
                  <DownloadButton data={() => zip("png")} fileName={`barcodes-${format.toLowerCase()}-png.zip`} label="ZIP of PNG" />
                  <DownloadButton data={() => zip("svg")} fileName={`barcodes-${format.toLowerCase()}-svg.zip`} label="ZIP of SVG" />
                </>
              ) : undefined
            }
          >
            <div className="kp-scroll grid max-h-[calc(100dvh-260px)] gap-2 overflow-auto sm:grid-cols-2">
              {rows.length === 0 && <p className="text-sm text-ink-muted">Paste values on the left, one per line.</p>}
              {rows.slice(0, 60).map((r, i) => (
                <div key={i} className="flex min-h-20 flex-col items-center justify-center rounded-lg border-2 border-ink/20 bg-white p-2">
                  {r.v.ok ? (
                    <div className="max-w-full [&>svg]:h-auto [&>svg]:max-w-full" dangerouslySetInnerHTML={{ __html: trySvg(r.v.value, format, { ...o, height: 50 }) }} />
                  ) : (
                    <p className="text-center text-xs text-coral">
                      <span className="font-mono font-bold">{r.input}</span>: {r.v.error}
                    </p>
                  )}
                </div>
              ))}
            </div>
            {rows.length > 60 && <p className="mt-2 text-xs text-ink-muted">Showing the first 60. The ZIP includes all {okRows.length} valid barcodes.</p>}
          </Panel>
        )}
        <p className="text-[11px] text-ink-muted">Retail barcodes (EAN/UPC) only scan in shops if the number is registered to your company with GS1. For your own stock, events or libraries, Code 128 is the usual choice.</p>
      </div>
    </div>
  );
}
