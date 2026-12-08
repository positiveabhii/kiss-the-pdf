"use client";

import { useCallback, useState } from "react";
import { Checkbox } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { TextTransformTool } from "@/features/tools/kit/TextTransformTool";
import { num } from "@/features/tools/kit/format";
import { delimiterName, detectDelimiter, type QuoteStyle } from "../csv/csv-core";
import { readDelimiter, reformatCsv } from "./reformat";
import { DelimiterPicker, QuotePicker } from "./controls";

const SAMPLES: Record<string, string> = {
  ",": `name,city,amount,notes
Ada Lovelace,"London, UK",1250.50,"Said ""hello"""
Linus Torvalds,Portland,980,
Grace Hopper,New York,2100.75,Navy`,
  "\t": "name\tcity\tamount\tnotes\nAda Lovelace\tLondon, UK\t1250.50\tSaid \"hello\"\nLinus Torvalds\tPortland\t980\t\nGrace Hopper\tNew York\t2100.75\tNavy",
  ";": `name;city;amount
Ada Lovelace;London, UK;1250,50
Linus Torvalds;Portland;980`,
};

const MESSY = `  name , city,amount,formula
Ada Lovelace,  London ,1250.5,=SUM(C2:C3)
Linus Torvalds,Portland

,,,
Grace Hopper,"New York",2100.75,@cmd
`;

const plural = (n: number, one: string, many: string) => `${num(n, 0)} ${n === 1 ? one : many}`;

const fileExt = (d: string) => (d === "\t" ? "tsv" : d === "," ? "csv" : "txt");

/**
 * Shared engine for the delimiter converter (and its TSV↔CSV presets) and the
 * CSV formatter. Cells are kept exactly; only delimiters, quoting, line endings
 * and (in format mode) whitespace and empty rows change.
 */
export function CsvReformat({ mode, from: initialFrom = "", to: initialTo }: { mode: "delimiter" | "format"; from?: string; to?: string }) {
  const [from, setFrom] = useState(readDelimiter(initialFrom));
  const [to, setTo] = useState(readDelimiter(initialTo ?? (mode === "format" ? "same" : "\t")));
  const [quote, setQuote] = useState<QuoteStyle>("minimal");
  const [newline, setNewline] = useState<"\r\n" | "\n">(mode === "format" ? "\r\n" : "\n");
  const [trim, setTrim] = useState(mode === "format");
  const [removeEmpty, setRemoveEmpty] = useState(mode === "format");
  const [pad, setPad] = useState(mode === "format");
  const [bom, setBom] = useState(false);
  const [escapeFormulas, setEscapeFormulas] = useState(false);
  const [detected, setDetected] = useState(",");

  const outDelim = to === "same" ? detected : to || ",";

  const transform = useCallback(
    (input: string) => {
      const inDelim = from || detectDelimiter(input);
      const target = to === "same" ? inDelim : to || ",";
      setDetected(inDelim);
      const r = reformatCsv(input, {
        from: inDelim,
        to: target,
        quote,
        newline,
        ...(mode === "format" ? { trim, removeEmpty, pad, bom, escapeFormulas } : { bom }),
      });
      if (!r.rows) throw new Error("No rows found. Paste CSV or open a file.");
      const parts = [`${plural(r.rows, "row", "rows")}, ${delimiterName(r.from)} → ${delimiterName(target)}.`];
      if (mode === "format") {
        if (r.trimmed) parts.push(`${plural(r.trimmed, "cell", "cells")} trimmed.`);
        if (r.removed) parts.push(`${plural(r.removed, "empty row", "empty rows")} removed.`);
        if (r.padded) parts.push(`${plural(r.padded, "short row", "short rows")} padded.`);
      }
      const warning = r.problemLines.length
        ? `Quote problems on line${r.problemLines.length === 1 ? "" : "s"} ${r.problemLines.slice(0, 8).join(", ")}${r.problemLines.length > 8 ? "…" : ""}: check those rows in the output. The CSV Validator explains each one.`
        : undefined;
      return { output: r.output, note: parts.join(" "), warning };
    },
    [mode, from, to, quote, newline, trim, removeEmpty, pad, bom, escapeFormulas]
  );

  const sample = mode === "format" ? MESSY : SAMPLES[from] ?? SAMPLES[","];

  return (
    <TextTransformTool
      transform={transform}
      sample={sample}
      inputLabel={from === "\t" ? "TSV" : "CSV"}
      outputLabel={outDelim === "\t" ? "TSV" : mode === "format" ? "Formatted CSV" : "Converted"}
      inputPlaceholder={from === "\t" ? "Paste tab-separated data, e.g. copied from a spreadsheet" : "Paste CSV or drop a .csv file"}
      outputFileName={`${mode === "format" ? "formatted" : "converted"}.${fileExt(outDelim)}`}
      outputMime={outDelim === "\t" ? "text/tab-separated-values;charset=utf-8" : "text/csv;charset=utf-8"}
      acceptFile=".csv,.tsv,.tab,.txt,.psv,text/csv,text/tab-separated-values,text/plain"
      swappable={mode === "delimiter"}
      options={
        <>
          <DelimiterPicker id={`${mode}-from`} label="Input delimiter" value={from} onChange={setFrom} allowAuto />
          <DelimiterPicker id={`${mode}-to`} label="Output delimiter" value={to} onChange={setTo} allowSame={mode === "format"} />
          <QuotePicker id={`${mode}-quote`} value={quote} onChange={setQuote} />
          <SegmentedControl
            label="Line endings"
            size="sm"
            value={newline}
            onChange={setNewline}
            options={[
              { value: "\r\n", label: "CRLF (Windows)" },
              { value: "\n", label: "LF (Mac/Linux)" },
            ]}
          />
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pb-1">
            {mode === "format" && (
              <>
                <Checkbox id="fmt-trim" label="Trim spaces" checked={trim} onChange={setTrim} />
                <Checkbox id="fmt-empty" label="Remove empty rows" checked={removeEmpty} onChange={setRemoveEmpty} />
                <Checkbox id="fmt-pad" label="Pad short rows" checked={pad} onChange={setPad} />
                <Checkbox id="fmt-formula" label="Escape formulas" checked={escapeFormulas} onChange={setEscapeFormulas} />
              </>
            )}
            <Checkbox id={`${mode}-bom`} label="BOM for Excel" checked={bom} onChange={setBom} />
          </div>
        </>
      }
    />
  );
}
