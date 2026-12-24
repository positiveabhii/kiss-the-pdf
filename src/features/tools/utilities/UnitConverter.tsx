"use client";

import { useState } from "react";
import { ArrowLeftRight } from "lucide-react";
import { Field, Notice, Select } from "@/features/tools/core/ui";
import { Chip, CopyButton, DataTable, ResultHero } from "@/features/tools/kit/ui";
import { QUANTITIES, convert, formatValue, getQuantity, getUnit, plainValue } from "./units";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const PRECISION = [
  { value: "4", label: msg("4 significant digits") },
  { value: "6", label: msg("6 significant digits") },
  { value: "10", label: msg("10 significant digits") },
  { value: "15", label: msg("Full precision") },
];

export default function UnitConverter({
  quantity = "length",
  from,
  to,
  value = 1,
}: {
  quantity?: string;
  from?: string;
  to?: string;
  value?: number;
}) {
  const t = useT();
  const initialQ = getQuantity(quantity);
  const [qId, setQId] = useState(initialQ.id);
  const [fromId, setFromId] = useState(from && initialQ.units.some((u) => u.id === from) ? from : initialQ.defaults[0]);
  const [toId, setToId] = useState(to && initialQ.units.some((u) => u.id === to) ? to : initialQ.defaults[1]);
  const [raw, setRaw] = useState(String(value));
  const [sig, setSig] = useState("10");

  const q = getQuantity(qId);
  const a = getUnit(q, fromId);
  const b = getUnit(q, toId);
  const v = raw.trim() === "" ? NaN : Number(raw.replace(/,/g, ""));
  const digits = Number(sig);

  const pickQuantity = (id: string) => {
    const next = getQuantity(id);
    setQId(id);
    setFromId(next.defaults[0]);
    setToId(next.defaults[1]);
  };

  const result = Number.isFinite(v) ? convert(q, v, a.id, b.id) : NaN;
  const linear = a.factor !== undefined && b.factor !== undefined;
  const ratio = linear ? (a.factor as number) / (b.factor as number) : NaN;

  const rows = Number.isFinite(v) ? q.units.map((u) => [u.name, u.symbol, formatValue(convert(q, v, a.id, u.id), digits)]) : [];

  const unitOptions = q.units.map((u) => ({ value: u.id, label: `${u.name} (${u.symbol})` }));
  const unitNotes = [a, b].filter((u, i, arr) => u.note && arr.indexOf(u) === i).map((u) => u.note as string);

  return (
    <div className="grid w-full gap-4 text-left lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      <div className="space-y-4 rounded-xl border-2 border-ink bg-white p-4 shadow-chunky-sm">
        <div>
          <span className="mb-1.5 block font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ink-soft">{t("Measure")}</span>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label={t("Measure")}>
            {QUANTITIES.map((x) => (
              <Chip key={x.id} active={x.id === qId} onClick={() => pickQuantity(x.id)}>
                {t(x.name)}
              </Chip>
            ))}
          </div>
        </div>

        <Field label={msg("Value")} htmlFor="uc-value">
          <input
            id="uc-value"
            type="text"
            inputMode="decimal"
            value={raw}
            onChange={(e) => setRaw(e.target.value)}
            className="w-full rounded-lg border-2 border-ink bg-white px-3 py-2 font-mono text-lg text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-violet"
          />
        </Field>

        <div className="grid items-end gap-2 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
          <Field label={msg("From")} htmlFor="uc-from">
            <Select id="uc-from" value={a.id} onChange={setFromId} options={unitOptions} />
          </Field>
          <button
            type="button"
            onClick={() => {
              setFromId(b.id);
              setToId(a.id);
              if (Number.isFinite(result)) setRaw(plainValue(result, 12));
            }}
            aria-label={t("Swap units")}
            title={t("Swap units")}
            className="mx-auto inline-flex h-10 w-10 items-center justify-center rounded-full border-2 border-ink bg-butter shadow-chunky-sm transition-transform hover:-translate-y-px active:translate-y-0.5 active:shadow-none"
          >
            <ArrowLeftRight size={16} />
          </button>
          <Field label={msg("To")} htmlFor="uc-to">
            <Select id="uc-to" value={b.id} onChange={setToId} options={unitOptions} />
          </Field>
        </div>

        <Field label={msg("Precision")} htmlFor="uc-sig">
          <Select id="uc-sig" value={sig} onChange={setSig} options={PRECISION} />
        </Field>

        {[...unitNotes, ...(q.notes ?? [])].map((n) => (
          <Notice key={n}>{t(n)}</Notice>
        ))}
      </div>

      <div className="min-w-0 space-y-3">
        {Number.isFinite(v) ? (
          <>
            <ResultHero
              label={t("{from} to {to}", { from: a.name, to: b.name })}
              value={
                <span className="flex flex-wrap items-baseline gap-x-2">
                  {formatValue(result, digits)} <span className="text-[0.55em] font-bold">{b.symbol}</span>
                </span>
              }
              sub={
                <span className="flex flex-wrap items-center gap-2">
                  <span>
                    {formatValue(v, 15)} {a.symbol} = {formatValue(result, digits)} {b.symbol}
                  </span>
                  <CopyButton text={plainValue(result, digits)} label={msg("Copy value")} />
                </span>
              }
            />
            {linear && a.id !== b.id && (
              <p className="rounded-lg border-2 border-ink bg-white px-3 py-2 text-sm text-ink">
                <span className="font-bold">{t("Formula:")}</span> {t("multiply by {factor}", { factor: formatValue(ratio, 12) })} &nbsp;·&nbsp; 1 {b.symbol} = {formatValue(1 / ratio, 12)} {a.symbol}
              </p>
            )}
            <DataTable caption={t("{value} in every {quantity} unit", { value: `${formatValue(v, 15)} ${a.symbol}`, quantity: t(q.name).toLowerCase() })} columns={[msg("Unit"), msg("Symbol"), msg("Value")]} rows={rows} csvName={`${q.id}-conversions.csv`} maxHeight="44vh" />
          </>
        ) : (
          <Notice tone="warning">{t("Enter a number to convert, for example 12.5 or -40.")}</Notice>
        )}
      </div>
    </div>
  );
}
