"use client";

import { useMemo, useState } from "react";
import { Checkbox, Field, NumberInput, Select, TextInput } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { CopyButton, Panel, ResultHero } from "@/features/tools/kit/ui";
import { num } from "@/features/tools/kit/format";
import { useNow } from "./shared";
import { bestRelativeUnit, inUnit, type RelUnit } from "./time-core";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const LANGS: [string, string][] = [
  ["en", "English"],
  ["hi", "Hindi"],
  ["es", "Spanish"],
  ["fr", "French"],
  ["de", "German"],
  ["pt", "Portuguese"],
  ["it", "Italian"],
  ["nl", "Dutch"],
  ["ru", "Russian"],
  ["ar", "Arabic"],
  ["bn", "Bengali"],
  ["ta", "Tamil"],
  ["te", "Telugu"],
  ["mr", "Marathi"],
  ["ur", "Urdu"],
  ["ja", "Japanese"],
  ["zh", "Chinese"],
  ["ko", "Korean"],
  ["tr", "Turkish"],
  ["id", "Indonesian"],
  ["pl", "Polish"],
  ["sv", "Swedish"],
];

const UNITS: RelUnit[] = ["year", "month", "week", "day", "hour", "minute", "second"];
const p2 = (n: number) => String(n).padStart(2, "0");
const toLocalInput = (ms: number) => {
  const d = new Date(ms);
  return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}T${p2(d.getHours())}:${p2(d.getMinutes())}`;
};

/** “3 days ago” / “in 2 weeks” for any date, in 20+ languages, plus the reverse calculation. */
export default function RelativeTimeCalculator() {
  const t = useT();
  const now = useNow(1000);
  const [target, setTarget] = useState(() => toLocalInput(Date.now() - 3 * 86_400_000));
  const [useNowRef, setUseNowRef] = useState(true);
  const [ref, setRef] = useState(() => toLocalInput(Date.now()));
  const [numeric, setNumeric] = useState<"auto" | "always">("auto");
  const [style, setStyle] = useState<"long" | "short" | "narrow">("long");
  const [unitMode, setUnitMode] = useState<"best" | RelUnit>("best");
  const [amount, setAmount] = useState(90);
  const [amountUnit, setAmountUnit] = useState<RelUnit>("day");
  const [dir, setDir] = useState<"ago" | "ahead">("ago");

  const t = new Date(target).getTime();
  const r = useNowRef ? now : new Date(ref).getTime();
  const valid = Number.isFinite(t) && Number.isFinite(r) && r > 0;
  const diff = valid ? t - r : 0;
  const chosen = unitMode === "best" ? bestRelativeUnit(diff) : { value: Math.round(inUnit(diff, unitMode)), unit: unitMode };

  const phrases = useMemo(
    () =>
      LANGS.map(([code, name]) => {
        try {
          return [name, new Intl.RelativeTimeFormat(code, { numeric, style }).format(chosen.value, chosen.unit)];
        } catch {
          return [name, "—"];
        }
      }),
    [numeric, style, chosen.value, chosen.unit]
  );

  const reverse = useMemo(() => {
    if (!r || !Number.isFinite(amount)) return null;
    const d = new Date(r);
    const s = dir === "ago" ? -amount : amount;
    if (amountUnit === "year") d.setFullYear(d.getFullYear() + s);
    else if (amountUnit === "month") d.setMonth(d.getMonth() + s);
    else d.setTime(d.getTime() + s * { week: 604800, day: 86400, hour: 3600, minute: 60, second: 1 }[amountUnit] * 1000);
    return d;
  }, [r, amount, amountUnit, dir]);

  return (
    <div className="grid w-full gap-4 text-left lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
      <div className="kp-scroll min-w-0 space-y-4 lg:max-h-[calc(100dvh-170px)] lg:overflow-auto lg:pr-1">
        <div className="space-y-3 rounded-xl border-2 border-ink bg-white p-4 shadow-chunky-sm">
          <Field label={msg("Date and time")} htmlFor="rt-target">
            <TextInput id="rt-target" type="datetime-local" value={target} onChange={(e) => setTarget(e.target.value)} className="font-mono" />
          </Field>
          <Checkbox id="rt-now" label={msg("Compare with now (live)")} checked={useNowRef} onChange={setUseNowRef} />
          {!useNowRef && (
            <Field label={msg("Compared with")} htmlFor="rt-ref">
              <TextInput id="rt-ref" type="datetime-local" value={ref} onChange={(e) => setRef(e.target.value)} className="font-mono" />
            </Field>
          )}
          <Field label={msg("Unit")} htmlFor="rt-unit">
            <Select id="rt-unit" value={unitMode} onChange={setUnitMode} options={[{ value: "best", label: msg("Best fit (like social apps)") }, ...UNITS.map((u) => ({ value: u, label: `Always in ${u}s` }))]} />
          </Field>
          <SegmentedControl
            size="sm"
            label={msg("Wording")}
            value={numeric}
            onChange={setNumeric}
            options={[
              { value: "auto", label: msg("Natural (yesterday)") },
              { value: "always", label: msg("Numeric (1 day ago)") },
            ]}
          />
          <SegmentedControl
            size="sm"
            label={msg("Length")}
            value={style}
            onChange={setStyle}
            options={[
              { value: "long", label: msg("Long") },
              { value: "short", label: msg("Short") },
              { value: "narrow", label: msg("Narrow") },
            ]}
          />
        </div>
        <div className="space-y-3 rounded-xl border-2 border-ink bg-white p-4 shadow-chunky-sm">
          <h2 className="font-display text-[12px] font-bold uppercase tracking-[0.1em] text-ink">{t("Reverse: what date is…")}</h2>
          <div className="flex flex-wrap items-center gap-2">
            <NumberInput id="rt-amt" value={amount} onChange={setAmount} min={0} step={1} />
            <Select id="rt-amt-unit" value={amountUnit} onChange={setAmountUnit} options={UNITS.map((u) => ({ value: u, label: `${u}s` }))} />
            <Select
              id="rt-dir"
              value={dir}
              onChange={setDir}
              options={[
                { value: "ago", label: msg("ago") },
                { value: "ahead", label: msg("from now") },
              ]}
            />
          </div>
          {reverse && (
            <p className="font-display text-lg font-extrabold text-ink">
              {new Intl.DateTimeFormat(undefined, { dateStyle: "full", timeStyle: "short" }).format(reverse)}
              <CopyButton text={reverse.toISOString()} size="icon" label={msg("Copy as ISO 8601")} className="ml-1 align-middle" />
            </p>
          )}
        </div>
      </div>

      <div className="min-w-0 space-y-3">
        {valid ? (
          <>
            <ResultHero label={msg("Relative time")} value={new Intl.RelativeTimeFormat("en", { numeric, style }).format(chosen.value, chosen.unit)} sub={`Exactly: ${UNITS.slice(3).map((u) => `${num(inUnit(diff, u), 2)} ${u}s`).join(" · ")}`} />
            <Panel title={msg("In other languages")} bodyClassName="p-0">
              <ul className="kp-scroll grid max-h-[calc(100dvh-340px)] overflow-auto sm:grid-cols-2">
                {phrases.map(([name, text]) => (
                  <li key={name} className="group flex items-center gap-2 border-b border-ink/10 px-3 py-1.5">
                    <span className="w-24 shrink-0 font-mono text-[10.5px] font-bold uppercase text-ink-muted">{name}</span>
                    <span className="min-w-0 flex-1 truncate text-sm text-ink">{text}</span>
                    <CopyButton text={text} size="icon" label={`Copy ${name}`} />
                  </li>
                ))}
              </ul>
            </Panel>
            <p className="text-[11px] text-ink-muted">{t("Phrases come from your browser's built-in Intl.RelativeTimeFormat, the same API web apps use, so they match what your code will output.")}</p>
          </>
        ) : (
          <p className="text-sm text-ink-muted">{t("Pick a date and time.")}</p>
        )}
      </div>
    </div>
  );
}
