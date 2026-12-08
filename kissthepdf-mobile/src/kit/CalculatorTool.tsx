import { useMemo, useState } from "react";
import { View } from "react-native";
import { RotateCcw } from "lucide-react-native";
import { Button, Card, Field, Notice, NumberField, Row, Segmented, Select, T, TextField, Toggle } from "@/ui/primitives";
import { CURRENCIES, defaultCurrency, isoDate } from "./format";
import { BreakdownBar, DataTable, ResultHero, StatGrid } from "./results";

/**
 * Mobile implementation of the website's schema-driven calculator
 * (kissthepdf-web/src/features/tools/kit/CalculatorTool.tsx). Same types and
 * props, so the web calculators' FIELDS + compute run unchanged: declare the
 * fields and a pure `compute`, get inputs on top and live results below.
 */
export type CalcField =
  | { key: string; label: string; kind: "number"; default: number; min?: number; max?: number; step?: number; suffix?: string; prefix?: string; hint?: string }
  | { key: string; label: string; kind: "select"; default: string; options: { value: string; label: string }[]; hint?: string }
  | { key: string; label: string; kind: "segmented"; default: string; options: { value: string; label: string }[] }
  | { key: string; label: string; kind: "date"; /** "today" or yyyy-mm-dd */ default: string; hint?: string }
  | { key: string; label: string; kind: "time"; default: string; hint?: string }
  | { key: string; label: string; kind: "text"; default: string; placeholder?: string; hint?: string }
  | { key: string; label: string; kind: "toggle"; default: boolean }
  | { key: string; label: string; kind: "currency" };

export type CalcValues = {
  /** Number field (NaN if empty). */
  n: (key: string) => number;
  /** Select / segmented / date / time / text / currency field. */
  s: (key: string) => string;
  /** Toggle field. */
  b: (key: string) => boolean;
};

export type CalcResult = {
  primary?: { label: string; value: string; sub?: string };
  items?: { label: string; value: string; hint?: string }[];
  breakdown?: { label: string; value: number; display?: string; tone?: string }[];
  table?: { caption?: string; columns: string[]; rows: (string | number)[][]; csvName?: string };
  notes?: string[];
  /** A message about invalid input; shown instead of results. */
  error?: string;
};

type Raw = Record<string, string | boolean>;

function initial(fields: CalcField[]): Raw {
  const out: Raw = {};
  for (const f of fields) {
    if (f.kind === "currency") out[f.key] = defaultCurrency();
    else if (f.kind === "date") out[f.key] = f.default === "today" ? isoDate() : f.default;
    else if (f.kind === "toggle") out[f.key] = f.default;
    else out[f.key] = String(f.default);
  }
  return out;
}

/** Pure evaluation, shared by the screen and the tests. */
export function evaluate(fields: CalcField[], compute: (v: CalcValues) => CalcResult, raw: Raw = initial(fields)): CalcResult {
  const v: CalcValues = {
    n: (k) => {
      const x = raw[k];
      return typeof x === "string" && x.trim() !== "" ? Number(x) : NaN;
    },
    s: (k) => String(raw[k] ?? ""),
    b: (k) => raw[k] === true,
  };
  try {
    return compute(v);
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Check the values." };
  }
}

export function CalculatorTool({
  fields,
  compute,
  footer,
}: {
  fields: CalcField[];
  compute: (v: CalcValues) => CalcResult;
  columns?: 1 | 2;
  footer?: React.ReactNode;
}) {
  const [raw, setRaw] = useState<Raw>(() => initial(fields));
  const [version, setVersion] = useState(0);
  const set = (k: string, v: string | boolean) => setRaw((r) => ({ ...r, [k]: v }));
  const result = useMemo(() => evaluate(fields, compute, raw), [fields, compute, raw]);

  return (
    <View style={{ gap: 16 }}>
      <Card key={version}>
        <Row style={{ justifyContent: "space-between" }}>
          <T variant="label">Inputs</T>
          <Button
            small
            kind="ghost"
            icon={RotateCcw}
            title="Reset"
            onPress={() => {
              setRaw(initial(fields));
              setVersion((x) => x + 1);
            }}
          />
        </Row>
        {fields.map((f) => {
          switch (f.kind) {
            case "number":
              return (
                <Field key={f.key} label={f.label} hint={f.hint}>
                  <NumberField
                    value={typeof raw[f.key] === "string" && (raw[f.key] as string).trim() !== "" ? Number(raw[f.key]) : NaN}
                    onChange={(v) => set(f.key, Number.isFinite(v) ? String(v) : "")}
                    prefix={f.prefix}
                    suffix={f.suffix}
                  />
                </Field>
              );
            case "select":
              return (
                <Field key={f.key} label={f.label} hint={f.hint}>
                  <Select title={f.label} value={raw[f.key] as string} onChange={(v) => set(f.key, v)} options={f.options} />
                </Field>
              );
            case "segmented":
              return f.options.length > 3 || f.options.some((o) => o.label.length > 18) ? (
                <Field key={f.key} label={f.label}>
                  <Select title={f.label} value={raw[f.key] as string} onChange={(v) => set(f.key, v)} options={f.options} />
                </Field>
              ) : (
                <Segmented key={f.key} label={f.label} value={raw[f.key] as string} onChange={(v) => set(f.key, v)} options={f.options} />
              );
            case "currency":
              return (
                <Field key={f.key} label={f.label}>
                  <Select title={f.label} value={raw[f.key] as string} onChange={(v) => set(f.key, v)} options={CURRENCIES.map((c) => ({ value: c, label: c }))} />
                </Field>
              );
            case "date":
            case "time":
              return (
                <Field key={f.key} label={f.label} hint={f.hint ?? (f.kind === "date" ? "Format: YYYY-MM-DD" : "Format: HH:MM (24-hour)")}>
                  <TextField
                    mono
                    value={raw[f.key] as string}
                    placeholder={f.kind === "date" ? "2026-12-31" : "14:30"}
                    keyboardType="numbers-and-punctuation"
                    onChangeText={(t) => set(f.key, t)}
                  />
                </Field>
              );
            case "text":
              return (
                <Field key={f.key} label={f.label} hint={f.hint}>
                  <TextField value={raw[f.key] as string} placeholder={f.placeholder} onChangeText={(t) => set(f.key, t)} />
                </Field>
              );
            case "toggle":
              return <Toggle key={f.key} label={f.label} checked={raw[f.key] === true} onChange={(v) => set(f.key, v)} />;
          }
          return null;
        })}
      </Card>

      {result.error ? (
        <Notice tone="warning">{result.error}</Notice>
      ) : (
        <View style={{ gap: 12 }}>
          {result.primary ? <ResultHero label={result.primary.label} value={result.primary.value} sub={result.primary.sub} /> : null}
          {result.items && result.items.length > 0 ? <StatGrid items={result.items} /> : null}
          {result.breakdown && result.breakdown.length > 0 ? <BreakdownBar parts={result.breakdown} /> : null}
          {result.table && result.table.rows.length > 0 ? <DataTable columns={result.table.columns} rows={result.table.rows} caption={result.table.caption} csvName={result.table.csvName} /> : null}
          {result.notes?.map((n) => (
            <Notice key={n}>{n}</Notice>
          ))}
        </View>
      )}
      {footer}
    </View>
  );
}
