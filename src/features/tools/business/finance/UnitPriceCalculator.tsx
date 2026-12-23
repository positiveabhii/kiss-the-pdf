"use client";

import { useMemo, useState } from "react";
import { Plus, Trophy, X } from "lucide-react";
import { Field, Notice, Select, TextInput } from "@/features/tools/core/ui";
import { CURRENCIES, defaultCurrency, money, num } from "@/features/tools/kit/format";
import { Panel, ResultHero } from "@/features/tools/kit/ui";
import { cn } from "@/lib/utils";
import { UNITS, unitPrice } from "./formulas";
import { msg } from "@/i18n/msg";
import { useT } from "@/i18n/client";

type Item = { id: number; name: string; price: string; qty: string; unit: string };

const numInput = "w-full min-w-0 rounded-lg border-2 border-ink bg-white px-2 py-2 font-mono text-sm text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-violet";
const UNIT_OPTIONS = Object.entries(UNITS).map(([value, u]) => ({ value, label: u.label }));
/** How to show a unit price for each dimension: per 100 g, per litre… */
const SHOW: Record<string, { per: number; label: string }> = {
  mass: { per: 1000, label: msg("per kg") },
  volume: { per: 1000, label: msg("per litre") },
  count: { per: 1, label: msg("per piece") },
  length: { per: 1, label: msg("per metre") },
};

let nextId = 3;

export default function UnitPriceCalculator() {
  const t = useT();
  const [currency, setCurrency] = useState(defaultCurrency);
  const [items, setItems] = useState<Item[]>([
    { id: 1, name: "Small pack", price: "95", qty: "500", unit: "g" },
    { id: 2, name: "Family pack", price: "340", qty: "2", unit: "kg" },
  ]);
  const update = (id: number, patch: Partial<Item>) => setItems((x) => x.map((i) => (i.id === id ? { ...i, ...patch } : i)));

  const res = useMemo(() => {
    const valid = items
      .map((it, idx) => ({ it, idx, price: Number(it.price), qty: Number(it.qty) }))
      .filter((x) => x.it.price.trim() !== "" && x.it.qty.trim() !== "" && x.price >= 0 && x.qty > 0)
      .map((x) => ({ ...x, dim: UNITS[x.it.unit].dim, per: unitPrice(x.price, x.qty, x.it.unit) }));
    const dims = new Set(valid.map((v) => v.dim));
    if (valid.length < 1) return { error: msg("Enter a price and a quantity for at least one item.") };
    if (dims.size > 1) return { error: msg("Pick units of the same kind for every item (all weights, all volumes, all pieces or all lengths) so they can be compared.") };
    const best = valid.reduce((a, b) => (b.per < a.per ? b : a));
    return { valid, best, show: SHOW[best.dim] };
  }, [items]);

  return (
    <div className="grid w-full gap-4 text-left lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
      <Panel
        title={msg("Items to compare")}
        actions={
          <div className="w-24">
            <Select id="up-cur" value={currency} onChange={setCurrency} options={CURRENCIES.map((c) => ({ value: c, label: c }))} />
          </div>
        }
      >
        <ul className="kp-scroll max-h-[52vh] space-y-3 overflow-auto pr-1">
          {items.map((it, i) => {
            const best = !("error" in res) && res.best.it.id === it.id && res.valid.length > 1;
            return (
              <li key={it.id} className={cn("space-y-2 rounded-lg border-2 border-ink p-2.5", best ? "bg-mint-soft" : "bg-white")}>
                <div className="flex items-center gap-2">
                  <TextInput aria-label={t("Item {number} name", { number: i + 1 })} value={it.name} onChange={(e) => update(it.id, { name: e.target.value })} className="min-w-0 flex-1" />
                  {best && (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full border-2 border-ink bg-mint px-2 py-0.5 text-[11px] font-bold text-ink">
                      <Trophy size={12} aria-hidden="true" /> {t("Best value")}
                    </span>
                  )}
                  <button type="button" aria-label={t("Remove {name}", { name: it.name || t("item {number}", { number: i + 1 }) })} disabled={items.length <= 1} onClick={() => setItems((x) => x.filter((y) => y.id !== it.id))} className="rounded-md p-1.5 text-ink hover:bg-coral-soft disabled:opacity-30">
                    <X size={15} />
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <Field label={msg("Price")} htmlFor={`up-p-${it.id}`}>
                    <input id={`up-p-${it.id}`} type="number" inputMode="decimal" min={0} value={it.price} onChange={(e) => update(it.id, { price: e.target.value })} className={numInput} />
                  </Field>
                  <Field label={msg("Quantity")} htmlFor={`up-q-${it.id}`}>
                    <input id={`up-q-${it.id}`} type="number" inputMode="decimal" min={0} value={it.qty} onChange={(e) => update(it.id, { qty: e.target.value })} className={numInput} />
                  </Field>
                  <Field label={msg("Unit")} htmlFor={`up-u-${it.id}`}>
                    <Select id={`up-u-${it.id}`} value={it.unit} onChange={(u) => update(it.id, { unit: u })} options={UNIT_OPTIONS} />
                  </Field>
                </div>
              </li>
            );
          })}
        </ul>
        <button
          type="button"
          disabled={items.length >= 12}
          onClick={() => setItems((x) => [...x, { id: nextId++, name: t("Item {number}", { number: x.length + 1 }), price: "", qty: "", unit: x[x.length - 1]?.unit ?? "g" }])}
          className="mt-3 inline-flex items-center gap-1.5 rounded-lg border-2 border-ink bg-white px-2.5 py-1 text-xs font-bold text-ink shadow-chunky-sm hover:bg-butter-soft disabled:opacity-40"
        >
          <Plus size={13} /> {t("Add item")}
        </button>
      </Panel>

      <div className="min-w-0 space-y-3">
        {"error" in res ? (
          <Notice tone="warning">{t(res.error ?? "")}</Notice>
        ) : (
          <>
            <ResultHero
              label={msg("Best value")}
              value={res.best.it.name || t("Item {number}", { number: res.best.idx + 1 })}
              sub={`${money(res.best.per * res.show.per, currency)} ${t(res.show.label)}`}
              tone="bg-mint"
            />
            <ol className="space-y-2">
              {[...res.valid]
                .sort((a, b) => a.per - b.per)
                .map((v, rank) => {
                  const more = res.best.per > 0 ? (v.per / res.best.per - 1) * 100 : 0;
                  return (
                    <li key={v.it.id} className="flex items-center gap-3 rounded-lg border-2 border-ink bg-white px-3 py-2">
                      <span className="font-display text-sm font-extrabold text-ink-muted">{rank + 1}</span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold text-ink">{v.it.name || t("Item {number}", { number: v.idx + 1 })}</p>
                        <p className="font-mono text-xs text-ink-soft">
                          {money(v.per * res.show.per, currency)} {t(res.show.label)}
                          {v.dim === "mass" && ` · ${t("{price} per 100 g", { price: money(v.per * 100, currency) })}`}
                        </p>
                      </div>
                      <span className={cn("shrink-0 text-xs font-bold", rank === 0 ? "text-ink" : "text-ink-soft")}>{rank === 0 ? t("Cheapest") : `+${num(more, 1)}%`}</span>
                    </li>
                  );
                })}
            </ol>
            {res.valid.length > 1 && (
              <p className="text-xs text-ink-muted">
                {t("Buying the best value instead of the most expensive per unit saves {percent}% for the same amount.", { percent: num((1 - res.best.per / Math.max(...res.valid.map((v) => v.per))) * 100, 1) })}
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}
