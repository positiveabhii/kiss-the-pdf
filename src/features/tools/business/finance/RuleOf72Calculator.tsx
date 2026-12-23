"use client";

import { useState } from "react";
import { CalculatorTool, type CalcField, type CalcValues } from "@/features/tools/kit/CalculatorTool";
import { num } from "@/features/tools/kit/format";
import { doublingYears } from "./formulas";
import { ModeSwitch } from "./ModeSwitch";
import { need } from "./shared";
import { msg } from "@/i18n/msg";
import { useT } from "@/i18n/client";
import type { Translate } from "@/i18n/format";

type Mode = "years" | "rate";

const FIELDS: Record<Mode, CalcField[]> = {
  years: [{ key: "rate", label: msg("Yearly return or interest rate"), kind: "number", default: 8, min: 0.01, max: 100, step: 0.5, suffix: "%" }],
  rate: [{ key: "years", label: msg("Years to double"), kind: "number", default: 6, min: 0.5, max: 100, step: 0.5, suffix: msg("years") }],
};

const RATES = [2, 4, 6, 8, 10, 12, 15, 18, 20, 25];

function compute(mode: Mode, t: Translate) {
  return (v: CalcValues) => {
    const table = {
      caption: msg("Rule of 72 vs exact doubling time"),
      columns: [msg("Rate"), msg("Rule of 72"), msg("Exact (yearly compounding)"), msg("Difference")],
      rows: RATES.map((r) => [`${r}%`, t("{years} yrs", { years: num(72 / r, 2) }), t("{years} yrs", { years: num(doublingYears(r), 2) }), t("{years} yrs", { years: num(72 / r - doublingYears(r), 2) })]),
      csvName: "rule-of-72.csv",
    };
    if (mode === "years") {
      const r = v.n("rate");
      need(r > 0 && r <= 100, msg("Enter a rate above 0% and up to 100%."));
      const exact = doublingYears(r);
      return {
        primary: { label: msg("Money doubles in about"), value: t("{years} years", { years: num(72 / r, 2) }), sub: `72 ÷ ${num(r, 2)}` },
        items: [
          { label: msg("Exact (yearly compounding)"), value: t("{years} years", { years: num(exact, 2) }) },
          { label: msg("Rule of 70"), value: t("{years} years", { years: num(70 / r, 2) }) },
          { label: msg("Rule of 69.3 (continuous)"), value: t("{years} years", { years: num(69.3 / r, 2) }) },
          { label: msg("Quadruples in about"), value: t("{years} years", { years: num(144 / r, 1) }) },
        ],
        table,
      };
    }
    const y = v.n("years");
    need(y > 0 && y <= 200, msg("Enter the number of years above zero."));
    const exact = (Math.pow(2, 1 / y) - 1) * 100;
    return {
      primary: { label: msg("Rate needed to double"), value: `${num(72 / y, 2)}%`, sub: t("72 ÷ {years} years", { years: num(y, 2) }) },
      items: [
        { label: msg("Exact rate (yearly compounding)"), value: `${num(exact, 2)}%` },
        { label: msg("Rule of 70"), value: `${num(70 / y, 2)}%` },
      ],
      table,
    };
  };
}

export default function RuleOf72Calculator() {
  const t = useT();
  const [mode, setMode] = useState<Mode>("years");
  return (
    <div>
      <ModeSwitch
        label={msg("Find")}
        value={mode}
        onChange={setMode}
        options={[
          { value: "years", label: msg("Years to double") },
          { value: "rate", label: msg("Rate needed") },
        ]}
      />
      <CalculatorTool key={mode} fields={FIELDS[mode]} compute={compute(mode, t)} />
    </div>
  );
}
