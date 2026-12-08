import { Segmented } from "./primitives";

/** Same props as the website's SegmentedControl (kissthepdf-web/src/features/pdf/components/shared/SegmentedControl.tsx). */
export function SegmentedControl<T extends string | number>({
  options,
  value,
  onChange,
  label,
}: {
  options: { value: T; label: string; icon?: React.ReactNode }[];
  value: T;
  onChange: (value: T) => void;
  label?: string;
  size?: "sm" | "md";
}) {
  return <Segmented label={label} value={value} onChange={onChange} options={options.map((o) => ({ value: o.value, label: o.label }))} />;
}
