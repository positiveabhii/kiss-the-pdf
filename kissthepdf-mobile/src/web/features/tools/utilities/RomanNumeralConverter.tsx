// Copied from kissthepdf-web/src/features/tools/utilities/RomanNumeralConverter.tsx by scripts/sync-from-web.mjs (source sha256 3d37c5ca9ee1).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
"use client";

import type { CalcResult, CalcValues } from "@/kit/CalculatorTool";
import { MultiCalc, type CalcMode } from "@/kit/MultiCalc";
import { fromRoman, MAX_STANDARD, MAX_VINCULUM, romanSteps, toRoman } from "./roman";

function toCompute(v: CalcValues): CalcResult {
  const t = v.s("n").trim().replace(/[,\s_]/g, "");
  if (!t) return { error: "Enter a number from 1 to 3,999 (or up to 3,999,999 with the vinculum)." };
  if (!/^\d+$/.test(t)) return { error: "Enter a whole number using digits, for example 2026." };
  const n = Number(t);
  const vinc = v.b("vinculum");
  const r = toRoman(n, vinc);
  const steps = romanSteps(n);
  return {
    primary: { label: `${n.toLocaleString("en-US")} in Roman numerals`, value: r },
    items: [
      { label: "Bracket form", value: n > MAX_STANDARD ? r.replace(/((?:.̅)+)/, (m) => `(${m.replace(/̅/g, "")})`) : r, hint: n > MAX_STANDARD ? "(…) = ×1,000, for places that cannot show a bar" : undefined },
      { label: "Lowercase", value: r.toLowerCase() },
    ],
    table: { caption: "How it is built", columns: ["Value", "Numeral"], rows: steps.map((s) => s.split(" = ")) },
    notes: n > MAX_STANDARD ? ["A bar over a numeral (vinculum) multiplies it by 1,000. Some fonts draw the bar slightly offset; the bracket form is a plain-text alternative."] : undefined,
  };
}

function fromCompute(v: CalcValues): CalcResult {
  const t = v.s("r");
  if (!t.trim()) return { error: "Enter a Roman numeral such as MMXXVI." };
  const n = fromRoman(t);
  const canonical = toRoman(n, n > MAX_STANDARD);
  return {
    primary: { label: `${t.trim().toUpperCase()} =`, value: n.toLocaleString("en-US") },
    items: [
      { label: "Valid standard form", value: canonical },
      { label: "Number of letters", value: String(canonical.replace(/̅/g, "").length) },
    ],
    table: { caption: "Letter by letter", columns: ["Value", "Numeral"], rows: romanSteps(n).map((s) => s.split(" = ")) },
  };
}

const MODES: CalcMode[] = [
  {
    id: "to",
    label: "Number → Roman",
    fields: [
      { key: "n", label: "Number", kind: "text", default: "2026", placeholder: "1 to 3,999" },
      { key: "vinculum", label: `Allow numbers above 3,999 with an overline (up to ${MAX_VINCULUM.toLocaleString("en-US")})`, kind: "toggle", default: false },
    ],
    compute: toCompute,
  },
  {
    id: "from",
    label: "Roman → Number",
    fields: [{ key: "r", label: "Roman numeral", kind: "text", default: "MCMXCIV", placeholder: "e.g. XLII, MMXXVI or (IV)CCC", hint: "Upper or lower case. Write ×1,000 as (…) or with a combining overline." }],
    compute: fromCompute,
  },
];

export default function RomanNumeralConverter({ mode }: { mode?: string }) {
  return <MultiCalc modes={MODES} initial={mode} label="Convert" />;
}
