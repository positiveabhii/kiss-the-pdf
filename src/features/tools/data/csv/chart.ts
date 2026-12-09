import { compareCells, isDateLike, isMissing, toNumber, type Table } from "./csv-core";
import { histogram } from "./profile";

/**
 * CSV → chart model → standalone SVG string. The SVG uses explicit colours and
 * fonts (no CSS classes) so the downloaded file looks the same anywhere.
 */

export type ChartType = "bar" | "line" | "area" | "scatter" | "pie" | "histogram";
export type Agg = "sum" | "avg" | "count" | "min" | "max";
export type SortMode = "original" | "x" | "value-desc" | "value-asc";

export type ChartSpec = {
  type: ChartType;
  x: number;
  ys: number[];
  agg: Agg;
  sort: SortMode;
  /** Keep only the first N categories after sorting (0 = all). Pie folds the rest into "Other". */
  top: number;
  bins: number;
};

/** Categorical palette, fixed order (validated: CVD-separated, ≥3:1 on white). */
export const PALETTE = ["#5b3df5", "#e8603c", "#0e9aa7", "#c48a00", "#d6408f", "#3c9a4b", "#2f7de1", "#a0522d"];

export type SeriesModel = { kind: "series"; categories: string[]; series: { name: string; values: number[] }[]; skipped: number };
export type ScatterModel = { kind: "scatter"; points: { x: number; y: number; label: string }[]; xName: string; yName: string; skipped: number };
export type HistModel = { kind: "hist"; bins: { x0: number; x1: number; count: number }[]; name: string; skipped: number };
export type ChartModel = SeriesModel | ScatterModel | HistModel;

const AGG_LABEL: Record<Agg, string> = { sum: "Sum of", avg: "Average", count: "Count", min: "Min", max: "Max" };
export function seriesName(table: Table, col: number, agg: Agg): string {
  return agg === "count" ? "Count of rows" : `${AGG_LABEL[agg]} ${table.headers[col]}`;
}

export function buildModel(table: Table, spec: ChartSpec): ChartModel {
  if (spec.type === "histogram") {
    const col = spec.ys[0] ?? spec.x;
    const vals: number[] = [];
    let skipped = 0;
    for (const r of table.rows) {
      const v = toNumber(r[col] ?? "");
      if (Number.isNaN(v)) skipped += isMissing(r[col]) ? 0 : 1;
      else vals.push(v);
    }
    vals.sort((a, b) => a - b);
    return { kind: "hist", bins: histogram(vals, Math.max(2, spec.bins || 20)), name: table.headers[col], skipped };
  }
  if (spec.type === "scatter") {
    const yc = spec.ys[0] ?? 0;
    const points: ScatterModel["points"] = [];
    let skipped = 0;
    table.rows.forEach((r, i) => {
      const x = toNumber(r[spec.x] ?? "");
      const y = toNumber(r[yc] ?? "");
      if (Number.isNaN(x) || Number.isNaN(y)) skipped++;
      else points.push({ x, y, label: `Row ${i + 1}` });
    });
    return { kind: "scatter", points, xName: table.headers[spec.x], yName: table.headers[yc], skipped };
  }

  // Group rows by X, aggregate each Y column.
  const ys = spec.agg === "count" ? [spec.ys[0] ?? spec.x] : spec.ys.length ? spec.ys : [spec.x];
  const groups = new Map<string, { sum: number[]; n: number[]; min: number[]; max: number[]; rows: number }>();
  let skipped = 0;
  for (const r of table.rows) {
    const key = (r[spec.x] ?? "").trim() || "(blank)";
    let g = groups.get(key);
    if (!g) {
      g = { sum: ys.map(() => 0), n: ys.map(() => 0), min: ys.map(() => Infinity), max: ys.map(() => -Infinity), rows: 0 };
      groups.set(key, g);
    }
    g.rows++;
    ys.forEach((c, k) => {
      const v = toNumber(r[c] ?? "");
      if (Number.isNaN(v)) {
        if (spec.agg !== "count") skipped++;
        return;
      }
      g!.sum[k] += v;
      g!.n[k]++;
      g!.min[k] = Math.min(g!.min[k], v);
      g!.max[k] = Math.max(g!.max[k], v);
    });
  }
  let cats = [...groups.keys()];
  const val = (cat: string, k: number) => {
    const g = groups.get(cat)!;
    switch (spec.agg) {
      case "count":
        return g.rows;
      case "sum":
        return g.sum[k];
      case "avg":
        return g.n[k] ? g.sum[k] / g.n[k] : NaN;
      case "min":
        return g.n[k] ? g.min[k] : NaN;
      case "max":
        return g.n[k] ? g.max[k] : NaN;
    }
  };
  const timeLike = spec.type === "line" || spec.type === "area";
  const sort: SortMode = spec.sort === "original" && timeLike && cats.every((c) => isDateLike(c) || /^\d{4}[-/]\d{1,2}$/.test(c) || !Number.isNaN(toNumber(c))) ? "x" : spec.sort;
  if (sort === "x") cats.sort(compareCells);
  else if (sort === "value-desc") cats.sort((a, b) => (val(b, 0) || 0) - (val(a, 0) || 0));
  else if (sort === "value-asc") cats.sort((a, b) => (val(a, 0) || 0) - (val(b, 0) || 0));

  let series = ys.map((c, k) => ({ name: seriesName(table, c, spec.agg), values: cats.map((cat) => val(cat, k)) }));
  if (spec.top > 0 && cats.length > spec.top) {
    if (spec.type === "pie") {
      const restIdx = cats.slice(spec.top).map((_, i) => i + spec.top);
      series = series.map((s) => ({ ...s, values: [...s.values.slice(0, spec.top), restIdx.reduce((t, i) => t + (s.values[i] || 0), 0)] }));
      cats = [...cats.slice(0, spec.top), `Other (${restIdx.length})`];
    } else {
      cats = cats.slice(0, spec.top);
      series = series.map((s) => ({ ...s, values: s.values.slice(0, spec.top) }));
    }
  }
  return { kind: "series", categories: cats, series, skipped };
}

// ---------------------------------------------------------------- rendering

export type RenderOptions = {
  width: number;
  height: number;
  title?: string;
  xLabel?: string;
  yLabel?: string;
  values?: boolean;
  grid?: boolean;
  horizontal?: boolean;
  colors?: string[];
  /** Visual style (colours, type, shapes). Missing keys use DEFAULT_THEME. */
  theme?: Partial<ChartTheme>;
};

/**
 * The look of a chart, kept apart from the data so a template can restyle a
 * chart without touching the person's columns. Fonts are system stacks: the
 * SVG is downloaded and must look the same without web fonts.
 */
export type ChartTheme = {
  background: string;
  /** Titles, category labels and value labels. */
  ink: string;
  /** Axis numbers and secondary text. */
  muted: string;
  grid: string;
  /** Text drawn on top of coloured slices. */
  onColor: string;
  font: string;
  titleSize: number;
  titleWeight: number;
  titleAlign: "center" | "left";
  /** SVG dash pattern for gridlines, e.g. "4 4"; empty for solid. */
  gridDash: string;
  /** Corner radius of bars, in px. */
  radius: number;
  lineWidth: number;
  /** Dots on line and area points. */
  dots: boolean;
  areaOpacity: number;
  /** Hole of a pie as a share of its radius: 0 = full pie, 0.55 = donut. */
  donut: number;
  /** A solid baseline under the plot. */
  axisLine: boolean;
};

export const FONT_STACKS = {
  sans: "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
  serif: "Georgia, 'Times New Roman', Times, serif",
  mono: "ui-monospace, 'SFMono-Regular', Menlo, Consolas, monospace",
  condensed: "'Arial Narrow', 'Roboto Condensed', 'Helvetica Neue', Arial, sans-serif",
} as const;

export const DEFAULT_THEME: ChartTheme = {
  background: "#ffffff",
  ink: "#15112e",
  muted: "#6b6680",
  grid: "#e9e6f0",
  onColor: "#ffffff",
  font: FONT_STACKS.sans,
  titleSize: 18,
  titleWeight: 700,
  titleAlign: "center",
  gridDash: "",
  radius: 4,
  lineWidth: 2,
  dots: true,
  areaOpacity: 0.25,
  donut: 0.55,
  axisLine: false,
};

export function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/** "Nice" axis ticks covering [min, max]. */
export function niceTicks(min: number, max: number, count = 5): number[] {
  if (!Number.isFinite(min) || !Number.isFinite(max)) return [0, 1];
  if (min === max) {
    const d = Math.abs(min) || 1;
    min -= d / 2;
    max += d / 2;
  }
  const raw = (max - min) / count;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? 10 * mag;
  const start = Math.floor(min / step) * step;
  const out: number[] = [];
  for (let v = start; v <= max + step * 0.5; v += step) out.push(+v.toPrecision(12));
  if (out[out.length - 1] < max) out.push(+(out[out.length - 1] + step).toPrecision(12));
  return out;
}

/** Compact number for axes: 1200 → 1.2k, 3500000 → 3.5M. */
export function short(n: number): string {
  const a = Math.abs(n);
  if (a >= 1e9) return `${+(n / 1e9).toFixed(1)}B`;
  if (a >= 1e6) return `${+(n / 1e6).toFixed(1)}M`;
  if (a >= 1e4) return `${+(n / 1e3).toFixed(1)}k`;
  if (a >= 100 || Number.isInteger(n)) return String(Math.round(n * 100) / 100);
  return String(+n.toPrecision(3));
}

function truncate(s: string, n: number) {
  return s.length > n ? `${s.slice(0, n - 1)}…` : s;
}

export function renderSvg(model: ChartModel, type: ChartType, o: RenderOptions): string {
  const colors = o.colors ?? PALETTE;
  const th: ChartTheme = { ...DEFAULT_THEME, ...o.theme };
  const { ink: INK, muted: MUTED, grid: GRID } = th;
  const dash = th.gridDash ? ` stroke-dasharray="${th.gridDash}"` : "";
  const W = o.width;
  const H = o.height;
  const parts: string[] = [];
  const titleH = o.title ? 34 : 8;
  const multi = model.kind === "series" && model.series.length > 1;
  const legendH = multi && type !== "pie" ? 24 : 0;
  parts.push(`<rect width="${W}" height="${H}" fill="${th.background}"/>`);
  if (o.title) {
    const left = th.titleAlign === "left";
    parts.push(`<text x="${left ? 16 : W / 2}" y="24" text-anchor="${left ? "start" : "middle"}" font-size="${th.titleSize}" font-weight="${th.titleWeight}" fill="${INK}">${esc(o.title)}</text>`);
  }

  if (model.kind === "series" && type === "pie") {
    parts.push(...pie(model, W, H, titleH, colors, o.values !== false, th));
    return wrap(W, H, parts, o.title, th.font);
  }

  // Cartesian frame
  let xs: string[] = [];
  let lo = 0;
  let hi = 1;
  if (model.kind === "series") {
    xs = model.categories;
    const all = model.series.flatMap((s) => s.values.filter(Number.isFinite));
    lo = Math.min(0, ...all);
    hi = Math.max(0, ...all);
  } else if (model.kind === "hist") {
    lo = 0;
    hi = Math.max(1, ...model.bins.map((b) => b.count));
  } else {
    const ys = model.points.map((p) => p.y);
    lo = Math.min(...ys);
    hi = Math.max(...ys);
  }
  const ticks = niceTicks(lo, hi);
  const yMin = ticks[0];
  const yMax = ticks[ticks.length - 1];
  const horiz = model.kind === "series" && type === "bar" && !!o.horizontal;
  const longest = Math.max(0, ...xs.map((s) => Math.min(s.length, 22)));
  const rotate = !horiz && model.kind === "series" && xs.length * Math.max(6, longest * 6.5) > W - 80;
  const pad = {
    l: (horiz ? Math.min(160, longest * 6.6 + 14) : Math.max(...ticks.map((t) => short(t).length)) * 7 + 14) + (o.yLabel ? 18 : 0),
    r: 16,
    t: titleH + 8 + legendH,
    b: (rotate ? Math.min(110, longest * 5.2 + 18) : 28) + (o.xLabel ? 20 : 0),
  };
  const iw = W - pad.l - pad.r;
  const ih = H - pad.t - pad.b;
  const valPos = (v: number) => (horiz ? pad.l + ((v - yMin) / (yMax - yMin)) * iw : pad.t + ih - ((v - yMin) / (yMax - yMin)) * ih);

  // Grid + value axis
  for (const t of ticks) {
    const p = valPos(t);
    if (horiz) {
      if (o.grid !== false || t === 0) parts.push(`<line x1="${p}" x2="${p}" y1="${pad.t}" y2="${pad.t + ih}" stroke="${t === 0 ? MUTED : GRID}" stroke-width="1"${t === 0 ? "" : dash}/>`);
      parts.push(`<text x="${p}" y="${pad.t + ih + 16}" text-anchor="middle" font-size="12" fill="${MUTED}">${short(t)}</text>`);
    } else {
      if (o.grid !== false || t === 0) parts.push(`<line x1="${pad.l}" x2="${pad.l + iw}" y1="${p}" y2="${p}" stroke="${t === 0 ? MUTED : GRID}" stroke-width="1"${t === 0 ? "" : dash}/>`);
      parts.push(`<text x="${pad.l - 6}" y="${p + 4}" text-anchor="end" font-size="12" fill="${MUTED}">${short(t)}</text>`);
    }
  }
  if (th.axisLine) {
    parts.push(
      horiz
        ? `<line x1="${pad.l}" x2="${pad.l}" y1="${pad.t}" y2="${pad.t + ih}" stroke="${INK}" stroke-width="1.5"/>`
        : `<line x1="${pad.l}" x2="${pad.l + iw}" y1="${pad.t + ih}" y2="${pad.t + ih}" stroke="${INK}" stroke-width="1.5"/>`
    );
  }
  if (o.xLabel) parts.push(`<text x="${pad.l + iw / 2}" y="${H - 6}" text-anchor="middle" font-size="12" font-weight="600" fill="${INK}">${esc(o.xLabel)}</text>`);
  if (o.yLabel) parts.push(`<text transform="translate(14 ${pad.t + ih / 2}) rotate(-90)" text-anchor="middle" font-size="12" font-weight="600" fill="${INK}">${esc(o.yLabel)}</text>`);

  if (model.kind === "series") {
    const n = xs.length || 1;
    const band = (horiz ? ih : iw) / n;
    const showEvery = Math.ceil((rotate ? 13 : Math.max(6, longest * 6.5)) / Math.max(1, band));
    xs.forEach((c, i) => {
      if (i % showEvery) return;
      const mid = (horiz ? pad.t : pad.l) + band * (i + 0.5);
      const label = esc(truncate(c, 22));
      if (horiz) parts.push(`<text x="${pad.l - 6}" y="${mid + 4}" text-anchor="end" font-size="12" fill="${INK}">${label}</text>`);
      else if (rotate) parts.push(`<text transform="translate(${mid} ${pad.t + ih + 10}) rotate(-45)" text-anchor="end" font-size="12" fill="${INK}">${label}</text>`);
      else parts.push(`<text x="${mid}" y="${pad.t + ih + 16}" text-anchor="middle" font-size="12" fill="${INK}">${label}</text>`);
    });
    if (multi) {
      let lx = pad.l;
      model.series.forEach((s, k) => {
        parts.push(`<rect x="${lx}" y="${titleH + 4}" width="12" height="12" rx="3" fill="${colors[k % colors.length]}"/><text x="${lx + 17}" y="${titleH + 14}" font-size="12" fill="${INK}">${esc(truncate(s.name, 30))}</text>`);
        lx += 30 + Math.min(30, s.name.length) * 6.6;
      });
    }
    if (type === "bar") {
      const groupW = band * 0.78;
      const bw = groupW / model.series.length;
      model.series.forEach((s, k) =>
        s.values.forEach((v, i) => {
          if (!Number.isFinite(v)) return;
          const a = valPos(Math.max(0, Math.min(v, 0)));
          const b = valPos(v >= 0 ? v : 0);
          const off = (horiz ? pad.t : pad.l) + band * i + (band - groupW) / 2 + bw * k + 1;
          const thick = Math.max(1, bw - 2);
          const tip = `${xs[i]}: ${short(v)}${multi ? ` (${s.name})` : ""}`;
          const rect = horiz
            ? `<rect x="${Math.min(valPos(0), valPos(v))}" y="${off}" width="${Math.abs(valPos(v) - valPos(0))}" height="${thick}" rx="${Math.min(th.radius, thick / 2)}" fill="${colors[k % colors.length]}"><title>${esc(tip)}</title></rect>`
            : `<rect x="${off}" y="${Math.min(a, b)}" width="${thick}" height="${Math.abs(b - a)}" rx="${Math.min(th.radius, thick / 2)}" fill="${colors[k % colors.length]}"><title>${esc(tip)}</title></rect>`;
          parts.push(rect);
          if (o.values && n <= 40) {
            parts.push(
              horiz
                ? `<text x="${valPos(v) + (v >= 0 ? 4 : -4)}" y="${off + thick / 2 + 4}" text-anchor="${v >= 0 ? "start" : "end"}" font-size="10.5" fill="${INK}">${short(v)}</text>`
                : `<text x="${off + thick / 2}" y="${valPos(v) + (v >= 0 ? -4 : 12)}" text-anchor="middle" font-size="10.5" fill="${INK}">${short(v)}</text>`
            );
          }
        })
      );
    } else {
      model.series.forEach((s, k) => {
        const col = colors[k % colors.length];
        const pts = s.values.map((v, i) => (Number.isFinite(v) ? [pad.l + band * (i + 0.5), valPos(v)] : null));
        const d = pts.reduce((acc, p, i) => (p ? `${acc}${acc && pts[i - 1] ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}` : acc), "");
        if (type === "area") {
          const valid = pts.filter(Boolean) as number[][];
          if (valid.length) parts.push(`<path d="M${valid[0][0]},${valPos(Math.max(yMin, 0))}${valid.map((p) => `L${p[0].toFixed(1)},${p[1].toFixed(1)}`).join("")}L${valid[valid.length - 1][0]},${valPos(Math.max(yMin, 0))}Z" fill="${col}" fill-opacity="${multi ? th.areaOpacity * 0.72 : th.areaOpacity}"/>`);
        }
        parts.push(`<path d="${d}" fill="none" stroke="${col}" stroke-width="${th.lineWidth}" stroke-linejoin="round" stroke-linecap="round"/>`);
        const dots = th.dots && n <= 60;
        pts.forEach((p, i) => {
          if (!p) return;
          const tip = esc(`${xs[i]}: ${short(s.values[i])}${multi ? ` (${s.name})` : ""}`);
          parts.push(`<circle cx="${p[0]}" cy="${p[1]}" r="${dots ? 4 : 6}" fill="${dots ? col : "transparent"}" stroke="${dots ? th.background : "none"}" stroke-width="2"><title>${tip}</title></circle>`);
          if (o.values && n <= 24) parts.push(`<text x="${p[0]}" y="${p[1] - 8}" text-anchor="middle" font-size="10.5" fill="${INK}">${short(s.values[i])}</text>`);
        });
      });
    }
  } else if (model.kind === "hist") {
    const n = model.bins.length || 1;
    const bw = iw / n;
    model.bins.forEach((b, i) => {
      const y = valPos(b.count);
      parts.push(`<rect x="${pad.l + bw * i + 1}" y="${y}" width="${Math.max(1, bw - 2)}" height="${pad.t + ih - y}" rx="${Math.min(th.radius, 3, bw / 4)}" fill="${colors[0]}"><title>${esc(`${short(b.x0)} to ${short(b.x1)}: ${b.count}`)}</title></rect>`);
      if (o.values && n <= 30 && b.count) parts.push(`<text x="${pad.l + bw * (i + 0.5)}" y="${y - 4}" text-anchor="middle" font-size="10.5" fill="${INK}">${b.count}</text>`);
    });
    const every = Math.ceil(n / Math.max(2, Math.floor(iw / 60)));
    model.bins.forEach((b, i) => {
      if (i % every === 0) parts.push(`<text x="${pad.l + bw * i}" y="${pad.t + ih + 16}" text-anchor="middle" font-size="12" fill="${MUTED}">${short(b.x0)}</text>`);
    });
    const last = model.bins[n - 1];
    if (last) parts.push(`<text x="${pad.l + iw}" y="${pad.t + ih + 16}" text-anchor="end" font-size="12" fill="${MUTED}">${short(last.x1)}</text>`);
  } else {
    const xsN = model.points.map((p) => p.x);
    const xt = niceTicks(Math.min(...xsN), Math.max(...xsN));
    const x0 = xt[0];
    const x1 = xt[xt.length - 1];
    const xPos = (v: number) => pad.l + ((v - x0) / (x1 - x0)) * iw;
    for (const t of xt) {
      if (o.grid !== false) parts.push(`<line x1="${xPos(t)}" x2="${xPos(t)}" y1="${pad.t}" y2="${pad.t + ih}" stroke="${GRID}"${dash}/>`);
      parts.push(`<text x="${xPos(t)}" y="${pad.t + ih + 16}" text-anchor="middle" font-size="12" fill="${MUTED}">${short(t)}</text>`);
    }
    const r = model.points.length > 2000 ? 2 : 4;
    const pts = model.points.length > 20000 ? model.points.filter((_, i) => i % Math.ceil(model.points.length / 20000) === 0) : model.points;
    for (const p of pts) {
      const tip = model.points.length <= 2000 ? `<title>${esc(`${p.label}: ${short(p.x)}, ${short(p.y)}`)}</title>` : "";
      parts.push(`<circle cx="${xPos(p.x).toFixed(1)}" cy="${valPos(p.y).toFixed(1)}" r="${r}" fill="${colors[0]}" fill-opacity="0.65" stroke="${th.background}" stroke-width="${r > 2 ? 1 : 0}">${tip}</circle>`);
    }
  }
  return wrap(W, H, parts, o.title, th.font);
}

function pie(model: SeriesModel, W: number, H: number, top: number, colors: string[], labels: boolean, th: ChartTheme): string[] {
  const { ink: INK, muted: MUTED } = th;
  const s = model.series[0];
  const vals = s.values.map((v) => (Number.isFinite(v) && v > 0 ? v : 0));
  const total = vals.reduce((a, b) => a + b, 0) || 1;
  const legendW = Math.min(240, W * 0.38);
  const cx = (W - legendW) / 2;
  const cy = top + (H - top) / 2;
  const R = Math.max(30, Math.min((W - legendW) / 2 - 20, (H - top) / 2 - 16));
  const inner = R * Math.max(0, Math.min(0.9, th.donut));
  const out: string[] = [];
  let a = -Math.PI / 2;
  const slotColor = (i: number) => (i < colors.length ? colors[i] : "#9a95a8");
  vals.forEach((v, i) => {
    if (!v) return;
    const da = (v / total) * Math.PI * 2;
    const a2 = a + da;
    const large = da > Math.PI ? 1 : 0;
    const p = (ang: number, r: number) => `${(cx + r * Math.cos(ang)).toFixed(2)},${(cy + r * Math.sin(ang)).toFixed(2)}`;
    const tip = esc(`${model.categories[i]}: ${short(v)} (${((v / total) * 100).toFixed(1)}%)`);
    if (da >= Math.PI * 2 - 1e-9) out.push(`<circle cx="${cx}" cy="${cy}" r="${(R + inner) / 2}" fill="none" stroke="${slotColor(i)}" stroke-width="${R - inner}"><title>${tip}</title></circle>`);
    else if (inner > 0) out.push(`<path d="M${p(a, R)}A${R},${R} 0 ${large} 1 ${p(a2, R)}L${p(a2, inner)}A${inner},${inner} 0 ${large} 0 ${p(a, inner)}Z" fill="${slotColor(i)}" stroke="${th.background}" stroke-width="2"><title>${tip}</title></path>`);
    else out.push(`<path d="M${cx},${cy}L${p(a, R)}A${R},${R} 0 ${large} 1 ${p(a2, R)}Z" fill="${slotColor(i)}" stroke="${th.background}" stroke-width="2"><title>${tip}</title></path>`);
    if (labels && da > 0.25) {
      const m = (a + a2) / 2;
      const mid = inner > 0 ? (R + inner) / 2 : R * 0.62;
      const [lx, ly] = [cx + mid * Math.cos(m), cy + mid * Math.sin(m)];
      out.push(`<text x="${lx.toFixed(1)}" y="${(ly + 4).toFixed(1)}" text-anchor="middle" font-size="12" font-weight="700" fill="${th.onColor}">${Math.round((v / total) * 100)}%</text>`);
    }
    a = a2;
  });
  if (inner >= 34) {
    out.push(`<text x="${cx}" y="${cy - 2}" text-anchor="middle" font-size="16" font-weight="700" fill="${INK}">${short(total)}</text>`);
    out.push(`<text x="${cx}" y="${cy + 14}" text-anchor="middle" font-size="10.5" fill="${MUTED}">total</text>`);
  }
  const lx = W - legendW + 8;
  const rows = Math.min(model.categories.length, Math.floor((H - top - 10) / 20));
  const ly0 = cy - (rows * 20) / 2;
  model.categories.slice(0, rows).forEach((c, i) => {
    const y = ly0 + i * 20;
    out.push(
      `<rect x="${lx}" y="${y}" width="12" height="12" rx="3" fill="${slotColor(i)}"/><text x="${lx + 18}" y="${y + 10}" font-size="12" fill="${INK}">${esc(truncate(c, 22))} <tspan fill="${MUTED}">${((vals[i] / total) * 100).toFixed(1)}%</tspan></text>`
    );
  });
  return out;
}

function wrap(W: number, H: number, parts: string[], title: string | undefined, font: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="${esc(font)}" role="img"${title ? ` aria-label="${esc(title)}"` : ""}>${parts.join("")}</svg>`;
}
