"use client";

import { useState } from "react";
import { Dices } from "lucide-react";
import { Checkbox, Field, NumberInput, PrimaryButton, Select, TextInput, Notice } from "@/features/tools/core/ui";
import { CopyButton, Panel } from "@/features/tools/kit/ui";
import { generateRandomDates } from "./date-extra";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

function formatOut(ymd: string, style: string): string {
  if (style === "iso") return ymd;
  const [y, m, d] = ymd.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (style === "us") return `${String(m).padStart(2, "0")}/${String(d).padStart(2, "0")}/${y}`;
  if (style === "eu") return `${String(d).padStart(2, "0")}/${String(m).padStart(2, "0")}/${y}`;
  return new Intl.DateTimeFormat("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }).format(dt);
}

export default function RandomDateGenerator() {
  const t = useT();
  const [start, setStart] = useState("2025-01-01");
  const [end, setEnd] = useState("2026-12-31");
  const [count, setCount] = useState(10);
  const [weekdaysOnly, setWeekdaysOnly] = useState(false);
  const [unique, setUnique] = useState(true);
  const [sort, setSort] = useState<"none" | "asc" | "desc">("asc");
  const [format, setFormat] = useState("iso");
  const [seedTick, setSeedTick] = useState(0);

  let results: string[] = [];
  let error: string | null = null;
  try {
    void seedTick;
    results = generateRandomDates(start, end, Math.max(1, Math.min(500, Math.round(count))), {
      weekdaysOnly,
      unique,
      sort,
    }).map((d) => formatOut(d, format));
  } catch (e) {
    error = e instanceof Error ? e.message : msg("Could not generate dates.");
  }

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Panel title={msg("Date range & rules")}>
        <div className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label={msg("Start date")} htmlFor="rdg-start">
              <TextInput id="rdg-start" type="date" value={start} onChange={(e) => setStart(e.target.value)} />
            </Field>
            <Field label={msg("End date")} htmlFor="rdg-end">
              <TextInput id="rdg-end" type="date" value={end} onChange={(e) => setEnd(e.target.value)} />
            </Field>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <Field label={msg("Count (1–500)")} htmlFor="rdg-cnt">
              <NumberInput id="rdg-cnt" min={1} max={500} value={count} onChange={(val) => setCount(Math.max(1, Math.min(500, Math.round(val) || 1)))} />
            </Field>
            <Field label={msg("Sort order")} htmlFor="rdg-sort">
              <Select
                id="rdg-sort"
                value={sort}
                onChange={(v) => setSort(v as "none" | "asc" | "desc")}
                options={[
                  { value: "asc", label: msg("Chronological") },
                  { value: "desc", label: msg("Reverse chronological") },
                  { value: "none", label: msg("Random order") },
                ]}
              />
            </Field>
            <Field label={msg("Format")} htmlFor="rdg-fmt">
              <Select
                id="rdg-fmt"
                value={format}
                onChange={setFormat}
                options={[
                  { value: "iso", label: msg("YYYY-MM-DD (ISO)") },
                  { value: "long", label: msg("Readable (Fri, Dec 11, 2026)") },
                  { value: "us", label: msg("MM/DD/YYYY") },
                  { value: "eu", label: msg("DD/MM/YYYY") },
                ]}
              />
            </Field>
          </div>
          <div className="flex flex-wrap gap-4 pt-1">
            <Checkbox label={msg("Weekdays only (Mon–Fri)")} checked={weekdaysOnly} onChange={setWeekdaysOnly} />
            <Checkbox label={msg("Unique dates only")} checked={unique} onChange={setUnique} />
          </div>
          <PrimaryButton onClick={() => setSeedTick((n) => n + 1)} className="w-full justify-center">
            <Dices size={16} />{" "}{t("Generate New Random Dates")}
          </PrimaryButton>
        </div>
      </Panel>

      <Panel title={t("Generated dates ({count})", { count: results.length })} actions={!error ? <CopyButton text={results.join("\n")} label={msg("Copy all")} /> : undefined}>
        {error ? (
          <Notice tone="warning">{t(error)}</Notice>
        ) : (
          <ul className="kp-scroll max-h-80 divide-y divide-ink/10 overflow-auto rounded-lg border-2 border-ink bg-white font-mono text-sm">
            {results.map((r, i) => (
              <li key={`${r}-${i}`} className="flex items-center justify-between px-3 py-1.5">
                <span className="text-xs text-ink-muted">#{i + 1}</span>
                <span className="font-bold text-ink">{r}</span>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}
