"use client";

import { useCallback, useState } from "react";
import { Checkbox } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { TextTransformTool } from "@/features/tools/kit/TextTransformTool";
import { num } from "@/features/tools/kit/format";
import { delimiterName, detectDelimiter, type QuoteStyle } from "../csv/csv-core";
import { readDelimiter, reformatCsv } from "./reformat";
import { DelimiterPicker, QuotePicker } from "./controls";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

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
  const t = useT();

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
      if (!r.rows) throw new Error(t("No rows found. Paste CSV or open a file."));
      const names = { from: t(delimiterName(r.from)), to: t(delimiterName(target)) };
      const parts = [r.rows === 1 ? t("1 row, {from} → {to}.", names) : t("{count} rows, {from} → {to}.", { count: num(r.rows, 0), ...names })];
      if (mode === "format") {
        if (r.trimmed) parts.push(r.trimmed === 1 ? t("1 cell trimmed.") : t("{count} cells trimmed.", { count: num(r.trimmed, 0) }));
        if (r.removed) parts.push(r.removed === 1 ? t("1 empty row removed.") : t("{count} empty rows removed.", { count: num(r.removed, 0) }));
        if (r.padded) parts.push(r.padded === 1 ? t("1 short row padded.") : t("{count} short rows padded.", { count: num(r.padded, 0) }));
      }
      const warning = r.problemLines.length
        ? t("Quote problems on line(s) {lines}: check those rows in the output. The CSV Validator explains each one.", { lines: `${r.problemLines.slice(0, 8).join(", ")}${r.problemLines.length > 8 ? "…" : ""}` })
        : undefined;
      return { output: r.output, note: parts.join(" "), warning };
    },
    [mode, from, to, quote, newline, trim, removeEmpty, pad, bom, escapeFormulas, t]
  );

  const sample = mode === "format" ? MESSY : SAMPLES[from] ?? SAMPLES[","];

  return (
    <TextTransformTool
      transform={transform}
      sample={sample}
      inputLabel={from === "\t" ? "TSV" : "CSV"}
      outputLabel={outDelim === "\t" ? "TSV" : mode === "format" ? msg("Formatted CSV") : msg("Converted")}
      inputPlaceholder={from === "\t" ? msg("Paste tab-separated data, e.g. copied from a spreadsheet") : msg("Paste CSV or drop a .csv file")}
      outputFileName={`${mode === "format" ? "formatted" : "converted"}.${fileExt(outDelim)}`}
      outputMime={outDelim === "\t" ? "text/tab-separated-values;charset=utf-8" : "text/csv;charset=utf-8"}
      acceptFile=".csv,.tsv,.tab,.txt,.psv,text/csv,text/tab-separated-values,text/plain"
      swappable={mode === "delimiter"}
      options={
        <>
          <DelimiterPicker id={`${mode}-from`} label={msg("Input delimiter")} value={from} onChange={setFrom} allowAuto />
          <DelimiterPicker id={`${mode}-to`} label={msg("Output delimiter")} value={to} onChange={setTo} allowSame={mode === "format"} />
          <QuotePicker id={`${mode}-quote`} value={quote} onChange={setQuote} />
          <SegmentedControl
            label={msg("Line endings")}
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
                <Checkbox id="fmt-trim" label={msg("Trim spaces")} checked={trim} onChange={setTrim} />
                <Checkbox id="fmt-empty" label={msg("Remove empty rows")} checked={removeEmpty} onChange={setRemoveEmpty} />
                <Checkbox id="fmt-pad" label={msg("Pad short rows")} checked={pad} onChange={setPad} />
                <Checkbox id="fmt-formula" label={msg("Escape formulas")} checked={escapeFormulas} onChange={setEscapeFormulas} />
              </>
            )}
            <Checkbox id={`${mode}-bom`} label={msg("BOM for Excel")} checked={bom} onChange={setBom} />
          </div>
        </>
      }
    />
  );
}
