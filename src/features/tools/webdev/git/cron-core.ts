import { CronExpressionParser } from "cron-parser";
import cronstrue from "cronstrue";
import { errorText, UiError } from "../ui-error";
import { msg } from "@/i18n/msg";
import { makeTranslate, type Translate } from "@/i18n/format";

const en: Translate = makeTranslate(undefined);

/**
 * Cron expressions: a form model per field (every / every N / specific /
 * range) that round-trips to text, validation with readable messages, an
 * English description (cronstrue) and upcoming runs in any time zone
 * (cron-parser).
 */

export type FieldKey = "second" | "minute" | "hour" | "dom" | "month" | "dow";

export type FieldSpec = {
  key: FieldKey;
  label: string;
  min: number;
  max: number;
  /** Names usable instead of numbers (index = value - offset). */
  names?: string[];
  unit: string;
};

export const MONTH_NAMES = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
export const DAY_NAMES = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
export const MONTH_LONG = [msg("January"), msg("February"), msg("March"), msg("April"), msg("May"), msg("June"), msg("July"), msg("August"), msg("September"), msg("October"), msg("November"), msg("December")];
export const DAY_LONG = [msg("Sunday"), msg("Monday"), msg("Tuesday"), msg("Wednesday"), msg("Thursday"), msg("Friday"), msg("Saturday")];

export const FIELDS: Record<FieldKey, FieldSpec> = {
  second: { key: "second", label: msg("Second"), min: 0, max: 59, unit: "second" },
  minute: { key: "minute", label: msg("Minute"), min: 0, max: 59, unit: "minute" },
  hour: { key: "hour", label: msg("Hour"), min: 0, max: 23, unit: "hour" },
  dom: { key: "dom", label: msg("Day of month"), min: 1, max: 31, unit: "day" },
  month: { key: "month", label: msg("Month"), min: 1, max: 12, names: MONTH_NAMES, unit: "month" },
  dow: { key: "dow", label: msg("Day of week"), min: 0, max: 6, names: DAY_NAMES, unit: "day of the week" },
};

export const FIVE: FieldKey[] = ["minute", "hour", "dom", "month", "dow"];
export const SIX: FieldKey[] = ["second", ...FIVE];

export type FieldMode = "every" | "step" | "specific" | "range";
export type FieldState = { mode: FieldMode; step: number; start: number; values: number[]; from: number; to: number };

export function defaultField(spec: FieldSpec): FieldState {
  return { mode: "every", step: spec.key === "minute" || spec.key === "second" ? 5 : 2, start: spec.min, values: [], from: spec.min, to: spec.max };
}

export function buildField(spec: FieldSpec, s: FieldState): string {
  switch (s.mode) {
    case "every":
      return "*";
    case "step":
      return `${s.start === spec.min ? "*" : s.start}/${Math.max(1, s.step)}`;
    case "specific":
      return s.values.length ? [...new Set(s.values)].sort((a, b) => a - b).join(",") : "*";
    case "range":
      return s.from === s.to ? String(s.from) : `${s.from}-${s.to}`;
  }
}

function valueOf(spec: FieldSpec, token: string): number | null {
  const t = token.toUpperCase();
  if (spec.names) {
    const i = spec.names.indexOf(t);
    if (i >= 0) return i + spec.min;
  }
  if (!/^\d+$/.test(t)) return null;
  let n = Number(t);
  if (spec.key === "dow" && n === 7) n = 0; // 7 is also Sunday
  return n >= spec.min && n <= spec.max ? n : null;
}

/** Reads a field into form state, or null if it uses syntax the form can't show (L, #, W, stepped ranges…). */
export function parseField(spec: FieldSpec, text: string): FieldState | null {
  const base = defaultField(spec);
  const t = text.trim();
  if (t === "*" || t === "?") return base;
  let m = /^(\*|\d+)\/(\d+)$/.exec(t);
  if (m) {
    const start = m[1] === "*" ? spec.min : valueOf(spec, m[1]);
    const step = Number(m[2]);
    if (start === null || step < 1) return null;
    return { ...base, mode: "step", start, step };
  }
  m = /^([A-Za-z]+|\d+)-([A-Za-z]+|\d+)$/.exec(t);
  if (m) {
    const from = valueOf(spec, m[1]);
    const to = valueOf(spec, m[2]);
    if (from === null || to === null || from > to) return null;
    return { ...base, mode: "range", from, to };
  }
  const parts = t.split(",");
  const values: number[] = [];
  for (const p of parts) {
    const v = valueOf(spec, p);
    if (v === null) return null;
    values.push(v);
  }
  if (values.length === 1) return { ...base, mode: "specific", values };
  return { ...base, mode: "specific", values: [...new Set(values)].sort((a, b) => a - b) };
}

export const ALIASES: Record<string, string> = {
  "@yearly": "0 0 1 1 *",
  "@annually": "0 0 1 1 *",
  "@monthly": "0 0 1 * *",
  "@weekly": "0 0 * * 0",
  "@daily": "0 0 * * *",
  "@midnight": "0 0 * * *",
  "@hourly": "0 * * * *",
};

/** Splits an expression into named fields (aliases expanded). Throws a readable error. */
export function splitExpression(expr: string): { keys: FieldKey[]; parts: string[] } {
  const raw = expr.trim().replace(/\s+/g, " ");
  if (!raw) throw new Error(msg("Enter a cron expression, for example */15 * * * *."));
  const lower = raw.toLowerCase();
  if (lower === "@reboot") throw new Error(msg("@reboot runs once when the cron daemon starts, so it has no schedule of upcoming times."));
  if (lower.startsWith("@")) {
    const a = ALIASES[lower];
    if (!a) throw new UiError(msg("Unknown shortcut \"{raw}\". Supported: {ALIASES} and @reboot."), { raw, ALIASES: Object.keys(ALIASES).join(", ") });
    return { keys: FIVE, parts: a.split(" ") };
  }
  const parts = raw.split(" ");
  if (parts.length === 5) return { keys: FIVE, parts };
  if (parts.length === 6) return { keys: SIX, parts };
  if (parts.length === 7) throw new Error(msg("This has 7 fields. Standard cron has 5 (minute hour day month weekday), or 6 with seconds first. A year field (Quartz) is not supported."));
  throw new UiError(
    parts.length === 1
      ? msg("This has 1 field. A cron expression needs 5 (minute hour day-of-month month day-of-week), or 6 with seconds first.")
      : msg("This has {count} fields. A cron expression needs 5 (minute hour day-of-month month day-of-week), or 6 with seconds first."),
    { count: parts.length },
  );
}

const TOKEN = /^(\*|\?|[A-Za-z0-9]+(?:-[A-Za-z0-9]+)?(?:\/\d+)?|\*\/\d+|L-\d+|[0-7]#[1-5])$/;

/** Checks every field's values and range, with the field named in the message. */
function validateField(spec: FieldSpec, text: string, t: Translate): string | null {
  const field = t(spec.label);
  for (const piece of text.split(",")) {
    if (!piece) return t("{field}: empty value between commas.", { field });
    if (!TOKEN.test(piece)) return t("{field}: \"{piece}\" is not valid cron syntax.", { field, piece });
    if (/^(?:L|L-\d+|LW|\d+W|\d?L|[0-7]#[1-5])$/.test(piece)) {
      if (spec.key !== "dom" && spec.key !== "dow") return t("{field}: L, W and # are only allowed in the day fields.", { field });
      continue;
    }
    const [rangePart, step] = piece.split("/");
    if (step !== undefined && Number(step) < 1) return t("{field}: the step after \"/\" must be at least 1.", { field });
    if (rangePart === "*" || rangePart === "?") continue;
    const ends = rangePart.split("-");
    for (const e of ends) {
      if (valueOf(spec, e) === null) {
        const max = spec.key === "dow" ? 7 : spec.max;
        const range = `${spec.min}–${max}`;
        return spec.names
          ? t("{field}: \"{value}\" is out of range. Use {range} or {names}.", { field, value: e, range, names: `${spec.names[0]}–${spec.names[spec.names.length - 1]}` })
          : t("{field}: \"{value}\" is out of range. Use {range}.", { field, value: e, range });
      }
    }
    if (ends.length === 2 && (valueOf(spec, ends[0]) ?? 0) > (valueOf(spec, ends[1]) ?? 0) && !(spec.key === "dow" && ends[1] === "7")) {
      return t("{field}: the range {range} goes backwards. Write the smaller value first.", { field, range: rangePart });
    }
  }
  return null;
}

/** Returns null when valid, otherwise a message saying what to fix. */
export function validate(expr: string, t: Translate = en): string | null {
  let split: ReturnType<typeof splitExpression>;
  try {
    split = splitExpression(expr);
  } catch (e) {
    return errorText(t, e);
  }
  for (let i = 0; i < split.keys.length; i++) {
    const err = validateField(FIELDS[split.keys[i]], split.parts[i], t);
    if (err) return err;
  }
  try {
    CronExpressionParser.parse(split.parts.join(" "), { currentDate: new Date(Date.UTC(2026, 0, 1)) });
  } catch (e) {
    return t("Invalid expression: {error}", { error: (e as Error).message });
  }
  return null;
}

export function describe(expr: string, use24 = false, t: Translate = en): string {
  const text = expr.trim();
  if (text.toLowerCase() === "@reboot") return t("Once, when the system (cron daemon) starts.");
  try {
    const { parts } = splitExpression(text);
    return cronstrue.toString(parts.join(" "), { use24HourTimeFormat: use24, verbose: false });
  } catch (e) {
    return errorText(t, e);
  }
}

/** Upcoming run times. `tz` is an IANA zone such as "Asia/Kolkata". */
export function nextRuns(expr: string, tz: string, from: Date, count = 10): Date[] {
  const { parts } = splitExpression(expr);
  const it = CronExpressionParser.parse(parts.join(" "), { tz, currentDate: from });
  const out: Date[] = [];
  for (let i = 0; i < count; i++) {
    try {
      out.push(it.next().toDate());
    } catch {
      break; // e.g. 30 2 31 2 * never happens
    }
  }
  return out;
}

/** "Wed, 2 Dec 2026, 09:00:00" in the zone, plus the zone's short name. */
export function formatInZone(d: Date, tz: string, withSeconds = false, locale?: string): string {
  return new Intl.DateTimeFormat(locale ?? "en-GB", {
    timeZone: tz,
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: withSeconds ? "2-digit" : undefined,
    hour12: false,
    timeZoneName: "short",
  }).format(d);
}

/** Readable "in 3h 20m" from now. */
export function relative(d: Date, now: Date, t: Translate = en): string {
  let s = Math.round((d.getTime() - now.getTime()) / 1000);
  if (s < 60) return t("in {s}s", { s: Math.max(s, 0) });
  const days = Math.floor(s / 86400);
  s -= days * 86400;
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  if (days) return t("in {days}d {h}h", { days, h });
  if (h) return t("in {h}h {m}m", { h, m });
  return t("in {m}m", { m });
}

const ORDINALS = ["", msg("the first {day} of the month"), msg("the second {day} of the month"), msg("the third {day} of the month"), msg("the fourth {day} of the month"), msg("the fifth {day} of the month")];

const EVERY: Record<FieldKey, string> = { second: msg("every second"), minute: msg("every minute"), hour: msg("every hour"), dom: msg("every day"), month: msg("every month"), dow: msg("every day of the week") };
const EVERY_N: Record<FieldKey, string> = { second: msg("every {step} seconds"), minute: msg("every {step} minutes"), hour: msg("every {step} hours"), dom: msg("every {step} days"), month: msg("every {step} months"), dow: msg("every {step} days of the week") };
const SPECIFIC: Record<FieldKey, string> = { second: msg("at second {values}"), minute: msg("at minute {values}"), hour: msg("at hour {values}"), dom: msg("on day {values}"), month: msg("in {values}"), dow: msg("on {values}") };

/** What one field means, in words, for the breakdown table. */
export function describeField(spec: FieldSpec, text: string, t: Translate = en): string {
  const name = (v: number) => (spec.key === "month" ? t(MONTH_LONG[v - 1]) : spec.key === "dow" ? t(DAY_LONG[v % 7]) : String(v));
  const s = parseField(spec, text);
  if (!s) {
    if (text === "L") return spec.key === "dom" ? t("the last day of the month") : t("the last day of the week");
    if (/^\d#\d$/.test(text)) return t(ORDINALS[Number(text[2])] ?? "", { day: t(DAY_LONG[Number(text[0]) % 7]) });
    if (/^\d+W$/.test(text)) return t("the weekday nearest day {day}", { day: text.slice(0, -1) });
    return t("custom: {text}", { text });
  }
  switch (s.mode) {
    case "every":
      return t(EVERY[spec.key]);
    case "step": {
      const every = t(EVERY_N[spec.key], { step: s.step });
      return s.start !== spec.min ? t("{every} starting at {start}", { every, start: name(s.start) }) : every;
    }
    case "specific":
      return t(SPECIFIC[spec.key], { values: s.values.map(name).join(", ") });
    case "range":
      return t("{from} through {to}", { from: name(s.from), to: name(s.to) });
  }
}

export const PRESETS: { label: string; expr: string }[] = [
  { label: "Every minute", expr: "* * * * *" },
  { label: "Every 5 minutes", expr: "*/5 * * * *" },
  { label: "Every 15 minutes", expr: "*/15 * * * *" },
  { label: "Every 30 minutes", expr: "*/30 * * * *" },
  { label: "Every hour", expr: "0 * * * *" },
  { label: "Every 6 hours", expr: "0 */6 * * *" },
  { label: "Daily at midnight", expr: "0 0 * * *" },
  { label: "Daily at 2:30", expr: "30 2 * * *" },
  { label: "Weekdays at 9:00", expr: "0 9 * * 1-5" },
  { label: "Weekly, Monday 9:00", expr: "0 9 * * 1" },
  { label: "Monthly, 1st at 00:00", expr: "0 0 1 * *" },
  { label: "Quarterly", expr: "0 0 1 1,4,7,10 *" },
  { label: "Yearly, 1 Jan", expr: "0 0 1 1 *" },
  { label: "Every 10 seconds", expr: "*/10 * * * * *" },
];

/** Fallback zone list for browsers without Intl.supportedValuesOf. */
export const COMMON_ZONES = [
  "UTC",
  "Europe/London",
  "Europe/Berlin",
  "Europe/Paris",
  "Europe/Madrid",
  "Europe/Moscow",
  "Africa/Lagos",
  "Africa/Johannesburg",
  "Asia/Dubai",
  "Asia/Karachi",
  "Asia/Kolkata",
  "Asia/Dhaka",
  "Asia/Bangkok",
  "Asia/Singapore",
  "Asia/Shanghai",
  "Asia/Tokyo",
  "Australia/Sydney",
  "Pacific/Auckland",
  "America/Sao_Paulo",
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Los_Angeles",
  "America/Mexico_City",
];

export function timeZones(): string[] {
  try {
    const list = (Intl as unknown as { supportedValuesOf?: (k: string) => string[] }).supportedValuesOf?.("timeZone");
    if (list?.length) return list.includes("UTC") ? list : ["UTC", ...list];
  } catch {
    // fall through
  }
  return COMMON_ZONES;
}
