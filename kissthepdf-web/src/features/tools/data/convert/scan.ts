import { detectDelimiter, stripBom } from "../csv/csv-core";

/**
 * A raw, lossless CSV scanner for the converters, formatter and validator.
 * Unlike `parseCsv` it keeps every record exactly as written (no padding of
 * short rows), remembers the physical line each record starts on, which
 * fields were quoted, and reports quoting problems with line numbers.
 */

export type RawRecord = {
  cells: string[];
  /** 1-based physical line where the record starts. */
  line: number;
  /** Whether each cell was wrapped in quotes in the source. */
  quoted: boolean[];
};

export type QuoteProblem = {
  line: number;
  kind: "unclosed" | "stray" | "after-close";
  /** The 1-based column (field) number within the record. */
  field: number;
};

export type RawScan = {
  records: RawRecord[];
  problems: QuoteProblem[];
  delimiter: string;
  hadBom: boolean;
  /** Record separators found (newlines inside quoted cells are not counted). */
  newlines: { crlf: number; lf: number; cr: number };
  /** Total physical lines. */
  lines: number;
};

/** Scans CSV text. `delimiter` "" or undefined = detect. Never throws. */
export function scanCsv(input: string, delimiter?: string): RawScan {
  const hadBom = input.charCodeAt(0) === 0xfeff;
  const text = stripBom(input);
  const d = delimiter || detectDelimiter(text);
  const records: RawRecord[] = [];
  const problems: QuoteProblem[] = [];
  const newlines = { crlf: 0, lf: 0, cr: 0 };

  let i = 0;
  let line = 1;
  let recLine = 1;
  let cells: string[] = [];
  let quoted: boolean[] = [];
  let field = "";
  let fieldQuoted = false;
  let fieldLine = 1;
  let fieldHadContent = false;
  // 0 = unquoted, 1 = inside quotes, 2 = just after a closing quote
  let state = 0;
  let flaggedAfterClose = false;
  let flaggedStray = false;
  const n = text.length;
  const dl = d.length;

  const pushField = () => {
    cells.push(field);
    quoted.push(fieldQuoted);
    field = "";
    fieldQuoted = false;
    fieldHadContent = false;
    flaggedAfterClose = false;
    flaggedStray = false;
    state = 0;
  };
  const pushRecord = () => {
    pushField();
    records.push({ cells, line: recLine, quoted });
    cells = [];
    quoted = [];
  };

  while (i < n) {
    const c = text[i];
    if (state === 1) {
      if (c === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i += 2;
        } else {
          state = 2;
          i++;
        }
        continue;
      }
      if (c === "\n" || (c === "\r" && text[i + 1] !== "\n")) line++;
      field += c;
      i++;
      continue;
    }
    if (dl === 1 ? c === d : text.startsWith(d, i)) {
      pushField();
      i += dl;
      fieldLine = line;
      continue;
    }
    if (c === "\r" || c === "\n") {
      if (c === "\r" && text[i + 1] === "\n") {
        newlines.crlf++;
        i += 2;
      } else {
        if (c === "\r") newlines.cr++;
        else newlines.lf++;
        i++;
      }
      pushRecord();
      line++;
      recLine = line;
      fieldLine = line;
      continue;
    }
    if (state === 2) {
      if (!flaggedAfterClose) problems.push({ line, kind: "after-close", field: cells.length + 1 });
      flaggedAfterClose = true;
      state = 0;
      fieldHadContent = true;
    }
    if (c === '"') {
      if (!fieldHadContent && !fieldQuoted && field === "") {
        state = 1;
        fieldQuoted = true;
        fieldLine = line;
        i++;
        continue;
      }
      if (!fieldQuoted && !flaggedStray) problems.push({ line, kind: "stray", field: cells.length + 1 });
      flaggedStray = true;
    }
    field += c;
    fieldHadContent = true;
    i++;
  }
  if (state === 1) problems.push({ line: fieldLine, kind: "unclosed", field: cells.length + 1 });
  if (cells.length || field !== "" || fieldQuoted) pushRecord();

  return { records, problems, delimiter: d, hadBom, newlines, lines: line - (n && (text[n - 1] === "\n" || text[n - 1] === "\r") ? 1 : 0) };
}

/** A record that is just an empty line (not `""` written explicitly). */
export function isBlankLine(r: RawRecord): boolean {
  return r.cells.length === 1 && r.cells[0] === "" && !r.quoted[0];
}

/** Every cell is empty or whitespace. */
export function isEmptyRecord(r: RawRecord): boolean {
  return r.cells.every((c) => c.trim() === "");
}
