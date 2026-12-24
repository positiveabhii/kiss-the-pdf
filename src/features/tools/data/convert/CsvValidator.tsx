"use client";

import { useCallback, useState } from "react";
import { AlertCircle, AlertTriangle, CheckCircle2, Info } from "lucide-react";
import { Checkbox } from "@/features/tools/core/ui";
import { TextTransformTool } from "@/features/tools/kit/TextTransformTool";
import { num } from "@/features/tools/kit/format";
import { cn } from "@/lib/utils";
import { delimiterName } from "../csv/csv-core";
import { reportText, validateCsv, type CsvReport, type Severity } from "./validate-csv";
import { DelimiterPicker } from "./controls";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const SAMPLE = `id,name,email,amount,id
1,Ada Lovelace,ada@example.com,120.50,a1
2,Linus Torvalds,linus@example.com,98
3,"Grace Hopper",grace@example.com,n/a,a3
4,Alan "The Machine" Turing,alan@example.com,75,a4
5,Margaret Hamilton,margaret@example.com,  64 ,a5
6,"Katherine Johnson,kj@example.com,ten,a6
`;

// The report text is what TextTransformTool copies/downloads; the structured
// report for the same text is kept here so the output pane can render it.
const reports = new Map<string, CsvReport>();

const TONE: Record<Severity, { bg: string; Icon: typeof Info; label: string }> = {
  error: { bg: "bg-coral-soft", Icon: AlertCircle, label: msg("Error") },
  warning: { bg: "bg-butter-soft", Icon: AlertTriangle, label: msg("Warning") },
  info: { bg: "bg-sky-soft", Icon: Info, label: msg("Note") },
};

function ReportView({ report }: { report: CsvReport }) {
  const t = useT();
  return (
    <div className="space-y-3 text-left">
      <div className={cn("flex items-start gap-3 rounded-lg border-2 border-ink p-3", report.valid ? "bg-mint-soft" : "bg-coral-soft")}>
        {report.valid ? <CheckCircle2 size={22} className="mt-0.5 shrink-0" aria-hidden="true" /> : <AlertCircle size={22} className="mt-0.5 shrink-0" aria-hidden="true" />}
        <div className="min-w-0">
          <p className="font-display text-base font-extrabold text-ink" aria-live="polite">
            {report.valid ? (report.warnings ? t("Valid CSV, with warnings") : t("Valid CSV")) : report.errors === 1 ? t("1 error found") : t("{count} errors found", { count: num(report.errors, 0) })}
          </p>
          <p className="text-xs text-ink-soft">
            {t("{rows} data rows · {columns} columns · {delimiter}-delimited · {errors} errors · {warnings} warnings", { rows: num(report.rows, 0), columns: report.columns, delimiter: t(delimiterName(report.delimiter)), errors: num(report.errors, 0), warnings: num(report.warnings, 0) })}
          </p>
        </div>
      </div>
      {report.groups.length === 0 && <p className="text-sm text-ink-soft">{t("No problems found. Every row has the same number of cells and the quoting is correct.")}</p>}
      <ul className="space-y-2">
        {report.groups.map((g) => {
          const tone = TONE[g.severity];
          return (
            <li key={g.code} className="rounded-lg border-2 border-ink bg-white">
              <div className={cn("flex items-center gap-2 border-b-2 border-ink px-3 py-1.5", tone.bg)}>
                <tone.Icon size={14} aria-hidden="true" className="shrink-0" />
                <span className="sr-only">{t(tone.label)}:</span>
                <span className="min-w-0 flex-1 truncate text-sm font-bold text-ink">{g.title}</span>
                <span className="rounded-full border-2 border-ink bg-white px-2 font-mono text-[11px] font-bold">{num(g.count, 0)}</span>
              </div>
              <div className="space-y-1.5 px-3 py-2">
                <p className="text-xs text-ink-soft">{g.help}</p>
                {g.examples.length > 0 && (
                  <ul className="space-y-0.5 font-mono text-[12px] text-ink">
                    {g.examples.slice(0, 12).map((e, i) => (
                      <li key={i} className="break-words">
                        {e.line !== undefined && <span className="mr-1.5 rounded bg-cream px-1 font-bold">{t("Line {line}", { line: String(e.line) })}</span>}
                        {e.text}
                      </li>
                    ))}
                    {g.count > Math.min(12, g.examples.length) && <li className="text-ink-muted">{t("…and {count} more (all listed in the downloaded report, up to 50)", { count: num(g.count - Math.min(12, g.examples.length), 0) })}</li>}
                  </ul>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** Checks a CSV for structural, quoting, header and type problems with line numbers. */
export default function CsvValidator() {
  const [delimiter, setDelimiter] = useState("");
  const [header, setHeader] = useState(true);
  const t = useT();

  const transform = useCallback(
    (input: string) => {
      // Run translated first so that input errors come out in the page's language.
      const shown = validateCsv(input, { delimiter, header }, t);
      const report = validateCsv(input, { delimiter, header });
      // The downloaded report stays English; the on-screen one is translated.
      const text = reportText(report);
      if (reports.size > 20) reports.clear();
      reports.set(text, shown);
      return text;
    },
    [delimiter, header, t]
  );

  return (
    <TextTransformTool
      transform={transform}
      sample={SAMPLE}
      inputLabel="CSV"
      outputLabel={msg("Report")}
      inputPlaceholder={msg("Paste CSV or drop a .csv file to check it")}
      outputFileName="csv-validation-report.txt"
      acceptFile=".csv,.tsv,.txt,text/csv,text/tab-separated-values,text/plain"
      renderOutput={(out) => {
        const r = reports.get(out);
        return r ? <ReportView report={r} /> : <pre className="whitespace-pre-wrap font-mono text-xs">{out}</pre>;
      }}
      options={
        <>
          <DelimiterPicker id="csvv-delim" label={msg("Delimiter")} value={delimiter} onChange={setDelimiter} allowAuto />
          <div className="pb-2">
            <Checkbox id="csvv-header" label={msg("First row is header")} checked={header} onChange={setHeader} />
          </div>
        </>
      }
    />
  );
}
