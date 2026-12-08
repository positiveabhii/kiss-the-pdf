"use client";

import { useMemo, useState } from "react";
import { Plus, X } from "lucide-react";
import { Checkbox, Field, Notice, Select, TextInput } from "@/features/tools/core/ui";
import { CURRENCIES, defaultCurrency, money } from "@/features/tools/kit/format";
import { CopyButton, DataTable, Panel, ResultHero, StatGrid } from "@/features/tools/kit/ui";
import { splitBill } from "./formulas";

type Person = { id: number; name: string; own: string };

const numInput = "w-full min-w-0 rounded-lg border-2 border-ink bg-white px-3 py-2 font-mono text-sm text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-violet";
const toNum = (s: string) => (s.trim() === "" ? 0 : Number(s));

let nextId = 4;

export default function SplitBillCalculator() {
  const [currency, setCurrency] = useState(defaultCurrency);
  const [subtotal, setSubtotal] = useState("3600");
  const [tax, setTax] = useState("5");
  const [tip, setTip] = useState("10");
  const [tipOnTax, setTipOnTax] = useState(false);
  const [people, setPeople] = useState<Person[]>([
    { id: 1, name: "Person 1", own: "" },
    { id: 2, name: "Person 2", own: "" },
    { id: 3, name: "Person 3", own: "" },
  ]);

  const update = (id: number, patch: Partial<Person>) => setPeople((p) => p.map((x) => (x.id === id ? { ...x, ...patch } : x)));

  const result = useMemo(() => {
    const sub = toNum(subtotal);
    const t = toNum(tax);
    const tp = toNum(tip);
    if (!(sub > 0)) return { error: "Enter the bill subtotal (before tax and tip)." };
    if (!(t >= 0) || !(tp >= 0)) return { error: "Tax and tip can't be negative." };
    const list = people.map((p, i) => ({ name: p.name.trim() || `Person ${i + 1}`, own: toNum(p.own) }));
    if (list.some((p) => !(p.own >= 0))) return { error: "Personal items must be 0 or more." };
    const own = list.reduce((s, p) => s + p.own, 0);
    if (own > sub + 0.005) return { error: `Personal items add up to ${money(own, currency)}, more than the subtotal of ${money(sub, currency)}.` };
    const shares = splitBill(sub, t, tp, list, tipOnTax);
    const total = shares.reduce((s, x) => s + x.total, 0);
    return { shares, total, own, sub, t, tp };
  }, [subtotal, tax, tip, tipOnTax, people, currency]);

  const equal = !("error" in result) && result.own === 0;
  const summary = "error" in result ? "" : result.shares.map((s) => `${s.name}: ${money(s.total, currency)}`).join("\n") + `\nTotal: ${money(result.total, currency)}`;

  return (
    <div className="grid w-full gap-4 text-left lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <Panel title="Bill">
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Currency" htmlFor="sb-cur">
              <Select id="sb-cur" value={currency} onChange={setCurrency} options={CURRENCIES.map((c) => ({ value: c, label: c }))} />
            </Field>
            <Field label="Subtotal (before tax and tip)" htmlFor="sb-sub">
              <input id="sb-sub" type="number" inputMode="decimal" min={0} value={subtotal} onChange={(e) => setSubtotal(e.target.value)} className={numInput} />
            </Field>
            <Field label="Tax / GST %" htmlFor="sb-tax">
              <input id="sb-tax" type="number" inputMode="decimal" min={0} value={tax} onChange={(e) => setTax(e.target.value)} className={numInput} />
            </Field>
            <Field label="Tip / service charge %" htmlFor="sb-tip">
              <input id="sb-tip" type="number" inputMode="decimal" min={0} value={tip} onChange={(e) => setTip(e.target.value)} className={numInput} />
            </Field>
          </div>
          <Checkbox id="sb-tipontax" label="Calculate the tip on the amount after tax" checked={tipOnTax} onChange={setTipOnTax} />
          <div className="space-y-2">
            <div className="flex items-end justify-between gap-2">
              <span className="font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ink-soft">People and their own items</span>
              <span className="text-[11px] text-ink-muted">Shared food is split equally</span>
            </div>
            <ul className="kp-scroll max-h-[34vh] space-y-2 overflow-auto pr-1">
              {people.map((p, i) => (
                <li key={p.id} className="flex items-center gap-2">
                  <TextInput aria-label={`Name of person ${i + 1}`} value={p.name} onChange={(e) => update(p.id, { name: e.target.value })} className="min-w-0 flex-1" />
                  <input
                    aria-label={`Items only ${p.name || `person ${i + 1}`} had`}
                    type="number"
                    inputMode="decimal"
                    min={0}
                    placeholder="Own items"
                    value={p.own}
                    onChange={(e) => update(p.id, { own: e.target.value })}
                    className={`${numInput} max-w-[130px]`}
                  />
                  <button
                    type="button"
                    aria-label={`Remove ${p.name || `person ${i + 1}`}`}
                    disabled={people.length <= 1}
                    onClick={() => setPeople((x) => x.filter((y) => y.id !== p.id))}
                    className="rounded-md p-1.5 text-ink hover:bg-coral-soft disabled:opacity-30"
                  >
                    <X size={15} />
                  </button>
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => setPeople((x) => [...x, { id: nextId++, name: `Person ${x.length + 1}`, own: "" }])}
              disabled={people.length >= 50}
              className="inline-flex items-center gap-1.5 rounded-lg border-2 border-ink bg-white px-2.5 py-1 text-xs font-bold text-ink shadow-chunky-sm hover:bg-butter-soft disabled:opacity-40"
            >
              <Plus size={13} /> Add person
            </button>
          </div>
        </div>
      </Panel>

      <div className="min-w-0 space-y-3">
        {"error" in result ? (
          <Notice tone="warning">{result.error}</Notice>
        ) : (
          <>
            <ResultHero
              label={equal ? "Each person pays" : "Grand total"}
              value={money(equal ? result.shares[0].total : result.total, currency)}
              sub={equal ? `${people.length} people, grand total ${money(result.total, currency)}` : "Each share is shown below"}
            />
            <StatGrid
              items={[
                { label: "Tax", value: money(result.shares.reduce((s, x) => s + x.tax, 0), currency) },
                { label: "Tip", value: money(result.shares.reduce((s, x) => s + x.tip, 0), currency) },
              ]}
            />
            <DataTable
              caption="Who pays what"
              columns={["Name", "Food", "Tax", "Tip", "Pays"]}
              rows={result.shares.map((s) => [s.name, money(s.base, currency), money(s.tax, currency), money(s.tip, currency), money(s.total, currency)])}
              csvName="split-bill.csv"
              maxHeight="30vh"
            />
            <div className="flex justify-end">
              <CopyButton text={summary} label="Copy summary" />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
