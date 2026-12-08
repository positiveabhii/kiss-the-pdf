// Copied from kissthepdf-web/src/features/tools/business/finance/shared.ts by scripts/sync-from-web.mjs (source sha256 779375547082).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
import type { CalcField } from "@/kit/CalculatorTool";
import { money } from "@/kit/format";
import type { YearRow } from "./formulas";

export const FREQUENCIES = [
  { value: "1", label: "Yearly" },
  { value: "2", label: "Half-yearly" },
  { value: "4", label: "Quarterly" },
  { value: "12", label: "Monthly" },
  { value: "365", label: "Daily" },
];

export const currencyField: CalcField = { key: "currency", label: "Currency", kind: "currency" };

/** Year-by-year growth rows for a DataTable. */
export function yearRows(rows: YearRow[], cur: string, depositLabel = true): (string | number)[][] {
  return rows.map((r) => (depositLabel ? [`Year ${r.year}`, money(r.deposits, cur, 0), money(r.interest, cur, 0), money(r.balance, cur, 0)] : [`Year ${r.year}`, money(r.interest, cur, 0), money(r.balance, cur, 0)]));
}

/** Rejects NaN / negative inputs with a readable message. */
export function need(ok: boolean, message: string): void {
  if (!ok) throw new Error(message);
}
