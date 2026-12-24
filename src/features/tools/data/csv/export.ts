import { inferColumnType, isMissing, serializeRows, toNumber, type ColumnType, type Table } from "./csv-core";
import { msg } from "@/i18n/msg";

export type ExportFormat = "csv" | "tsv" | "json" | "jsonl" | "csv-excel";

export const EXPORT_FORMATS: { value: ExportFormat; label: string; ext: string; mime: string }[] = [
  { value: "csv", label: "CSV", ext: "csv", mime: "text/csv;charset=utf-8" },
  { value: "csv-excel", label: msg("CSV for Excel (UTF-8 BOM)"), ext: "csv", mime: "text/csv;charset=utf-8" },
  { value: "tsv", label: msg("TSV (tab-separated)"), ext: "tsv", mime: "text/tab-separated-values;charset=utf-8" },
  { value: "json", label: msg("JSON (array of objects)"), ext: "json", mime: "application/json" },
  { value: "jsonl", label: "JSON Lines", ext: "jsonl", mime: "application/x-ndjson" },
];

/** One JSON value for a cell, typed by its column (so "007" in a text column stays text). */
export function jsonCell(v: string, type: ColumnType): unknown {
  if (isMissing(v, true)) return null;
  if (type === "integer" || type === "number") {
    const n = toNumber(v);
    if (!Number.isNaN(n) && (!Number.isInteger(n) || Number.isSafeInteger(n))) return n;
    return v;
  }
  if (type === "boolean") {
    const t = v.trim().toLowerCase();
    return t === "true" || t === "yes";
  }
  return v;
}

/** Serialises the rows `order` and columns `cols` of `table`. */
export function exportTable(table: Table, order: number[], cols: number[], format: ExportFormat): string {
  if (format === "json" || format === "jsonl") {
    const types = cols.map((c) =>
      inferColumnType(
        (function* () {
          for (const i of order) yield table.rows[i][c] ?? "";
        })()
      )
    );
    const objs = order.map((i) => {
      const o: Record<string, unknown> = {};
      cols.forEach((c, k) => (o[table.headers[c]] = jsonCell(table.rows[i][c] ?? "", types[k])));
      return o;
    });
    return format === "json" ? JSON.stringify(objs, null, 2) : objs.map((o) => JSON.stringify(o)).join("\n");
  }
  const rows: string[][] = [cols.map((c) => table.headers[c])];
  for (const i of order) {
    const r = table.rows[i];
    rows.push(cols.map((c) => r[c] ?? ""));
  }
  if (format === "tsv") {
    // TSV can't quote reliably in every reader: tabs and newlines in cells become spaces.
    return rows.map((r) => r.map((v) => v.replace(/[\t\r\n]+/g, " ")).join("\t")).join("\n");
  }
  return serializeRows(rows, { delimiter: ",", newline: "\r\n", bom: format === "csv-excel" });
}
