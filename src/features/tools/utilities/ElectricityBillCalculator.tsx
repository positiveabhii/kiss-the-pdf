"use client";

import { useMemo, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { Field, Notice, Select, SecondaryButton } from "@/features/tools/core/ui";
import { CURRENCIES, defaultCurrency, money, num } from "@/features/tools/kit/format";
import { BreakdownBar, DataTable, Panel, ResultHero, StatGrid } from "@/features/tools/kit/ui";
import { applianceKwh, slabCharge, type Slab } from "./practical";
import { useT } from "@/i18n/client";
import type { Translate } from "@/i18n/format";
import { msg } from "@/i18n/msg";
import { errorText } from "./user-error";

type Row = { id: number; name: string; watts: string; qty: string; hours: string };
type SlabRow = { id: number; upto: string; rate: string };

const PRESETS: { name: string; watts: number; hours: number }[] = [
  { name: msg("Ceiling fan"), watts: 75, hours: 10 },
  { name: msg("LED bulb"), watts: 9, hours: 6 },
  { name: msg("Refrigerator (average draw)"), watts: 150, hours: 24 },
  { name: msg("Air conditioner 1.5 ton"), watts: 1500, hours: 6 },
  { name: msg("Television"), watts: 100, hours: 4 },
  { name: msg("Washing machine"), watts: 500, hours: 1 },
  { name: msg("Water heater (geyser)"), watts: 2000, hours: 0.5 },
  { name: msg("Laptop"), watts: 65, hours: 6 },
  { name: msg("Desktop PC"), watts: 250, hours: 4 },
  { name: msg("Microwave"), watts: 1200, hours: 0.25 },
  { name: msg("Wi-Fi router"), watts: 10, hours: 24 },
  { name: msg("Iron"), watts: 1000, hours: 0.3 },
];

const START: Row[] = [
  { id: 1, name: "Ceiling fan", watts: "75", qty: "3", hours: "10" },
  { id: 2, name: "LED bulb", watts: "9", qty: "6", hours: "6" },
  { id: 3, name: "Refrigerator (average draw)", watts: "150", qty: "1", hours: "24" },
  { id: 4, name: "Air conditioner 1.5 ton", watts: "1500", qty: "1", hours: "5" },
  { id: 5, name: "Television", watts: "100", qty: "1", hours: "4" },
];

const START_SLABS: SlabRow[] = [
  { id: 1, upto: "100", rate: "3.5" },
  { id: 2, upto: "300", rate: "6" },
  { id: 3, upto: "", rate: "8" },
];

const cell = "w-full min-w-0 rounded-lg border-2 border-ink bg-white px-2 py-1.5 text-sm text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-violet";

function bill(t: Translate, rows: Row[], slabs: SlabRow[], mode: "flat" | "slab", flat: string, days: string, fixed: string, tax: string) {
  const d = Number(days);
  if (!(d > 0 && d <= 366)) return { error: t("Enter the number of days in the billing period (1–366).") };
  const items = rows.map((r) => ({ name: r.name || t("Appliance"), watts: Number(r.watts), qty: Number(r.qty || 1), hours: Number(r.hours) }));
  const bad = items.find((a) => !(a.watts >= 0) || !(a.qty >= 0) || !(a.hours >= 0) || a.hours > 24);
  if (bad) return { error: t('Check "{name}": watts and quantity must be numbers, and hours per day between 0 and 24.', { name: bad.name }) };
  const usage = items.map((a) => ({ ...a, kwh: applianceKwh(a, d) }));
  const units = usage.reduce((s, a) => s + a.kwh, 0);
  let energy: number;
  let parts: { from: number; to: number; units: number; rate: number; amount: number }[] = [];
  if (mode === "flat") {
    const rate = Number(flat);
    if (!(rate >= 0)) return { error: t("Enter the price per unit (kWh).") };
    energy = units * rate;
  } else {
    const sl: Slab[] = slabs.map((s) => ({ upto: s.upto.trim() === "" ? null : Number(s.upto), rate: Number(s.rate) }));
    if (sl.some((s) => !(s.rate >= 0) || (s.upto !== null && !(s.upto > 0)))) return { error: t("Each slab needs a rate and an upper limit (leave the last limit empty for 'and above').") };
    for (let i = 1; i < sl.length; i++) {
      const a = sl[i - 1].upto;
      const b = sl[i].upto;
      if (a === null) return { error: t("Only the last slab can have no upper limit.") };
      if (b !== null && b <= a) return { error: t("Slab limits must increase from top to bottom.") };
    }
    try {
      const r = slabCharge(units, sl);
      energy = r.total;
      parts = r.parts;
    } catch (e) {
      return { error: errorText(e, t) };
    }
  }
  const fixedCharge = Number(fixed) || 0;
  const taxPct = Number(tax) || 0;
  const taxAmount = ((energy + fixedCharge) * taxPct) / 100;
  const total = energy + fixedCharge + taxAmount;
  return { usage, units, energy, parts, fixedCharge, taxAmount, total, d };
}

export default function ElectricityBillCalculator() {
  const t = useT();
  const [rows, setRows] = useState<Row[]>(() => START.map((r) => ({ ...r, name: t(r.name) })));
  const [slabs, setSlabs] = useState<SlabRow[]>(START_SLABS);
  const [nextId, setNextId] = useState(100);
  const [currency, setCurrency] = useState(defaultCurrency);
  const [mode, setMode] = useState<"flat" | "slab">("flat");
  const [flat, setFlat] = useState("7");
  const [days, setDays] = useState("30");
  const [fixed, setFixed] = useState("0");
  const [tax, setTax] = useState("0");
  const [preset, setPreset] = useState("");

  const id = () => {
    setNextId((x) => x + 1);
    return nextId;
  };
  const upd = (rid: number, patch: Partial<Row>) => setRows((rs) => rs.map((r) => (r.id === rid ? { ...r, ...patch } : r)));
  const updSlab = (sid: number, patch: Partial<SlabRow>) => setSlabs((ss) => ss.map((s) => (s.id === sid ? { ...s, ...patch } : s)));

  const result = useMemo(() => bill(t, rows, slabs, mode, flat, days, fixed, tax), [t, rows, slabs, mode, flat, days, fixed, tax]);

  return (
    <div className="grid w-full gap-4 text-left lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
      <div className="min-w-0 space-y-3">
        <Panel
          title={msg("Appliances")}
          actions={
            <>
              <label htmlFor="eb-preset" className="sr-only">
                {t("Add a common appliance")}
              </label>
              <select
                id="eb-preset"
                value={preset}
                onChange={(e) => {
                  const p = PRESETS.find((x) => x.name === e.target.value);
                  if (p) setRows((rs) => [...rs, { id: id(), name: t(p.name), watts: String(p.watts), qty: "1", hours: String(p.hours) }]);
                  setPreset("");
                }}
                className="max-w-[150px] rounded-lg border-2 border-ink bg-white px-2 py-1 text-xs font-bold text-ink"
              >
                <option value="">{t("+ Common…")}</option>
                {PRESETS.map((p) => (
                  <option key={p.name} value={p.name}>
                    {t(p.name)} ({p.watts} W)
                  </option>
                ))}
              </select>
              <SecondaryButton onClick={() => setRows((rs) => [...rs, { id: id(), name: "", watts: "", qty: "1", hours: "" }])}>
                <Plus size={13} /> {t("Row")}
              </SecondaryButton>
            </>
          }
        >
          <div className="kp-scroll max-h-[34vh] space-y-2 overflow-auto pr-1">
            <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,0.7fr)_minmax(0,1fr)_28px] gap-1.5 font-display text-[10.5px] font-bold uppercase tracking-[0.08em] text-ink-soft">
              <span>{t("Appliance")}</span>
              <span>{t("Watts")}</span>
              <span>{t("Qty")}</span>
              <span>{t("Hours/day")}</span>
              <span className="sr-only">{t("Remove")}</span>
            </div>
            {rows.map((r, i) => (
              <div key={r.id} className="grid grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,0.7fr)_minmax(0,1fr)_28px] items-center gap-1.5">
                <input aria-label={t("Appliance {number} name", { number: String(i + 1) })} className={cell} value={r.name} onChange={(e) => upd(r.id, { name: e.target.value })} />
                <input aria-label={t("Appliance {number} watts", { number: String(i + 1) })} inputMode="decimal" className={`${cell} font-mono`} value={r.watts} onChange={(e) => upd(r.id, { watts: e.target.value })} />
                <input aria-label={t("Appliance {number} quantity", { number: String(i + 1) })} inputMode="numeric" className={`${cell} font-mono`} value={r.qty} onChange={(e) => upd(r.id, { qty: e.target.value })} />
                <input aria-label={t("Appliance {number} hours per day", { number: String(i + 1) })} inputMode="decimal" className={`${cell} font-mono`} value={r.hours} onChange={(e) => upd(r.id, { hours: e.target.value })} />
                <button type="button" aria-label={t("Remove appliance {number}", { number: String(i + 1) })} onClick={() => setRows((rs) => rs.filter((x) => x.id !== r.id))} className="rounded-md p-1 text-ink hover:bg-coral-soft">
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
          <p className="mt-2 text-[11px] text-ink-muted">{t("Wattage is on the appliance label. Fridges and ACs cycle on and off, so use average draw or the running hours of the compressor.")}</p>
        </Panel>

        <Panel title={msg("Tariff")}>
          <div className="space-y-3">
            <div className="flex flex-wrap items-end gap-3">
              <SegmentedControl
                label={msg("Pricing")}
                value={mode}
                onChange={setMode}
                size="sm"
                options={[
                  { value: "flat", label: msg("Flat rate") },
                  { value: "slab", label: msg("Slabs (telescopic)") },
                ]}
              />
              <Field label={msg("Currency")} htmlFor="eb-cur">
                <Select id="eb-cur" value={currency} onChange={setCurrency} options={CURRENCIES.map((c) => ({ value: c, label: c }))} />
              </Field>
            </div>
            {mode === "flat" ? (
              <Field label={msg("Price per unit (kWh)")} htmlFor="eb-flat">
                <input id="eb-flat" inputMode="decimal" className={`${cell} max-w-[160px] font-mono`} value={flat} onChange={(e) => setFlat(e.target.value)} />
              </Field>
            ) : (
              <div className="space-y-1.5">
                <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_28px] gap-1.5 font-display text-[10.5px] font-bold uppercase tracking-[0.08em] text-ink-soft">
                  <span>{t("Up to (units)")}</span>
                  <span>{t("Rate per unit")}</span>
                  <span className="sr-only">{t("Remove")}</span>
                </div>
                {slabs.map((s, i) => (
                  <div key={s.id} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_28px] items-center gap-1.5">
                    <input aria-label={t("Slab {number} upper limit", { number: String(i + 1) })} placeholder={t("and above")} inputMode="numeric" className={`${cell} font-mono`} value={s.upto} onChange={(e) => updSlab(s.id, { upto: e.target.value })} />
                    <input aria-label={t("Slab {number} rate", { number: String(i + 1) })} inputMode="decimal" className={`${cell} font-mono`} value={s.rate} onChange={(e) => updSlab(s.id, { rate: e.target.value })} />
                    <button type="button" aria-label={t("Remove slab {number}", { number: String(i + 1) })} onClick={() => setSlabs((ss) => ss.filter((x) => x.id !== s.id))} className="rounded-md p-1 text-ink hover:bg-coral-soft">
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
                <SecondaryButton onClick={() => setSlabs((ss) => [...ss, { id: id(), upto: "", rate: "" }])}>
                  <Plus size={13} /> {t("Slab")}
                </SecondaryButton>
              </div>
            )}
            <div className="grid grid-cols-3 gap-2">
              <Field label={msg("Days")} htmlFor="eb-days">
                <input id="eb-days" inputMode="numeric" className={`${cell} font-mono`} value={days} onChange={(e) => setDays(e.target.value)} />
              </Field>
              <Field label={msg("Fixed charge")} htmlFor="eb-fixed">
                <input id="eb-fixed" inputMode="decimal" className={`${cell} font-mono`} value={fixed} onChange={(e) => setFixed(e.target.value)} />
              </Field>
              <Field label={msg("Tax / duty %")} htmlFor="eb-tax">
                <input id="eb-tax" inputMode="decimal" className={`${cell} font-mono`} value={tax} onChange={(e) => setTax(e.target.value)} />
              </Field>
            </div>
          </div>
        </Panel>
      </div>

      <div className="min-w-0 space-y-3">
        {"error" in result ? (
          <Notice tone="warning">{result.error}</Notice>
        ) : (
          <>
            <ResultHero label={t("Estimated bill for {count} days", { count: String(result.d) })} value={money(result.total, currency)} sub={t("{units} units (kWh) · {rate} per unit overall", { units: num(result.units, 1), rate: money(result.total / Math.max(result.units, 1e-9), currency) })} />
            <StatGrid
              items={[
                { label: msg("Energy charge"), value: money(result.energy, currency) },
                { label: msg("Units per day"), value: `${num(result.units / result.d, 2)} kWh` },
                { label: msg("Fixed charge"), value: money(result.fixedCharge, currency) },
                { label: msg("Tax / duty"), value: money(result.taxAmount, currency) },
              ]}
            />
            {result.units > 0 && (
              <div className="rounded-xl border-2 border-ink bg-white p-3 shadow-chunky-sm">
                <BreakdownBar parts={result.usage.filter((a) => a.kwh > 0).map((a, i) => ({ label: `${i + 1}. ${a.name}`, value: a.kwh, display: `${num(a.kwh, 1)} kWh` }))} />
              </div>
            )}
            {result.parts.length > 0 && (
              <DataTable
                caption={msg("Slab breakdown")}
                columns={[msg("Units"), msg("Rate"), msg("Amount")]}
                rows={result.parts.map((p) => [`${num(p.from, 0)}–${num(p.to, 1)} (${num(p.units, 1)})`, money(p.rate, currency), money(p.amount, currency)])}
                maxHeight="20vh"
              />
            )}
            <Notice>{t("Units (kWh) = watts × quantity × hours per day × days ÷ 1000. Real bills add meter rent, fuel adjustment and duties that vary by state and utility, and subsidies can lower them, so copy the slab rates from your own bill for the closest estimate.")}</Notice>
          </>
        )}
      </div>
    </div>
  );
}
