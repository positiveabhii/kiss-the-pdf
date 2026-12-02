"use client";

import { useCallback, useState } from "react";
import { Checkbox, Field, Select } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { TextTransformTool } from "@/features/tools/kit/TextTransformTool";
import { num } from "@/features/tools/kit/format";
import type { QuoteStyle } from "../csv/csv-core";
import { jsonToCsv, type ArrayMode } from "./json-csv";
import { ColumnPicker, DelimiterPicker, QuotePicker } from "./controls";

const SAMPLE = `[
  { "id": 1, "name": "Ada Lovelace", "email": "ada@example.com", "address": { "city": "London", "country": "UK" }, "tags": ["math", "poetry"] },
  { "id": 2, "name": "Linus Torvalds", "email": "linus@example.com", "address": { "city": "Portland", "country": "US" }, "tags": ["kernel"] },
  { "id": 3, "name": "Grace Hopper", "address": { "city": "New York" }, "active": true }
]`;

/** JSON (arrays, objects, JSON Lines) → CSV with flattening and a column picker. */
export default function JsonToCsv() {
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
      const r = jsonToCsv(input, { delimiter: delimiter || ",", quote, flatten, arrays, header, bom, exclude: [...excluded] });
      setAllColumns((prev) => (prev.join("\u0000") === r.allColumns.join("\u0000") ? prev : r.allColumns));
      return {
        output: r.output,
        note: [`${num(r.rows, 0)} row${r.rows === 1 ? "" : "s"} × ${r.columns.length} of ${r.allColumns.length} columns.`, r.note].filter(Boolean).join(" "),
      };
    },
    [delimiter, quote, flatten, arrays, header, bom, excluded]
  );

  return (
    <TextTransformTool
      transform={transform}
      sample={SAMPLE}
      inputLabel="JSON"
      outputLabel={delimiter === "\t" ? "TSV" : "CSV"}
      inputPlaceholder={'Paste a JSON array, e.g.\n[{"id":1,"name":"Ada"}]'}
      outputFileName={delimiter === "\t" ? "data.tsv" : "data.csv"}
      outputMime={delimiter === "\t" ? "text/tab-separated-values;charset=utf-8" : "text/csv;charset=utf-8"}
      acceptFile=".json,.jsonl,.ndjson,application/json,text/plain"
      options={
        <>
          <ColumnPicker columns={allColumns} excluded={excluded} onChange={setExcluded} />
          <DelimiterPicker id="j2c-delim" label="Delimiter" value={delimiter} onChange={setDelimiter} />
          <QuotePicker id="j2c-quote" value={quote} onChange={setQuote} />
          <Field label="Arrays" htmlFor="j2c-arrays">
            <Select
              id="j2c-arrays"
              value={arrays}
              onChange={setArrays}
              options={[
                { value: "json", label: 'As JSON ["a","b"]' },
                { value: "join", label: "Joined a; b" },
                { value: "index", label: "Own columns tags.0" },
              ]}
            />
          </Field>
          <SegmentedControl
            label="Nested objects"
            size="sm"
            value={flatten ? "flat" : "json"}
            onChange={(v) => setFlatten(v === "flat")}
            options={[
              { value: "flat", label: "a.b columns" },
              { value: "json", label: "JSON text" },
            ]}
          />
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pb-1">
            <Checkbox id="j2c-header" label="Header row" checked={header} onChange={setHeader} />
            <Checkbox id="j2c-bom" label="BOM for Excel" checked={bom} onChange={setBom} />
          </div>
        </>
      }
    />
  );
}
