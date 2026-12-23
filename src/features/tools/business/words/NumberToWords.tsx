"use client";

import { useState } from "react";
import Link from "@/i18n/link";
import { Checkbox, Field, Notice, TextArea } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { CopyButton, DataTable, Panel, StatGrid } from "@/features/tools/kit/ui";
import { groupDigits, numberToWords, ordinalSuffix, parseDecimal, type LetterCase, type NumberSystem } from "./words";

const CASES: { value: LetterCase; label: string }[] = [
  { value: "sentence", label: "Sentence" },
  { value: "title", label: "Title Case" },
  { value: "upper", label: "UPPER" },
  { value: "lower", label: "lower" },
];

function convert(line: string, o: { system: NumberSystem; letterCase: LetterCase; useAnd: boolean; hyphen: boolean; ordinal: boolean }) {
  const base = { system: o.system, case: o.letterCase, useAnd: o.useAnd, hyphen: o.hyphen };
  return numberToWords(line, { ...base, ordinal: o.ordinal });
}

/** Numbers to English words: cardinal and ordinal, Indian and international systems, one or many at a time. */
export default function NumberToWords({ system: initialSystem }: { system?: string }) {
  const [input, setInput] = useState("1234567");
  const [system, setSystem] = useState<NumberSystem>(initialSystem === "indian" ? "indian" : "international");
  const [kind, setKind] = useState<"cardinal" | "ordinal">("cardinal");
  const [letterCase, setLetterCase] = useState<LetterCase>("sentence");
  const [useAnd, setUseAnd] = useState(false);
  const [hyphen, setHyphen] = useState(true);

  const lines = input.split("\n").map((l) => l.trim()).filter(Boolean);
  const opts = { system, letterCase, useAnd, hyphen, ordinal: kind === "ordinal" };

  const single = (() => {
    if (lines.length !== 1) return null;
    try {
      const p = parseDecimal(lines[0]);
      const words = convert(lines[0], opts);
      const whole = !p.frac.replace(/0+$/, "");
      return {
        words,
        items: [
          { label: kind === "ordinal" ? "Cardinal" : "Ordinal", value: whole ? convert(lines[0], { ...opts, ordinal: kind !== "ordinal" }) : "Only for whole numbers" },
          { label: system === "indian" ? "International system" : "Indian system", value: convert(lines[0], { ...opts, system: system === "indian" ? "international" : "indian", ordinal: kind === "ordinal" && whole }) },
          { label: "Indian grouping", value: `${p.negative ? "-" : ""}${groupDigits(p.int, "indian")}${p.frac ? `.${p.frac}` : ""}` },
          { label: "International grouping", value: `${p.negative ? "-" : ""}${groupDigits(p.int, "international")}${p.frac ? `.${p.frac}` : ""}` },
          ...(whole ? [{ label: "Ordinal number", value: ordinalSuffix(p.negative ? -p.int : p.int) }] : []),
          { label: "Digits", value: String(p.int.toString().length) },
        ],
      };
    } catch (e) {
      return { error: e instanceof Error ? e.message : "Check the number." };
    }
  })();

  const rows = (() => {
    if (lines.length < 2) return [];
    return lines.slice(0, 2000).map((l) => {
      try {
        return [l, convert(l, opts)];
      } catch (e) {
        return [l, e instanceof Error ? e.message : "Invalid"];
      }
    });
  })();

  return (
    <div className="grid w-full gap-4 text-left lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
      <div className="space-y-4 rounded-xl border-2 border-ink bg-white p-4 shadow-chunky-sm">
        <h2 className="font-display text-[12px] font-bold uppercase tracking-[0.1em] text-ink">Number</h2>
        <Field label="Number (one per line for a list)" htmlFor="nw-input" hint="Up to 36 digits, with optional decimals and minus sign. Commas and spaces are ignored.">
          <TextArea id="nw-input" value={input} onChange={(e) => setInput(e.target.value)} rows={3} className="font-mono text-base" spellCheck={false} />
        </Field>
        <SegmentedControl
          label="Type"
          size="sm"
          value={kind}
          onChange={setKind}
          options={[
            { value: "cardinal", label: "Cardinal (twenty-one)" },
            { value: "ordinal", label: "Ordinal (twenty-first)" },
          ]}
        />
        <SegmentedControl
          label="Number system"
          size="sm"
          value={system}
          onChange={setSystem}
          options={[
            { value: "international", label: "International (million)" },
            { value: "indian", label: "Indian (lakh, crore)" },
          ]}
        />
        <SegmentedControl label="Letter case" size="sm" value={letterCase} onChange={setLetterCase} options={CASES} />
        <div className="flex flex-col gap-2">
          <Checkbox id="nw-and" label='British "and" (one hundred and five)' checked={useAnd} onChange={setUseAnd} />
          <Checkbox id="nw-hyphen" label="Hyphens (forty-two)" checked={hyphen} onChange={setHyphen} />
        </div>
      </div>

      <div className="min-w-0 space-y-3">
        {lines.length === 0 && <Notice>Type a number to see it in words.</Notice>}
        {single?.error && <Notice tone="warning">{single.error}</Notice>}
        {single?.words && single.items && (
          <>
            <Panel title="In words" actions={<CopyButton text={single.words} />}>
              <p className="break-words font-display text-xl font-extrabold leading-snug text-ink" aria-live="polite">
                {single.words}
              </p>
            </Panel>
            <StatGrid items={single.items} />
            <Notice>
              Decimals are read digit by digit (3.14 = three point one four). For money with rupees and paise or dollars and cents, use{" "}
              <Link href="/amount-in-words" className="font-bold underline">
                Amount in Words
              </Link>
              .
            </Notice>
          </>
        )}
        {rows.length > 0 && (
          <>
            <DataTable columns={["Number", "In words"]} rows={rows} caption={`${rows.length} numbers`} csvName="numbers-in-words.csv" maxHeight="52vh" />
            <div className="flex justify-end">
              <CopyButton text={rows.map((r) => r[1]).join("\n")} label="Copy all words" />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
