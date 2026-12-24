"use client";

import { useMemo, useState } from "react";
import { RefreshCw } from "lucide-react";
import { Checkbox, Field, Notice, Select } from "@/features/tools/core/ui";
import { CopyButton, Panel } from "@/features/tools/kit/ui";
import { cn } from "@/lib/utils";
import {
  buildField,
  defaultField,
  describe,
  describeField,
  FIELDS,
  formatInZone,
  nextRuns,
  parseField,
  relative,
  splitExpression,
  timeZones,
  validate,
  type FieldKey,
  type FieldMode,
  type FieldSpec,
  type FieldState,
} from "./cron-core";
import { rich } from "@/i18n/rich";
import { AiAssist } from "@/features/tools/ai-kit/AiAssist";
import { TemplateGallery } from "@/features/tools/kit/templates/TemplateGallery";
import { CRON_TEMPLATES, scheduleShape } from "./cron-templates";
import { TemplateDrawer } from "./TemplateDrawer";
import { cronAction, type CronSuggestion } from "./git-ai";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const SYNTAX: [string, string][] = [
  ["*", msg("any value")],
  ["5,10,15", msg("a list of values")],
  ["9-17", msg("a range, inclusive")],
  ["*/15", msg("every 15th value from the start of the range")],
  ["5/15", msg("every 15th value starting at 5")],
  ["MON-FRI, JAN", msg("names for weekdays and months")],
  ["0 or 7", msg("Sunday in the day-of-week field")],
  ["L", msg("last day of the month (day-of-month); 5L = last Friday")],
  ["1#2", msg("second Monday of the month (not supported by every cron)")],
  ["@daily, @hourly…", msg("shortcuts for common schedules; @reboot runs at startup")],
  [msg("Ranges"), msg("second/minute 0–59, hour 0–23, day 1–31, month 1–12, weekday 0–7")],
];

const smallInput =
  "w-20 rounded-lg border-2 border-ink bg-white px-2 py-1 font-mono text-sm text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-violet";

const RESET_EVERY: Record<FieldKey, string> = { second: msg("Reset to every second"), minute: msg("Reset to every minute"), hour: msg("Reset to every hour"), dom: msg("Reset to every day"), month: msg("Reset to every month"), dow: msg("Reset to every day of the week") };
const EVERY_OPTION: Record<FieldKey, string> = { second: msg("Every second"), minute: msg("Every minute"), hour: msg("Every hour"), dom: msg("Every day"), month: msg("Every month"), dow: msg("Every day of the week") };
const EVERY_N_OPTION: Record<FieldKey, string> = { second: msg("Every N seconds"), minute: msg("Every N minutes"), hour: msg("Every N hours"), dom: msg("Every N days"), month: msg("Every N months"), dow: msg("Every N days of the week") };

function label(spec: FieldSpec, v: number) {
  if (spec.names) return spec.names[v - spec.min][0] + spec.names[v - spec.min].slice(1).toLowerCase();
  return String(v);
}

function FieldEditor({ spec, text, onChange }: { spec: FieldSpec; text: string; onChange: (t: string) => void }) {
  const t = useT();
  const state = parseField(spec, text);
  const id = `cron-${spec.key}`;
  const values = Array.from({ length: spec.max - spec.min + 1 }, (_, i) => i + spec.min);
  const set = (s: FieldState) => onChange(buildField(spec, s));

  if (!state) {
    return (
      <div className="flex flex-wrap items-center gap-2 text-[13px] text-ink">
        <span>
          {rich(t("Custom value <c>{value}</c>: {meaning}", { value: text, meaning: describeField(spec, text, t) }), { c: (c) => <code className="rounded bg-cream px-1 font-mono font-bold">{c}</code> })}
        </span>
        <button type="button" onClick={() => onChange("*")} className="rounded-md px-2 py-0.5 text-xs font-bold text-violet hover:bg-butter-soft">
          {t(RESET_EVERY[spec.key])}
        </button>
      </div>
    );
  }

  const modeSelect = (
    <Select<FieldMode>
      id={id}
      value={state.mode}
      onChange={(mode) => {
        const next = { ...defaultField(spec), mode };
        if (mode === "specific") next.values = [spec.min];
        set(next);
      }}
      options={[
        { value: "every", label: EVERY_OPTION[spec.key] },
        { value: "step", label: EVERY_N_OPTION[spec.key] },
        { value: "specific", label: msg("Specific values") },
        { value: "range", label: msg("Range") },
      ]}
    />
  );

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <div className="w-44">{modeSelect}</div>
        {state.mode === "step" && (
          <>
            <label htmlFor={`${id}-step`} className="text-xs font-bold text-ink-soft">
              {t("every")}
            </label>
            <input
              id={`${id}-step`}
              type="number"
              min={1}
              max={spec.max}
              value={state.step}
              onChange={(e) => set({ ...state, step: Math.max(1, Math.min(spec.max, Number(e.target.value) || 1)) })}
              className={smallInput}
            />
            <label htmlFor={`${id}-start`} className="text-xs font-bold text-ink-soft">
              {t("starting at")}
            </label>
            <select id={`${id}-start`} value={state.start} onChange={(e) => set({ ...state, start: Number(e.target.value) })} className={cn(smallInput, "w-24")}>
              {values.map((v) => (
                <option key={v} value={v}>
                  {label(spec, v)}
                </option>
              ))}
            </select>
          </>
        )}
        {state.mode === "range" && (
          <>
            <label htmlFor={`${id}-from`} className="text-xs font-bold text-ink-soft">
              {t("from")}
            </label>
            <select id={`${id}-from`} value={state.from} onChange={(e) => set({ ...state, from: Number(e.target.value), to: Math.max(state.to, Number(e.target.value)) })} className={cn(smallInput, "w-24")}>
              {values.map((v) => (
                <option key={v} value={v}>
                  {label(spec, v)}
                </option>
              ))}
            </select>
            <label htmlFor={`${id}-to`} className="text-xs font-bold text-ink-soft">
              {t("to")}
            </label>
            <select id={`${id}-to`} value={state.to} onChange={(e) => set({ ...state, to: Number(e.target.value), from: Math.min(state.from, Number(e.target.value)) })} className={cn(smallInput, "w-24")}>
              {values.map((v) => (
                <option key={v} value={v}>
                  {label(spec, v)}
                </option>
              ))}
            </select>
          </>
        )}
      </div>
      {state.mode === "specific" && (
        <div className={cn("grid gap-1", values.length > 31 ? "grid-cols-10" : values.length > 12 ? "grid-cols-8 sm:grid-cols-12" : values.length === 12 ? "grid-cols-6 sm:grid-cols-12" : "grid-cols-7")} role="group" aria-label={t("{field} values", { field: t(spec.label) })}>
          {values.map((v) => {
            const on = state.values.includes(v);
            return (
              <button
                key={v}
                type="button"
                aria-pressed={on}
                onClick={() => {
                  const vals = on ? state.values.filter((x) => x !== v) : [...state.values, v];
                  set({ ...state, values: vals.length ? vals : [v] });
                }}
                className={cn("rounded border-2 border-ink px-0.5 py-0.5 font-mono text-[11px] font-bold", on ? "bg-ink text-white" : "bg-white text-ink hover:bg-butter-soft")}
              >
                {label(spec, v)}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function Strip({ n, on, label, offset = 0 }: { n: number; on: number[] | null; label: string; offset?: number }) {
  return (
    <div className="flex items-center gap-1">
      <span className="w-6 shrink-0 font-mono text-[8px] font-bold uppercase text-ink-muted">{label}</span>
      <div className="flex flex-1 gap-px">
        {Array.from({ length: n }, (_, i) => (
          <span
            key={i}
            className={cn("h-2 flex-1 rounded-[1px]", on === null ? "bg-butter" : on.includes(i + offset) ? "bg-violet" : "bg-ink/10")}
          />
        ))}
      </div>
    </div>
  );
}

/** Thumbnail: the expression plus which hours, weekdays and months it touches. */
function CronThumb({ expr }: { expr: string }) {
  const t = useT();
  const s = scheduleShape(expr);
  return (
    <div className="flex h-full flex-col justify-center gap-1 bg-white px-2">
      <code className="truncate text-center font-mono text-[12px] font-bold text-ink">{expr}</code>
      <Strip n={24} on={s.hours} label={t("hr")} />
      <Strip n={7} on={s.days} label={t("day")} />
      <Strip n={12} on={s.months} label={t("mon")} offset={1} />
    </div>
  );
}

/** Cron expression builder, explainer and next-run calculator. */
export default function CronGenerator({ mode = "build" }: { mode?: string }) {
  const t = useT();
  const explain = mode === "explain";
  const [expr, setExpr] = useState(explain ? "30 4 1,15 * 5" : "0 9 * * 1-5");
  const [tz, setTz] = useState(() => {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
    } catch {
      return "UTC";
    }
  });
  const [use24, setUse24] = useState(true);
  const [now, setNow] = useState(() => new Date());
  const [showBuilder, setShowBuilder] = useState(!explain);
  const zones = useMemo(() => {
    const list = timeZones();
    return list.includes(tz) ? list : [tz, ...list];
  }, [tz]);

  const error = useMemo(() => validate(expr, t), [expr, t]);
  const split = useMemo(() => {
    try {
      return splitExpression(expr);
    } catch {
      return null;
    }
  }, [expr]);
  const isAlias = expr.trim().startsWith("@");
  const withSeconds = split?.keys.length === 6;

  const runs = useMemo(() => {
    if (error) return [];
    try {
      return nextRuns(expr, tz, now, 10);
    } catch {
      return [];
    }
  }, [expr, tz, now, error]);

  const setPart = (key: FieldKey, text: string) => {
    if (!split) return;
    const parts = [...split.parts];
    parts[split.keys.indexOf(key)] = text;
    setExpr(parts.join(" "));
  };

  const toggleSeconds = (on: boolean) => {
    if (!split) return;
    if (on && !withSeconds) setExpr(["0", ...split.parts].join(" "));
    if (!on && withSeconds) setExpr(split.parts.slice(1).join(" "));
  };

  const description = error ? null : describe(expr, use24, t);
  const current = CRON_TEMPLATES.find((tpl) => tpl.expr === expr.trim());
  const aiActions = [
    {
      ...cronAction({ current: expr.trim(), timeZone: tz }, setExpr),
      render: (r: CronSuggestion) => (
        <div className="space-y-1.5 text-[12.5px] text-ink">
          <code className="block font-mono text-base font-bold">{r.expression}</code>
          <p className="font-semibold">{r.description}</p>
          {r.explanation && <p className="text-ink-soft">{r.explanation}</p>}
        </div>
      ),
    },
  ];

  const exprPanel = (
    <div className="shrink-0 space-y-3 rounded-xl border-2 border-ink bg-white p-3 shadow-chunky-sm">
      <Field label={msg("Cron expression")} htmlFor="cron-expr" hint={msg("minute hour day-of-month month day-of-week (optionally seconds first)")}>
        <div className="flex gap-2">
          <input
            id="cron-expr"
            value={expr}
            onChange={(e) => setExpr(e.target.value)}
            spellCheck={false}
            autoComplete="off"
            className="w-full min-w-0 rounded-lg border-2 border-ink bg-white px-3 py-2 font-mono text-lg font-bold text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-violet"
          />
          <CopyButton text={expr.trim()} />
          <AiAssist actions={aiActions} title={msg("Cron from plain English")} />
        </div>
      </Field>
      <TemplateDrawer label={msg("Schedule templates")} count={CRON_TEMPLATES.length} current={current?.name} maxHeight="max-h-[min(300px,40dvh)]">
        <TemplateGallery
          templates={CRON_TEMPLATES}
          selectedId={current?.id}
          onSelect={(tpl) => setExpr(tpl.expr)}
          renderPreview={(tpl) => <CronThumb expr={tpl.expr} />}
          title={msg("Schedules")}
          columns="grid-cols-2 sm:grid-cols-3"
          previewClassName="h-[74px]"
        />
      </TemplateDrawer>
      {error ? (
        <Notice tone="error">{error}</Notice>
      ) : (
        <p className="rounded-lg border-2 border-ink bg-butter px-3 py-2 font-display text-[clamp(1rem,1.8vw,1.25rem)] font-extrabold leading-snug text-ink" aria-live="polite">
          {description}
        </p>
      )}
    </div>
  );

  const builder = (
    <Panel
      title={msg("Builder")}
      actions={
        <Checkbox id="cron-seconds" label={msg("Seconds field")} checked={withSeconds} onChange={toggleSeconds} />
      }
      className="lg:min-h-[200px] lg:flex-1"
      bodyClassName="kp-scroll overflow-auto"
    >
      {!split ? (
        <p className="text-sm text-ink-muted">{t("Fix the expression above to edit it here, or pick a preset.")}</p>
      ) : (
        <div className="space-y-3">
          {isAlias && <Notice>{t("Editing a field replaces the {shortcut} shortcut with the equivalent five fields.", { shortcut: expr.trim() })}</Notice>}
          {split.keys.map((k, i) => (
            <div key={k} className="border-b border-ink/10 pb-3 last:border-0 last:pb-0">
              <div className="mb-1.5 flex items-baseline justify-between gap-2">
                <span className="font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ink-soft">{t(FIELDS[k].label)}</span>
                <code className="font-mono text-xs font-bold text-ink">{split.parts[i]}</code>
              </div>
              <FieldEditor spec={FIELDS[k]} text={split.parts[i]} onChange={(value) => setPart(k, value)} />
            </div>
          ))}
          <details className="rounded-lg border-2 border-ink/20 p-2 text-[12.5px] text-ink">
            <summary className="cursor-pointer font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ink-soft">{t("Syntax reference")}</summary>
            <table className="mt-2 w-full border-collapse text-left">
              <tbody>
                {SYNTAX.map(([sym, meaning]) => (
                  <tr key={sym} className="border-b border-ink/10 last:border-0">
                    <td className="w-28 py-1 pr-2 font-mono font-bold">{t(sym)}</td>
                    <td className="py-1 text-ink-soft">{t(meaning)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </details>
        </div>
      )}
    </Panel>
  );

  const breakdown = split && !error && (
    <Panel title={msg("Field by field")} bodyClassName="p-0">
      <table className="w-full border-collapse text-left text-[13px]">
        <tbody>
          {split.keys.map((k, i) => (
            <tr key={k} className="border-b border-ink/10 last:border-0">
              <th scope="row" className="w-32 px-3 py-1.5 font-display text-[11px] font-bold uppercase tracking-wide text-ink-soft">
                {t(FIELDS[k].label)}
              </th>
              <td className="px-2 py-1.5 font-mono font-bold text-ink">{split.parts[i]}</td>
              <td className="px-3 py-1.5 text-ink-soft">{describeField(FIELDS[k], split.parts[i], t)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Panel>
  );

  const runsPanel = (
    <Panel
      title={msg("Next 10 runs")}
      className="lg:h-full"
      bodyClassName="flex min-h-0 flex-col p-0"
      actions={
        <button type="button" onClick={() => setNow(new Date())} className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-bold text-ink hover:bg-butter-soft">
          <RefreshCw size={13} /> {t("From now")}
        </button>
      }
    >
      <div className="flex flex-wrap items-end gap-3 border-b-2 border-ink/10 p-3">
        <div className="min-w-0 flex-1">
          <Field label={msg("Time zone")} htmlFor="cron-tz">
            <Select id="cron-tz" value={tz} onChange={setTz} options={zones.map((z) => ({ value: z, label: z.replace(/_/g, " ") }))} />
          </Field>
        </div>
        <Checkbox id="cron-24" label={msg("24-hour")} checked={use24} onChange={setUse24} />
      </div>
      <ol className="kp-scroll max-h-[50vh] min-h-0 flex-1 overflow-auto lg:max-h-none">
        {runs.map((d, i) => (
          <li key={i} className="flex items-center gap-3 border-b border-ink/10 px-3 py-1.5 text-[13px] last:border-0 odd:bg-white even:bg-cream/60">
            <span className="w-5 text-right font-mono text-[11px] font-bold text-ink-muted">{i + 1}</span>
            <span className="min-w-0 flex-1 font-mono text-ink">{formatInZone(d, tz, withSeconds)}</span>
            <span className="shrink-0 text-[11.5px] font-semibold text-ink-muted">{relative(d, now, t)}</span>
          </li>
        ))}
        {!runs.length && (
          <li className="px-3 py-3 text-sm text-ink-muted">{error ? t("Fix the expression to see upcoming runs.") : expr.trim().toLowerCase() === "@reboot" ? t("@reboot has no clock schedule.") : t("This schedule never matches a real date (for example 30 February).")}</li>
        )}
      </ol>
      <p className="border-t-2 border-ink/10 px-3 py-2 text-[11px] text-ink-muted">
        {t("Servers run cron in their own zone (often UTC). When day-of-month and day-of-week are both set, standard cron runs on either match.")}
      </p>
    </Panel>
  );

  if (explain) {
    return (
      <div className="w-full text-left">
        <div className="grid gap-4 lg:h-[calc(100dvh-190px)] lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
          <div className="kp-scroll flex min-h-0 min-w-0 flex-col gap-3 lg:overflow-auto">
            {exprPanel}
            {breakdown}
            <button type="button" onClick={() => setShowBuilder((s) => !s)} className="text-xs font-bold text-violet underline-offset-2 hover:underline">
              {showBuilder ? t("Hide the builder") : t("Edit with the builder")}
            </button>
            {showBuilder && builder}
          </div>
          <div className="min-h-0 min-w-0">{runsPanel}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="grid w-full gap-4 text-left lg:h-[calc(100dvh-190px)] lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
      <div className="flex min-h-0 min-w-0 flex-col gap-3">
        {exprPanel}
        {builder}
      </div>
      <div className="min-h-0 min-w-0">{runsPanel}</div>
    </div>
  );
}
