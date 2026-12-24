"use client";

import { useCallback, useState } from "react";
import { Checkbox, Field, Select, TextInput } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { TextTransformTool } from "@/features/tools/kit/TextTransformTool";
import { num } from "@/features/tools/kit/format";
import { delimiterName, parseCsv } from "../csv/csv-core";
import { parseJson } from "@/features/tools/developer/json-core";
import { buildTable, DEFAULT_SQL_OPTIONS, DIALECTS, generateSql, guessPrimaryKey, jsonToRows, sqlTypeName, type Dialect, type SqlOptions } from "./sql-core";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const CSV_SAMPLE = `id,name,email,signup_date,plan,monthly_spend,active
1,Asha Rao,asha@example.com,2025-03-14,pro,49.00,true
2,Liam O'Connor,liam@example.com,2025-04-02,free,0,true
3,Mei Chen,mei@example.com,2025-05-21,team,199.50,false
4,Diego Alvarez,,2025-06-09,pro,49.00,true`;

const JSON_SAMPLE = `[
  {"id": 101, "customer": "Asha Rao", "total": 129.5, "paid": true, "placed_at": "2025-06-01T10:15:00Z", "shipping": {"city": "Pune", "pin": "411001"}},
  {"id": 102, "customer": "Liam O'Connor", "total": 18, "paid": false, "placed_at": "2025-06-02T08:00:00Z", "shipping": {"city": "Dublin", "pin": null}},
  {"id": 103, "customer": "Mei Chen", "total": 342.75, "paid": true, "placed_at": "2025-06-03T16:42:10Z", "shipping": null}
]`;

/** CSV or JSON → CREATE TABLE + batched INSERTs for MySQL, PostgreSQL, SQLite or SQL Server. */
export function SqlGenerator({ source }: { source: "csv" | "json" }) {
  const t = useT();
  const [o, setO] = useState<SqlOptions>(DEFAULT_SQL_OPTIONS);
  const [table, setTable] = useState(source === "csv" ? "customers" : "orders");
  const [pk, setPk] = useState("auto");
  const [snake, setSnake] = useState(false);
  const [nested, setNested] = useState<"json" | "flatten">("json");
  const [columns, setColumns] = useState<string[]>([]);
  const set = <K extends keyof SqlOptions>(k: K, v: SqlOptions[K]) => setO((p) => ({ ...p, [k]: v }));

  const transform = useCallback(
    (input: string) => {
      let headers: string[];
      let rows: (string | null)[][];
      let jsonColumns: boolean[] | undefined;
      let note = "";
      if (source === "csv") {
        const parsed = parseCsv(input);
        if (!parsed.headers.length) throw new Error(msg("No columns found. The first line should be a header row, like id,name,email."));
        headers = parsed.headers;
        rows = parsed.rows;
        note = t("Read {rows} rows × {columns} columns ({delimiter}-separated).", { rows: num(rows.length, 0), columns: headers.length, delimiter: t(delimiterName(parsed.delimiter)) });
        if (parsed.issues.length) note += ` ${t("Row {row}: {message}", { row: parsed.issues[0].row, message: t(parsed.issues[0].message) })}`;
      } else {
        const r = jsonToRows(parseJson(input), nested, t);
        ({ headers, rows, jsonColumns } = r);
        note = t("Read {records} records with {fields} fields.", { records: num(rows.length, 0), fields: headers.length });
      }
      const built = buildTable(table, headers, rows, { snake, jsonColumns, nullTokens: o.nullTokens });
      const names = built.columns.map((c) => c.name);
      setColumns((prev) => (prev.join("\u0000") === names.join("\u0000") ? prev : names));
      const primaryKey = pk === "auto" ? guessPrimaryKey(built.columns) : pk === "none" ? "" : names.includes(pk) ? pk : "";
      const output = generateSql(built, { ...o, primaryKey });
      const types = built.columns.map((c) => `${c.name} ${sqlTypeName(c, o.dialect)}`).join(", ");
      const batches = Math.ceil(rows.length / Math.max(1, Math.min(o.batchSize, o.dialect === "sqlserver" ? 1000 : Infinity)));
      return {
        output,
        note: `${note} ${batches === 1 ? t("1 INSERT statement.") : t("{count} INSERT statements.", { count: batches })} ${t("Column types: {types}.", { types })}`,
        warning: o.dialect === "sqlserver" && o.batchSize > 1000 ? msg("SQL Server accepts at most 1000 rows per INSERT … VALUES, so batches are capped at 1000.") : undefined,
      };
    },
    [source, o, table, pk, snake, nested, t]
  );

  return (
    <TextTransformTool
      transform={transform}
      sample={source === "csv" ? CSV_SAMPLE : JSON_SAMPLE}
      inputLabel={source === "csv" ? msg("CSV (with header row)") : msg("JSON array of objects")}
      outputLabel={`${DIALECTS.find((d) => d.value === o.dialect)?.label} SQL`}
      inputPlaceholder={source === "csv" ? msg("Paste CSV or TSV, or drop a .csv file") : msg('Paste JSON, e.g. [{"id": 1, "name": "Asha"}]')}
      outputFileName={`${table || "table"}.sql`}
      outputMime="application/sql"
      acceptFile={source === "csv" ? ".csv,.tsv,.txt,text/csv,text/tab-separated-values,text/plain" : ".json,application/json,text/plain"}
      options={
        <>
          <SegmentedControl label={msg("Database")} size="sm" value={o.dialect} onChange={(v: Dialect) => set("dialect", v)} options={DIALECTS} />
          <Field label={msg("Table name")} htmlFor="sql-table">
            <TextInput id="sql-table" value={table} onChange={(e) => setTable(e.target.value)} className="w-40 font-mono" spellCheck={false} />
          </Field>
          <Field label={msg("Primary key")} htmlFor="sql-pk">
            <Select
              id="sql-pk"
              value={pk}
              onChange={setPk}
              options={[{ value: "auto", label: msg("Auto (unique id)") }, { value: "none", label: msg("None") }, ...columns.map((c) => ({ value: c, label: c }))]}
            />
          </Field>
          <Field label={msg("Rows per INSERT")} htmlFor="sql-batch">
            <TextInput
              id="sql-batch"
              type="number"
              min={1}
              max={10000}
              value={String(o.batchSize)}
              onChange={(e) => set("batchSize", Math.max(1, Number(e.target.value) || 1))}
              className="w-24 font-mono"
            />
          </Field>
          {source === "json" && (
            <SegmentedControl
              label={msg("Nested objects")}
              size="sm"
              value={nested}
              onChange={setNested}
              options={[
                { value: "json", label: msg("JSON column") },
                { value: "flatten", label: msg("Flatten a.b") },
              ]}
            />
          )}
          <div className="flex flex-wrap gap-x-4 gap-y-2">
            <Checkbox id="sql-create" label="CREATE TABLE" checked={o.createTable} onChange={(v) => set("createTable", v)} />
            <Checkbox id="sql-drop" label="DROP IF EXISTS" checked={o.dropIfExists} onChange={(v) => set("dropIfExists", v)} />
            <Checkbox id="sql-notnull" label={msg("NOT NULL where complete")} checked={o.notNull} onChange={(v) => set("notNull", v)} />
            <Checkbox id="sql-tx" label={msg("Wrap in transaction")} checked={o.transaction} onChange={(v) => set("transaction", v)} />
            <Checkbox id="sql-snake" label={msg("snake_case column names")} checked={snake} onChange={setSnake} />
            <Checkbox id="sql-null" label="NULL, N/A, NaN → NULL" checked={o.nullTokens} onChange={(v) => set("nullTokens", v)} />
          </div>
        </>
      }
    />
  );
}
