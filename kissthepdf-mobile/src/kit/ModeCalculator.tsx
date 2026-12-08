import { useState } from "react";
import { View } from "react-native";
import { CalculatorTool, type CalcField, type CalcResult, type CalcValues } from "./CalculatorTool";
import { ModeSwitch } from "./MultiCalc";

/** Mobile version of kissthepdf-web/src/features/tools/business/commerce/ModeCalculator.tsx (same props). */
export type CalcMode = { value: string; label: string; fields: CalcField[]; compute: (v: CalcValues) => CalcResult };

export function ModeCalculator({ modes, label = "Calculate", initial }: { modes: CalcMode[]; label?: string; initial?: string }) {
  const [mode, setMode] = useState(modes.some((m) => m.value === initial) ? (initial as string) : modes[0].value);
  const active = modes.find((m) => m.value === mode) ?? modes[0];
  return (
    <View style={{ gap: 12 }}>
      <ModeSwitch label={label} value={mode} onChange={setMode} options={modes.map((m) => ({ value: m.value, label: m.label }))} />
      <CalculatorTool key={active.value} fields={active.fields} compute={active.compute} />
    </View>
  );
}
