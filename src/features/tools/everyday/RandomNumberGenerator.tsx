"use client";

import { useCallback, useState } from "react";
import { Checkbox, Field, Notice, Select } from "@/features/tools/core/ui";
import { Chip } from "@/features/tools/kit/ui";
import { GeneratorTool } from "@/features/tools/kit/GeneratorTool";
import { num } from "@/features/tools/kit/format";
import { randomNumbers, type NumberOptions } from "./random-core";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const PRESETS: { label: string; o: Partial<NumberOptions> }[] = [
  { label: "1–10", o: { min: 1, max: 10, count: 1, unique: false, decimals: 0 } },
  { label: "1–100", o: { min: 1, max: 100, count: 1, unique: false, decimals: 0 } },
  { label: msg("Lottery 6 of 49"), o: { min: 1, max: 49, count: 6, unique: true, decimals: 0, sort: "asc" } },
  { label: msg("PIN (4 digits)"), o: { min: 0, max: 9999, count: 1, unique: false, decimals: 0 } },
  { label: msg("0–1 decimal"), o: { min: 0, max: 1, count: 5, unique: false, decimals: 4 } },
];

const box = "w-full min-w-0 rounded-lg border-2 border-ink bg-white px-3 py-2 font-mono text-sm text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-violet";

/** Random numbers in any range: one or thousands, unique, sorted or decimal, from a secure generator. */
export default function RandomNumberGenerator() {
  const t = useT();
  const [o, setO] = useState<NumberOptions>({ min: 1, max: 100, count: 1, unique: false, decimals: 0, sort: "none" });
  const [sep, setSep] = useState<"lines" | "comma">("lines");
  const set = <K extends keyof NumberOptions>(k: K, v: NumberOptions[K]) => setO((p) => ({ ...p, [k]: v }));
  const pad = o.max === 9999 && o.min === 0 && o.decimals === 0 ? 4 : 0;

  const generate = useCallback(() => {
    const vals = randomNumbers(o).map((v) => (pad ? String(v).padStart(pad, "0") : o.decimals ? v.toFixed(o.decimals) : String(v)));
    return sep === "comma" && vals.length > 1 ? [vals.join(", ")] : vals;
  }, [o, sep, pad]);

  const numField = (k: "min" | "max" | "count", label: string) => (
    <Field label={label} htmlFor={`rn-${k}`}>
      <input id={`rn-${k}`} type="number" value={Number.isFinite(o[k]) ? o[k] : ""} onChange={(e) => set(k, e.target.value === "" ? NaN : Number(e.target.value))} className={box} />
    </Field>
  );

  return (
    <GeneratorTool
      generate={generate}
      title={msg("Numbers")}
      actionLabel={msg("Generate")}
      fileName="random-numbers.txt"
      options={
        <>
          <div className="flex flex-wrap gap-1.5">
            {PRESETS.map((p) => (
              <Chip key={p.label} onClick={() => setO((x) => ({ ...x, sort: "none", ...p.o }))}>
                {t(p.label)}
              </Chip>
            ))}
          </div>
          <div className="grid grid-cols-3 gap-3">
            {numField("min", msg("Min"))}
            {numField("max", msg("Max"))}
            {numField("count", msg("How many"))}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label={msg("Decimal places")} htmlFor="rn-dec">
              <Select id="rn-dec" value={String(o.decimals)} onChange={(v) => set("decimals", Number(v))} options={[0, 1, 2, 3, 4, 6].map((d) => ({ value: String(d), label: d ? `${d}` : msg("Whole numbers") }))} />
            </Field>
            <Field label={msg("Order")} htmlFor="rn-sort">
              <Select
                id="rn-sort"
                value={o.sort}
                onChange={(v) => set("sort", v)}
                options={[
                  { value: "none", label: msg("As drawn") },
                  { value: "asc", label: msg("Smallest first") },
                  { value: "desc", label: msg("Largest first") },
                ]}
              />
            </Field>
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-2">
            <Checkbox id="rn-unique" label={msg("No repeats (unique)")} checked={o.unique} onChange={(v) => set("unique", v)} />
            <Checkbox id="rn-comma" label={msg("One line, comma-separated")} checked={sep === "comma"} onChange={(v) => setSep(v ? "comma" : "lines")} />
          </div>
        </>
      }
      renderItem={() => null}
      aside={(values) =>
        o.count === 1 && values[0] ? (
          <div className="rounded-xl border-2 border-ink bg-butter p-4 text-center shadow-chunky-sm">
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-ink">{t("Your number")}</p>
            <p className="font-display text-[clamp(2.5rem,8vw,4.5rem)] font-extrabold leading-tight text-ink" aria-live="polite">
              {values[0]}
            </p>
          </div>
        ) : (
          <Notice>
            {t("{count} numbers from {min} to {max}, drawn with crypto.getRandomValues without modulo bias. Every value is equally likely.", { count: num(values.length === 1 && sep === "comma" ? o.count : values.length, 0), min: String(o.min), max: String(o.max) })}
          </Notice>
        )
      }
    />
  );
}
