"use client";

import { ColorInput, Field, Notice, RangeInput } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import type { FormatChoice } from "../compress/compress-core";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

export type OutputSettings = { format: FormatChoice; quality: number; background: string };

/** Output format, quality (JPG/WebP) and the fill colour used behind transparency in JPG. */
export function OutputControls({
  value,
  onChange,
  webp,
  allowKeep = true,
  idPrefix,
  showBackground,
}: {
  value: OutputSettings;
  onChange: (v: OutputSettings) => void;
  webp: boolean;
  allowKeep?: boolean;
  idPrefix: string;
  /** Show the background colour even when the format isn't JPG (e.g. when the tool always fills corners). */
  showBackground?: boolean;
}) {
  const t = useT();
  const set = <K extends keyof OutputSettings>(k: K, v: OutputSettings[K]) => onChange({ ...value, [k]: v });
  const lossyPossible = value.format !== "image/png";
  const jpg = value.format === "image/jpeg";
  return (
    <div className="space-y-3">
      <SegmentedControl<FormatChoice>
        label={msg("Save as")}
        size="sm"
        value={value.format}
        onChange={(v) => set("format", v)}
        options={[
          ...(allowKeep ? [{ value: "keep" as const, label: msg("Same as original") }] : []),
          { value: "image/jpeg", label: "JPG" },
          { value: "image/png", label: "PNG" },
          ...(webp ? [{ value: "image/webp" as const, label: "WebP" }] : []),
        ]}
      />
      {!webp && <p className="text-[11px] leading-snug text-ink-muted">{t("This browser can't write WebP files (Safari before version 17). WebP and AVIF originals are saved as JPG.")}</p>}
      {lossyPossible && (
        <Field label={value.format === "keep" ? msg("Quality (JPG and WebP)") : msg("Quality")} htmlFor={`${idPrefix}-quality`} hint={msg("90 looks the same as the original for photos; lower makes smaller files.")}>
          <RangeInput id={`${idPrefix}-quality`} min={10} max={100} value={value.quality} onChange={(v) => set("quality", v)} />
        </Field>
      )}
      {(jpg || value.format === "keep" || showBackground) && (
        <Field label={jpg || !showBackground ? msg("Fill transparent areas with") : msg("Background colour")} htmlFor={`${idPrefix}-bg`} hint={jpg || !showBackground ? msg("JPG has no transparency, so see-through pixels get this colour.") : undefined}>
          <ColorInput id={`${idPrefix}-bg`} value={value.background} onChange={(v) => set("background", v)} />
        </Field>
      )}
    </div>
  );
}

/** A one-line warning when some images would be enlarged or flattened. */
export function Warn({ children }: { children: React.ReactNode }) {
  return <Notice tone="warning">{children}</Notice>;
}
