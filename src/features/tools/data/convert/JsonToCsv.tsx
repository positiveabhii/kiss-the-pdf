"use client";

import { useCallback, useState } from "react";
import { Checkbox, Field, Select } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { TextTransformTool } from "@/features/tools/kit/TextTransformTool";
import { num } from "@/features/tools/kit/format";
import type { QuoteStyle } from "../csv/csv-core";
import { jsonToCsv, type ArrayMode } from "./json-csv";
import { ColumnPicker, DelimiterPicker, QuotePicker } from "./controls";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const SAMPLE = `[
  { "id": 1, "name": "Ada Lovelace", "email": "ada@example.com", "address": { "city": "London", "country": "UK" }, "tags": ["math", "poetry"] },
  { "id": 2, "name": "Linus Torvalds", "email": "linus@example.com", "address": { "city": "Portland", "country": "US" }, "tags": ["kernel"] },
  { "id": 3, "name": "Grace Hopper", "address": { "city": "New York" }, "active": true }
]`;

/** JSON (arrays, objects, JSON Lines) → CSV with flattening and a column picker. */
export default function JsonToCsv() {
  const t = useT();
  const [delimiter, setDelimiter] = useState(",");
  const [quote, setQuote] = useState<QuoteStyle>("minimal");
  const [flatten, setFlatten] = useState(true);
  const [arrays, setArrays] = useState<ArrayMode>("json");
  const [header, setHeader] = useState(true);
  const [bom, setBom] = useState(false);
  const [allColumns, setAllColumns] = useState<string[]>([]);
  const [excluded, setExcluded] = useState<Set<string>>(new Set());

  const transform = useCallback(
    (input: string) => {
      const r = jsonToCsv(input, { delimiter: delimiter || ",", quote, flatten, arrays, header, bom, exclude: [...excluded] }, t);
      setAllColumns((prev) => (prev.join("\u0000") === r.allColumns.join("\u0000") ? prev : r.allColumns));
      return {
        output: r.output,
        note: [r.rows === 1 ? t("1 row × {shown} of {total} columns.", { shown: r.columns.length, total: r.allColumns.length }) : t("{count} rows × {shown} of {total} columns.", { count: num(r.rows, 0), shown: r.columns.length, total: r.allColumns.length }), r.note].filter(Boolean).join(" "),
      };
    },
    [delimiter, quote, flatten, arrays, header, bom, excluded, t]
  );

  return (
    <TextTransformTool
      transform={transform}
      sample={SAMPLE}
      inputLabel="JSON"
      outputLabel={delimiter === "\t" ? "TSV" : "CSV"}
      inputPlaceholder={msg('Paste a JSON array, e.g.\n[{"id":1,"name":"Ada"}]')}
      outputFileName={delimiter === "\t" ? "data.tsv" : "data.csv"}
      outputMime={delimiter === "\t" ? "text/tab-separated-values;charset=utf-8" : "text/csv;charset=utf-8"}
      acceptFile=".json,.jsonl,.ndjson,application/json,text/plain"
      options={
        <>
          <ColumnPicker columns={allColumns} excluded={excluded} onChange={setExcluded} />
          <DelimiterPicker id="j2c-delim" label={msg("Delimiter")} value={delimiter} onChange={setDelimiter} />
          <QuotePicker id="j2c-quote" value={quote} onChange={setQuote} />
          <Field label={msg("Arrays")} htmlFor="j2c-arrays">
            <Select
              id="j2c-arrays"
              value={arrays}
              onChange={setArrays}
              options={[
                { value: "json", label: msg('As JSON ["a","b"]') },
                { value: "join", label: msg("Joined a; b") },
                { value: "index", label: msg("Own columns tags.0") },
              ]}
            />
          </Field>
          <SegmentedControl
            label={msg("Nested objects")}
            size="sm"
            value={flatten ? "flat" : "json"}
            onChange={(v) => setFlatten(v === "flat")}
            options={[
              { value: "flat", label: msg("a.b columns") },
              { value: "json", label: msg("JSON text") },
            ]}
          />
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pb-1">
            <Checkbox id="j2c-header" label={msg("Header row")} checked={header} onChange={setHeader} />
            <Checkbox id="j2c-bom" label={msg("BOM for Excel")} checked={bom} onChange={setBom} />
          </div>
        </>
      }
    />
  );
}
