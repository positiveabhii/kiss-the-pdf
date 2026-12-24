"use client";

import { useMemo, useState } from "react";
import { Checkbox, Field, Notice, NumberInput, Select } from "@/features/tools/core/ui";
import { CopyButton, Panel, StatGrid } from "@/features/tools/kit/ui";
import { cn } from "@/lib/utils";
import { bitLength, fitWidth, fromTwosComplement, group, parseInBase, toBase, twosComplement } from "./base-core";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import { errorText } from "./ui-error";

const NAMED: { base: number; name: string; prefix: string; groupSize: number }[] = [
  { base: 2, name: msg("Binary"), prefix: "0b", groupSize: 4 },
  { base: 8, name: msg("Octal"), prefix: "0o", groupSize: 3 },
  { base: 10, name: msg("Decimal"), prefix: "", groupSize: 3 },
  { base: 16, name: msg("Hexadecimal"), prefix: "0x", groupSize: 2 },
  { base: 32, name: msg("Base 32"), prefix: "", groupSize: 0 },
  { base: 36, name: msg("Base 36"), prefix: "", groupSize: 0 },
];

type Edit = { row: string; text: string };

/** Integer converter between bases 2–36 with BigInt precision and two's complement. */
export default function NumberBaseConverter({ from = 10, to = 0 }: { from?: number; to?: number }) {
  const t = useT();
  const [edit, setEdit] = useState<Edit>({ row: `b${from}`, text: from === 16 ? "FF" : from === 2 ? "11111111" : "255" });
  const [custom, setCustom] = useState(7);
  const [upper, setUpper] = useState(true);
  const [grouped, setGrouped] = useState(false);
  const [width, setWidth] = useState("auto");

  const rows = useMemo(() => {
    const first = NAMED.filter((n) => n.base === from || n.base === to).sort((a, b) => (a.base === from ? -1 : b.base === from ? 1 : 0));
    return [...first, ...NAMED.filter((n) => n.base !== from && n.base !== to)];
  }, [from, to]);

  const customBase = Math.min(36, Math.max(2, Math.round(custom) || 2));
  const rowBase = (row: string) => (row === "custom" ? customBase : Number(row.slice(1)));

  const parsed = useMemo(() => {
    if (!edit.text.trim()) return { value: null as bigint | null, error: null as string | null };
    try {
      return { value: parseInBase(edit.text, rowBase(edit.row)).value, error: null };
    } catch (e) {
      return { value: null, error: errorText(e, t) };
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- rowBase depends only on customBase
  }, [edit, customBase, t]);

  const show = (base: number, groupSize: number) => {
    if (parsed.value === null) return "";
    const s = toBase(parsed.value, base, upper);
    return grouped && groupSize ? group(s, base === 2 ? 4 : groupSize, base === 10 ? "," : " ") : s;
  };

  const v = parsed.value;
  const tc = useMemo(() => {
    if (v === null) return null;
    try {
      const w = width === "auto" ? fitWidth(v) : Number(width);
      const pattern = twosComplement(v, w);
      return { w, pattern, signed: fromTwosComplement(pattern, w), unsigned: pattern };
    } catch (e) {
      return { error: errorText(e, t) };
    }
  }, [v, width, t]);

  const rowInput = (key: string, label: string, base: number, groupSize: number, prefix: string) => {
    const active = edit.row === key;
    const value = active ? edit.text : show(base, groupSize);
    const id = `nb-${key}`;
    return (
      <li key={key} className={cn("flex items-center gap-2 px-3 py-2", active && "bg-butter-soft/70")}>
        <label htmlFor={id} className="w-[104px] shrink-0">
          <span className="block font-display text-[13px] font-extrabold text-ink">{t(label)}</span>
          <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-ink-muted">
            {t("base {base}", { base: String(base) })}
            {prefix ? ` · ${prefix}` : ""}
          </span>
        </label>
        <input
          id={id}
          value={value}
          onChange={(e) => setEdit({ row: key, text: e.target.value })}
          onFocus={() => !active && parsed.value !== null && setEdit({ row: key, text: show(base, 0) })}
          spellCheck={false}
          autoComplete="off"
          inputMode={base === 10 ? "numeric" : "text"}
          className="min-w-0 flex-1 rounded-lg border-2 border-ink bg-white px-2.5 py-1.5 font-mono text-[13px] text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-violet"
        />
        <CopyButton text={show(base, 0)} size="icon" label={t("Copy {label}", { label: t(label) })} />
      </li>
    );
  };

  return (
    <div className="grid w-full gap-4 text-left lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)]">
      <div className="min-w-0 space-y-3">
        <Panel title={msg("Type in any base")} bodyClassName="p-0">
          <ul className="divide-y-2 divide-ink/10">
            {rows.map((r) => rowInput(`b${r.base}`, r.name, r.base, r.groupSize, r.prefix))}
            <li className="flex flex-wrap items-center gap-2 bg-cream/50 px-3 py-1.5">
              <label htmlFor="nb-custom-base" className="font-mono text-[11px] font-bold uppercase tracking-wider text-ink-soft">
                {t("Custom base (2–36)")}
              </label>
              <NumberInput id="nb-custom-base" value={custom} min={2} max={36} onChange={setCustom} />
            </li>
            {rowInput("custom", t("Base {base}", { base: String(customBase) }), customBase, 0, "")}
          </ul>
        </Panel>
        {parsed.error && <Notice tone="error">{parsed.error}</Notice>}
        <div className="flex flex-wrap gap-4 rounded-xl border-2 border-ink bg-white px-3 py-2.5 shadow-chunky-sm">
          <Checkbox id="nb-upper" label={msg("Uppercase letters")} checked={upper} onChange={setUpper} />
          <Checkbox id="nb-group" label={msg("Group digits")} checked={grouped} onChange={setGrouped} />
        </div>
      </div>

      <div className="min-w-0 space-y-3">
        <Panel title={msg("Two's complement")}>
          <div className="space-y-3">
            <Field label={msg("Bit width")} htmlFor="nb-width">
              <Select
                id="nb-width"
                value={width}
                onChange={setWidth}
                options={[
                  { value: "auto", label: msg("Smallest that fits") },
                  ...["8", "16", "32", "64", "128"].map((w) => ({ value: w, label: t("{width}-bit", { width: w }) })),
                ]}
              />
            </Field>
            {!tc ? (
              <p className="text-sm text-ink-muted">{t("Enter a number to see its bit pattern.")}</p>
            ) : "error" in tc ? (
              <Notice tone="warning">{tc.error}</Notice>
            ) : (
              <>
                <div className="rounded-lg border-2 border-ink bg-cream/60 p-2">
                  <p className="font-mono text-[10.5px] font-bold uppercase tracking-[0.12em] text-ink-muted">{t("{width}-bit pattern", { width: String(tc.w) })}</p>
                  <p className="mt-1 break-all font-mono text-[12.5px] text-ink">{group(toBase(tc.pattern, 2).padStart(tc.w, "0"), 4)}</p>
                </div>
                <StatGrid
                  columns={2}
                  items={[
                    { label: msg("Hex pattern"), value: `0x${toBase(tc.pattern, 16, upper).padStart(tc.w / 4, "0")}` },
                    { label: msg("As signed"), value: tc.signed.toString() },
                    { label: msg("As unsigned"), value: tc.unsigned.toString() },
                    { label: msg("Bits needed"), value: v === null ? "" : v < BigInt(0) ? t("{count} + sign", { count: String(bitLength(v)) }) : `${bitLength(v)}`, copy: false },
                  ]}
                />
                <p className="text-[11px] text-ink-muted">
                  {t("Negative numbers are stored as 2^{width} + value. A pattern whose top bit is 1 reads as negative when signed.", { width: String(tc.w) })}
                </p>
              </>
            )}
          </div>
        </Panel>
      </div>
    </div>
  );
}
