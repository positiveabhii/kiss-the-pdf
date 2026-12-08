"use client";

import { useMemo, useState } from "react";
import { Checkbox, Field, Notice, Select, TextInput } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { CopyButton, Panel, StatGrid } from "@/features/tools/kit/ui";
import { defaultCurrency, isoDate } from "@/features/tools/kit/format";
import { amountToWords, CURRENCY_WORDS, currencyWords, groupDigits, parseDecimal, splitAmount, type LetterCase, type NumberSystem } from "./words";

const CASES: { value: LetterCase; label: string }[] = [
  { value: "title", label: "Title Case" },
  { value: "upper", label: "UPPER" },
  { value: "sentence", label: "Sentence" },
  { value: "lower", label: "lower" },
];

/** Cheque writer: an amount in words in the Indian or international system, in many currencies. */
export default function AmountInWords() {
  const initialCur = CURRENCY_WORDS.some((c) => c.code === defaultCurrency()) ? defaultCurrency() : "USD";
  const [amount, setAmount] = useState("125000.50");
  const [currency, setCurrency] = useState(initialCur);
  const [system, setSystem] = useState<NumberSystem>(currencyWords(initialCur).system);
  const [letterCase, setLetterCase] = useState<LetterCase>("title");
  const [only, setOnly] = useState(true);
  const [useAnd, setUseAnd] = useState(false);
  const [fraction, setFraction] = useState(false);
  const [payee, setPayee] = useState("");

  const cur = currencyWords(currency);
  const result = useMemo(() => {
    try {
      const opts = { currency, system, case: letterCase, only, useAnd, fraction, hyphen: system !== "indian" };
      const words = amountToWords(amount, opts);
      const { negative, int, frac } = parseDecimal(amount);
      const [whole, minor] = splitAmount(int, frac, cur.minorDigits);
      const figure = `${negative ? "-" : ""}${groupDigits(whole, system)}${cur.minorDigits ? `.${minor.toString().padStart(cur.minorDigits, "0")}` : ""}`;
      return {
        words,
        figure,
        other: amountToWords(amount, { ...opts, system: system === "indian" ? "international" : "indian", hyphen: system === "indian" }),
        upper: amountToWords(amount, { ...opts, case: "upper" }),
      };
    } catch (e) {
      return { error: e instanceof Error ? e.message : "Check the amount." };
    }
  }, [amount, currency, system, letterCase, only, useAnd, fraction, cur.minorDigits]);

  const today = isoDate().split("-").reverse().join("");

  return (
    <div className="grid w-full gap-4 text-left lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
      <div className="space-y-4 rounded-xl border-2 border-ink bg-white p-4 shadow-chunky-sm">
        <h2 className="font-display text-[12px] font-bold uppercase tracking-[0.1em] text-ink">Amount</h2>
        <Field label="Amount in figures" htmlFor="aw-amount" hint="Commas are fine: 1,25,000.50 or 125,000.50">
          <TextInput id="aw-amount" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} className="font-mono text-base" autoComplete="off" />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Currency" htmlFor="aw-cur">
            <Select
              id="aw-cur"
              value={currency}
              onChange={(v) => {
                setCurrency(v);
                setSystem(currencyWords(v).system);
                if (!currencyWords(v).minor) setFraction(false);
              }}
              options={CURRENCY_WORDS.map((c) => ({ value: c.code, label: `${c.code}: ${c.major[1]}` }))}
            />
          </Field>
          <Field label="Payee (optional)" htmlFor="aw-payee">
            <TextInput id="aw-payee" value={payee} onChange={(e) => setPayee(e.target.value)} placeholder="Name on the cheque" />
          </Field>
        </div>
        <SegmentedControl
          label="Number system"
          size="sm"
          value={system}
          onChange={setSystem}
          options={[
            { value: "indian", label: "Indian (lakh, crore)" },
            { value: "international", label: "International (million)" },
          ]}
        />
        <SegmentedControl label="Letter case" size="sm" value={letterCase} onChange={setLetterCase} options={CASES} />
        <div className="flex flex-col gap-2">
          <Checkbox id="aw-only" label='End with "Only"' checked={only} onChange={setOnly} />
          <Checkbox id="aw-and" label='Use "and" after hundred (One Hundred and Five)' checked={useAnd} onChange={setUseAnd} />
          {cur.minor && <Checkbox id="aw-frac" label={`Cheque fraction for ${cur.minor[1]} (and 50/100)`} checked={fraction} onChange={setFraction} />}
        </div>
      </div>

      <div className="min-w-0 space-y-3">
        {"error" in result ? (
          <Notice tone="warning">{result.error}</Notice>
        ) : (
          <>
            <Panel title="In words" actions={<CopyButton text={result.words} />}>
              <p className="break-words font-display text-xl font-extrabold leading-snug text-ink" aria-live="polite">
                {result.words}
              </p>
            </Panel>

            {/* Cheque preview */}
            <div className="relative overflow-hidden rounded-xl border-2 border-ink bg-sky-soft p-4 shadow-chunky-sm" aria-label="Cheque preview">
              <div className="flex items-start justify-between gap-3">
                <p className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-ink-muted">Cheque preview</p>
                <p className="font-mono text-xs tracking-[0.3em] text-ink">{today}</p>
              </div>
              <div className="mt-3 flex items-end gap-2 border-b border-dashed border-ink/50 pb-1 text-sm">
                <span className="shrink-0 text-xs font-bold text-ink-soft">Pay</span>
                <span className="min-w-0 truncate font-semibold text-ink">{payee || " "}</span>
                <span className="ml-auto shrink-0 text-[10px] text-ink-muted">or bearer</span>
              </div>
              <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-end">
                <div className="min-w-0 flex-1">
                  <span className="text-xs font-bold text-ink-soft">{cur.code === "INR" ? "Rupees" : "Amount"}</span>
                  <p className="border-b border-dashed border-ink/50 pb-1 text-[13px] font-semibold leading-relaxed text-ink">{result.words}</p>
                </div>
                <div className="shrink-0 rounded-md border-2 border-ink bg-white px-3 py-1.5 font-mono text-base font-bold text-ink">
                  {currency} {result.figure}
                  {result.figure && "/-"}
                </div>
              </div>
            </div>

            <StatGrid
              items={[
                { label: system === "indian" ? "International system" : "Indian system", value: result.other },
                { label: "Upper case", value: result.upper },
                { label: "Figure", value: `${result.figure}` },
                { label: "Currency units", value: cur.minor ? `${cur.major[1]} and ${cur.minor[1]} (${10 ** cur.minorDigits} = 1)` : `${cur.major[1]} (no sub-unit)` },
              ]}
            />
            <Notice>
              Write the words starting at the very left of the cheque line and end with &ldquo;Only&rdquo; so nothing can be added. Amounts are rounded to the currency&apos;s smallest unit ({cur.minor ? cur.minor[0] : "whole units"}).
            </Notice>
          </>
        )}
      </div>
    </div>
  );
}
