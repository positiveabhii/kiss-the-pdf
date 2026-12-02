"use client";

import { useEffect, useRef, useState } from "react";
import { FileUp, X } from "lucide-react";
import { Checkbox, Field, Notice, RangeInput } from "@/features/tools/core/ui";
import { CopyButton, DownloadButton, Panel, ResultHero } from "@/features/tools/kit/ui";
import { bytes, num } from "@/features/tools/kit/format";
import { cn } from "@/lib/utils";
import { SplitTool } from "./design-ui";
import { SvgDrop, svgImgSrc, type SvgFile } from "./svg-input";
import { DEFAULT_OPTIONS, savings, svgoConfig, type OptimizeOptions } from "./svg-optimize";

type Result = { name: string; before: number; after: number; data?: string; error?: string };

const size = (s: string) => new TextEncoder().encode(s).length;
const minName = (n: string) => n.replace(/\.svg$/i, "") + ".min.svg";

const TOGGLES: { key: keyof OptimizeOptions; label: string }[] = [
  { key: "multipass", label: "Multipass (repeat until no gain)" },
  { key: "removeScripts", label: "Remove scripts and event handlers" },
  { key: "shapesToPaths", label: "Convert shapes to paths" },
  { key: "mergePaths", label: "Merge paths" },
  { key: "convertColors", label: "Shorten colours (#ffffff → #fff)" },
  { key: "inlineStyles", label: "Inline and merge <style> rules" },
  { key: "removeDimensions", label: "Remove width/height (keep viewBox)" },
  { key: "keepIds", label: "Keep ids" },
  { key: "keepDesc", label: "Keep <desc>" },
  { key: "keepComments", label: "Keep comments" },
  { key: "removeRaster", label: "Remove embedded bitmaps" },
  { key: "pretty", label: "Pretty-print output" },
];

export default function SvgOptimizer() {
  const [files, setFiles] = useState<SvgFile[]>([]);
  const [opts, setOpts] = useState<OptimizeOptions>(DEFAULT_OPTIONS);
  const [results, setResults] = useState<Result[]>([]);
  const [sel, setSel] = useState(0);
  const run = useRef(0);
  const addRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const id = ++run.current;
    if (!files.length) return;
    void import("svgo/browser").then(({ optimize }) => {
      if (id !== run.current) return;
      const config = svgoConfig(opts);
      setResults(
        files.map((f) => {
          const before = size(f.markup);
          try {
            if (!/<svg[\s>]/i.test(f.markup)) throw new Error("No <svg> element found.");
            const data = optimize(f.markup, config).data;
            return { name: f.name, before, after: size(data), data };
          } catch (e) {
            const msg = e instanceof Error ? e.message : String(e);
            return { name: f.name, before, after: before, error: `Couldn't parse this SVG: ${msg.split("\n")[0]}` };
          }
        })
      );
    });
  }, [files, opts]);

  if (!files.length) return <SvgDrop multiple title="Drop SVG files" onFiles={(f) => { setFiles(f); setSel(0); }} />;

  const cur = results[Math.min(sel, results.length - 1)];
  const ok = results.filter((r) => r.data);
  const totalBefore = ok.reduce((s, r) => s + r.before, 0);
  const totalAfter = ok.reduce((s, r) => s + r.after, 0);
  const total = savings(totalBefore, totalAfter);
  const set = <K extends keyof OptimizeOptions>(k: K, v: OptimizeOptions[K]) => setOpts((o) => ({ ...o, [k]: v }));

  const zip = async () => {
    const JSZip = (await import("jszip")).default;
    const z = new JSZip();
    const used = new Set<string>();
    for (const r of ok) {
      let n = minName(r.name);
      for (let i = 2; used.has(n); i++) n = minName(r.name).replace(/\.min\.svg$/, `-${i}.min.svg`);
      used.add(n);
      z.file(n, r.data!);
    }
    return z.generateAsync({ type: "blob" });
  };

  return (
    <SplitTool
      title="Options"
      controls={
        <>
          <Field label="Number precision" htmlFor="svgo-precision" hint="Decimal places kept. Lower is smaller; 1–2 can distort small icons.">
            <RangeInput id="svgo-precision" min={0} max={6} value={opts.precision} onChange={(v) => set("precision", v)} />
          </Field>
          <div className="grid gap-2">
            {TOGGLES.map((t) => (
              <Checkbox key={t.key} id={`svgo-${t.key}`} label={t.label} checked={opts[t.key] as boolean} onChange={(v) => set(t.key, v as never)} />
            ))}
          </div>
          <button type="button" onClick={() => setOpts(DEFAULT_OPTIONS)} className="text-xs font-bold text-ink underline">
            Reset to defaults
          </button>
        </>
      }
    >
      {ok.length > 0 && (
        <ResultHero
          label={files.length > 1 ? `Saved across ${ok.length} files` : "Saved"}
          value={`${num(total.percent, 1)}%`}
          sub={`${bytes(totalBefore)} → ${bytes(totalAfter)} (${bytes(total.bytes)} smaller)`}
          tone="bg-mint"
        />
      )}

      {files.length > 1 && (
        <Panel
          title={`${files.length} files`}
          bodyClassName="p-0"
          actions={<DownloadButton data={zip} fileName="optimized-svgs.zip" label="ZIP" />}
        >
          <ul className="kp-scroll max-h-36 divide-y divide-ink/10 overflow-auto">
            {results.map((r, i) => (
              <li key={`${r.name}-${i}`}>
                <button type="button" onClick={() => setSel(i)} className={cn("flex w-full items-center gap-2 px-3 py-1.5 text-left text-xs", i === sel ? "bg-butter-soft" : "hover:bg-cream")}>
                  <span className="min-w-0 flex-1 truncate font-semibold text-ink">{r.name}</span>
                  <span className="font-mono text-ink-muted">{r.error ? "error" : `${bytes(r.before)} → ${bytes(r.after)}`}</span>
                </button>
              </li>
            ))}
          </ul>
        </Panel>
      )}

      {!cur && <p className="text-sm text-ink-muted" aria-live="polite">Optimizing…</p>}

      {cur?.error && <Notice tone="error">{cur.error}</Notice>}

      {cur?.data && (
        <>
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: `Before · ${bytes(cur.before)}`, src: svgImgSrc(files[Math.min(sel, files.length - 1)].markup) },
              { label: `After · ${bytes(cur.after)}`, src: svgImgSrc(cur.data) },
            ].map((p) => (
              <Panel key={p.label} title={p.label} bodyClassName="p-0">
                <div className="kp-checker flex h-[clamp(120px,22dvh,220px)] items-center justify-center p-3">
                  {/* eslint-disable-next-line @next/next/no-img-element -- local data URL; <img> keeps untrusted SVG inert */}
                  <img src={p.src} alt={p.label} className="h-full w-full object-contain" />
                </div>
              </Panel>
            ))}
          </div>
          <Panel
            title={minName(cur.name)}
            bodyClassName="p-0"
            actions={
              <>
                <DownloadButton data={cur.data} fileName={minName(cur.name)} mime="image/svg+xml" />
                <CopyButton text={cur.data} />
              </>
            }
          >
            <pre className="kp-scroll max-h-[24dvh] overflow-auto whitespace-pre-wrap break-all p-3 font-mono text-[11.5px] leading-relaxed text-ink">{cur.data}</pre>
          </Panel>
        </>
      )}

      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => addRef.current?.click()} className="inline-flex items-center gap-1.5 rounded-lg border-2 border-ink bg-white px-2.5 py-1 text-xs font-bold text-ink">
          <FileUp size={13} /> Add files
        </button>
        <button type="button" onClick={() => { setFiles([]); setResults([]); }} className="inline-flex items-center gap-1.5 rounded-lg border-2 border-ink bg-white px-2.5 py-1 text-xs font-bold text-ink">
          <X size={13} /> Start over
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
