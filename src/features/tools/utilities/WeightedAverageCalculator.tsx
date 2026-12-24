"use client";

import { useMemo, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Notice, SecondaryButton } from "@/features/tools/core/ui";
import { num } from "@/features/tools/kit/format";
import { BreakdownBar, Panel, ResultHero, StatGrid } from "@/features/tools/kit/ui";
import { weightedAverage } from "./math";
import { useT } from "@/i18n/client";
import { errorText } from "./user-error";
import { msg } from "@/i18n/msg";

type Row = { id: number; label: string; value: string; weight: string };

const START: Row[] = [
  { id: 1, label: msg("Assignments"), value: "88", weight: "20" },
  { id: 2, label: msg("Midterm"), value: "74", weight: "30" },
  { id: 3, label: msg("Final exam"), value: "81", weight: "50" },
];

const cell = "w-full min-w-0 rounded-lg border-2 border-ink bg-white px-2 py-1.5 font-mono text-sm text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-violet";
const n = (v: number) => num(v, 6);

export default function WeightedAverageCalculator() {
  const t = useT();
  const [rows, setRows] = useState<Row[]>(() => START.map((r) => ({ ...r, label: t(r.label) })));
  const [nextId, setNextId] = useState(4);
  const update = (id: number, patch: Partial<Row>) => setRows((rs) => rs.map((r) => (r.id === id ? { ...r, ...patch } : r)));

  const result = useMemo(() => {
    const parsed = rows
      .filter((r) => r.value.trim() !== "" || r.weight.trim() !== "")
      .map((r) => ({ label: r.label, value: Number(r.value), weight: Number(r.weight) }));
    const bad = parsed.find((r) => !Number.isFinite(r.value) || !Number.isFinite(r.weight) || r.weight === undefined);
    if (bad) return { error: t('Check "{row}": both the value and the weight must be numbers.', { row: bad.label || t("a row") }) };
    try {
      const r = weightedAverage(parsed);
      const plain = parsed.reduce((s, x) => s + x.value, 0) / parsed.length;
      return { ...r, plain, parsed };
    } catch (e) {
      return { error: errorText(e, t) };
    }
  }, [rows, t]);

  return (
    <div className="grid w-full gap-4 text-left lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
      <Panel
        title={msg("Values and weights")}
        actions={
          <SecondaryButton
            onClick={() => {
              setRows((rs) => [...rs, { id: nextId, label: t("Item {number}", { number: String(rs.length + 1) }), value: "", weight: "" }]);
              setNextId((x) => x + 1);
            }}
          >
            <Plus size={13} /> {t("Add row")}
          </SecondaryButton>
        }
      >
        <div className="kp-scroll max-h-[52vh] space-y-2 overflow-auto pr-1">
          <div className="grid grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)_32px] gap-2 font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ink-soft">
            <span>{t("Label")}</span>
            <span>{t("Value")}</span>
            <span>{t("Weight")}</span>
            <span className="sr-only">{t("Remove")}</span>
          </div>
          {rows.map((r, i) => (
            <div key={r.id} className="grid grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)_32px] items-center gap-2">
              <input aria-label={t("Label {number}", { number: String(i + 1) })} className={cell.replace("font-mono ", "")} value={r.label} onChange={(e) => update(r.id, { label: e.target.value })} />
              <input aria-label={t("Value {number}", { number: String(i + 1) })} inputMode="decimal" className={cell} value={r.value} onChange={(e) => update(r.id, { value: e.target.value })} />
              <input aria-label={t("Weight {number}", { number: String(i + 1) })} inputMode="decimal" className={cell} value={r.weight} onChange={(e) => update(r.id, { weight: e.target.value })} />
              <button type="button" aria-label={t("Remove row {number}", { number: String(i + 1) })} onClick={() => setRows((rs) => rs.filter((x) => x.id !== r.id))} className="rounded-md p-1.5 text-ink hover:bg-coral-soft">
                <Trash2 size={15} />
              </button>
            </div>
          ))}
        </div>
        <p className="mt-3 text-[11px] text-ink-muted">{t("Weights can be percentages, credits, quantities or any relative importance. They do not need to add up to 100.")}</p>
      </Panel>

      <div className="min-w-0 space-y-3">
        {"error" in result ? (
          <Notice tone="warning">{result.error}</Notice>
        ) : (
          <>
            <ResultHero label={msg("Weighted average")} value={n(result.avg)} sub={t("Σ(value × weight) {sum} ÷ Σweight {total}", { sum: n(result.sumProducts), total: n(result.totalWeight) })} />
            <StatGrid
              items={[
                { label: msg("Total weight"), value: n(result.totalWeight) },
                { label: msg("Simple (unweighted) average"), value: n(result.plain) },
              ]}
            />
            <div className="rounded-xl border-2 border-ink bg-white p-3 shadow-chunky-sm">
              <p className="mb-2 font-mono text-[10.5px] font-bold uppercase tracking-[0.12em] text-ink-muted">{t("Share of the weight")}</p>
              <BreakdownBar parts={result.parsed.map((r, i) => ({ label: `${i + 1}. ${r.label || t("Item")}`, value: r.weight }))} />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
