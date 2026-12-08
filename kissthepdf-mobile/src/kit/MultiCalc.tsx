import { useState } from "react";
import { View } from "react-native";
import { Segmented, Select, Field } from "@/ui/primitives";
import { CalculatorTool, type CalcField, type CalcResult, type CalcValues } from "./CalculatorTool";

/** Mobile version of kissthepdf-web/src/features/tools/utilities/MultiCalc.tsx (same props). */
export type CalcMode = {
  id: string;
  label: string;
  fields: CalcField[];
  compute: (v: CalcValues) => CalcResult;
  footer?: React.ReactNode;
};

export function ModeSwitch<V extends string>({ label, value, onChange, options }: { label: string; value: V; onChange: (v: V) => void; options: { value: V; label: string }[] }) {
  if (options.length > 3 || options.some((o) => o.label.length > 16)) {
    return (
      <Field label={label}>
        <Select title={label} value={value} onChange={onChange} options={options} />
      </Field>
    );
  }
  return <Segmented label={label} value={value} onChange={onChange} options={options} />;
}

export function MultiCalc({ modes, initial, label = "Calculate" }: { modes: CalcMode[]; initial?: string; label?: string; columns?: 1 | 2 }) {
  const [mode, setMode] = useState(modes.some((m) => m.id === initial) ? (initial as string) : modes[0].id);
  const active = modes.find((m) => m.id === mode) ?? modes[0];
  return (
    <View style={{ gap: 12 }}>
      <ModeSwitch label={label} value={mode} onChange={setMode} options={modes.map((m) => ({ value: m.id, label: m.label }))} />
      <CalculatorTool key={active.id} fields={active.fields} compute={active.compute} footer={active.footer} />
    </View>
  );
}
