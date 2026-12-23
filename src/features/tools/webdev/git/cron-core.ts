import { CronExpressionParser } from "cron-parser";
import cronstrue from "cronstrue";
import { UiError } from "../ui-error";
import { msg } from "@/i18n/msg";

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
export const MONTH_LONG = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const DAY_LONG = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export const FIELDS: Record<FieldKey, FieldSpec> = {
  second: { key: "second", label: "Second", min: 0, max: 59, unit: "second" },
  minute: { key: "minute", label: "Minute", min: 0, max: 59, unit: "minute" },
  hour: { key: "hour", label: "Hour", min: 0, max: 23, unit: "hour" },
  dom: { key: "dom", label: "Day of month", min: 1, max: 31, unit: "day" },
  month: { key: "month", label: "Month", min: 1, max: 12, names: MONTH_NAMES, unit: "month" },
  dow: { key: "dow", label: "Day of week", min: 0, max: 6, names: DAY_NAMES, unit: "day of the week" },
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
  throw new Error(`This has ${parts.length} field${parts.length === 1 ? "" : "s"}. A cron expression needs 5 (minute hour day-of-month month day-of-week), or 6 with seconds first.`);
}

const TOKEN = /^(\*|\?|[A-Za-z0-9]+(?:-[A-Za-z0-9]+)?(?:\/\d+)?|\*\/\d+|L-\d+|[0-7]#[1-5])$/;

/** Checks every field's values and range, with the field named in the message. */
function validateField(spec: FieldSpec, text: string): string | null {
  for (const piece of text.split(",")) {
    if (!piece) return `${spec.label}: empty value between commas.`;
    if (!TOKEN.test(piece)) return `${spec.label}: "${piece}" is not valid cron syntax.`;
    if (/^(?:L|L-\d+|LW|\d+W|\d?L|[0-7]#[1-5])$/.test(piece)) {
      if (spec.key !== "dom" && spec.key !== "dow") return `${spec.label}: L, W and # are only allowed in the day fields.`;
      continue;
    }
    const [rangePart, step] = piece.split("/");
    if (step !== undefined && Number(step) < 1) return `${spec.label}: the step after "/" must be at least 1.`;
    if (rangePart === "*" || rangePart === "?") continue;
    const ends = rangePart.split("-");
    for (const e of ends) {
      if (valueOf(spec, e) === null) {
        const named = spec.names ? ` or ${spec.names[0]}–${spec.names[spec.names.length - 1]}` : "";
        const max = spec.key === "dow" ? 7 : spec.max;
        return `${spec.label}: "${e}" is out of range. Use ${spec.min}–${max}${named}.`;
      }
    }
    if (ends.length === 2 && (valueOf(spec, ends[0]) ?? 0) > (valueOf(spec, ends[1]) ?? 0) && !(spec.key === "dow" && ends[1] === "7")) {
      return `${spec.label}: the range ${rangePart} goes backwards. Write the smaller value first.`;
    }
  }
  return null;
}

/** Returns null when valid, otherwise a message saying what to fix. */
export function validate(expr: string): string | null {
  let split: ReturnType<typeof splitExpression>;
  try {
    split = splitExpression(expr);
  } catch (e) {
    return (e as Error).message;
  }
  for (let i = 0; i < split.keys.length; i++) {
    const err = validateField(FIELDS[split.keys[i]], split.parts[i]);
    if (err) return err;
  }
  try {
    CronExpressionParser.parse(split.parts.join(" "), { currentDate: new Date(Date.UTC(2026, 0, 1)) });
  } catch (e) {
    return `Invalid expression: ${(e as Error).message}`;
  }
  return null;
}

export function describe(expr: string, use24 = false): string {
  const t = expr.trim();
  if (t.toLowerCase() === "@reboot") return "Once, when the system (cron daemon) starts.";
  try {
    const { parts } = splitExpression(t);
    return cronstrue.toString(parts.join(" "), { use24HourTimeFormat: use24, verbose: false });
  } catch (e) {
    return String((e as Error).message ?? e);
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
export function relative(d: Date, now: Date): string {
  let s = Math.round((d.getTime() - now.getTime()) / 1000);
  if (s < 60) return `in ${Math.max(s, 0)}s`;
  const days = Math.floor(s / 86400);
  s -= days * 86400;
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  if (days) return `in ${days}d ${h}h`;
  if (h) return `in ${h}h ${m}m`;
  return `in ${m}m`;
}

/** What one field means, in words, for the breakdown table. */
export function describeField(spec: FieldSpec, text: string): string {
  const name = (v: number) => (spec.key === "month" ? MONTH_LONG[v - 1] : spec.key === "dow" ? DAY_LONG[v % 7] : String(v));
  const s = parseField(spec, text);
  if (!s) {
    if (text === "L") return spec.key === "dom" ? "the last day of the month" : "the last day of the week";
    if (/^\d#\d$/.test(text)) return `the ${["", "first", "second", "third", "fourth", "fifth"][Number(text[2])]} ${DAY_LONG[Number(text[0]) % 7]} of the month`;
    if (/^\d+W$/.test(text)) return `the weekday nearest day ${text.slice(0, -1)}`;
    return `custom: ${text}`;
  }
  switch (s.mode) {
    case "every":
      return `every ${spec.unit}`;
    case "step":
      return `every ${s.step} ${spec.unit}s${s.start !== spec.min ? ` starting at ${name(s.start)}` : ""}`;
    case "specific": {
      const lead = { second: "at second", minute: "at minute", hour: "at hour", dom: "on day", month: "in", dow: "on" }[spec.key];
      return `${lead} ${s.values.map(name).join(", ")}`;
    }
    case "range":
      return `${name(s.from)} through ${name(s.to)}`;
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
