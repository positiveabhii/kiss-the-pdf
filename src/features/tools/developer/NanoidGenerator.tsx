"use client";

import { useCallback, useState } from "react";
import { Field, Notice, NumberInput, RangeInput, Select, TextInput } from "@/features/tools/core/ui";
import { GeneratorTool } from "@/features/tools/kit/GeneratorTool";
import { num } from "@/features/tools/kit/format";
import { StatGrid } from "@/features/tools/kit/ui";
import { bigWords, humanSpan, idBits, idsForCollision, nanoid, NANOID_ALPHABET } from "./id-core";

const PRESETS: Record<string, { label: string; alphabet: string }> = {
  default: { label: "Default URL-safe (A-Z a-z 0-9 _ -)", alphabet: NANOID_ALPHABET },
  alnum: { label: "Alphanumeric (A-Z a-z 0-9)", alphabet: "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz" },
  lower: { label: "Lowercase + digits", alphabet: "0123456789abcdefghijklmnopqrstuvwxyz" },
  nolook: { label: "No look-alikes (no 0/O, 1/l/I…)", alphabet: "346789ABCDEFGHJKLMNPQRTUVWXYabcdefghijkmnprstwxyz" },
  hex: { label: "Hex (0-9 a-f)", alphabet: "0123456789abcdef" },
  digits: { label: "Numbers only", alphabet: "0123456789" },
  custom: { label: "Custom alphabet", alphabet: "" },
};

const RATE_UNITS: { value: string; label: string; perSecond: number }[] = [
  { value: "s", label: "per second", perSecond: 1 },
  { value: "h", label: "per hour", perSecond: 1 / 3600 },
  { value: "d", label: "per day", perSecond: 1 / 86400 },
];

/** Nano ID generator with custom alphabets and a collision-probability estimate. */
export default function NanoidGenerator() {
  const [size, setSize] = useState(21);
  const [preset, setPreset] = useState("default");
  const [custom, setCustom] = useState("abcdef0123456789");
  const [count, setCount] = useState(10);
  const [rate, setRate] = useState(1000);
  const [rateUnit, setRateUnit] = useState("s");

  const alphabet = preset === "custom" ? custom : PRESETS[preset].alphabet;
  const unique = Array.from(new Set(Array.from(alphabet)));
  const dupes = Array.from(alphabet).length - unique.length;

  const generate = useCallback(() => Array.from({ length: count }, () => nanoid(size, alphabet)), [count, size, alphabet]);

  const bits = unique.length >= 2 ? idBits(unique.length, size) : 0;
  const n = idsForCollision(bits, 0.01);
  const perSecond = rate * (RATE_UNITS.find((u) => u.value === rateUnit)?.perSecond ?? 1);
  const seconds = perSecond > 0 ? n / perSecond : Infinity;

  return (
    <GeneratorTool
      generate={generate}
      title="Nano IDs"
      actionLabel="Generate new"
      fileName="nanoids.txt"
      options={
        <>
          <Field label="ID length" htmlFor="nano-size">
            <RangeInput id="nano-size" min={2} max={64} value={size} onChange={setSize} />
          </Field>
          <Field label="Alphabet" htmlFor="nano-preset">
            <Select id="nano-preset" value={preset} onChange={setPreset} options={Object.entries(PRESETS).map(([value, p]) => ({ value, label: p.label }))} />
          </Field>
          {preset === "custom" && (
            <Field label="Custom characters" htmlFor="nano-custom" hint={`${unique.length} unique characters${dupes ? `, ${dupes} duplicate${dupes === 1 ? "" : "s"} ignored` : ""}.`}>
              <TextInput id="nano-custom" value={custom} onChange={(e) => setCustom(e.target.value)} className="font-mono" spellCheck={false} />
            </Field>
          )}
          <Field label="How many" htmlFor="nano-count">
            <RangeInput id="nano-count" min={1} max={200} value={count} onChange={setCount} />
          </Field>
        </>
      }
      aside={() => (
        <div className="space-y-3 rounded-xl border-2 border-ink bg-white p-3 shadow-chunky-sm">
          <h3 className="font-display text-[12px] font-bold uppercase tracking-[0.1em] text-ink">Collision probability</h3>
          <div className="flex flex-wrap items-end gap-2">
            <Field label="If you create" htmlFor="nano-rate">
              <NumberInput id="nano-rate" value={rate} min={1} onChange={(v) => setRate(Math.max(0, v))} />
            </Field>
            <Field label="IDs" htmlFor="nano-rate-unit">
              <Select id="nano-rate-unit" value={rateUnit} onChange={setRateUnit} options={RATE_UNITS.map(({ value, label }) => ({ value, label }))} />
            </Field>
          </div>
          {unique.length < 2 ? (
            <Notice tone="error">The alphabet needs at least 2 different characters.</Notice>
          ) : (
            <>
              <p className="text-sm font-semibold text-ink" aria-live="polite">
                About <strong>{humanSpan(seconds)}</strong> until there is a 1% chance that any two IDs are the same.
              </p>
              <StatGrid
                columns={2}
                items={[
                  { label: "Entropy per ID", value: `${num(bits, 1)} bits`, copy: false },
                  { label: "IDs for 1% risk", value: n >= 1e6 ? bigWords(n) : num(n, 0), copy: false },
                ]}
              />
              <p className="text-[11px] text-ink-muted">
                Birthday bound: n ≈ √(2 · {unique.length}^{size} · ln(1/0.99)). Uses your browser&apos;s secure random generator with rejection sampling, so every character is equally likely.
              </p>
            </>
          )}
        </div>
      )}
    />
  );
}
