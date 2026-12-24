"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowDown, ArrowUp, Dices, LayoutTemplate, ListTree, Loader2, Plus, RotateCcw, X } from "lucide-react";
import type { Faker } from "@faker-js/faker";
import { Field, Notice, Select, TextInput } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { CopyButton, DownloadButton, Panel } from "@/features/tools/kit/ui";
import { bytes, num } from "@/features/tools/kit/format";
import { DIALECTS, type Dialect } from "../sql/sql-core";
import { AiAssist } from "../../ai-kit/AiAssist";
import { describeDatasetAction, type MockPlan } from "./mock-ai";
import { TemplateGallery } from "@/features/tools/kit/templates/TemplateGallery";
import { MOCK_TEMPLATES, type MockTemplate } from "./mock-templates";
import { FIELD_TYPES, fieldDef, generateRows, MAX_ROWS, toCsv, toJson, toSql, toTypeScript, validateFields, type FieldType, type MockField, type OutputFormat, type Row } from "./mock-core";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const FORMATS: { value: OutputFormat; label: string; ext: string; mime: string }[] = [
  { value: "json", label: "JSON", ext: "json", mime: "application/json" },
  { value: "csv", label: "CSV", ext: "csv", mime: "text/csv;charset=utf-8" },
  { value: "sql", label: "SQL", ext: "sql", mime: "application/sql" },
  { value: "ts", label: "TypeScript", ext: "ts", mime: "text/plain;charset=utf-8" },
];

const PREVIEW_LINES = 300;

// Grouped options for the type select.
const GROUPS = [...new Set(FIELD_TYPES.map((f) => f.group))];

let fakerPromise: Promise<Faker> | null = null;
const loadFaker = () => (fakerPromise ??= import("@faker-js/faker/locale/en").then((m) => m.faker));

const newKey = () => Math.random().toString(36).slice(2, 9);
const randomSeed = () => Math.floor(Math.random() * 1_000_000);
const fromTemplate = (tpl: MockTemplate): MockField[] => tpl.fields.map((f) => ({ ...f, key: newKey() }));

/** Schema builder → seeded fake rows → JSON, CSV, SQL or TypeScript. */
export default function MockDataGenerator({ format: initialFormat = "json" }: { format?: string }) {
  const t = useT();
  const [fields, setFields] = useState<MockField[]>(() => fromTemplate(MOCK_TEMPLATES[0]));
  const [count, setCount] = useState(50);
  const [seed, setSeed] = useState(42);
  const [format, setFormat] = useState<OutputFormat>(FORMATS.some((f) => f.value === initialFormat) ? (initialFormat as OutputFormat) : "json");
  const [table, setTable] = useState("users");
  const [dialect, setDialect] = useState<Dialect>("postgresql");
  const [view, setView] = useState<"code" | "table">("code");
  const [rows, setRows] = useState<Row[]>([]);
  const [busy, setBusy] = useState(true);
  const [templateId, setTemplateId] = useState<string | undefined>("app-users");
  const [showTemplates, setShowTemplates] = useState(false);
  const [faker, setFaker] = useState<Faker | null>(null);
  const [error, setError] = useState<string | null>(null);
  const run = useRef(0);

  const problem = validateFields(fields, t);

  useEffect(() => {
    const id = ++run.current;
    if (problem) return;
    const timer = setTimeout(() => {
      setBusy(true);
      loadFaker()
        .then((faker) => {
          setFaker((cur) => cur ?? faker);
          if (id !== run.current) return;
          setRows(generateRows(faker, fields, count, seed));
          setError(null);
        })
        .catch(() => id === run.current && setError(msg("The data generator failed to load. Check your connection and reload the page.")))
        .finally(() => id === run.current && setBusy(false));
    }, 200);
    return () => clearTimeout(timer);
  }, [fields, count, seed, problem]);

  const output = useMemo(() => {
    if (problem || !rows.length) return "";
    // Rows may lag one render behind the schema; only use fields that exist in them.
    const live = fields.filter((f) => f.name in rows[0]);
    if (format === "csv") return toCsv(rows, live);
    if (format === "sql") return toSql(rows, live, table, dialect);
    if (format === "ts") return toTypeScript(rows, live, typeNameFor(table));
    return toJson(rows);
  }, [rows, fields, format, table, dialect, problem]);

  const preview = useMemo(() => {
    const lines = output.split("\n");
    return lines.length > PREVIEW_LINES ? { text: lines.slice(0, PREVIEW_LINES).join("\n"), cut: lines.length } : { text: output, cut: 0 };
  }, [output]);

  const fmt = FORMATS.find((f) => f.value === format)!;
  const editFields = (next: React.SetStateAction<MockField[]>) => {
    setFields(next);
    setTemplateId(undefined);
  };
  const update = (key: string, patch: Partial<MockField>) => editFields((fs) => fs.map((f) => (f.key === key ? { ...f, ...patch } : f)));
  const applyTemplate = (tpl: MockTemplate) => {
    // Keeps the row count, seed and output format the person chose.
    setFields(fromTemplate(tpl));
    setTable(tpl.table);
    setTemplateId(tpl.id);
    setShowTemplates(false);
  };
  const current = MOCK_TEMPLATES.find((tpl) => tpl.id === templateId);
  const move = (i: number, d: -1 | 1) =>
    editFields((fs) => {
      const j = i + d;
      if (j < 0 || j >= fs.length) return fs;
      const next = [...fs];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
  const changeType = (f: MockField, type: FieldType) => {
    const patch: Partial<MockField> = { type };
    if (type === "integer") Object.assign(patch, { min: f.min ?? 1, max: f.max ?? 100 });
    if (type === "float") Object.assign(patch, { min: f.min ?? 0, max: f.max ?? 1, decimals: f.decimals ?? 2 });
    if (type === "price") Object.assign(patch, { min: f.min ?? 1, max: f.max ?? 500 });
    if (type === "enum") patch.options = f.options || "red, green, blue";
    if (type === "sequence") Object.assign(patch, { prefix: f.prefix ?? "ID-", start: f.start ?? 1000 });
    if (type === "pattern") patch.pattern = f.type === "pattern" && f.pattern ? f.pattern : "ID-####-??";
    if (type === "formula") Object.assign(patch, { pattern: f.type === "formula" && f.pattern ? f.pattern : "quantity * unit_price", decimals: f.decimals ?? 2 });
    update(f.key, patch);
  };

  const inputSm = "w-full min-w-0 rounded-md border-2 border-ink bg-white px-2 py-1 font-mono text-xs text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-violet";

  return (
    <div className="grid w-full gap-4 text-left lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="flex min-w-0 flex-col gap-3 lg:h-[clamp(480px,calc(100dvh-200px),900px)]">
        <div className="flex flex-wrap items-end gap-3 rounded-xl border-2 border-ink bg-white p-3 shadow-chunky-sm">
          <Field label={t("Rows (max {max})", { max: num(MAX_ROWS, 0) })} htmlFor="mock-count">
            <TextInput id="mock-count" type="number" min={1} max={MAX_ROWS} value={String(count)} onChange={(e) => setCount(Math.max(1, Math.min(MAX_ROWS, Math.floor(Number(e.target.value)) || 1)))} className="w-24 font-mono" />
          </Field>
          <Field label={msg("Seed")} htmlFor="mock-seed">
            <div className="flex items-center gap-1">
              <TextInput id="mock-seed" type="number" value={String(seed)} onChange={(e) => setSeed(Math.floor(Number(e.target.value)) || 0)} className="w-24 font-mono" />
              <button type="button" onClick={() => setSeed(randomSeed())} aria-label={t("New random seed")} title={t("New random seed")} className="rounded-lg border-2 border-ink bg-white p-1.5 text-ink shadow-chunky-sm hover:bg-butter-soft">
                <Dices size={16} />
              </button>
            </div>
          </Field>
          <SegmentedControl label={msg("Output")} size="sm" value={format} onChange={setFormat} options={FORMATS.map(({ value, label }) => ({ value, label }))} />
          <button
            type="button"
            onClick={() => setShowTemplates((v) => !v)}
            aria-expanded={showTemplates}
            aria-controls="mock-templates"
            className="ml-auto inline-flex max-w-full items-center gap-1.5 rounded-lg border-2 border-ink bg-violet px-2.5 py-1.5 text-xs font-bold text-white shadow-chunky-sm hover:brightness-110"
          >
            {showTemplates ? <ListTree size={14} aria-hidden="true" /> : <LayoutTemplate size={14} aria-hidden="true" />}
            <span className="truncate">{showTemplates ? t("Back to fields") : t("Templates · {name}", { name: current ? current.name : MOCK_TEMPLATES.length })}</span>
          </button>
        </div>

        {showTemplates ? (
          <div id="mock-templates" className="kp-scroll min-h-[300px] flex-1 overflow-auto rounded-xl border-2 border-ink bg-white p-3 shadow-chunky-sm max-lg:max-h-[70vh]">
            <TemplateGallery
              title={msg("Dataset templates")}
              templates={MOCK_TEMPLATES}
              selectedId={templateId}
              onSelect={applyTemplate}
              columns="grid-cols-1 min-[420px]:grid-cols-2 xl:grid-cols-3"
              previewClassName="h-[84px]"
              renderPreview={(tpl) => <TemplateThumb template={tpl} faker={faker} />}
            />
          </div>
        ) : (

        <Panel
          title={t("Fields · {count}", { count: fields.length })}
          bodyClassName="p-0 flex flex-col min-h-0"
          className="min-h-[300px] flex-1"
          actions={
            <>
              <AiAssist
                className="px-2.5 py-1 text-xs shadow-none"
                title={msg("AI: describe a dataset")}
                actions={[
                  {
                    ...describeDatasetAction((plan) => {
                      editFields(plan.fields);
                      setTable(plan.table);
                    }, () => newKey(), t),
                    render: (plan: MockPlan) => (
                      <div className="space-y-2 text-sm text-ink">
                        <ul className="space-y-0.5 font-mono text-[12px]">
                          {plan.fields.map((f) => (
                            <li key={f.key}>
                              {f.name} <span className="text-ink-muted">· {t(fieldDef(f.type).label)}{f.options ? ` (${f.options})` : ""}{f.min !== undefined ? ` ${f.min}–${f.max}` : ""}</span>
                            </li>
                          ))}
                        </ul>
                        {plan.note && <p className="text-[12px] text-ink-soft">{plan.note}</p>}
                      </div>
                    ),
                  },
                ]}
              />
              <button
                type="button"
                onClick={() => {
                  applyTemplate(MOCK_TEMPLATES[0]);
                }} className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-bold text-ink hover:bg-butter-soft">
                <RotateCcw size={13} /> {t("Reset")}
              </button>
            </>
          }
        >
          <ul className="kp-scroll min-h-0 flex-1 divide-y-2 divide-ink/10 overflow-auto">
            {fields.map((f, i) => {
              const def = fieldDef(f.type);
              return (
                <li key={f.key} className="space-y-2 px-3 py-2.5">
                  <div className="flex items-center gap-2">
                    <input value={f.name} onChange={(e) => update(f.key, { name: e.target.value })} aria-label={t("Field {n} name", { n: i + 1 })} spellCheck={false} className={`${inputSm} flex-1 font-bold`} />
                    <select
                      value={f.type}
                      onChange={(e) => changeType(f, e.target.value as FieldType)}
                      aria-label={t("Field {n} type", { n: i + 1 })}
                      className="w-[44%] min-w-0 cursor-pointer rounded-md border-2 border-ink bg-white px-1.5 py-1 text-xs font-semibold text-ink"
                    >
                      {GROUPS.map((g) => (
                        <optgroup key={g} label={t(g)}>
                          {FIELD_TYPES.filter((type) => type.group === g).map((type) => (
                            <option key={type.value} value={type.value}>
                              {t(type.label)}
                            </option>
                          ))}
                        </optgroup>
                      ))}
                    </select>
                    <div className="flex shrink-0 items-center">
                      <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label={t("Move {name} up", { name: f.name || t("field") })} className="rounded p-1 text-ink hover:bg-butter-soft disabled:opacity-25">
                        <ArrowUp size={14} />
                      </button>
                      <button type="button" onClick={() => move(i, 1)} disabled={i === fields.length - 1} aria-label={t("Move {name} down", { name: f.name || t("field") })} className="rounded p-1 text-ink hover:bg-butter-soft disabled:opacity-25">
                        <ArrowDown size={14} />
                      </button>
                      <button type="button" onClick={() => editFields((fs) => fs.filter((x) => x.key !== f.key))} aria-label={t("Remove {name}", { name: f.name || t("field") })} className="rounded p-1 text-ink hover:bg-coral-soft">
                        <X size={14} />
                      </button>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px] font-semibold text-ink-soft">
                    {def.params?.includes("min") && <SmallNum label={msg("Min")} value={f.min} onChange={(v) => update(f.key, { min: v })} />}
                    {def.params?.includes("max") && <SmallNum label={msg("Max")} value={f.max} onChange={(v) => update(f.key, { max: v })} />}
                    {def.params?.includes("decimals") && <SmallNum label={msg("Decimals")} value={f.decimals} onChange={(v) => update(f.key, { decimals: v })} />}
                    {def.params?.includes("prefix") && (
                      <label className="flex items-center gap-1">
                        {t("Prefix")}
                        <input value={f.prefix ?? ""} onChange={(e) => update(f.key, { prefix: e.target.value })} className={`${inputSm} w-20`} />
                      </label>
                    )}
                    {def.params?.includes("start") && <SmallNum label={msg("Start")} value={f.start} onChange={(v) => update(f.key, { start: v })} />}
                    {def.params?.includes("pattern") && (
                      <label className="flex min-w-0 flex-1 items-center gap-1" title={f.type === "formula" ? t("Two earlier field names or numbers with + - * /") : t("# digit, ? letter, * letter or digit")}>
                        {f.type === "formula" ? t("Formula") : t("Pattern")}
                        <input value={f.pattern ?? ""} onChange={(e) => update(f.key, { pattern: e.target.value })} placeholder={f.type === "formula" ? "qty * price" : "INV-####"} spellCheck={false} className={`${inputSm} min-w-[120px] flex-1`} />
                      </label>
                    )}
                    {def.params?.includes("options") && (
                      <label className="flex min-w-0 flex-1 items-center gap-1">
                        {t("Values")}
                        <input value={f.options ?? ""} onChange={(e) => update(f.key, { options: e.target.value })} placeholder={t("a, b, c (or paid=70, due=30)")} className={`${inputSm} min-w-[120px] flex-1`} />
                      </label>
                    )}
                    <label className="ml-auto flex items-center gap-1">
                      {t("Blank")}
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={f.blankPct}
                        onChange={(e) => update(f.key, { blankPct: Math.max(0, Math.min(100, Number(e.target.value) || 0)) })}
                        className={`${inputSm} w-14`}
                      />
                      %
                    </label>
                  </div>
                </li>
              );
            })}
          </ul>
          <div className="border-t-2 border-ink bg-cream px-3 py-2">
            <button
              type="button"
              onClick={() => editFields((fs) => [...fs, { key: newKey(), name: uniqueName(fs), type: "word", blankPct: 0 }])}
              className="inline-flex items-center gap-1 rounded-lg border-2 border-ink bg-white px-2.5 py-1 text-xs font-bold text-ink shadow-chunky-sm hover:bg-butter-soft"
            >
              <Plus size={13} /> {t("Add field")}
            </button>
          </div>
        </Panel>
        )}
      </div>

      <div className="flex min-w-0 flex-col gap-3 lg:h-[clamp(480px,calc(100dvh-200px),900px)]">
        {(format === "sql" || format === "ts") && (
          <div className="flex flex-wrap items-end gap-3 rounded-xl border-2 border-ink bg-white p-3 shadow-chunky-sm">
            <Field label={format === "sql" ? msg("Table name") : msg("Type name (from table)")} htmlFor="mock-table">
              <TextInput id="mock-table" value={table} onChange={(e) => setTable(e.target.value)} className="w-36 font-mono" spellCheck={false} />
            </Field>
            {format === "sql" && (
              <Field label={msg("Database")} htmlFor="mock-db">
                <Select id="mock-db" value={dialect} onChange={setDialect} options={DIALECTS} />
              </Field>
            )}
          </div>
        )}
        {problem && <Notice tone="warning">{problem}</Notice>}
        {error && <Notice tone="error">{t(error)}</Notice>}
        <Panel
          title={
            <span className="inline-flex items-center gap-2">
              {busy && <Loader2 size={13} className="animate-spin" aria-label={t("Generating")} />}
              {t("{count} rows", { count: num(rows.length, 0) })} · {bytes(new Blob([output]).size)}
            </span>
          }
          bodyClassName="p-0 flex flex-col min-h-0"
          className="min-h-[320px] flex-1"
          actions={
            <>
              <div className="hidden sm:block">
                <SegmentedControl
                  size="sm"
                  value={view}
                  onChange={setView}
                  options={[
                    { value: "code", label: fmt.label },
                    { value: "table", label: msg("Table") },
                  ]}
                />
              </div>
              <DownloadButton data={output} fileName={`${table || "mock-data"}.${fmt.ext}`} mime={fmt.mime} />
              <CopyButton text={output} />
            </>
          }
        >
          {view === "table" ? (
            <PreviewTable rows={rows} fields={fields} />
          ) : (
            <>
              <pre className="kp-scroll min-h-0 flex-1 overflow-auto whitespace-pre p-3 font-mono text-[12px] leading-relaxed text-ink">{preview.text}</pre>
              {preview.cut > 0 && (
                <p className="border-t-2 border-ink bg-butter-soft px-3 py-1.5 text-[11px] font-semibold text-ink">
                  {t("Showing the first {shown} of {total} lines. Copy and Download include everything.", { shown: PREVIEW_LINES, total: num(preview.cut, 0) })}
                </p>
              )}
            </>
          )}
        </Panel>
        <p className="text-[11px] text-ink-muted">{t("The same seed and fields always give the same data, so tests and screenshots stay stable. All data is invented and generated in your browser.")}</p>
      </div>
    </div>
  );
}

function SmallNum({ label, value, onChange }: { label: string; value?: number; onChange: (v: number) => void }) {
  const t = useT();
  return (
    <label className="flex items-center gap-1">
      {t(label)}
      <input
        type="number"
        value={Number.isFinite(value) ? value : ""}
        onChange={(e) => {
          const v = parseFloat(e.target.value);
          if (!Number.isNaN(v)) onChange(v);
        }}
        className="w-20 min-w-0 rounded-md border-2 border-ink bg-white px-2 py-1 font-mono text-xs text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-violet"
      />
    </label>
  );
}

function PreviewTable({ rows, fields }: { rows: Row[]; fields: MockField[] }) {
  const t = useT();
  const shown = rows.slice(0, 100);
  const cols = fields.filter((f) => rows[0] && f.name in rows[0]);
  return (
    <div className="kp-scroll min-h-0 flex-1 overflow-auto">
      <table className="w-full border-collapse text-left text-[12px]">
        <thead className="sticky top-0 bg-butter-soft">
          <tr>
            {cols.map((f) => (
              <th key={f.key} scope="col" className="whitespace-nowrap border-b-2 border-ink px-2.5 py-1.5 font-display text-[11px] font-bold text-ink">
                {f.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {shown.map((r, i) => (
            <tr key={i} className="border-b border-ink/10 odd:bg-white even:bg-cream/60">
              {cols.map((f) => (
                <td key={f.key} className="max-w-[240px] truncate whitespace-nowrap px-2.5 py-1 font-mono text-ink">
                  {r[f.name] === null ? <span className="text-ink-muted">null</span> : String(r[f.name])}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {rows.length > shown.length && <p className="px-3 py-2 text-[11px] text-ink-muted">{t("First 100 of {count} rows.", { count: num(rows.length, 0) })}</p>}
    </div>
  );
}

function uniqueName(fs: MockField[]): string {
  let i = fs.length + 1;
  while (fs.some((f) => f.name === `field_${i}`)) i++;
  return `field_${i}`;
}

function typeNameFor(table: string): string {
  const base = table.replace(/[^A-Za-z0-9]+(.)?/g, (_, c: string | undefined) => (c ? c.toUpperCase() : "")).replace(/^\d+/, "");
  const singular = base.replace(/ies$/, "y").replace(/s$/, "");
  return singular ? singular.charAt(0).toUpperCase() + singular.slice(1) : "Row";
}

/** A tiny live sample of the template: its first columns and three rows from a fixed seed. */
function TemplateThumb({ template, faker }: { template: MockTemplate; faker: Faker | null }) {
  const t = useT();
  const cols = template.fields.slice(0, 3);
  const rows = useMemo(() => (faker ? generateRows(faker, fromTemplateStatic(template), 3, 7) : null), [faker, template]);
  return (
    <div className="absolute inset-0 flex flex-col bg-white p-1.5">
      <div className="mb-1 flex items-center justify-between gap-1 font-mono text-[9px] font-bold text-ink-muted">
        <span className="truncate">{template.table}</span>
        <span className="shrink-0">{t("{count} cols", { count: template.fields.length })}</span>
      </div>
      <table className="w-full table-fixed border-collapse font-mono text-[9px] leading-tight text-ink">
        <thead>
          <tr className="bg-butter-soft">
            {cols.map((c) => (
              <th key={c.name} scope="col" className="truncate border border-ink/20 px-1 py-0.5 text-left font-bold">
                {c.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {[0, 1, 2].map((i) => (
            <tr key={i}>
              {cols.map((c) => (
                <td key={c.name} className="truncate border border-ink/10 px-1 py-0.5">
                  {rows ? String(rows[i]?.[c.name] ?? "") : <span className="inline-block h-1.5 w-8 rounded bg-ink/10" />}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function fromTemplateStatic(tpl: MockTemplate): MockField[] {
  return tpl.fields.map((f, i) => ({ ...f, key: String(i) }));
}
