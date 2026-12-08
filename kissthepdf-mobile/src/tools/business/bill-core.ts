import { splitBill, unitPrice, UNITS, type SplitShare } from "@web/features/tools/business/finance/formulas";

/**
 * Input checks and result shaping for Split Bill and Unit Price, lifted out of
 * the website's SplitBillCalculator.tsx / UnitPriceCalculator.tsx (which keep
 * them inside the components) so the phone screens and the tests share them.
 * The maths itself is the website's formulas.ts.
 */

const toNum = (s: string) => (s.trim() === "" ? 0 : Number(s));

export type SplitInput = { subtotal: string; tax: string; tip: string; tipOnTax: boolean; people: { name: string; own: string }[] };
export type SplitOutcome = { error: string } | { shares: SplitShare[]; total: number; own: number; equal: boolean };

export function computeSplit(i: SplitInput, money: (n: number) => string = (n) => n.toFixed(2)): SplitOutcome {
  const sub = toNum(i.subtotal);
  const t = toNum(i.tax);
  const tp = toNum(i.tip);
  if (!(sub > 0)) return { error: "Enter the bill subtotal (before tax and tip)." };
  if (!(t >= 0) || !(tp >= 0)) return { error: "Tax and tip can't be negative." };
  if (!i.people.length) return { error: "Add at least one person." };
  const list = i.people.map((p, k) => ({ name: p.name.trim() || `Person ${k + 1}`, own: toNum(p.own) }));
  if (list.some((p) => !(p.own >= 0))) return { error: "Personal items must be 0 or more." };
  const own = list.reduce((s, p) => s + p.own, 0);
  if (own > sub + 0.005) return { error: `Personal items add up to ${money(own)}, more than the subtotal of ${money(sub)}.` };
  const shares = splitBill(sub, t, tp, list, i.tipOnTax);
  return { shares, total: shares.reduce((s, x) => s + x.total, 0), own, equal: own === 0 };
}

export type PriceItem = { id: number; name: string; price: string; qty: string; unit: string };
export const SHOW_PER: Record<string, { per: number; label: string }> = {
  mass: { per: 1000, label: "per kg" },
  volume: { per: 1000, label: "per litre" },
  count: { per: 1, label: "per piece" },
  length: { per: 1, label: "per metre" },
};

export type Ranked = { item: PriceItem; index: number; dim: string; per: number; morePct: number };
export type UnitOutcome = { error: string } | { ranked: Ranked[]; best: Ranked; show: { per: number; label: string }; savingPct: number };

export function compareUnitPrices(items: PriceItem[]): UnitOutcome {
  const valid = items
    .map((item, index) => ({ item, index, price: Number(item.price), qty: Number(item.qty) }))
    .filter((x) => x.item.price.trim() !== "" && x.item.qty.trim() !== "" && x.price >= 0 && x.qty > 0 && UNITS[x.item.unit])
    .map((x) => ({ item: x.item, index: x.index, dim: UNITS[x.item.unit].dim, per: unitPrice(x.price, x.qty, x.item.unit) }));
  if (!valid.length) return { error: "Enter a price and a quantity for at least one item." };
  if (new Set(valid.map((v) => v.dim)).size > 1) return { error: "Pick units of the same kind for every item (all weights, all volumes, all pieces or all lengths) so they can be compared." };
  const sorted = [...valid].sort((a, b) => a.per - b.per);
  const best = sorted[0];
  const ranked = sorted.map((v) => ({ ...v, morePct: best.per > 0 ? (v.per / best.per - 1) * 100 : 0 }));
  const worst = sorted[sorted.length - 1].per;
  return { ranked, best: ranked[0], show: SHOW_PER[best.dim], savingPct: worst > 0 ? (1 - best.per / worst) * 100 : 0 };
}
