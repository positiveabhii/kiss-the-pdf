"use client";

import { useState } from "react";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { CalculatorTool, type CalcField, type CalcResult, type CalcValues } from "@/features/tools/kit/CalculatorTool";
import { msg } from "@/i18n/msg";

export type CalcMode = { value: string; label: string; fields: CalcField[]; compute: (v: CalcValues) => CalcResult };

/**
 * A CalculatorTool with a "Calculate" switch above it: each mode has its own
 * fields (so we never show an input that is being solved for). Switching
 * mode remounts the calculator with that mode's defaults.
 */
export function ModeCalculator({ modes, label = msg("Calculate"), initial }: { modes: CalcMode[]; label?: string; initial?: string }) {
  const [mode, setMode] = useState(modes.some((m) => m.value === initial) ? (initial as string) : modes[0].value);
  const active = modes.find((m) => m.value === mode) ?? modes[0];
  return (
    <div className="w-full space-y-3">
      <div className="rounded-xl border-2 border-ink bg-white p-3 shadow-chunky-sm">
        <SegmentedControl label={label} size="sm" value={mode} onChange={setMode} options={modes.map((m) => ({ value: m.value, label: m.label }))} />
      </div>
      <CalculatorTool key={active.value} fields={active.fields} compute={active.compute} />
    </div>
  );
}
