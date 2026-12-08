import { Field, Stepper } from "@/ui/primitives";

/** Stepper with a visible label (the shared Stepper only uses its label for accessibility). */
export function LabeledStepper(p: { label: string; value: number; onChange: (v: number) => void; min?: number; max?: number; step?: number; hint?: string }) {
  return (
    <Field label={p.label} hint={p.hint}>
      <Stepper label={p.label} value={p.value} onChange={p.onChange} min={p.min} max={p.max} step={p.step} />
    </Field>
  );
}
