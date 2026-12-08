import { applianceKwh, slabCharge, type Slab } from "@web/features/tools/utilities/practical";

/** Pure logic for the mobile utility calculator screens (kept out of the .tsx so Vitest can run it). */

export type ARow = { id: number; name: string; watts: string; qty: string; hours: string };
export type SlabRow = { id: number; upto: string; rate: string };

/** Same rules as the website's ElectricityBillCalculator. Exported for tests. */
export function electricityBill(rows: ARow[], slabs: SlabRow[], mode: "flat" | "slab", flat: string, days: string, fixed: string, tax: string) {
  const d = Number(days);
  if (!(d > 0 && d <= 366)) return { error: "Enter the number of days in the billing period (1–366)." };
  const items = rows.map((r) => ({ name: r.name || "Appliance", watts: Number(r.watts), qty: Number(r.qty || 1), hours: Number(r.hours) }));
  const bad = items.find((a) => !(a.watts >= 0) || !(a.qty >= 0) || !(a.hours >= 0) || a.hours > 24);
  if (bad) return { error: `Check "${bad.name}": watts and quantity must be numbers, and hours per day between 0 and 24.` };
  const usage = items.map((a) => ({ ...a, kwh: applianceKwh(a, d) }));
  const units = usage.reduce((s, a) => s + a.kwh, 0);
  let energy: number;
  let parts: { from: number; to: number; units: number; rate: number; amount: number }[] = [];
  if (mode === "flat") {
    const rate = Number(flat);
    if (!(rate >= 0) || flat.trim() === "") return { error: "Enter the price per unit (kWh)." };
    energy = units * rate;
  } else {
    const sl: Slab[] = slabs.map((s) => ({ upto: s.upto.trim() === "" ? null : Number(s.upto), rate: Number(s.rate) }));
    if (sl.some((s, i) => !(s.rate >= 0) || slabs[i].rate.trim() === "" || (s.upto !== null && !(s.upto > 0)))) return { error: "Each slab needs a rate and an upper limit (leave the last limit empty for 'and above')." };
    for (let i = 1; i < sl.length; i++) {
      const a = sl[i - 1].upto;
      const b = sl[i].upto;
      if (a === null) return { error: "Only the last slab can have no upper limit." };
      if (b !== null && b <= a) return { error: "Slab limits must increase from top to bottom." };
    }
    try {
      const r = slabCharge(units, sl);
      energy = r.total;
      parts = r.parts;
    } catch (e) {
      return { error: (e as Error).message };
    }
  }
  const fixedCharge = Number(fixed) || 0;
  const taxPct = Number(tax) || 0;
  const taxAmount = ((energy + fixedCharge) * taxPct) / 100;
  return { usage, units, energy, parts, fixedCharge, taxAmount, total: energy + fixedCharge + taxAmount, d };
}

