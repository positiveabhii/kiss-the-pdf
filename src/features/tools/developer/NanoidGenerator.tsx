"use client";

import { useCallback, useState } from "react";
import { Field, Notice, NumberInput, RangeInput, Select, TextInput } from "@/features/tools/core/ui";
import { GeneratorTool } from "@/features/tools/kit/GeneratorTool";
import { num } from "@/features/tools/kit/format";
import { StatGrid } from "@/features/tools/kit/ui";
import { bigWords, humanSpan, idBits, idsForCollision, nanoid, NANOID_ALPHABET } from "./id-core";
import { useLocale, useT } from "@/i18n/client";
import { LOCALE_INFO } from "@/i18n/locales";
import { rich } from "@/i18n/rich";
import { msg } from "@/i18n/msg";
import { errorText } from "./ui-error";

const PRESETS: Record<string, { label: string; alphabet: string }> = {
  default: { label: msg("Default URL-safe (A-Z a-z 0-9 _ -)"), alphabet: NANOID_ALPHABET },
  alnum: { label: msg("Alphanumeric (A-Z a-z 0-9)"), alphabet: "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz" },
  lower: { label: msg("Lowercase + digits"), alphabet: "0123456789abcdefghijklmnopqrstuvwxyz" },
  nolook: { label: msg("No look-alikes (no 0/O, 1/l/I…)"), alphabet: "346789ABCDEFGHJKLMNPQRTUVWXYabcdefghijkmnprstwxyz" },
  hex: { label: msg("Hex (0-9 a-f)"), alphabet: "0123456789abcdef" },
  digits: { label: msg("Numbers only"), alphabet: "0123456789" },
  custom: { label: msg("Custom alphabet"), alphabet: "" },
};

const RATE_UNITS: { value: string; label: string; perSecond: number }[] = [
  { value: "s", label: msg("per second"), perSecond: 1 },
  { value: "h", label: msg("per hour"), perSecond: 1 / 3600 },
  { value: "d", label: msg("per day"), perSecond: 1 / 86400 },
];

/** Nano ID generator with custom alphabets and a collision-probability estimate. */
export default function NanoidGenerator() {
  const t = useT();
  const localeTag = LOCALE_INFO[useLocale()].tag;
  const [size, setSize] = useState(21);
  const [preset, setPreset] = useState("default");
  const [custom, setCustom] = useState("abcdef0123456789");
  const [count, setCount] = useState(5);
  const [rate, setRate] = useState(1000);
  const [rateUnit, setRateUnit] = useState("s");

  const alphabet = preset === "custom" ? custom : PRESETS[preset].alphabet;
  const unique = Array.from(new Set(Array.from(alphabet)));
  const dupes = Array.from(alphabet).length - unique.length;

  const generate = useCallback(() => {
    try {
      return Array.from({ length: count }, () => nanoid(size, alphabet));
    } catch (e) {
      throw new Error(errorText(e, t));
    }
  }, [count, size, alphabet, t]);

  const bits = unique.length >= 2 ? idBits(unique.length, size) : 0;
  const n = idsForCollision(bits, 0.01);
  const perSecond = rate * (RATE_UNITS.find((u) => u.value === rateUnit)?.perSecond ?? 1);
  const seconds = perSecond > 0 ? n / perSecond : Infinity;

  return (
    <GeneratorTool
      generate={generate}
      title="Nano IDs"
      actionLabel={msg("Generate new")}
      fileName="nanoids.txt"
      options={
        <>
          <Field label={msg("ID length")} htmlFor="nano-size">
            <RangeInput id="nano-size" min={2} max={64} value={size} onChange={setSize} />
          </Field>
          <Field label={msg("Alphabet")} htmlFor="nano-preset">
            <Select id="nano-preset" value={preset} onChange={setPreset} options={Object.entries(PRESETS).map(([value, p]) => ({ value, label: p.label }))} />
          </Field>
          {preset === "custom" && (
            <Field label={msg("Custom characters")} htmlFor="nano-custom" hint={
              !dupes
                ? t("{count} unique characters.", { count: unique.length })
                : dupes === 1
                  ? t("{count} unique characters, {duplicates} duplicate ignored.", { count: unique.length, duplicates: dupes })
                  : t("{count} unique characters, {duplicates} duplicates ignored.", { count: unique.length, duplicates: dupes })
            }>
              <TextInput id="nano-custom" value={custom} onChange={(e) => setCustom(e.target.value)} className="font-mono" spellCheck={false} />
            </Field>
          )}
          <Field label={msg("How many")} htmlFor="nano-count">
            <RangeInput id="nano-count" min={1} max={200} value={count} onChange={setCount} />
          </Field>
        </>
      }
      aside={() => (
        <div className="space-y-3 rounded-xl border-2 border-ink bg-white p-3 shadow-chunky-sm">
          <h3 className="font-display text-[12px] font-bold uppercase tracking-[0.1em] text-ink">{t("Collision probability")}</h3>
          <div className="flex flex-wrap items-end gap-2">
            <Field label={msg("If you create")} htmlFor="nano-rate">
              <NumberInput id="nano-rate" value={rate} min={1} onChange={(v) => setRate(Math.max(0, v))} />
            </Field>
            <Field label={msg("IDs")} htmlFor="nano-rate-unit">
              <Select id="nano-rate-unit" value={rateUnit} onChange={setRateUnit} options={RATE_UNITS.map(({ value, label }) => ({ value, label }))} />
            </Field>
          </div>
          {unique.length < 2 ? (
            <Notice tone="error">{t("The alphabet needs at least 2 different characters.")}</Notice>
          ) : (
            <>
              <p className="text-sm font-semibold text-ink" aria-live="polite">
                {rich(t("About <b>{span}</b> until there is a 1% chance that any two IDs are the same.", { span: humanSpan(seconds, t, localeTag) }), { b: (c) => <strong>{c}</strong> })}
              </p>
              <StatGrid
                columns={2}
                items={[
                  { label: msg("Entropy per ID"), value: t("{count} bits", { count: num(bits, 1) }), copy: false },
                  { label: msg("IDs for 1% risk"), value: n >= 1e6 ? bigWords(n, t) : num(n, 0), copy: false },
                ]}
              />
              <p className="text-[11px] text-ink-muted">
                {t("Birthday bound: n ≈ √(2 · {alphabet}^{size} · ln(1/0.99)). Uses your browser's secure random generator with rejection sampling, so every character is equally likely.", { alphabet: String(unique.length), size: String(size) })}
              </p>
            </>
          )}
        </div>
      )}
    />
  );
}
