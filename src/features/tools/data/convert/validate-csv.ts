import { delimiterName, isMissing, toNumber } from "../csv/csv-core";
import { isBlankLine, scanCsv } from "./scan";
import { makeTranslate, type Translate } from "@/i18n/format";

const EN: Translate = makeTranslate(undefined);

/** CSV validation: structure, quoting, headers, line endings and column types. */

export type Severity = "error" | "warning" | "info";

export type IssueGroup = {
  code: string;
  severity: Severity;
  title: string;
  /** Plain-language explanation and fix. */
  help: string;
  count: number;
  /** First examples, each with a 1-based line number when it refers to one. */
  examples: { line?: number; text: string }[];
};

export type CsvReport = {
  valid: boolean;
  delimiter: string;
  rows: number;
  columns: number;
  lines: number;
  errors: number;
  warnings: number;
  groups: IssueGroup[];
};

const MAX_EXAMPLES = 50;

export function validateCsv(text: string, opts: { delimiter?: string; header?: boolean } = {}, t: Translate = EN): CsvReport {
  if (!text.trim()) throw new Error(t("Paste CSV or open a .csv file to check it."));
  const scan = scanCsv(text, opts.delimiter);
  const header = opts.header !== false;
  const groups = new Map<string, IssueGroup>();
  const add = (code: string, severity: Severity, title: string, help: string, ex?: { line?: number; text: string }) => {
    let g = groups.get(code);
    if (!g) groups.set(code, (g = { code, severity, title, help, count: 0, examples: [] }));
    g.count++;
    if (ex && g.examples.length < MAX_EXAMPLES) g.examples.push(ex);
  };

  // Quoting
  for (const p of scan.problems) {
    if (p.kind === "unclosed")
      add("quote-unclosed", "error", t("Unclosed quote"), t("A quoted cell is opened but never closed, so everything after it is read as one cell. Add the missing closing quote."), {
        line: p.line,
        text: t("Field {field} opens a quote that never closes.", { field: p.field }),
      });
    else if (p.kind === "stray")
      add("quote-stray", "error", t("Quote inside an unquoted cell"), t('A double quote appears in the middle of a cell that isn\'t wrapped in quotes. Wrap the cell in quotes and double the inner quote ("").'), {
        line: p.line,
        text: t('Field {field} contains a bare " character.', { field: p.field }),
      });
    else
      add("quote-after", "error", t("Text after a closing quote"), t('Characters follow a closing quote before the next delimiter, e.g. "abc"def. Move the text inside the quotes.'), {
        line: p.line,
        text: t("Field {field} has text after its closing quote.", { field: p.field }),
      });
  }

  const records = scan.records.filter((r) => {
    if (isBlankLine(r)) {
      add("empty-line", "warning", t("Empty lines"), t("Blank lines are skipped by most programs but some importers treat them as empty rows. Remove them."), { line: r.line, text: t("Blank line.") });
      return false;
    }
    return true;
  });
  if (!records.length) throw new Error(t("No rows found."));

  // Trailing delimiter: every row has one extra empty last cell.
  const trailing = records.length > 1 && records.every((r) => r.cells.length > 1 && r.cells[r.cells.length - 1] === "" && !r.quoted[r.quoted.length - 1]);
  if (trailing)
    add("trailing-delimiter", "warning", t("Trailing delimiter on every line"), t("Each line ends with a {delimiter}, which creates an extra empty column. Remove the final delimiter from each line.", { delimiter: t(delimiterName(scan.delimiter)) }));

  // Headers
  const head = header ? records[0] : undefined;
  const width = head ? head.cells.length : Math.max(...records.slice(0, 1000).map((r) => r.cells.length));
  const body = header ? records.slice(1) : records;
  const expected = width;
  if (head) {
    const seen = new Map<string, number>();
    head.cells.forEach((h, i) => {
      const name = h.trim();
      if (!name) {
        if (trailing && i === head.cells.length - 1) return; // reported as a trailing delimiter
        add("header-blank", "warning", t("Blank column names"), t("A header cell is empty, so the column has no name in databases or JSON. Give every column a name."), {
          line: head.line,
          text: t("Column {number} has no name.", { number: i + 1 }),
        });
        return;
      }
      const k = name.toLowerCase();
      if (seen.has(k))
        add("header-duplicate", "error", t("Duplicate column names"), t("Two columns share a name, so one overwrites the other when imported as objects or into a database. Rename one of them."), {
          line: head.line,
          text: t('"{name}" is used by columns {first} and {second}.', { name, first: seen.get(k)! + 1, second: i + 1 }),
        });
      else seen.set(k, i);
      if (name !== h) add("header-space", "warning", t("Spaces around column names"), t("Leading or trailing spaces in a header make the column hard to reference. Trim them."), { line: head.line, text: `"${h}"` });
    });
  }

  // Ragged rows
  for (const r of body) {
    if (r.cells.length !== expected) {
      add("ragged", "error", t("Rows with the wrong number of cells"), t("Every row should have {count} cell(s), like the {reference}. Usually a missing delimiter, an extra delimiter, or an unquoted cell containing a {delimiter}.", { count: expected, reference: header ? t("header") : t("first row"), delimiter: t(delimiterName(scan.delimiter)) }), {
        line: r.line,
        text: t("Expected {expected}, found {found}.", { expected, found: r.cells.length }),
      });
    }
    if (r.cells.length > 1 && r.cells.every((c) => c.trim() === ""))
      add("empty-row", "warning", t("Rows with no values"), t("Every cell in these rows is empty. Remove them unless the blank rows are intentional."), { line: r.line, text: t("All cells empty.") });
  }

  // Whitespace-padded cells
  for (const r of body) {
    r.cells.forEach((c, i) => {
      if (c && c !== c.trim() && c.trim())
        add("whitespace", "info", t("Cells with leading or trailing spaces"), t("Spaces around values can break matching and number parsing. Trim them with the CSV Formatter."), {
          line: r.line,
          text: t('Column {number}: "{value}"', { number: i + 1, value: c.length > 40 ? c.slice(0, 40) + "…" : c }),
        });
    });
  }

  // Column types: mostly numeric columns that contain text.
  const names = head ? head.cells : Array.from({ length: width }, (_, i) => `Column ${i + 1}`);
  for (let c = 0; c < width; c++) {
    let numeric = 0;
    let text = 0;
    const bad: { line: number; value: string }[] = [];
    for (const r of body) {
      const v = r.cells[c];
      if (v === undefined || isMissing(v)) continue;
      if (!Number.isNaN(toNumber(v))) numeric++;
      else {
        text++;
        if (bad.length < 5) bad.push({ line: r.line, value: v });
      }
    }
    const total = numeric + text;
    if (total >= 5 && text > 0 && numeric / total >= 0.8) {
      for (const b of bad)
        add("type", "warning", t("Text in numeric columns"), t("These columns are mostly numbers but some cells are not, which breaks sums, sorting and database imports. Fix or blank the odd values."), {
          line: b.line,
          text:
            t('"{column}" is {percent}% numbers, but has "{value}".', { column: names[c] || `Column ${c + 1}`, percent: Math.round((numeric / total) * 100), value: b.value.length > 30 ? b.value.slice(0, 30) + "…" : b.value }) +
            (text > bad.length ? ` ${t("({count} such cells)", { count: text })}` : ""),
        });
    }
  }

  // Line endings and BOM
  const kinds = [scan.newlines.crlf && "CRLF", scan.newlines.lf && "LF", scan.newlines.cr && "CR"].filter(Boolean);
  if (kinds.length > 1)
    add("newlines", "warning", t("Mixed line endings"), t("The file mixes {kinds} line endings, usually from editing on different systems. Normalise them with the CSV Formatter.", { kinds: kinds.join(" + ") }), {
      text: `CRLF ${scan.newlines.crlf}, LF ${scan.newlines.lf}${scan.newlines.cr ? `, CR ${scan.newlines.cr}` : ""}.`,
    });
  if (scan.hadBom)
    add("bom", "info", t("Starts with a byte order mark (BOM)"), t("The file begins with a UTF-8 BOM. Excel needs it to show accents correctly, but some importers read it as part of the first column name."));

  const order: Severity[] = ["error", "warning", "info"];
  const list = [...groups.values()].sort((a, b) => order.indexOf(a.severity) - order.indexOf(b.severity));
  const errors = list.filter((g) => g.severity === "error").reduce((s, g) => s + g.count, 0);
  const warnings = list.filter((g) => g.severity === "warning").reduce((s, g) => s + g.count, 0);
  return { valid: errors === 0, delimiter: scan.delimiter, rows: body.length, columns: width, lines: scan.lines, errors, warnings, groups: list };
}

/** Plain-text report for copy/download. */
export function reportText(r: CsvReport): string {
  const lines = [
    r.valid ? (r.warnings ? "VALID CSV, with warnings" : "VALID CSV") : "INVALID CSV",
    `${r.rows} data rows, ${r.columns} columns, ${delimiterName(r.delimiter)}-delimited. ${r.errors} error(s), ${r.warnings} warning(s).`,
    "",
  ];
  for (const g of r.groups) {
    lines.push(`[${g.severity.toUpperCase()}] ${g.title} (${g.count})`, `  ${g.help}`);
    for (const e of g.examples) lines.push(`  - ${e.line ? `Line ${e.line}: ` : ""}${e.text}`);
    if (g.count > g.examples.length && g.examples.length) lines.push(`  … and ${g.count - g.examples.length} more`);
    lines.push("");
  }
  if (!r.groups.length) lines.push("No problems found.");
  return lines.join("\n").trimEnd();
}
