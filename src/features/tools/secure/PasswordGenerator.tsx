"use client";

import { useCallback, useState } from "react";
import { Checkbox, Field, Notice, RangeInput } from "@/features/tools/core/ui";
import { GeneratorTool } from "@/features/tools/kit/GeneratorTool";
import { num } from "@/features/tools/kit/format";
import { entropyBits, randomFrom, randomInt, shuffle, strengthLabel } from "./random";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const SETS = {
  upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  lower: "abcdefghijklmnopqrstuvwxyz",
  digits: "0123456789",
  symbols: "!@#$%^&*()-_=+[]{};:,.?/~",
};
const AMBIGUOUS = /[O0oIl1|`'"]/g;

export type PasswordOptions = { length: number; upper: boolean; lower: boolean; digits: boolean; symbols: boolean; noAmbiguous: boolean };

/** One password with at least one character from every chosen set. */
export function makePassword(o: PasswordOptions): string {
  const sets = (Object.keys(SETS) as (keyof typeof SETS)[])
    .filter((k) => o[k])
    .map((k) => (o.noAmbiguous ? SETS[k].replace(AMBIGUOUS, "") : SETS[k]));
  if (!sets.length) throw new Error(msg("Pick at least one character type."));
  if (o.length < sets.length) throw new Error(`Length must be at least ${sets.length} to include every chosen type.`);
  const all = sets.join("");
  const required = sets.map((s) => s[randomInt(s.length)]);
  const rest = Array.from(randomFrom(all, o.length - required.length));
  return shuffle([...required, ...rest]).join("");
}

export function alphabetSize(o: PasswordOptions): number {
  return (Object.keys(SETS) as (keyof typeof SETS)[]).filter((k) => o[k]).reduce((n, k) => n + (o.noAmbiguous ? SETS[k].replace(AMBIGUOUS, "") : SETS[k]).length, 0);
}

export default function PasswordGenerator() {
  const t = useT();
  const [o, setO] = useState<PasswordOptions>({ length: 20, upper: true, lower: true, digits: true, symbols: true, noAmbiguous: false });
  const [count, setCount] = useState(5);
  const set = <K extends keyof PasswordOptions>(k: K, v: PasswordOptions[K]) => setO((p) => ({ ...p, [k]: v }));

  const generate = useCallback(() => Array.from({ length: count }, () => makePassword(o)), [o, count]);
  const bits = entropyBits(alphabetSize(o), o.length);
  const strength = strengthLabel(bits);

  return (
    <GeneratorTool
      generate={generate}
      title={msg("Passwords")}
      fileName="passwords.txt"
      options={
        <>
          <Field label={msg("Length")} htmlFor="pw-len">
            <RangeInput id="pw-len" min={6} max={128} value={o.length} onChange={(v) => set("length", v)} />
          </Field>
          <div className="grid grid-cols-2 gap-2">
            <Checkbox id="pw-upper" label="A–Z" checked={o.upper} onChange={(v) => set("upper", v)} />
            <Checkbox id="pw-lower" label="a–z" checked={o.lower} onChange={(v) => set("lower", v)} />
            <Checkbox id="pw-digits" label="0–9" checked={o.digits} onChange={(v) => set("digits", v)} />
            <Checkbox id="pw-symbols" label="!@#$" checked={o.symbols} onChange={(v) => set("symbols", v)} />
          </div>
          <Checkbox id="pw-amb" label={msg("Avoid look-alikes (O 0 l 1 I |)")} checked={o.noAmbiguous} onChange={(v) => set("noAmbiguous", v)} />
          <Field label={msg("How many")} htmlFor="pw-count">
            <RangeInput id="pw-count" min={1} max={50} value={count} onChange={setCount} />
          </Field>
        </>
      }
      aside={() => (
        <div className="space-y-2 rounded-xl border-2 border-ink bg-white p-3 shadow-chunky-sm">
          <div className="flex items-center justify-between gap-3">
            <span className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-ink-muted">{t("Strength")}</span>
            <span className={`rounded-full border-2 border-ink px-2.5 py-0.5 text-xs font-extrabold text-ink ${strength.tone}`}>{t(strength.label)}</span>
          </div>
          <div className="h-2.5 overflow-hidden rounded-full border-2 border-ink bg-cream">
            <div className={`h-full ${strength.tone}`} style={{ width: `${Math.min(100, (bits / 128) * 100)}%` }} />
          </div>
          <p className="text-xs text-ink-soft">
            {t("{bits} bits of entropy. A fast offline attack would need {time} to guess one.", { bits: num(bits, 0), time: t(strength.crack) })}
          </p>
          <Notice>{t("Generated with your browser's secure random generator (Web Crypto). Nothing is sent or saved.")}</Notice>
        </div>
      )}
    />
  );
}
