"use client";

import { useState } from "react";
import { Field, SecondaryButton } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { Panel, StatGrid } from "@/features/tools/kit/ui";
import { rich } from "@/i18n/rich";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const BANK_CARD_MM = 85.6;

export default function OnlineRuler() {
  const t = useT();
  const [ppi, setPpi] = useState(96);
  const [unit, setUnit] = useState<"cm" | "in">("cm");
  const [measureMm, setMeasureMm] = useState(50);

  const pxPerInch = ppi;
  const pxPerMm = pxPerInch / 25.4;
  const rulerLengthMm = 180;
  const rulerWidthPx = rulerLengthMm * pxPerMm;
  const cardWidthPx = BANK_CARD_MM * pxPerMm;

  const ticks: { pos: number; label?: string; major: boolean; mid: boolean }[] = [];
  if (unit === "cm") {
    for (let mm = 0; mm <= rulerLengthMm; mm++) {
      const major = mm % 10 === 0;
      const mid = mm % 5 === 0 && !major;
      ticks.push({ pos: mm * pxPerMm, major, mid, label: major ? String(mm / 10) : undefined });
    }
  } else {
    const total16ths = Math.floor((rulerLengthMm / 25.4) * 16);
    for (let s = 0; s <= total16ths; s++) {
      const major = s % 16 === 0;
      const mid = s % 8 === 0 && !major;
      ticks.push({ pos: (s / 16) * pxPerInch, major, mid, label: major ? String(s / 16) : undefined });
    }
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
        <Panel title={msg("Calibration (match a physical card)")}>
          <div className="space-y-3">
            <p className="text-xs text-ink-soft">
              {rich(t("Hold a standard credit/debit card (or Aadhaar/ID-1 card, exact width <b>85.60 mm / 3.37 in</b>) against the yellow card outline below and drag the PPI slider until the outlines match."), {
                b: (c) => <strong>{c}</strong>,
              })}
            </p>
            <div
              style={{ width: `${cardWidthPx}px` }}
              className="flex h-14 max-w-full items-center justify-center rounded-lg border-2 border-ink bg-butter font-mono text-xs font-bold text-ink shadow-chunky-sm"
            >
              {t("85.60 mm (Standard ID-1 Card)")}
            </div>
            <Field label={t("Screen calibration: {ppi} CSS PPI", { ppi: String(ppi) })} htmlFor="ruler-ppi">
              <div className="flex items-center gap-3">
                <input
                  id="ruler-ppi"
                  type="range"
                  min={60}
                  max={200}
                  step={0.5}
                  value={ppi}
                  onChange={(e) => setPpi(Number(e.target.value))}
                  className="w-full accent-violet"
                />
                <SecondaryButton onClick={() => setPpi(96)}>{t("Reset (96)")}</SecondaryButton>
              </div>
            </Field>
          </div>
        </Panel>

        <Panel title={msg("Units & marker")}>
          <div className="space-y-3">
            <SegmentedControl
              size="sm"
              label={msg("Primary scale")}
              value={unit}
              onChange={setUnit}
              options={[
                { value: "cm", label: msg("Centimetres (cm / mm)") },
                { value: "in", label: msg("Inches (1/16 in)") },
              ]}
            />
            <StatGrid
              columns={3}
              items={[
                { label: msg("Centimetres"), value: `${(measureMm / 10).toFixed(2)} cm` },
                { label: msg("Millimetres"), value: `${measureMm.toFixed(1)} mm` },
                { label: msg("Inches"), value: `${(measureMm / 25.4).toFixed(3)} in` },
              ]}
            />
          </div>
        </Panel>
      </div>

      <Panel title={msg("Click or drag along the ruler to measure")}>
        <div
          className="kp-scroll relative overflow-x-auto rounded-lg border-2 border-ink bg-cream py-4 px-4 select-none"
          onPointerMove={(e) => {
            if (e.buttons !== 1) return;
            const rect = e.currentTarget.getBoundingClientRect();
            const x = Math.max(0, e.clientX - rect.left - 16 + e.currentTarget.scrollLeft);
            setMeasureMm(Math.min(rulerLengthMm, Math.max(0, x / pxPerMm)));
          }}
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const x = Math.max(0, e.clientX - rect.left - 16 + e.currentTarget.scrollLeft);
            setMeasureMm(Math.min(rulerLengthMm, Math.max(0, x / pxPerMm)));
          }}
        >
          <div style={{ width: `${rulerWidthPx}px` }} className="relative h-24 rounded border-2 border-ink bg-white">
            {ticks.map((tick, i) => (
              <div
                key={i}
                style={{ left: `${tick.pos}px` }}
                className={`absolute top-0 w-px bg-ink ${tick.major ? "h-10 w-[2px]" : tick.mid ? "h-7" : "h-4 opacity-60"}`}
              >
                {tick.label !== undefined && (
                  <span className="absolute top-11 -translate-x-1/2 font-mono text-xs font-bold text-ink">{tick.label}</span>
                )}
              </div>
            ))}
            <div
              style={{ left: `${measureMm * pxPerMm}px` }}
              className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-violet"
            >
              <span className="absolute -bottom-3 -translate-x-1/2 whitespace-nowrap rounded bg-violet px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">
                {(measureMm / 10).toFixed(1)} cm
              </span>
            </div>
          </div>
        </div>
      </Panel>
    </div>
  );
}
