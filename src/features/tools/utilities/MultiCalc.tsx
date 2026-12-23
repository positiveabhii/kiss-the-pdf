"use client";

import { useState } from "react";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { CalculatorTool, type CalcField } from "@/features/tools/kit/CalculatorTool";
import { msg } from "@/i18n/msg";
import { useCompute, type TranslatedCompute } from "./use-compute";

export type CalcMode = {
  id: string;
  label: string;
  fields: CalcField[];
  /** Gets `t` for results whose text carries numbers. */
  compute: TranslatedCompute;
  footer?: React.ReactNode;
};

/**
 * A CalculatorTool with a mode switch on top (e.g. "X% of Y" / "% change").
 * Each mode has its own fields; switching remounts the calculator so every
 * mode starts from its own defaults. `modes` and each `compute` must be
 * module-level constants so results are memoised.
 */
export function MultiCalc({ modes, initial, label = msg("Calculate"), columns }: { modes: CalcMode[]; initial?: string; label?: string; columns?: 1 | 2 }) {
  const [mode, setMode] = useState(modes.some((m) => m.id === initial) ? (initial as string) : modes[0].id);
  const active = modes.find((m) => m.id === mode) ?? modes[0];
  const compute = useCompute(active.compute);
  return (
    <div className="w-full space-y-3 text-left">
      <SegmentedControl label={label} value={mode} onChange={setMode} options={modes.map((m) => ({ value: m.id, label: m.label }))} size="sm" />
      <CalculatorTool key={active.id} fields={active.fields} compute={compute} footer={active.footer} columns={columns} />
    </div>
  );
}
