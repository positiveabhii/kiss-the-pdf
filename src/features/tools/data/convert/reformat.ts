import { serializeRows, type QuoteStyle } from "../csv/csv-core";
import { isBlankLine, isEmptyRecord, scanCsv } from "./scan";

/** Delimiter conversion and CSV clean-up formatting, both lossless for cell contents. */

export type ReformatOptions = {
  /** Input delimiter; "" = detect. */
  from?: string;
  /** Output delimiter. */
  to?: string;
  quote?: QuoteStyle;
  newline?: "\r\n" | "\n";
  trim?: boolean;
  /** Drop rows where every cell is empty (blank lines are always dropped). */
  removeEmpty?: boolean;
  /** Pad short rows with empty cells to the widest row. */
  pad?: boolean;
  bom?: boolean;
  escapeFormulas?: boolean;
};

export type ReformatResult = {
  output: string;
  from: string;
  rows: number;
  removed: number;
  padded: number;
  trimmed: number;
  /** Lines with quote problems in the input. */
  problemLines: number[];
};

export function reformatCsv(text: string, opts: ReformatOptions = {}): ReformatResult {
  const scan = scanCsv(text, opts.from);
  let removed = 0;
  let padded = 0;
  let trimmed = 0;
  let rows: string[][] = [];
  for (const r of scan.records) {
    if (isBlankLine(r) || (opts.removeEmpty && isEmptyRecord(r))) {
      removed += isBlankLine(r) ? 0 : 1;
      continue;
    }
    let cells = r.cells;
    if (opts.trim) {
      cells = cells.map((c) => {
        const t = c.trim();
        if (t !== c) trimmed++;
        return t;
      });
    }
    rows.push(cells);
  }
  if (opts.pad) {
    const width = rows.reduce((m, r) => Math.max(m, r.length), 0);
    rows = rows.map((r) => {
      if (r.length >= width) return r;
      padded++;
      return [...r, ...Array<string>(width - r.length).fill("")];
    });
  }
  const output = serializeRows(rows, {
    delimiter: opts.to ?? ",",
    quote: opts.quote ?? "minimal",
    newline: opts.newline ?? "\r\n",
    bom: opts.bom,
    escapeFormulas: opts.escapeFormulas,
  });
  return { output, from: scan.delimiter, rows: rows.length, removed, padded, trimmed, problemLines: [...new Set(scan.problems.map((p) => p.line))] };
}

/** "\\t" / "tab" typed in a custom delimiter box → a real tab. */
export function readDelimiter(v: string): string {
  if (v === "\\t" || v.toLowerCase() === "tab") return "\t";
  return v;
}
