import type { CalcField } from "@/features/tools/kit/CalculatorTool";
import { money } from "@/features/tools/kit/format";
import type { YearRow } from "./formulas";
import { msg } from "@/i18n/msg";
import type { Translate } from "@/i18n/format";

export const FREQUENCIES = [
  { value: "1", label: msg("Yearly") },
  { value: "2", label: msg("Half-yearly") },
  { value: "4", label: msg("Quarterly") },
  { value: "12", label: msg("Monthly") },
  { value: "365", label: msg("Daily") },
];

export const currencyField: CalcField = { key: "currency", label: msg("Currency"), kind: "currency" };

/** Year-by-year growth rows for a DataTable. */
export function yearRows(rows: YearRow[], cur: string, t: Translate, depositLabel = true): (string | number)[][] {
  return rows.map((r) => (depositLabel ? [t("Year {year}", { year: r.year }), money(r.deposits, cur, 0), money(r.interest, cur, 0), money(r.balance, cur, 0)] : [t("Year {year}", { year: r.year }), money(r.interest, cur, 0), money(r.balance, cur, 0)]));
}

/** Rejects NaN / negative inputs with a readable message. */
export function need(ok: boolean, message: string): void {
  if (!ok) throw new Error(message);
}
