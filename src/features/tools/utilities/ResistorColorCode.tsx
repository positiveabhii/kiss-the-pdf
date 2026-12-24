"use client";

import { useMemo, useState } from "react";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { Field, Notice, Select } from "@/features/tools/core/ui";
import { ResultHero, StatGrid } from "@/features/tools/kit/ui";
import { cn } from "@/lib/utils";
import { BAND_ROLES, colour, COLOURS, decode, encode, eSeries, formatOhms, optionsFor, parseOhms, type BandRole } from "./resistor";
import { useT } from "@/i18n/client";
import type { Translate } from "@/i18n/format";
import { msg } from "@/i18n/msg";
import { rich } from "@/i18n/rich";
import { errorText } from "./user-error";

type Count = 4 | 5 | 6;

const DEFAULT_BANDS: Record<Count, string[]> = {
  4: ["yellow", "violet", "red", "gold"],
  5: ["yellow", "violet", "black", "brown", "brown"],
  6: ["yellow", "violet", "black", "brown", "brown", "red"],
};

const ROLE_LABEL: Record<BandRole, string> = { digit: msg("Digit"), multiplier: msg("Multiplier"), tolerance: msg("Tolerance"), tempco: msg("Temp. coefficient") };

function optionLabel(role: BandRole, id: string, t: Translate): string {
  const found = colour(id);
  const c = { ...found, name: t(found.name) };
  if (role === "digit") return `${c.name} (${c.digit})`;
  if (role === "multiplier") return `${c.name} (×${formatOhms(c.multiplier as number).replace(" Ω", "").replace("Ω", "")})`;
  if (role === "tolerance") return `${c.name} (±${c.tolerance}%)`;
  return `${c.name} (${c.tempco} ppm/K)`;
}

function Resistor({ bands }: { bands: string[] }) {
  const t = useT();
  // Tolerance band sits apart from the value bands, as on a real part.
  const n = bands.length;
  const xs = bands.map((_, i) => (i < n - (n === 6 ? 2 : 1) ? 70 + i * 26 : 70 + i * 26 + 28));
  return (
    <svg viewBox="0 0 340 90" className="h-auto w-full max-w-[420px]" role="img" aria-label={t("Resistor with bands: {colours}", { colours: bands.map((b) => t(colour(b).name)).join(", ") })}>
      <line x1="0" y1="45" x2="340" y2="45" stroke="#9a9a9a" strokeWidth="5" />
      <rect x="40" y="14" width="260" height="62" rx="26" fill="#e9d3a6" stroke="#1a1a1a" strokeWidth="2.5" />
      {bands.map((b, i) => {
        const c = colour(b);
        return c.id === "none" ? null : <rect key={i} x={xs[i]} y="14" width="15" height="62" fill={c.hex} stroke="#1a1a1a" strokeWidth="1" />;
      })}
    </svg>
  );
}

export default function ResistorColorCode() {
  const t = useT();
  const [mode, setMode] = useState<"decode" | "encode">("decode");
  const [count, setCount] = useState<Count>(4);
  const [bands, setBands] = useState<string[]>(DEFAULT_BANDS[4]);
  const [value, setValue] = useState("4.7k");
  const [tol, setTol] = useState("gold");
  const [tempco, setTempco] = useState("brown");

  const roles = BAND_ROLES[count];

  const decoded = useMemo(() => {
    try {
      return { r: decode(bands) };
    } catch (e) {
      return { error: errorText(e, t) };
    }
  }, [bands, t]);

  const encoded = useMemo(() => {
    try {
      const ohms = parseOhms(value);
      return { ohms, bands: encode(ohms, count, tol, tempco) };
    } catch (e) {
      return { error: errorText(e, t) };
    }
  }, [value, count, tol, tempco, t]);

  const shownBands = mode === "decode" ? bands : "bands" in encoded ? (encoded.bands as string[]) : null;
  const info = mode === "decode" ? ("r" in decoded ? decoded.r : null) : "bands" in encoded && encoded.bands ? decode(encoded.bands) : null;

  return (
    <div className="grid w-full gap-4 text-left lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
      <div className="space-y-4 rounded-xl border-2 border-ink bg-white p-4 shadow-chunky-sm">
        <div className="flex flex-wrap gap-3">
          <SegmentedControl
            label={msg("Direction")}
            value={mode}
            onChange={setMode}
            size="sm"
            options={[
              { value: "decode", label: msg("Colours → value") },
              { value: "encode", label: msg("Value → colours") },
            ]}
          />
          <SegmentedControl
            label={msg("Bands")}
            value={String(count)}
            onChange={(v) => {
              const c = Number(v) as Count;
              setCount(c);
              setBands(DEFAULT_BANDS[c]);
              if (c !== 4 && tol === "gold") setTol("brown");
              if (c === 4 && tol === "brown") setTol("gold");
            }}
            size="sm"
            options={[
              { value: "4", label: "4" },
              { value: "5", label: "5" },
              { value: "6", label: "6" },
            ]}
          />
        </div>

        {mode === "decode" ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {roles.map((role, i) => {
              const opts = optionsFor(role, i === 0);
              return (
                <Field key={`${count}-${i}`} label={t("Band {number}: {role}", { number: String(i + 1), role: t(ROLE_LABEL[role]) })} htmlFor={`rb-${i}`}>
                  <div className="flex items-center gap-2">
                    <span className="h-7 w-7 shrink-0 rounded-md border-2 border-ink" style={{ background: colour(bands[i]).id === "none" ? "repeating-linear-gradient(45deg,#fff 0 4px,#ddd 4px 8px)" : colour(bands[i]).hex }} aria-hidden="true" />
                    <Select
                      id={`rb-${i}`}
                      value={bands[i]}
                      onChange={(v) => setBands((b) => b.map((x, j) => (j === i ? v : x)))}
                      options={opts.map((c) => ({ value: c.id, label: optionLabel(role, c.id, t) }))}
                    />
                  </div>
                </Field>
              );
            })}
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label={msg("Resistance")} htmlFor="rv" hint="e.g. 470, 4.7k, 4k7, 2.2M, 1R5">
              <input id="rv" value={value} onChange={(e) => setValue(e.target.value)} className="w-full rounded-lg border-2 border-ink bg-white px-3 py-2 font-mono text-sm text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-violet" />
            </Field>
            <Field label={msg("Tolerance")} htmlFor="rt">
              <Select id="rt" value={tol} onChange={setTol} options={optionsFor("tolerance", false).map((c) => ({ value: c.id, label: optionLabel("tolerance", c.id, t) }))} />
            </Field>
            {count === 6 && (
              <Field label={msg("Temperature coefficient")} htmlFor="rtc">
                <Select id="rtc" value={tempco} onChange={setTempco} options={optionsFor("tempco", false).map((c) => ({ value: c.id, label: optionLabel("tempco", c.id, t) }))} />
              </Field>
            )}
          </div>
        )}

        <div className="overflow-x-auto rounded-lg border-2 border-ink bg-cream">
          <table className="w-full text-left text-[11.5px]">
            <caption className="sr-only">{t("Colour code chart")}</caption>
            <thead>
              <tr className="border-b-2 border-ink font-display text-[10px] uppercase tracking-wide">
                <th scope="col" className="px-2 py-1">{t("Colour")}</th>
                <th scope="col" className="px-2 py-1">{t("Digit")}</th>
                <th scope="col" className="px-2 py-1">{t("Multiplier")}</th>
                <th scope="col" className="px-2 py-1">{t("Tolerance")}</th>
              </tr>
            </thead>
            <tbody className="font-mono">
              {COLOURS.filter((c) => c.id !== "none").map((c) => (
                <tr key={c.id} className="border-b border-ink/10">
                  <td className="px-2 py-0.5">
                    <span className="mr-1.5 inline-block h-2.5 w-2.5 rounded-sm border border-ink align-middle" style={{ background: c.hex }} aria-hidden="true" />
                    {t(c.name)}
                  </td>
                  <td className="px-2 py-0.5">{c.digit ?? ""}</td>
                  <td className="px-2 py-0.5">×{c.multiplier !== undefined ? formatOhms(c.multiplier).replace(" Ω", "").replace("Ω", "") : ""}</td>
                  <td className="px-2 py-0.5">{c.tolerance !== undefined ? `±${c.tolerance}%` : ""}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="min-w-0 space-y-3">
        {shownBands && (
          <div className="flex justify-center rounded-xl border-2 border-ink bg-white p-3 shadow-chunky-sm">
            <Resistor bands={shownBands} />
          </div>
        )}
        {mode === "decode" && "error" in decoded && <Notice tone="warning">{decoded.error}</Notice>}
        {mode === "encode" && "error" in encoded && <Notice tone="warning">{encoded.error}</Notice>}
        {info && (
          <>
            {mode === "encode" && shownBands && (
              <ResultHero label={msg("Colour bands")} value={<span className="text-[0.7em]">{shownBands.map((b) => t(colour(b).name)).join(" · ")}</span>} sub={`${formatOhms(info.ohms)} ±${info.tolerance}%`} />
            )}
            {mode === "decode" && <ResultHero label={msg("Resistance")} value={`${formatOhms(info.ohms)} ±${info.tolerance}%`} sub={`${info.ohms.toLocaleString("en-US")} Ω`} />}
            <StatGrid
              items={[
                { label: msg("Minimum"), value: formatOhms(info.ohms * (1 - info.tolerance / 100)) },
                { label: msg("Maximum"), value: formatOhms(info.ohms * (1 + info.tolerance / 100)) },
                { label: msg("Standard series"), value: eSeries(info.ohms) ?? t("Not E12/E24"), hint: eSeries(info.ohms) ? msg("A common stock value") : msg("May be E48/E96 or non-standard") },
                ...(info.tempco !== undefined ? [{ label: msg("Temp. coefficient"), value: `${info.tempco} ppm/K` }] : []),
              ]}
            />
          </>
        )}
        <Notice>
          {rich(t("Read from the end with the bands closest together; the tolerance band (often gold or silver) is usually set apart. 4-band: two digits, multiplier, tolerance. 5- and 6-band: three digits, multiplier, tolerance (and temperature coefficient). <b>Example:</b> yellow-violet-red-gold = 47 × 100 = 4.7 kΩ ±5%."), {
            b: (c) => <span className={cn("font-semibold")}>{c}</span>,
          })}
        </Notice>
      </div>
    </div>
  );
}
