"use client";

import Link from "@/i18n/link";
import { useDeferredValue, useMemo, useState } from "react";
import { ShieldAlert, ShieldCheck } from "lucide-react";
import { Notice } from "@/features/tools/core/ui";
import { Chip, CopyButton, DataTable, Panel, StatGrid } from "@/features/tools/kit/ui";
import { bytes, num } from "@/features/tools/kit/format";
import { cn } from "@/lib/utils";
import { inspectSvg, type SvgReport } from "./svg-inspect";
import { SvgDrop, svgImgSrc, SvgSource, type SvgFile } from "./svg-input";

type Tab = "preview" | "report";
type Bg = "checker" | "white" | "dark";

/** Uses the browser's XML parser (inert: nothing in the document runs) to report syntax errors. */
function xmlError(markup: string): string | null {
  if (typeof DOMParser === "undefined") return null;
  const doc = new DOMParser().parseFromString(markup, "image/svg+xml");
  const err = doc.getElementsByTagName("parsererror")[0];
  if (!err) return null;
  return (err.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 240) || "The SVG isn't well-formed XML.";
}

function Report({ r, xml }: { r: SvgReport; xml: string | null }) {
  const danger = r.flags.filter((f) => f.level === "danger").length;
  const tone = { danger: "bg-coral-soft", warning: "bg-butter-soft", info: "bg-sky-soft" } as const;
  return (
    <div className="kp-scroll space-y-3 overflow-auto lg:max-h-[calc(100dvh-260px)]">
      {xml && (
        <Notice tone="error">
          <strong>Not well-formed XML.</strong> Browsers may refuse to display it. {xml}
        </Notice>
      )}
      <StatGrid
        columns={3}
        items={[
          { label: "File size", value: bytes(r.bytes), copy: false },
          { label: "Rendered size", value: r.size ? `${num(r.size.width)} × ${num(r.size.height)} px` : "Not set" },
          { label: "Aspect ratio", value: r.aspect || "—" },
          { label: "viewBox", value: r.viewBox ?? "None" },
          { label: "width / height", value: `${r.width ?? "auto"} / ${r.height ?? "auto"}` },
          { label: "Elements", value: num(r.totalElements), hint: `${r.ids} with an id`, copy: false },
        ]}
      />
      <Panel
        title={
          <span className="inline-flex items-center gap-1.5">
            {danger ? <ShieldAlert size={14} aria-hidden="true" /> : <ShieldCheck size={14} aria-hidden="true" />} Safety check
          </span>
        }
      >
        {r.flags.length === 0 ? (
          <p className="text-sm text-ink">No scripts, event handlers, external references or embedded HTML found.</p>
        ) : (
          <ul className="space-y-2">
            {r.flags.map((f) => (
              <li key={f.label} className={cn("rounded-lg border-2 border-ink px-3 py-2 text-xs text-ink", tone[f.level])}>
                <span className="mr-2 font-mono text-[10px] font-bold uppercase tracking-wider">{f.level === "danger" ? "Risk" : f.level === "warning" ? "Check" : "Note"}</span>
                <strong>{f.label}.</strong> {f.detail}
              </li>
            ))}
          </ul>
        )}
        {danger > 0 && (
          <p className="mt-2 text-xs text-ink-soft">
            The preview here is drawn as an image, so nothing ran. To strip scripts and handlers, use the{" "}
            <Link href="/svg-optimizer" className="font-bold underline">
              SVG Optimizer
            </Link>
            .
          </p>
        )}
      </Panel>
      <Panel title={`Colours · ${r.colors.length}`} actions={r.colors.length > 0 ? <CopyButton text={r.colors.map((c) => c.hex).join("\n")} label="Copy all" /> : undefined}>
        {r.colors.length === 0 ? (
          <p className="text-sm text-ink-muted">No fill, stroke or stop colours declared (the shapes default to black).</p>
        ) : (
          <ul className="flex flex-wrap gap-2">
            {r.colors.map((c) => (
              <li key={c.hex} className="flex items-center gap-1.5 rounded-lg border-2 border-ink bg-white py-0.5 pl-0.5 pr-1">
                <span className="h-6 w-6 rounded-md border-2 border-ink" style={{ background: c.hex }} aria-hidden="true" />
                <span className="font-mono text-xs text-ink">{c.hex}</span>
                <span className="font-mono text-[10px] text-ink-muted">×{c.count}</span>
                <CopyButton text={c.hex} size="icon" label={`Copy ${c.hex}`} />
              </li>
            ))}
          </ul>
        )}
      </Panel>
      {r.fonts.length > 0 && (
        <Panel title="Fonts">
          <p className="font-mono text-sm text-ink">{r.fonts.join(", ")}</p>
        </Panel>
      )}
      <DataTable caption={`Elements · ${r.elements.length} types`} columns={["Element", "Count"]} rows={r.elements.map((e) => [`<${e.tag}>`, e.count])} maxHeight="30vh" />
    </div>
  );
}

/** Safe SVG preview and inspector. `view="report"` opens on the report tab. */
export default function SvgViewer({ view = "preview" }: { view?: string }) {
  const [file, setFile] = useState<SvgFile | null>(null);
  const [tab, setTab] = useState<Tab>(view === "report" ? "report" : "preview");
  const [bg, setBg] = useState<Bg>("checker");
  const [actual, setActual] = useState(false);
  const markup = useDeferredValue(file?.markup ?? "");

  const result = useMemo(() => {
    if (!markup) return null;
    try {
      return { report: inspectSvg(markup), xml: xmlError(markup) };
    } catch (e) {
      return { error: e instanceof Error ? e.message : String(e) };
    }
  }, [markup]);

  if (!file) return <SvgDrop onFiles={(f) => setFile(f[0])} title="Drop an SVG to view" />;

  const src = svgImgSrc(markup);
  const size = result && "report" in result ? result.report?.size : null;

  return (
    <div className="grid w-full gap-4 text-left lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
      <div className="min-w-0 space-y-3">
        <SvgSource file={file} onChange={setFile} onClear={() => setFile(null)} height="h-[min(52dvh,460px)]" />
      </div>
      <div className="min-w-0 space-y-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <Chip active={tab === "preview"} onClick={() => setTab("preview")}>
            Preview
          </Chip>
          <Chip active={tab === "report"} onClick={() => setTab("report")}>
            Inspector report
          </Chip>
        </div>
        {result && "error" in result ? (
          <Notice tone="error">{result.error}</Notice>
        ) : tab === "preview" ? (
          <Panel
            title={size ? `${num(size.width)} × ${num(size.height)} px` : "Preview"}
            bodyClassName="p-0"
            actions={
              <span className="flex flex-wrap gap-1">
                {(["checker", "white", "dark"] as Bg[]).map((b) => (
                  <Chip key={b} active={bg === b} onClick={() => setBg(b)}>
                    {b === "checker" ? "Grid" : b === "white" ? "Light" : "Dark"}
                  </Chip>
                ))}
                <Chip active={actual} onClick={() => setActual((a) => !a)}>
                  1:1
                </Chip>
              </span>
            }
          >
            <div
              className={cn(
                "kp-scroll flex h-[min(52dvh,460px)] overflow-auto p-4",
                actual ? "items-start justify-start" : "items-center justify-center",
                bg === "checker" ? "kp-checker" : bg === "white" ? "bg-white" : "bg-ink"
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- local data URL; <img> keeps untrusted SVG inert */}
              <img
                src={src}
                alt={result?.report?.title ?? "SVG preview"}
                className={actual ? "max-w-none" : "h-full w-full object-contain"}
                style={actual && size ? { width: size.width, height: size.height } : undefined}
              />
            </div>
          </Panel>
        ) : result?.report ? (
          <Report r={result.report} xml={result.xml} />
        ) : null}
        <p className="text-[11px] text-ink-muted">Shown as an image, so scripts, event handlers and external files in the SVG never run or load.</p>
      </div>
    </div>
  );
}
