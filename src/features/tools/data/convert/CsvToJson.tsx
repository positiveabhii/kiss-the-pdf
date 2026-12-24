"use client";

import { useCallback, useState } from "react";
import { Checkbox, Field, Select } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { TextTransformTool } from "@/features/tools/kit/TextTransformTool";
import { num } from "@/features/tools/kit/format";
import { delimiterName } from "../csv/csv-core";
import { csvToJson, type EmptyAs, type JsonIndent, type JsonShape } from "./csv-json";
import { DelimiterPicker } from "./controls";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const SAMPLE = `id,name,email,zip,active,score,address.city,address.country
1,Ada Lovelace,ada@example.com,02139,true,98.5,London,UK
2,Linus Torvalds,linus@example.com,97201,false,87,Portland,US
3,"Grace Hopper, RADM",grace@example.com,10001,true,,New York,US`;

/** CSV → JSON with type inference, nesting, keyed output and JSON Lines. */
export default function CsvToJson() {
  const t = useT();
  const [delimiter, setDelimiter] = useState("");
  const [header, setHeader] = useState(true);
  const [shape, setShape] = useState<JsonShape>("objects");
  const [keyColumn, setKeyColumn] = useState("");
  const [types, setTypes] = useState(true);
  const [nested, setNested] = useState(false);
  const [empty, setEmpty] = useState<EmptyAs>("null");
  const [indent, setIndent] = useState<JsonIndent>("2");
  const [jsonl, setJsonl] = useState(false);
  const [columns, setColumns] = useState<string[]>([]);

  const transform = useCallback(
    (input: string) => {
      const r = csvToJson(input, { delimiter, header, shape, keyColumn: keyColumn || undefined, types, nested, empty, indent, jsonl }, t);
      setColumns((prev) => (prev.join("\u0000") === r.columns.join("\u0000") ? prev : r.columns));
      return {
        output: r.output,
        note: [t("{rows} row(s) × {columns} column(s), {delimiter}-delimited.", { rows: num(r.rows, 0), columns: r.columns.length, delimiter: t(delimiterName(r.delimiter)) }), ...r.notes].join(" "),
        warning: r.warnings.join(" ") || undefined,
      };
    },
    [delimiter, header, shape, keyColumn, types, nested, empty, indent, jsonl, t]
  );

  return (
    <TextTransformTool
      transform={transform}
      sample={SAMPLE}
      inputLabel="CSV"
      outputLabel={jsonl ? "JSON Lines" : "JSON"}
      inputPlaceholder={msg("Paste CSV, e.g.\nid,name\n1,Ada")}
      outputFileName={jsonl ? "data.jsonl" : "data.json"}
      outputMime={jsonl ? "application/x-ndjson" : "application/json"}
      acceptFile=".csv,.tsv,.txt,text/csv,text/tab-separated-values,text/plain"
      options={
        <>
          <SegmentedControl
            label={msg("Output")}
            size="sm"
            value={shape}
            onChange={setShape}
            options={[
              { value: "objects", label: msg("Objects") },
              { value: "arrays", label: msg("Arrays") },
              { value: "keyed", label: msg("Keyed by") },
            ]}
          />
          {shape === "keyed" && (
            <Field label={msg("Key column")} htmlFor="c2j-key">
              <Select
                id="c2j-key"
                value={keyColumn && columns.includes(keyColumn) ? keyColumn : columns[0] ?? ""}
                onChange={setKeyColumn}
                options={columns.length ? columns.map((c) => ({ value: c, label: c })) : [{ value: "", label: msg("First column") }]}
              />
            </Field>
          )}
          <DelimiterPicker id="c2j-delim" label={msg("Delimiter")} value={delimiter} onChange={setDelimiter} allowAuto />
          <Field label={msg("Empty cells")} htmlFor="c2j-empty">
            <Select
              id="c2j-empty"
              value={empty}
              onChange={setEmpty}
              options={[
                { value: "null", label: "null" },
                { value: "empty", label: msg('Empty string ""') },
                { value: "omit", label: msg("Leave key out") },
              ]}
            />
          </Field>
          <SegmentedControl
            label={msg("Indent")}
            size="sm"
            value={indent}
            onChange={setIndent}
            options={[
              { value: "2", label: "2" },
              { value: "4", label: "4" },
              { value: "tab", label: msg("Tab") },
              { value: "min", label: msg("Min") },
            ]}
          />
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pb-1">
            <Checkbox id="c2j-header" label={msg("First row is header")} checked={header} onChange={setHeader} />
            <Checkbox id="c2j-types" label={msg("Detect numbers & booleans")} checked={types} onChange={setTypes} />
            <Checkbox id="c2j-nested" label={msg("Nest a.b headers")} checked={nested} onChange={setNested} />
            <Checkbox id="c2j-jsonl" label="JSON Lines" checked={jsonl} onChange={setJsonl} />
          </div>
        </>
      }
    />
  );
}
