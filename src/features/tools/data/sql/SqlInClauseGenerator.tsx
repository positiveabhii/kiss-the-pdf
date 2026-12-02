"use client";

import { useCallback, useState } from "react";
import { Checkbox, Field, Select, TextInput } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { TextTransformTool } from "@/features/tools/kit/TextTransformTool";
import { num } from "@/features/tools/kit/format";
import { buildInClause, DEFAULT_IN_OPTIONS, type InClauseOptions } from "./in-clause";

const SAMPLE = `10452
10453
10477
10452
10501
10533`;

/** A pasted list → `column IN (…)`, quoted, deduplicated and split into chunks. */
export default function SqlInClauseGenerator() {
  const [o, setO] = useState<InClauseOptions>(DEFAULT_IN_OPTIONS);
  const set = <K extends keyof InClauseOptions>(k: K, v: InClauseOptions[K]) => setO((p) => ({ ...p, [k]: v }));

  const transform = useCallback(
    (input: string) => {
      const r = buildInClause(input, o);
      if (!r.count) throw new Error("No values found. Paste one value per line, or separate them with commas or tabs.");
      const parts = [`${num(r.count, 0)} value${r.count === 1 ? "" : "s"}`];
      if (r.duplicates) parts.push(`${num(r.duplicates, 0)} duplicate${r.duplicates === 1 ? "" : "s"} removed`);
      if (r.chunks > 1) parts.push(`split into ${r.chunks} lists of up to ${num(o.chunk, 0)}`);
      return {
        output: r.sql,
        note: `${parts.join(", ")}.`,
        warning: o.dialect === "oracle" && (o.chunk === 0 || o.chunk > 1000) && r.count > 1000 ? "Oracle rejects more than 1000 items in one IN list (ORA-01795). Set Chunk size to 1000 or less." : undefined,
      };
    },
    [o]
  );

  return (
    <TextTransformTool
      transform={transform}
      sample={SAMPLE}
      inputLabel="Values"
      outputLabel="IN clause"
      inputPlaceholder={"Paste a column from a spreadsheet, one value per line,\nor a comma-separated list"}
      outputFileName="in-clause.sql"
      outputMime="application/sql"
      acceptFile=".txt,.csv,text/plain,text/csv"
      options={
        <>
          <Field label="Column" htmlFor="in-col">
            <TextInput id="in-col" value={o.column} onChange={(e) => set("column", e.target.value)} placeholder="(list only)" className="w-36 font-mono" spellCheck={false} />
          </Field>
          <SegmentedControl
            label="Quotes"
            size="sm"
            value={o.quote}
            onChange={(v) => set("quote", v)}
            options={[
              { value: "auto", label: "Auto" },
              { value: "always", label: "Always" },
              { value: "never", label: "Never" },
            ]}
          />
          <Field label="Database" htmlFor="in-db">
            <Select
              id="in-db"
              value={o.dialect}
              onChange={(v) => set("dialect", v)}
              options={[
                { value: "mysql", label: "MySQL / MariaDB" },
                { value: "postgresql", label: "PostgreSQL" },
                { value: "sqlite", label: "SQLite" },
                { value: "sqlserver", label: "SQL Server (N'…')" },
                { value: "oracle", label: "Oracle" },
              ]}
            />
          </Field>
          <Field label="Sort" htmlFor="in-sort">
            <Select
              id="in-sort"
              value={o.sort}
              onChange={(v) => set("sort", v)}
              options={[
                { value: "none", label: "Keep order" },
                { value: "asc", label: "Ascending" },
                { value: "desc", label: "Descending" },
              ]}
            />
          </Field>
          <Field label="Chunk size" htmlFor="in-chunk">
            <TextInput id="in-chunk" type="number" min={0} value={String(o.chunk)} onChange={(e) => set("chunk", Math.max(0, Number(e.target.value) || 0))} className="w-24 font-mono" />
          </Field>
          <div className="flex flex-wrap gap-x-4 gap-y-2">
            <Checkbox id="in-dedupe" label="Remove duplicates" checked={o.dedupe} onChange={(v) => set("dedupe", v)} />
            <Checkbox id="in-not" label="NOT IN" checked={o.negate} onChange={(v) => set("negate", v)} />
            <Checkbox id="in-lines" label="One value per line" checked={o.multiline} onChange={(v) => set("multiline", v)} />
          </div>
        </>
      }
    />
  );
}
