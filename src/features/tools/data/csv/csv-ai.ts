/**
 * AI actions for the CSV tools (viewer, cleaner, analyzer, chart maker).
 * Pure: prompts are built from a bounded sample or the computed profile, never
 * the whole file, and every structured reply is checked against the table
 * before it can be applied.
 */

import { AiError } from "../../ai-kit/providers";
import {
  AiInputError,
  asArray,
  asEnum,
  asObject,
  asString,
  dataBlock,
  defineAiAction,
  optNumber,
  optString,
  type AiAction,
} from "../../ai-kit/core";
import { inferTableTypes, serializeRows, type Table } from "./csv-core";
import type { ChartType, Agg, SortMode } from "./chart";
import {
  changeCase,
  deleteColumns,
  dropEmptyColumns,
  dropEmptyRows,
  dropRowsWithMissing,
  fillMissing,
  findReplace,
  mergeColumns,
  removeDuplicates,
  renameColumn,
  splitColumn,
  trimCells,
  type CaseMode,
  type FillMode,
  type OpResult,
} from "./ops";
import type { ColumnProfile } from "./profile";
import { makeTranslate, type Translate } from "@/i18n/format";
import { msg } from "@/i18n/msg";

const EN: Translate = makeTranslate(undefined);

/** Rows sent as a sample. */
export const SAMPLE_ROWS = 30;
const CELL_MAX = 200;

const clip = (v: string) => (v.length > CELL_MAX ? `${v.slice(0, CELL_MAX)}…` : v);

/** Header, inferred types and the first rows as CSV: what the model sees of a table. */
export function tableSample(table: Table, rows = SAMPLE_ROWS): string {
  const types = inferTableTypes(table, 2000);
  const head = table.headers.map((h, i) => `${h} (${types[i]})`).join(", ");
  const csv = serializeRows([table.headers, ...table.rows.slice(0, rows).map((r) => r.map(clip))]);
  return [
    `Columns: ${head}`,
    `Total rows: ${table.rows.length}. Showing the first ${Math.min(rows, table.rows.length)}:`,
    csv,
  ].join("\n");
}

const requireTable = (table: Table) => {
  if (!table.headers.length) throw new AiInputError(msg("Open a CSV file first"));
};

// ---------------------------------------------------------------- viewer

export function askCsvAction(table: Table): AiAction<string> {
  return defineAiAction({
    id: "ask",
    label: msg("Ask about the data"),
    description: msg("Sends the column names, their types and the first 30 rows (not the whole file). Answers about the full file are estimates from that sample."),
    input: {
      label: msg("Your question"),
      required: true,
      placeholder: msg("e.g. What does each column mean? Which columns look like IDs?"),
      examples: ["What is this data about?", "Which columns could be used to join with another table?", "What would you check before importing this into a database?"],
    },
    system:
      "You help people understand a CSV file. You only see a sample of rows, so say clearly when an answer would need the whole file (and suggest the tool feature that computes it exactly: sort, filter, or the CSV Analyzer).",
    prompt: (q) => {
      requireTable(table);
      return `${dataBlock("CSV sample", tableSample(table))}\n\nQuestion: ${q}`;
    },
  });
}

export function explainColumnsAction(table: Table): AiAction<string> {
  return defineAiAction({
    id: "columns",
    label: msg("Explain the columns"),
    description: msg("Describes what each column most likely holds, from the names, types and first 30 rows."),
    system: "Explain a CSV's columns: for each one give its likely meaning, unit or format, and anything odd in the sample. Use a compact Markdown list.",
    prompt: () => {
      requireTable(table);
      return dataBlock("CSV sample", tableSample(table));
    },
  });
}

// ---------------------------------------------------------------- cleaner

export type CleanStep =
  | { op: "trim"; columns?: string[]; collapse?: boolean }
  | { op: "case"; columns?: string[]; mode: CaseMode }
  | { op: "replace"; columns?: string[]; find: string; replace: string; regex?: boolean; matchCase?: boolean; wholeCell?: boolean }
  | { op: "dedupe"; columns?: string[]; ignoreCase?: boolean; trim?: boolean; keep?: "first" | "last" }
  | { op: "fillMissing"; columns?: string[]; mode: FillMode; value?: string }
  | { op: "dropRowsWithMissing"; columns?: string[] }
  | { op: "dropEmptyRows" }
  | { op: "dropEmptyColumns" }
  | { op: "deleteColumns"; columns: string[] }
  | { op: "renameColumn"; column: string; name: string }
  | { op: "splitColumn"; column: string; separator: string; regex?: boolean; names?: string[] }
  | { op: "mergeColumns"; columns: string[]; separator: string; name?: string };

export type CleanPlan = { steps: CleanStep[]; summary: string };

const OPS = ["trim", "case", "replace", "dedupe", "fillMissing", "dropRowsWithMissing", "dropEmptyRows", "dropEmptyColumns", "deleteColumns", "renameColumn", "splitColumn", "mergeColumns"] as const;
const CASES = ["upper", "lower", "title", "sentence"] as const;
const FILLS = ["value", "mean", "median", "mode", "previous", "next"] as const;

function colIndex(table: Table, name: string, t: Translate = EN): number {
  const exact = table.headers.indexOf(name);
  if (exact >= 0) return exact;
  const i = table.headers.findIndex((h) => h.toLowerCase() === name.trim().toLowerCase());
  if (i < 0) throw new AiError(t('The suggestion refers to a column "{name}" that isn\'t in the file. Try again, or name the column exactly.', { name }), "format");
  return i;
}
const cols = (table: Table, names: string[] | undefined, t: Translate) => (names && names.length ? names.map((n) => colIndex(table, n, t)) : undefined);

/** Run one step with the cleaner's own operations. */
export function runCleanStep(table: Table, s: CleanStep, t: Translate = EN): OpResult {
  switch (s.op) {
    case "trim":
      return trimCells(table, cols(table, s.columns, t), s.collapse, t);
    case "case":
      return changeCase(table, cols(table, s.columns, t), s.mode, t);
    case "replace":
      return findReplace(table, cols(table, s.columns, t), s.find, s.replace, { regex: s.regex, matchCase: s.matchCase, wholeCell: s.wholeCell }, t);
    case "dedupe":
      return removeDuplicates(table, { cols: cols(table, s.columns, t), ignoreCase: s.ignoreCase, trim: s.trim, keep: s.keep }, t);
    case "fillMissing":
      return fillMissing(table, cols(table, s.columns, t), s.mode, s.value ?? "", false, t);
    case "dropRowsWithMissing":
      return dropRowsWithMissing(table, cols(table, s.columns, t), false, t);
    case "dropEmptyRows":
      return dropEmptyRows(table, true, t);
    case "dropEmptyColumns":
      return dropEmptyColumns(table, true, t);
    case "deleteColumns":
      return deleteColumns(table, cols(table, s.columns, t) ?? [], t);
    case "renameColumn":
      return renameColumn(table, colIndex(table, s.column, t), s.name, t);
    case "splitColumn":
      return splitColumn(table, colIndex(table, s.column, t), { separator: s.separator, regex: s.regex, names: s.names }, t);
    case "mergeColumns":
      return mergeColumns(table, cols(table, s.columns, t) ?? [], { separator: s.separator, name: s.name }, t);
  }
}

/** Run every step in order; one combined result for a single undo entry. */
export function runCleanPlan(table: Table, steps: CleanStep[], t: Translate = EN): OpResult {
  let current = table;
  let changed = 0;
  const messages: string[] = [];
  for (const s of steps) {
    let r: OpResult;
    try {
      r = runCleanStep(current, s, t);
    } catch (e) {
      if (e instanceof AiError) throw e;
      throw new AiError(t("A suggested step couldn't run: {error}", { error: e instanceof Error ? e.message : String(e) }), "format");
    }
    current = r.table;
    changed += r.changed;
    messages.push(r.message);
  }
  return { table: current, changed, message: messages.join(" ") };
}

const strs = (v: unknown) => (Array.isArray(v) ? v.map((x) => optString(x)).filter(Boolean) : undefined);
const bool = (v: unknown) => (typeof v === "boolean" ? v : undefined);

export function parseCleanStep(v: unknown): CleanStep {
  const o = asObject(v, "a cleaning step");
  const op = asEnum(o.op, OPS, "trim");
  if (!OPS.includes(o.op as (typeof OPS)[number])) throw new AiError(`The model suggested an operation the cleaner doesn't have ("${String(o.op)}").`, "format");
  const columns = strs(o.columns);
  switch (op) {
    case "trim":
      return { op, columns, collapse: bool(o.collapse) };
    case "case":
      return { op, columns, mode: asEnum(o.mode, CASES, "title") };
    case "replace":
      return { op, columns, find: asString(o.find, "the text to find"), replace: optString(o.replace), regex: bool(o.regex), matchCase: bool(o.matchCase), wholeCell: bool(o.wholeCell) };
    case "dedupe":
      return { op, columns, ignoreCase: bool(o.ignoreCase), trim: bool(o.trim), keep: asEnum(o.keep, ["first", "last"] as const, "first") };
    case "fillMissing":
      return { op, columns, mode: asEnum(o.mode, FILLS, "value"), value: optString(o.value) };
    case "dropRowsWithMissing":
      return { op, columns };
    case "dropEmptyRows":
    case "dropEmptyColumns":
      return { op };
    case "deleteColumns":
      return { op, columns: columns ?? [] };
    case "renameColumn":
      return { op, column: asString(o.column, "the column to rename"), name: asString(o.name, "the new column name") };
    case "splitColumn":
      return { op, column: asString(o.column, "the column to split"), separator: asString(o.separator, "a separator"), regex: bool(o.regex), names: strs(o.names) };
    case "mergeColumns":
      return { op, columns: columns ?? [], separator: optString(o.separator, " "), name: optString(o.name) || undefined };
  }
}

/** One line per step, for the preview. */
export function describeStep(s: CleanStep, t: Translate = EN): string {
  const names = "columns" in s && s.columns?.length ? s.columns.join(", ") : "";
  const scoped = (step: string) => (names ? t("{step} in {columns}", { step, columns: names }) : step);
  switch (s.op) {
    case "trim":
      return scoped(t("Trim spaces")) + (s.collapse ? ` ${t("(and collapse double spaces)")}` : "");
    case "case":
      return scoped(t("Change case to {mode}", { mode: s.mode }));
    case "replace":
      return scoped(s.regex ? t('Replace pattern "{find}" with "{replace}"', { find: s.find, replace: s.replace }) : t('Replace "{find}" with "{replace}"', { find: s.find, replace: s.replace }));
    case "dedupe":
      return names ? t("Remove duplicate rows by {columns}", { columns: names }) : t("Remove duplicate rows");
    case "fillMissing":
      return scoped(s.mode === "value" ? t('Fill blanks with "{value}"', { value: s.value ?? "" }) : t("Fill blanks with the {mode}", { mode: s.mode }));
    case "dropRowsWithMissing":
      return scoped(t("Delete rows with blanks"));
    case "dropEmptyRows":
      return t("Delete empty rows");
    case "dropEmptyColumns":
      return t("Delete empty columns");
    case "deleteColumns":
      return t("Delete columns {columns}", { columns: s.columns.join(", ") });
    case "renameColumn":
      return t('Rename "{old}" to "{name}"', { old: s.column, name: s.name });
    case "splitColumn": {
      const step = t('Split "{name}" on "{separator}"', { name: s.column, separator: s.separator });
      return s.names?.length ? t("{step} into {columns}", { step, columns: s.names.join(", ") }) : step;
    }
    case "mergeColumns": {
      const step = t("Merge {columns}", { columns: s.columns.join(" + ") });
      return s.name ? t("{step} into {columns}", { step, columns: `"${s.name}"` }) : step;
    }
  }
}

const COLS_SCHEMA = { type: "array", items: { type: "string" }, description: "Exact column names; omit for all columns" };

export function cleanPlanAction(table: Table, apply: (plan: CleanPlan) => void, t: Translate = EN): AiAction<CleanPlan> {
  return defineAiAction({
    id: "clean",
    label: msg("Describe a cleaning step"),
    description: msg("Say what you want in plain words. AI turns it into the cleaner's own steps, checked against your columns; nothing changes until you click Apply, and Undo reverses it. Sends column names and the first 30 rows."),
    input: {
      label: msg("What should change?"),
      required: true,
      placeholder: msg("e.g. Make emails lowercase, remove duplicate customers by email, and fill missing cities with Unknown"),
      examples: ["Trim spaces everywhere and remove empty rows", "Split full name into first and last name", "Replace N/A with blank in every column"],
    },
    system: [
      "You translate a cleaning request into steps for a CSV cleaner. Use only these operations:",
      "trim {columns?, collapse?}; case {columns?, mode: upper|lower|title|sentence}; replace {columns?, find, replace, regex?, matchCase?, wholeCell?};",
      "dedupe {columns? (key columns), ignoreCase?, trim?, keep: first|last}; fillMissing {columns?, mode: value|mean|median|mode|previous|next, value?};",
      "dropRowsWithMissing {columns?}; dropEmptyRows {}; dropEmptyColumns {}; deleteColumns {columns}; renameColumn {column, name};",
      "splitColumn {column, separator, regex?, names?}; mergeColumns {columns, separator, name?}.",
      "Use exact column names from the data. Steps run in order, so later steps must use names as renamed or created by earlier ones.",
      "If the request can't be done with these operations, return no steps and say why in summary.",
    ].join(" "),
    prompt: (q) => {
      requireTable(table);
      return `${dataBlock("CSV sample", tableSample(table))}\n\nRequest: ${q}`;
    },
    output: {
      schema: {
        type: "object",
        properties: {
          steps: {
            type: "array",
            items: {
              type: "object",
              properties: {
                op: { type: "string", enum: [...OPS] },
                columns: COLS_SCHEMA,
                column: { type: "string" },
                mode: { type: "string" },
                find: { type: "string" },
                replace: { type: "string" },
                regex: { type: "boolean" },
                matchCase: { type: "boolean" },
                wholeCell: { type: "boolean" },
                ignoreCase: { type: "boolean" },
                trim: { type: "boolean" },
                keep: { type: "string", enum: ["first", "last"] },
                value: { type: "string" },
                collapse: { type: "boolean" },
                separator: { type: "string" },
                name: { type: "string" },
                names: { type: "array", items: { type: "string" } },
              },
              required: ["op"],
            },
          },
          summary: { type: "string", description: "One or two sentences on what the steps do" },
        },
        required: ["steps", "summary"],
      },
      parse: (v) => {
        const o = asObject(v);
        const steps = asArray(o.steps, "the list of steps").map(parseCleanStep);
        // Dry-run on a small slice so a wrong column name fails here, not on Apply.
        if (steps.length) runCleanPlan({ headers: table.headers, rows: table.rows.slice(0, 50) }, steps, t);
        return { steps, summary: optString(o.summary) };
      },
    },
    apply,
    applyLabel: (p) => (p.steps.length === 1 ? t("Apply 1 step") : p.steps.length ? t("Apply {count} steps", { count: p.steps.length }) : t("Nothing to apply")),
  });
}

// ---------------------------------------------------------------- analyzer

const fx = (x: number | undefined) => (x === undefined || !Number.isFinite(x) ? "" : String(+x.toFixed(4)));

/** The computed profile as compact text (no raw rows beyond top values). */
export function profileSummary(profiles: ColumnProfile[], rows: number, duplicates: number): string {
  const lines = [`Rows: ${rows}. Columns: ${profiles.length}. Duplicate rows: ${duplicates}.`];
  for (const p of profiles) {
    const parts = [`type ${p.type}`, `missing ${p.missing}`, `unique ${p.unique}`];
    if (p.mismatches) parts.push(`${p.mismatches} values don't fit the type`);
    if (p.numeric) {
      const n = p.numeric;
      parts.push(`min ${fx(n.min)}, max ${fx(n.max)}, mean ${fx(n.mean)}, median ${fx(n.median)}, sd ${fx(n.sd)}, outliers ${n.outliers}, zeros ${n.zeros}, negatives ${n.negatives}`);
    }
    if (p.date) parts.push(`dates ${p.date.earliest} to ${p.date.latest}`);
    if (p.text) parts.push(`length ${p.text.minLength}–${p.text.maxLength}`);
    if (p.top.length) parts.push(`top: ${p.top.slice(0, 5).map((t) => `${clip(t.value).slice(0, 40)} (${t.count})`).join("; ")}`);
    lines.push(`- ${p.name}: ${parts.join(", ")}`);
  }
  return lines.join("\n");
}

export function explainProfileAction(get: () => { profiles: ColumnProfile[]; rows: number; duplicates: number; done: boolean }): AiAction<string> {
  return defineAiAction({
    id: "profile",
    label: msg("Explain the profile"),
    description: msg("Sends the computed column profile (types, blanks, ranges and the five most common values per column), not your rows. You get a plain-English read-out and a list of data-quality issues to fix."),
    input: { label: msg("Anything to focus on?"), placeholder: msg("e.g. Is this ready to import into our CRM?") },
    system:
      "You review a CSV column profile. Give: a two-sentence overview of the dataset; then 'Data-quality issues' as a prioritised list (blanks, type mismatches, outliers, duplicates, suspicious codes), each with the column and a concrete fix; then 'Worth a look' with interesting patterns. Base everything on the numbers given.",
    prompt: (focus) => {
      const s = get();
      if (!s.profiles.length) throw new AiInputError(msg("Open a CSV file first"));
      if (!s.done) throw new AiInputError(msg("Wait for profiling to finish"));
      return `${dataBlock("Column profile", profileSummary(s.profiles, s.rows, s.duplicates))}${focus ? `\n\nFocus: ${focus}` : ""}`;
    },
  });
}

// ---------------------------------------------------------------- chart maker

export type ChartSuggestion = { type: ChartType; x: number; ys: number[]; agg: Agg; sort: SortMode; top: number; title: string; reason: string };

const CHART_TYPES = ["bar", "line", "area", "scatter", "pie", "histogram"] as const;
const AGGS = ["sum", "avg", "count", "min", "max"] as const;
const SORTS = ["original", "x", "value-desc", "value-asc"] as const;

/** Check a suggestion against the table's columns (Y and scatter X must be numeric). */
export function parseChartSuggestion(v: unknown, headers: string[], numeric: number[], t: Translate = EN): ChartSuggestion {
  const o = asObject(v);
  const type = asEnum(o.type, CHART_TYPES, "bar");
  const find = (name: unknown) => {
    const n = optString(name).trim().toLowerCase();
    const i = headers.findIndex((h) => h.toLowerCase() === n);
    if (i < 0) throw new AiError(t('The suggestion uses a column "{name}" that isn\'t in the file. Try again.', { name: optString(name) }), "format");
    return i;
  };
  const ys = (Array.isArray(o.y) ? o.y : o.y ? [o.y] : []).map(find);
  const agg = asEnum(o.agg, AGGS, ys.length ? "sum" : "count");
  for (const y of ys) if (!numeric.includes(y)) throw new AiError(t('"{name}" isn\'t a number column, so it can\'t be the value axis. Try again.', { name: headers[y] }), "format");
  const x = type === "histogram" ? (ys[0] ?? 0) : find(o.x);
  if (type === "scatter" && !numeric.includes(x)) throw new AiError(msg("A scatter plot needs a number column on X. Try again."), "format");
  if ((type === "scatter" || type === "histogram") && !ys.length) throw new AiError(msg("The suggestion is missing the number column. Try again."), "format");
  if (type !== "scatter" && type !== "histogram" && agg !== "count" && !ys.length) throw new AiError(msg("The suggestion is missing a value column. Try again."), "format");
  return {
    type,
    x,
    ys: type === "pie" || type === "scatter" || type === "histogram" ? ys.slice(0, 1) : ys,
    agg,
    sort: asEnum(o.sort, SORTS, "original"),
    top: Math.max(0, Math.min(100, Math.round(optNumber(o.top, type === "pie" ? 8 : 0)))),
    title: optString(o.title),
    reason: optString(o.reason),
  };
}

export function suggestChartAction(table: Table, numeric: number[], apply: (s: ChartSuggestion) => void, t: Translate = EN): AiAction<ChartSuggestion> {
  return defineAiAction({
    id: "chart",
    label: msg("Suggest a chart"),
    description: msg("Ask a question about the data and AI picks the chart type, columns and summary. Sends column names, types and the first 30 rows; the chart itself is drawn from all rows, in your browser."),
    input: {
      label: msg("What do you want to see?"),
      required: true,
      placeholder: msg("e.g. Which region sells the most? How did revenue change over time?"),
      examples: ["Compare totals by category", "Show the trend over time", "Is price related to rating?", "How are the values distributed?"],
    },
    system: [
      "You choose a chart for a CSV. Chart types: bar, line, area (trends over an ordered or date X), scatter (two number columns), pie (parts of a whole, few categories), histogram (distribution of one number column).",
      "x is the category/date column (for scatter, a number column). y is a list of number columns (one for pie, scatter and histogram).",
      "agg is how rows with the same x combine: sum, avg, count (count needs no y), min, max. sort: original, x, value-desc, value-asc. top limits to the first N categories (0 = all).",
      "Use exact column names. Give a short chart title and one sentence explaining the choice.",
    ].join(" "),
    prompt: (q) => {
      requireTable(table);
      const nums = numeric.map((i) => table.headers[i]).join(", ") || "none";
      return `${dataBlock("CSV sample", tableSample(table))}\n\nNumber columns: ${nums}\n\nQuestion: ${q}`;
    },
    output: {
      schema: {
        type: "object",
        properties: {
          type: { type: "string", enum: [...CHART_TYPES] },
          x: { type: "string" },
          y: { type: "array", items: { type: "string" } },
          agg: { type: "string", enum: [...AGGS] },
          sort: { type: "string", enum: [...SORTS] },
          top: { type: "integer" },
          title: { type: "string" },
          reason: { type: "string" },
        },
        required: ["type", "x", "y", "agg"],
      },
      parse: (v) => parseChartSuggestion(v, table.headers, numeric, t),
    },
    apply,
    applyLabel: msg("Use this chart"),
  });
}
