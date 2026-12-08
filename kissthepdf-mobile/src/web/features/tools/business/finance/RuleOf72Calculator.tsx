// Copied from kissthepdf-web/src/features/tools/business/finance/RuleOf72Calculator.tsx by scripts/sync-from-web.mjs (source sha256 43f5b5e63786).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
"use client";

import { useState } from "react";
import { CalculatorTool, type CalcField, type CalcValues } from "@/kit/CalculatorTool";
import { num } from "@/kit/format";
import { doublingYears } from "./formulas";
import { ModeSwitch } from "@/kit/MultiCalc";
import { need } from "./shared";

type Mode = "years" | "rate";

const FIELDS: Record<Mode, CalcField[]> = {
  years: [{ key: "rate", label: "Yearly return or interest rate", kind: "number", default: 8, min: 0.01, max: 100, step: 0.5, suffix: "%" }],
  rate: [{ key: "years", label: "Years to double", kind: "number", default: 6, min: 0.5, max: 100, step: 0.5, suffix: "years" }],
};

const RATES = [2, 4, 6, 8, 10, 12, 15, 18, 20, 25];

function compute(mode: Mode) {
  return (v: CalcValues) => {
    const table = {
      caption: "Rule of 72 vs exact doubling time",
      columns: ["Rate", "Rule of 72", "Exact (yearly compounding)", "Difference"],
      rows: RATES.map((r) => [`${r}%`, `${num(72 / r, 2)} yrs`, `${num(doublingYears(r), 2)} yrs`, `${num(72 / r - doublingYears(r), 2)} yrs`]),
      csvName: "rule-of-72.csv",
    };
    if (mode === "years") {
      const r = v.n("rate");
      need(r > 0 && r <= 100, "Enter a rate above 0% and up to 100%.");
      const exact = doublingYears(r);
      return {
        primary: { label: "Money doubles in about", value: `${num(72 / r, 2)} years`, sub: `72 ÷ ${num(r, 2)}` },
        items: [
          { label: "Exact (yearly compounding)", value: `${num(exact, 2)} years` },
          { label: "Rule of 70", value: `${num(70 / r, 2)} years` },
          { label: "Rule of 69.3 (continuous)", value: `${num(69.3 / r, 2)} years` },
          { label: "Quadruples in about", value: `${num(144 / r, 1)} years` },
        ],
        table,
      };
    }
    const y = v.n("years");
    need(y > 0 && y <= 200, "Enter the number of years above zero.");
    const exact = (Math.pow(2, 1 / y) - 1) * 100;
    return {
      primary: { label: "Rate needed to double", value: `${num(72 / y, 2)}%`, sub: `72 ÷ ${num(y, 2)} years` },
      items: [
        { label: "Exact rate (yearly compounding)", value: `${num(exact, 2)}%` },
        { label: "Rule of 70", value: `${num(70 / y, 2)}%` },
      ],
      table,
    };
  };
}

const COMPUTE = { years: compute("years"), rate: compute("rate") };

export default function RuleOf72Calculator() {
  const [mode, setMode] = useState<Mode>("years");
  return (
    <div>
      <ModeSwitch
        label="Find"
        value={mode}
        onChange={setMode}
        options={[
          { value: "years", label: "Years to double" },
          { value: "rate", label: "Rate needed" },
        ]}
      />
      <CalculatorTool key={mode} fields={FIELDS[mode]} compute={COMPUTE[mode]} />
    </div>
  );
}
