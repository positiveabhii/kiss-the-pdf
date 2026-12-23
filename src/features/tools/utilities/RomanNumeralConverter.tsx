"use client";

import type { CalcResult, CalcValues } from "@/features/tools/kit/CalculatorTool";
import { MultiCalc, type CalcMode } from "./MultiCalc";
import { fromRoman, MAX_STANDARD, MAX_VINCULUM, romanSteps, toRoman } from "./roman";

function toCompute(v: CalcValues): CalcResult {
  const t = v.s("n").trim().replace(/[,\s_]/g, "");
  if (!t) return { error: msg("Enter a number from 1 to 3,999 (or up to 3,999,999 with the vinculum).") };
  if (!/^\d+$/.test(t)) return { error: msg("Enter a whole number using digits, for example 2026.") };
  const n = Number(t);
  const vinc = v.b("vinculum");
  const r = toRoman(n, vinc);
  const steps = romanSteps(n);
  return {
    primary: { label: `${n.toLocaleString("en-US")} in Roman numerals`, value: r },
    items: [
      { label: msg("Bracket form"), value: n > MAX_STANDARD ? r.replace(/((?:.̅)+)/, (m) => `(${m.replace(/̅/g, "")})`) : r, hint: n > MAX_STANDARD ? "(…) = ×1,000, for places that cannot show a bar" : undefined },
      { label: msg("Lowercase"), value: r.toLowerCase() },
    ],
    table: { caption: msg("How it is built"), columns: [msg("Value"), msg("Numeral")], rows: steps.map((s) => s.split(" = ")) },
    notes: n > MAX_STANDARD ? ["A bar over a numeral (vinculum) multiplies it by 1,000. Some fonts draw the bar slightly offset; the bracket form is a plain-text alternative."] : undefined,
  };
}

function fromCompute(v: CalcValues): CalcResult {
  const t = v.s("r");
  if (!t.trim()) return { error: msg("Enter a Roman numeral such as MMXXVI.") };
  const n = fromRoman(t);
  const canonical = toRoman(n, n > MAX_STANDARD);
  return {
    primary: { label: `${t.trim().toUpperCase()} =`, value: n.toLocaleString("en-US") },
    items: [
      { label: msg("Valid standard form"), value: canonical },
      { label: msg("Number of letters"), value: String(canonical.replace(/̅/g, "").length) },
    ],
    table: { caption: msg("Letter by letter"), columns: [msg("Value"), msg("Numeral")], rows: romanSteps(n).map((s) => s.split(" = ")) },
  };
}

const MODES: CalcMode[] = [
  {
    id: "to",
    label: msg("Number → Roman"),
    fields: [
      { key: "n", label: msg("Number"), kind: "text", default: "2026", placeholder: msg("1 to 3,999") },
      { key: "vinculum", label: `Allow numbers above 3,999 with an overline (up to ${MAX_VINCULUM.toLocaleString("en-US")})`, kind: "toggle", default: false },
    ],
    compute: toCompute,
  },
  {
    id: "from",
    label: msg("Roman → Number"),
    fields: [{ key: "r", label: msg("Roman numeral"), kind: "text", default: "MCMXCIV", placeholder: msg("e.g. XLII, MMXXVI or (IV)CCC"), hint: msg("Upper or lower case. Write ×1,000 as (…) or with a combining overline.") }],
    compute: fromCompute,
  },
];

export default function RomanNumeralConverter({ mode }: { mode?: string }) {
  return <MultiCalc modes={MODES} initial={mode} label={msg("Convert")} />;
}
