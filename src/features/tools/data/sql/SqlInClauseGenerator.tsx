"use client";

import { useCallback, useState } from "react";
import { Checkbox, Field, Select, TextInput } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { TextTransformTool } from "@/features/tools/kit/TextTransformTool";
import { num } from "@/features/tools/kit/format";
import { buildInClause, DEFAULT_IN_OPTIONS, type InClauseOptions } from "./in-clause";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const SAMPLE = `10452
10453
10477
10452
10501
10533`;

/** A pasted list → `column IN (…)`, quoted, deduplicated and split into chunks. */
export default function SqlInClauseGenerator() {
  const t = useT();
  const [o, setO] = useState<InClauseOptions>(DEFAULT_IN_OPTIONS);
  const set = <K extends keyof InClauseOptions>(k: K, v: InClauseOptions[K]) => setO((p) => ({ ...p, [k]: v }));

  const transform = useCallback(
    (input: string) => {
      const r = buildInClause(input, o);
      if (!r.count) throw new Error(msg("No values found. Paste one value per line, or separate them with commas or tabs."));
      const parts = [r.count === 1 ? t("1 value") : t("{count} values", { count: num(r.count, 0) })];
      if (r.duplicates) parts.push(r.duplicates === 1 ? t("1 duplicate removed") : t("{count} duplicates removed", { count: num(r.duplicates, 0) }));
      if (r.chunks > 1) parts.push(t("split into {lists} lists of up to {size}", { lists: r.chunks, size: num(o.chunk, 0) }));
      return {
        output: r.sql,
        note: `${parts.join(", ")}.`,
        warning: o.dialect === "oracle" && (o.chunk === 0 || o.chunk > 1000) && r.count > 1000 ? msg("Oracle rejects more than 1000 items in one IN list (ORA-01795). Set Chunk size to 1000 or less.") : undefined,
      };
    },
    [o, t]
  );

  return (
    <TextTransformTool
      transform={transform}
      sample={SAMPLE}
      inputLabel={msg("Values")}
      outputLabel={msg("IN clause")}
      inputPlaceholder={msg("Paste a column from a spreadsheet, one value per line,\nor a comma-separated list")}
      outputFileName="in-clause.sql"
      outputMime="application/sql"
      acceptFile=".txt,.csv,text/plain,text/csv"
      options={
        <>
          <Field label={msg("Column")} htmlFor="in-col">
            <TextInput id="in-col" value={o.column} onChange={(e) => set("column", e.target.value)} placeholder={t("(list only)")} className="w-36 font-mono" spellCheck={false} />
          </Field>
          <SegmentedControl
            label={msg("Quotes")}
            size="sm"
            value={o.quote}
            onChange={(v) => set("quote", v)}
            options={[
              { value: "auto", label: msg("Auto") },
              { value: "always", label: msg("Always") },
              { value: "never", label: msg("Never") },
            ]}
          />
          <Field label={msg("Database")} htmlFor="in-db">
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
          <Field label={msg("Sort")} htmlFor="in-sort">
            <Select
              id="in-sort"
              value={o.sort}
              onChange={(v) => set("sort", v)}
              options={[
                { value: "none", label: msg("Keep order") },
                { value: "asc", label: msg("Ascending") },
                { value: "desc", label: msg("Descending") },
              ]}
            />
          </Field>
          <Field label={msg("Chunk size")} htmlFor="in-chunk">
            <TextInput id="in-chunk" type="number" min={0} value={String(o.chunk)} onChange={(e) => set("chunk", Math.max(0, Number(e.target.value) || 0))} className="w-24 font-mono" />
          </Field>
          <div className="flex flex-wrap gap-x-4 gap-y-2">
            <Checkbox id="in-dedupe" label={msg("Remove duplicates")} checked={o.dedupe} onChange={(v) => set("dedupe", v)} />
            <Checkbox id="in-not" label="NOT IN" checked={o.negate} onChange={(v) => set("negate", v)} />
            <Checkbox id="in-lines" label={msg("One value per line")} checked={o.multiline} onChange={(v) => set("multiline", v)} />
          </div>
        </>
      }
    />
  );
}
