"use client";

import { useMemo, useState } from "react";
import { AreaChart, BarChart3, ChartScatter, Image as ImageIcon, LayoutTemplate, LineChart, PieChart, Table2 } from "lucide-react";
import { Checkbox, Field, Notice, TextInput } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { num } from "@/features/tools/kit/format";
import { CopyButton, DownloadButton, Panel } from "@/features/tools/kit/ui";
import { cn } from "@/lib/utils";
import { inferTableTypes, swapExt, type Table } from "./csv-core";
import { CsvFileBar, CsvOpen, useCsvSource, type CsvSourceState } from "./CsvSource";
import { AiAssist } from "../../ai-kit/AiAssist";
import { suggestChartAction, type ChartSuggestion } from "./csv-ai";
import { buildModel, PALETTE, renderSvg, short, type Agg, type ChartModel, type ChartSpec, type ChartTheme, type ChartType, type SortMode } from "./chart";
import { CHART_TEMPLATES, sampleModel, type ChartTemplate } from "./chart-templates";
import { TemplateGallery } from "@/features/tools/kit/templates/TemplateGallery";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const TYPES: { value: ChartType; label: string; icon: React.ReactNode }[] = [
  { value: "bar", label: msg("Bar"), icon: <BarChart3 size={16} /> },
  { value: "line", label: msg("Line"), icon: <LineChart size={16} /> },
  { value: "area", label: msg("Area"), icon: <AreaChart size={16} /> },
  { value: "scatter", label: msg("Scatter"), icon: <ChartScatter size={16} /> },
  { value: "pie", label: msg("Pie"), icon: <PieChart size={16} /> },
  { value: "histogram", label: msg("Histogram"), icon: <BarChart3 size={16} className="rotate-0" /> },
];

const SIZES = { wide: [960, 540], square: [720, 720], slide: [1280, 720], small: [640, 400] } as const;

const sel = "w-full rounded-lg border-2 border-ink bg-white px-2 py-1.5 text-sm text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-violet";

/** Chart builder for CSV columns, rendering clean standalone SVG. */
export default function CsvChartMaker({ chart = "bar" }: { chart?: string }) {
  const src = useCsvSource();
  if (!src.data) return <CsvOpen src={src} title={msg("Drop a CSV file to chart it")} hint={msg("Pick a chart type and columns; the chart is drawn in your browser and downloads as SVG or PNG.")} />;
  return <Maker key={`${src.data.fileName}-${src.data.size}-${src.data.delimiter}-${src.data.encoding}-${src.opts.header}`} src={src} initialType={(TYPES.some((x) => x.value === chart) ? chart : "bar") as ChartType} />;
}

function pickDefaults(table: Table) {
  const types = inferTableTypes(table, 3000);
  const numeric = types.map((t, i) => (t === "integer" || t === "number" ? i : -1)).filter((i) => i >= 0);
  const uniq = (c: number) => new Set(table.rows.slice(0, 5000).map((r) => r[c])).size;
  const sample = Math.min(table.rows.length, 5000);
  const notId = numeric.filter((c) => uniq(c) < sample || sample < 3);
  const cats = types.map((t, i) => (t === "string" || t === "boolean" ? i : -1)).filter((i) => i >= 0);
  const goodCat = cats.find((c) => {
    const u = uniq(c);
    return u >= 2 && u <= 30;
  });
  const dateCol = types.findIndex((t) => t === "date");
  const x = goodCat ?? cats[0] ?? (dateCol >= 0 ? dateCol : 0);
  const y = notId[notId.length - 1] ?? numeric[numeric.length - 1];
  return { types, numeric, x, y, dateCol };
}

function Maker({ src, initialType }: { src: CsvSourceState; initialType: ChartType }) {
  const t = useT();
  const data = src.data!;
  const table: Table = useMemo(() => ({ headers: data.headers, rows: data.rows }), [data]);
  const d = useMemo(() => pickDefaults(table), [table]);
  const [type, setType] = useState<ChartType>(initialType);
  const [x, setX] = useState(initialType === "line" || initialType === "area" ? (d.dateCol >= 0 ? d.dateCol : d.x) : d.x);
  const [ys, setYs] = useState<number[]>(d.y !== undefined ? [d.y] : []);
  const [agg, setAgg] = useState<Agg>(d.y !== undefined ? "sum" : "count");
  const [sort, setSort] = useState<SortMode>("original");
  const [top, setTop] = useState(initialType === "pie" ? 8 : 0);
  const [bins, setBins] = useState(20);
  const [title, setTitle] = useState("");
  const [xLabel, setXLabel] = useState("");
  const [yLabel, setYLabel] = useState("");
  const [values, setValues] = useState(false);
  const [pieLabels, setPieLabels] = useState(true);
  const [grid, setGrid] = useState(true);
  const [horizontal, setHorizontal] = useState(false);
  const [size, setSize] = useState<keyof typeof SIZES>("wide");
  const [view, setView] = useState<"chart" | "table" | "templates">("chart");
  const [colors, setColors] = useState<string[]>(PALETTE);
  const [theme, setTheme] = useState<Partial<ChartTheme>>({});
  const [templateId, setTemplateId] = useState<string | undefined>(undefined);
  const template = CHART_TEMPLATES.find((tpl) => tpl.id === templateId);

  const numericSet = new Set(d.numeric);
  const singleY = type === "pie" || type === "scatter" || type === "histogram";
  const usedYs = singleY ? ys.slice(0, 1) : ys;
  const specKey = JSON.stringify({ type, x, ys: usedYs, agg: type === "scatter" || type === "histogram" ? "sum" : agg, sort, top, bins });

  const { model, error } = useMemo((): { model: ChartModel | null; error: string | null } => {
    const spec = JSON.parse(specKey) as ChartSpec;
    const { type, x, ys: usedYs, agg } = spec;
    const numericSet = new Set(d.numeric);
    if (type === "scatter" && (!numericSet.has(x) || !usedYs.length)) return { model: null, error: t("A scatter plot needs a number column on X and on Y.") };
    if (type === "histogram" && !usedYs.length) return { model: null, error: t("Pick a number column to see its distribution.") };
    if (type !== "histogram" && type !== "scatter" && agg !== "count" && !usedYs.length) return { model: null, error: t("Pick at least one value column, or set Summary to Count rows.") };
    const m = buildModel(table, spec);
    if (m.kind === "series" && m.categories.length > 500 && type === "bar") return { model: null, error: t("X has {count} different values; too many bars to read. Use Top N, a column with fewer values, or a line chart.", { count: num(m.categories.length, 0) }) };
    return { model: m, error: null };
  }, [table, specKey, d, t]);

  const [W, H] = SIZES[size];
  const defaultTitle =
    type === "histogram"
      ? t("Distribution of {column}", { column: table.headers[usedYs[0]] ?? "" })
      : type === "scatter"
        ? `${table.headers[usedYs[0]] ?? ""} vs ${table.headers[x]}`
        : t("{values} by {column}", { values: agg === "count" ? t("Rows") : usedYs.map((c) => table.headers[c]).join(", "), column: table.headers[x] });
  const svg = model
    ? renderSvg(model, type, {
        width: W,
        height: H,
        title: title || defaultTitle,
        xLabel: xLabel || (type === "scatter" ? table.headers[x] : type === "histogram" ? table.headers[usedYs[0]] : ""),
        yLabel: yLabel || (type === "scatter" ? table.headers[usedYs[0]] : type === "histogram" ? t("Count") : ""),
        values: type === "pie" ? pieLabels : values,
        grid,
        horizontal,
        colors,
        theme,
      })
    : "";
  const base = swapExt(data.fileName, "chart");

  const png = async (): Promise<Blob> => {
    const img = new Image();
    const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
    try {
      await new Promise<void>((res, rej) => {
        img.onload = () => res();
        img.onerror = () => rej(new Error(msg("Could not draw the chart.")));
        img.src = url;
      });
      const c = document.createElement("canvas");
      c.width = W * 2;
      c.height = H * 2;
      const ctx = c.getContext("2d")!;
      ctx.scale(2, 2);
      ctx.drawImage(img, 0, 0, W, H);
      return await new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error(msg("PNG export failed.")))), "image/png"));
    } finally {
      URL.revokeObjectURL(url);
    }
  };

  const applySuggestion = (s: ChartSuggestion) => {
    setType(s.type);
    setX(s.x);
    setYs(s.ys);
    setAgg(s.agg);
    setSort(s.sort);
    setTop(s.top);
    setTitle(s.title);
    setView("chart");
  };

  const chooseType = (next: ChartType) => {
    setType(next);
    if (next === "pie" && !top) setTop(8);
    if (type === "pie" && next !== "pie") setTop(0);
    if ((next === "line" || next === "area") && d.dateCol >= 0 && !numericSet.has(x) && type !== "line" && type !== "area") setX(d.dateCol);
    if (next === "scatter" && !numericSet.has(x) && d.numeric.length) setX(d.numeric.find((c) => c !== ys[0]) ?? d.numeric[0]);
    if ((next === "scatter" || next === "histogram") && !ys.length && d.numeric.length) setYs([d.y ?? d.numeric[0]]);
  };

  /** Restyles the chart; the CSV, columns, summary and titles stay as they are. */
  const applyTemplate = (tpl: ChartTemplate) => {
    chooseType(tpl.type);
    setColors(tpl.colors);
    setTheme(tpl.theme);
    if (tpl.type === "pie") setPieLabels(tpl.values);
    else setValues(tpl.values);
    setGrid(tpl.grid);
    setHorizontal(!!tpl.horizontal);
    if (tpl.sort) setSort(tpl.sort);
    if (tpl.top !== undefined) setTop(tpl.top);
    else if (tpl.type !== "pie") setTop(0);
    if (tpl.size) setSize(tpl.size);
    setTemplateId(tpl.id);
    setView("chart");
  };

  const colOptions = table.headers.map((h, i) => (
    <option key={i} value={i}>
      {h}
      {numericSet.has(i) ? ` ${t("(number)")}` : ""}
    </option>
  ));

  return (
    <div className="w-full space-y-2.5 text-left">
      <CsvFileBar src={src}>
        <AiAssist title={msg("AI: suggest a chart")} actions={[suggestChartAction(table, d.numeric, applySuggestion, t)]} />
      </CsvFileBar>
      <div className="grid gap-3 lg:grid-cols-[290px_minmax(0,1fr)]">
        <div className="kp-scroll space-y-3 overflow-auto rounded-xl border-2 border-ink bg-white p-3 shadow-chunky-sm lg:max-h-[clamp(360px,calc(100dvh-250px),1000px)]">
          <button
            type="button"
            onClick={() => setView(view === "templates" ? "chart" : "templates")}
            aria-pressed={view === "templates"}
            className="flex w-full items-center gap-2 rounded-lg border-2 border-ink bg-violet px-2.5 py-1.5 text-left text-xs font-bold text-white shadow-chunky-sm hover:brightness-110"
          >
            <LayoutTemplate size={14} aria-hidden="true" className="shrink-0" />
            <span className="min-w-0 flex-1 truncate">{template ? t("Style: {name}", { name: t(template.name) }) : t("Style templates · {count}", { count: CHART_TEMPLATES.length })}</span>
            <span className="shrink-0 text-[11px] font-semibold opacity-90">{view === "templates" ? t("Close") : t("Browse")}</span>
          </button>
          <fieldset>
            <legend className="mb-1.5 font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ink-soft">{t("Chart type")}</legend>
            <div className="grid grid-cols-3 gap-1.5">
              {TYPES.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  aria-pressed={type === item.value}
                  onClick={() => chooseType(item.value)}
                  className={cn("flex flex-col items-center gap-0.5 rounded-lg border-2 border-ink px-1 py-1.5 text-[11px] font-bold", type === item.value ? "bg-ink text-white" : "bg-white text-ink hover:bg-butter-soft")}
                >
                  {item.icon}
                  {t(item.label)}
                </button>
              ))}
            </div>
          </fieldset>

          {type !== "histogram" && (
            <Field label={type === "scatter" ? msg("X (number)") : type === "pie" ? msg("Slices (category)") : msg("X axis (category or date)")} htmlFor="ch-x">
              <select id="ch-x" className={sel} value={x} onChange={(e) => setX(Number(e.target.value))}>
                {colOptions}
              </select>
            </Field>
          )}

          {singleY ? (
            <Field label={type === "scatter" ? msg("Y (number)") : type === "histogram" ? msg("Number column") : msg("Value")} htmlFor="ch-y">
              <select id="ch-y" className={sel} value={usedYs[0] ?? ""} onChange={(e) => setYs([Number(e.target.value)])}>
                {!usedYs.length && <option value="">{t("Choose…")}</option>}
                {table.headers.map((h, i) => (numericSet.has(i) ? <option key={i} value={i}>{h}</option> : null))}
              </select>
            </Field>
          ) : (
            agg !== "count" && (
              <fieldset>
                <legend className="mb-1 font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ink-soft">{t("Values (up to 8)")}</legend>
                <div className="kp-scroll max-h-[120px] space-y-0.5 overflow-auto rounded-lg border-2 border-ink p-1.5">
                  {d.numeric.length === 0 && <p className="text-xs text-ink-muted">{t("No number columns found. Set Summary to Count rows.")}</p>}
                  {d.numeric.map((c) => (
                    <label key={c} className="flex cursor-pointer items-center gap-2 rounded px-1 text-xs text-ink hover:bg-cream">
                      <input
                        type="checkbox"
                        className="accent-violet"
                        checked={ys.includes(c)}
                        disabled={!ys.includes(c) && ys.length >= 8}
                        onChange={(e) => setYs(e.target.checked ? [...ys, c] : ys.filter((v) => v !== c))}
                      />
                      {ys.includes(c) && <span className="h-2.5 w-2.5 shrink-0 rounded-sm" style={{ background: colors[ys.indexOf(c) % colors.length] }} aria-hidden="true" />}
                      <span className="truncate">{table.headers[c]}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            )
          )}

          {type !== "scatter" && type !== "histogram" && (
            <div className="grid grid-cols-2 gap-2">
              <Field label={msg("Summary")} htmlFor="ch-agg">
                <select id="ch-agg" className={sel} value={agg} onChange={(e) => setAgg(e.target.value as Agg)}>
                  <option value="sum">{t("Sum")}</option>
                  <option value="avg">{t("Average")}</option>
                  <option value="count">{t("Count rows")}</option>
                  <option value="min">{t("Min")}</option>
                  <option value="max">{t("Max")}</option>
                </select>
              </Field>
              <Field label={msg("Sort")} htmlFor="ch-sort">
                <select id="ch-sort" className={sel} value={sort} onChange={(e) => setSort(e.target.value as SortMode)}>
                  <option value="original">{t("File order")}</option>
                  <option value="x">{t("By X (A→Z, dates)")}</option>
                  <option value="value-desc">{t("Largest first")}</option>
                  <option value="value-asc">{t("Smallest first")}</option>
                </select>
              </Field>
              <Field label={type === "pie" ? msg("Slices") : msg("Show")} htmlFor="ch-top">
                <select id="ch-top" className={sel} value={top} onChange={(e) => setTop(Number(e.target.value))}>
                  {type !== "pie" && <option value={0}>{t("All")}</option>}
                  {[5, 8, 10, 15, 20, 30, 50].map((n) => (
                    <option key={n} value={n}>
                      {type === "pie" ? t("{count} + Other", { count: n }) : t("First {count}", { count: n })}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
          )}
          {type === "histogram" && (
            <Field label={msg("Bins")} htmlFor="ch-bins">
              <input id="ch-bins" type="number" min={2} max={100} value={bins} onChange={(e) => setBins(Math.max(2, Math.min(100, Number(e.target.value) || 20)))} className={`${sel} w-24 font-mono`} />
            </Field>
          )}

          <Field label={msg("Title")} htmlFor="ch-title">
            <TextInput id="ch-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder={defaultTitle} />
          </Field>
          <div className="grid grid-cols-2 gap-2">
            <Field label={msg("X label")} htmlFor="ch-xl">
              <TextInput id="ch-xl" value={xLabel} onChange={(e) => setXLabel(e.target.value)} />
            </Field>
            <Field label={msg("Y label")} htmlFor="ch-yl">
              <TextInput id="ch-yl" value={yLabel} onChange={(e) => setYLabel(e.target.value)} />
            </Field>
          </div>
          <div className="flex flex-col gap-1.5">
            {type === "pie" ? (
              <Checkbox id="ch-pielabels" label={msg("Percent labels on slices")} checked={pieLabels} onChange={setPieLabels} />
            ) : (
              <Checkbox id="ch-values" label={msg("Value labels")} checked={values} onChange={setValues} />
            )}
            {type !== "pie" && <Checkbox id="ch-grid" label={msg("Gridlines")} checked={grid} onChange={setGrid} />}
            {type === "bar" && <Checkbox id="ch-horiz" label={msg("Horizontal bars")} checked={horizontal} onChange={setHorizontal} />}
          </div>
          <SegmentedControl
            label={msg("Size")}
            size="sm"
            value={size}
            onChange={setSize}
            options={[
              { value: "wide", label: "16:9" },
              { value: "slide", label: "HD" },
              { value: "square", label: "1:1" },
              { value: "small", label: msg("Small") },
            ]}
          />
        </div>

        <Panel
          title={`${W} × ${H}`}
          className="lg:h-[clamp(360px,calc(100dvh-250px),1000px)]"
          bodyClassName="flex min-h-0 flex-col gap-2"
          actions={
            <>
              {/* Phones get the style templates from the button above the options; the header has no room for a third tab. */}
              <div className="hidden sm:block">
                <SegmentedControl
                  size="sm"
                  value={view}
                  onChange={setView}
                  options={[
                    { value: "chart", label: msg("Chart"), icon: <ImageIcon size={12} /> },
                    { value: "table", label: msg("Table"), icon: <Table2 size={12} /> },
                    { value: "templates", label: msg("Styles"), icon: <LayoutTemplate size={12} /> },
                  ]}
                />
              </div>
              <div className="sm:hidden">
                <SegmentedControl
                  size="sm"
                  value={view === "templates" ? "chart" : view}
                  onChange={setView}
                  options={[
                    { value: "chart", label: msg("Chart"), icon: <ImageIcon size={12} /> },
                    { value: "table", label: msg("Table"), icon: <Table2 size={12} /> },
                  ]}
                />
              </div>
              <DownloadButton data={svg} fileName={`${base}.svg`} mime="image/svg+xml" label="SVG" />
              <DownloadButton data={png} fileName={`${base}.png`} label="PNG" primary className="!px-2.5 !py-1 !text-xs" />
              <CopyButton text={svg} label={msg("Copy SVG")} className="hidden sm:inline-flex" />
            </>
          }
        >
          {error && <Notice tone="warning">{t(error)}</Notice>}
          {model && model.skipped > 0 && <p className="text-[11px] text-ink-muted">{t("Cells that weren't numbers and were left out: {count}.", { count: num(model.skipped, 0) })}</p>}
          {model && view === "chart" && (
            <div className="flex min-h-0 flex-1 items-center justify-center overflow-hidden rounded-lg border border-ink/15 bg-white p-1">
              {/* The SVG is generated by renderSvg from escaped text only. */}
              <div className="h-full max-h-full w-full [&>svg]:mx-auto [&>svg]:h-full [&>svg]:max-h-full [&>svg]:w-full [&>svg]:max-w-full" style={{ aspectRatio: `${W} / ${H}`, maxHeight: "100%" }} dangerouslySetInnerHTML={{ __html: svg.replace(/ width="\d+" height="\d+"/, "") }} />
            </div>
          )}
          {model && view === "table" && <ModelTable model={model} />}
          {view === "templates" && (
            <div className="kp-scroll min-h-0 flex-1 overflow-auto pr-1">
              <TemplateGallery
                title={msg("Chart style templates")}
                templates={CHART_TEMPLATES}
                selectedId={templateId}
                onSelect={applyTemplate}
                columns="grid-cols-2 md:grid-cols-3 xl:grid-cols-4"
                previewClassName="aspect-[8/5]"
                renderPreview={(tpl) => <TemplateThumb template={tpl} />}
              />
            </div>
          )}
        </Panel>
      </div>
    </div>
  );
}

function ModelTable({ model }: { model: ChartModel }) {
  const t = useT();
  let head: string[] = [];
  let rows: string[][] = [];
  if (model.kind === "series") {
    head = [t("Category"), ...model.series.map((s) => s.name)];
    rows = model.categories.map((c, i) => [c, ...model.series.map((s) => (Number.isFinite(s.values[i]) ? short(s.values[i]) : "—"))]);
  } else if (model.kind === "hist") {
    head = [t("From"), t("To"), t("Count")];
    rows = model.bins.map((b) => [short(b.x0), short(b.x1), String(b.count)]);
  } else {
    head = [t("Row"), model.xName, model.yName];
    rows = model.points.slice(0, 1000).map((p) => [p.label, String(p.x), String(p.y)]);
  }
  return (
    <div className="kp-scroll min-h-0 flex-1 overflow-auto rounded-lg border border-ink/15">
      <table className="w-full border-collapse text-left text-[12px]">
        <thead className="sticky top-0 bg-butter-soft">
          <tr>
            {head.map((h) => (
              <th key={h} scope="col" className="border-b-2 border-ink px-2 py-1.5 font-display text-[11px] font-bold text-ink">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-b border-ink/10 even:bg-cream/50">
              {r.map((c, j) => (
                <td key={j} className="px-2 py-1 font-mono text-ink">
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const thumbCache = new Map<string, string>();

/** The template drawn by the real renderer on fixed sample data. */
function TemplateThumb({ template: t }: { template: ChartTemplate }) {
  let svg = thumbCache.get(t.id);
  if (!svg) {
    const model = sampleModel(t.type, t.type === "bar" && !t.horizontal && t.colors.length > 1);
    svg = renderSvg(model, t.type, { width: 400, height: 250, title: t.name, values: t.values, grid: t.grid, horizontal: t.horizontal, colors: t.colors, theme: t.theme })
      .replace(/ width="\d+" height="\d+"/, ' width="100%" height="100%"')
      .replace(/ role="img"[^>]*>/, ' aria-hidden="true">');
    thumbCache.set(t.id, svg);
  }
  return <div className="absolute inset-0 [&>svg]:block" dangerouslySetInnerHTML={{ __html: svg }} />;
}
