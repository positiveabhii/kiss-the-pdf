"use client";

import { useMemo, useState } from "react";
import { Checkbox, Field, Notice, Select, TextInput } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { CopyButton, Panel, StatGrid } from "@/features/tools/kit/ui";
import { defaultCurrency, isoDate } from "@/features/tools/kit/format";
import { amountToWords, CURRENCY_WORDS, currencyWords, groupDigits, parseDecimal, splitAmount, type LetterCase, type NumberSystem } from "./words";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const CASES: { value: LetterCase; label: string }[] = [
  { value: "title", label: msg("Title Case") },
  { value: "upper", label: msg("UPPER") },
  { value: "sentence", label: msg("Sentence") },
  { value: "lower", label: msg("lower") },
];

/** Cheque writer: an amount in words in the Indian or international system, in many currencies. */
export default function AmountInWords() {
  const t = useT();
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
      return { error: e instanceof Error ? e.message : msg("Check the amount.") };
    }
  }, [amount, currency, system, letterCase, only, useAnd, fraction, cur.minorDigits]);

  const today = isoDate().split("-").reverse().join("");

  return (
    <div className="grid w-full gap-4 text-left lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
      <div className="space-y-4 rounded-xl border-2 border-ink bg-white p-4 shadow-chunky-sm">
        <h2 className="font-display text-[12px] font-bold uppercase tracking-[0.1em] text-ink">{t("Amount")}</h2>
        <Field label={msg("Amount in figures")} htmlFor="aw-amount" hint={msg("Commas are fine: 1,25,000.50 or 125,000.50")}>
          <TextInput id="aw-amount" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} className="font-mono text-base" autoComplete="off" />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={msg("Currency")} htmlFor="aw-cur">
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
          <Field label={msg("Payee (optional)")} htmlFor="aw-payee">
            <TextInput id="aw-payee" value={payee} onChange={(e) => setPayee(e.target.value)} placeholder={t("Name on the cheque")} />
          </Field>
        </div>
        <SegmentedControl
          label={msg("Number system")}
          size="sm"
          value={system}
          onChange={setSystem}
          options={[
            { value: "indian", label: msg("Indian (lakh, crore)") },
            { value: "international", label: msg("International (million)") },
          ]}
        />
        <SegmentedControl label={msg("Letter case")} size="sm" value={letterCase} onChange={setLetterCase} options={CASES} />
        <div className="flex flex-col gap-2">
          <Checkbox id="aw-only" label={msg('End with "Only"')} checked={only} onChange={setOnly} />
          <Checkbox id="aw-and" label={msg('Use "and" after hundred (One Hundred and Five)')} checked={useAnd} onChange={setUseAnd} />
          {cur.minor && <Checkbox id="aw-frac" label={t("Cheque fraction for {unit} (and 50/100)", { unit: cur.minor[1] })} checked={fraction} onChange={setFraction} />}
        </div>
      </div>

      <div className="min-w-0 space-y-3">
        {"error" in result ? (
          <Notice tone="warning">{t(result.error ?? "")}</Notice>
        ) : (
          <>
            <Panel title={msg("In words")} actions={<CopyButton text={result.words} />}>
              <p className="break-words font-display text-xl font-extrabold leading-snug text-ink" aria-live="polite">
                {result.words}
              </p>
            </Panel>

            {/* Cheque preview */}
            <div className="relative overflow-hidden rounded-xl border-2 border-ink bg-sky-soft p-4 shadow-chunky-sm" aria-label={t("Cheque preview")}>
              <div className="flex items-start justify-between gap-3">
                <p className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-ink-muted">{t("Cheque preview")}</p>
                <p className="font-mono text-xs tracking-[0.3em] text-ink">{today}</p>
              </div>
              <div className="mt-3 flex items-end gap-2 border-b border-dashed border-ink/50 pb-1 text-sm">
                <span className="shrink-0 text-xs font-bold text-ink-soft">{t("Pay")}</span>
                <span className="min-w-0 truncate font-semibold text-ink">{payee || " "}</span>
                <span className="ml-auto shrink-0 text-[10px] text-ink-muted">{t("or bearer")}</span>
              </div>
              <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-end">
                <div className="min-w-0 flex-1">
                  <span className="text-xs font-bold text-ink-soft">{cur.code === "INR" ? t("Rupees") : t("Amount")}</span>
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
                { label: system === "indian" ? msg("International system") : msg("Indian system"), value: result.other },
                { label: msg("Upper case"), value: result.upper },
                { label: msg("Figure"), value: `${result.figure}` },
                { label: msg("Currency units"), value: cur.minor ? t("{major} and {minor} ({ratio} = 1)", { major: cur.major[1], minor: cur.minor[1], ratio: String(10 ** cur.minorDigits) }) : t("{major} (no sub-unit)", { major: cur.major[1] }) },
              ]}
            />
            <Notice>
              {t("Write the words starting at the very left of the cheque line and end with “Only” so nothing can be added. Amounts are rounded to the currency's smallest unit ({unit}).", { unit: cur.minor ? cur.minor[0] : t("whole units") })}
            </Notice>
          </>
        )}
      </div>
    </div>
  );
}
