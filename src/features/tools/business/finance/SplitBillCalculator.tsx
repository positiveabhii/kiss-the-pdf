"use client";

import { useMemo, useState } from "react";
import { Plus, X } from "lucide-react";
import { Checkbox, Field, Notice, Select, TextInput } from "@/features/tools/core/ui";
import { CURRENCIES, defaultCurrency, money } from "@/features/tools/kit/format";
import { CopyButton, DataTable, Panel, ResultHero, StatGrid } from "@/features/tools/kit/ui";
import { splitBill } from "./formulas";
import { msg } from "@/i18n/msg";
import { useT } from "@/i18n/client";

type Person = { id: number; name: string; own: string };

const numInput = "w-full min-w-0 rounded-lg border-2 border-ink bg-white px-3 py-2 font-mono text-sm text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-violet";
const toNum = (s: string) => (s.trim() === "" ? 0 : Number(s));

let nextId = 4;

export default function SplitBillCalculator() {
  const t = useT();
  const [currency, setCurrency] = useState(defaultCurrency);
  const [subtotal, setSubtotal] = useState("3600");
  const [tax, setTax] = useState("5");
  const [tip, setTip] = useState("10");
  const [tipOnTax, setTipOnTax] = useState(false);
  const [people, setPeople] = useState<Person[]>([
    { id: 1, name: t("Person {number}", { number: 1 }), own: "" },
    { id: 2, name: t("Person {number}", { number: 2 }), own: "" },
    { id: 3, name: t("Person {number}", { number: 3 }), own: "" },
  ]);

  const update = (id: number, patch: Partial<Person>) => setPeople((p) => p.map((x) => (x.id === id ? { ...x, ...patch } : x)));

  const result = useMemo(() => {
    const sub = toNum(subtotal);
    const tx = toNum(tax);
    const tp = toNum(tip);
    if (!(sub > 0)) return { error: msg("Enter the bill subtotal (before tax and tip).") };
    if (!(tx >= 0) || !(tp >= 0)) return { error: msg("Tax and tip can't be negative.") };
    const list = people.map((p, i) => ({ name: p.name.trim() || t("Person {number}", { number: i + 1 }), own: toNum(p.own) }));
    if (list.some((p) => !(p.own >= 0))) return { error: msg("Personal items must be 0 or more.") };
    const own = list.reduce((s, p) => s + p.own, 0);
    if (own > sub + 0.005) return { error: t("Personal items add up to {own}, more than the subtotal of {subtotal}.", { own: money(own, currency), subtotal: money(sub, currency) }) };
    const shares = splitBill(sub, tx, tp, list, tipOnTax);
    const total = shares.reduce((s, x) => s + x.total, 0);
    return { shares, total, own, sub, tx, tp };
  }, [subtotal, tax, tip, tipOnTax, people, currency, t]);

  const equal = !("error" in result) && result.own === 0;
  const summary = "error" in result ? "" : result.shares.map((s) => `${s.name}: ${money(s.total, currency)}`).join("\n") + `\n${t("Total")}: ${money(result.total, currency)}`;

  return (
    <div className="grid w-full gap-4 text-left lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <Panel title={msg("Bill")}>
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label={msg("Currency")} htmlFor="sb-cur">
              <Select id="sb-cur" value={currency} onChange={setCurrency} options={CURRENCIES.map((c) => ({ value: c, label: c }))} />
            </Field>
            <Field label={msg("Subtotal (before tax and tip)")} htmlFor="sb-sub">
              <input id="sb-sub" type="number" inputMode="decimal" min={0} value={subtotal} onChange={(e) => setSubtotal(e.target.value)} className={numInput} />
            </Field>
            <Field label={msg("Tax / GST %")} htmlFor="sb-tax">
              <input id="sb-tax" type="number" inputMode="decimal" min={0} value={tax} onChange={(e) => setTax(e.target.value)} className={numInput} />
            </Field>
            <Field label={msg("Tip / service charge %")} htmlFor="sb-tip">
              <input id="sb-tip" type="number" inputMode="decimal" min={0} value={tip} onChange={(e) => setTip(e.target.value)} className={numInput} />
            </Field>
          </div>
          <Checkbox id="sb-tipontax" label={msg("Calculate the tip on the amount after tax")} checked={tipOnTax} onChange={setTipOnTax} />
          <div className="space-y-2">
            <div className="flex items-end justify-between gap-2">
              <span className="font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ink-soft">{t("People and their own items")}</span>
              <span className="text-[11px] text-ink-muted">{t("Shared food is split equally")}</span>
            </div>
            <ul className="kp-scroll max-h-[34vh] space-y-2 overflow-auto pr-1">
              {people.map((p, i) => (
                <li key={p.id} className="flex items-center gap-2">
                  <TextInput aria-label={t("Name of person {number}", { number: i + 1 })} value={p.name} onChange={(e) => update(p.id, { name: e.target.value })} className="min-w-0 flex-1" />
                  <input
                    aria-label={t("Items only {name} had", { name: p.name || t("person {number}", { number: i + 1 }) })}
                    type="number"
                    inputMode="decimal"
                    min={0}
                    placeholder={t("Own items")}
                    value={p.own}
                    onChange={(e) => update(p.id, { own: e.target.value })}
                    className={`${numInput} max-w-[130px]`}
                  />
                  <button
                    type="button"
                    aria-label={t("Remove {name}", { name: p.name || t("person {number}", { number: i + 1 }) })}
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
              onClick={() => setPeople((x) => [...x, { id: nextId++, name: t("Person {number}", { number: x.length + 1 }), own: "" }])}
              disabled={people.length >= 50}
              className="inline-flex items-center gap-1.5 rounded-lg border-2 border-ink bg-white px-2.5 py-1 text-xs font-bold text-ink shadow-chunky-sm hover:bg-butter-soft disabled:opacity-40"
            >
              <Plus size={13} /> {t("Add person")}
            </button>
          </div>
        </div>
      </Panel>

      <div className="min-w-0 space-y-3">
        {"error" in result ? (
          <Notice tone="warning">{t(result.error ?? "")}</Notice>
        ) : (
          <>
            <ResultHero
              label={equal ? msg("Each person pays") : msg("Grand total")}
              value={money(equal ? result.shares[0].total : result.total, currency)}
              sub={equal ? t("{count} people, grand total {amount}", { count: people.length, amount: money(result.total, currency) }) : t("Each share is shown below")}
            />
            <StatGrid
              items={[
                { label: msg("Tax"), value: money(result.shares.reduce((s, x) => s + x.tax, 0), currency) },
                { label: msg("Tip"), value: money(result.shares.reduce((s, x) => s + x.tip, 0), currency) },
              ]}
            />
            <DataTable
              caption={msg("Who pays what")}
              columns={["Name", "Food", "Tax", "Tip", "Pays"]}
              rows={result.shares.map((s) => [s.name, money(s.base, currency), money(s.tax, currency), money(s.tip, currency), money(s.total, currency)])}
              csvName="split-bill.csv"
              maxHeight="30vh"
            />
            <div className="flex justify-end">
              <CopyButton text={summary} label={msg("Copy summary")} />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
