// Copied from kissthepdf-web/src/features/tools/everyday/time-core.ts by scripts/sync-from-web.mjs (source sha256 188158294239).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
/**
 * Durations, clock formatting, and date-time pattern formatting
 * (strftime and Moment-style tokens) for the time tools.
 */

/**
 * Reads a duration in any common shape and returns seconds:
 * "1:30:15", "1:30" (h:mm), "1h 30m", "2d 4h", "45m", "1.5h", "90" (minutes
 * by default, see `bareUnit`), with an optional leading + or -.
 */
export function parseDuration(raw: string, bareUnit: "s" | "m" | "h" = "m"): number | null {
  let s = raw.trim().toLowerCase();
  if (!s) return null;
  let sign = 1;
  if (s[0] === "-" || s[0] === "+") {
    if (s[0] === "-") sign = -1;
    s = s.slice(1).trim();
  }
  // Clock form: [d.]hh:mm[:ss[.fff]] or mm:ss.
  if (/^\d+(:\d+(\.\d+)?){1,2}$/.test(s)) {
    const parts = s.split(":").map(Number);
    if (parts.slice(1).some((p) => p >= 60)) return null;
    const secs = parts.length === 3 ? parts[0] * 3600 + parts[1] * 60 + parts[2] : parts[0] * 3600 + parts[1] * 60;
    return sign * secs;
  }
  if (/^\d+(\.\d+)?$/.test(s)) {
    const n = Number(s);
    return sign * n * (bareUnit === "h" ? 3600 : bareUnit === "m" ? 60 : 1);
  }
  const unit: Record<string, number> = {
    w: 604800, wk: 604800, wks: 604800, week: 604800, weeks: 604800,
    d: 86400, day: 86400, days: 86400,
    h: 3600, hr: 3600, hrs: 3600, hour: 3600, hours: 3600,
    m: 60, min: 60, mins: 60, minute: 60, minutes: 60,
    s: 1, sec: 1, secs: 1, second: 1, seconds: 1,
  };
  const re = /(\d+(?:\.\d+)?)\s*([a-z]+)/g;
  let total = 0;
  let consumed = "";
  let m: RegExpExecArray | null;
  while ((m = re.exec(s))) {
    const f = unit[m[2]];
    if (f === undefined) return null;
    total += Number(m[1]) * f;
    consumed += m[0];
  }
  if (!consumed || consumed.replace(/\s/g, "") !== s.replace(/[\s,]|and/g, "")) return null;
  return sign * total;
}

/** Seconds → "h:mm:ss" with hours allowed past 24 ("26:03:04"), or with a days part. */
export function formatHMS(totalSeconds: number, opts: { days?: boolean; ms?: boolean } = {}): string {
  const neg = totalSeconds < 0;
  const abs = Math.abs(totalSeconds);
  const whole = Math.floor(abs + 1e-9);
  const frac = Math.round((abs - whole) * 1000);
  let s = whole;
  const d = opts.days ? Math.floor(s / 86400) : 0;
  s -= d * 86400;
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const p = (n: number) => String(n).padStart(2, "0");
  let out = `${h}:${p(m)}:${p(sec)}`;
  if (opts.days && d) out = `${d}d ${p(h)}:${p(m)}:${p(sec)}`;
  if (opts.ms) out += `.${String(frac).padStart(3, "0")}`;
  return (neg && (whole || frac) ? "-" : "") + out;
}

/** Milliseconds → stopwatch display "mm:ss.cc" or "h:mm:ss.cc". */
export function formatClock(ms: number, precision: 0 | 1 | 2 | 3 = 2): string {
  const neg = ms < 0;
  const abs = Math.abs(ms);
  const totalSec = Math.floor(abs / 1000);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  const p = (n: number) => String(n).padStart(2, "0");
  const frac = precision ? "." + String(Math.floor((abs % 1000) / 10 ** (3 - precision))).padStart(precision, "0") : "";
  return `${neg ? "-" : ""}${h ? `${h}:${p(m)}` : p(m)}:${p(s)}${frac}`;
}

export type DurationParts = { days: number; hours: number; minutes: number; seconds: number };

export function splitSeconds(total: number): DurationParts {
  const s = Math.floor(Math.abs(total));
  return { days: Math.floor(s / 86400), hours: Math.floor((s % 86400) / 3600), minutes: Math.floor((s % 3600) / 60), seconds: s % 60 };
}

/** Sums a list of durations, one per line. Returns total seconds and lines that could not be read. */
export function sumDurations(text: string, bareUnit: "s" | "m" | "h" = "m"): { total: number; count: number; invalid: string[]; values: number[] } {
  let total = 0;
  const invalid: string[] = [];
  const values: number[] = [];
  for (const line of text.split(/\r?\n|;/)) {
    const t = line.trim();
    if (!t) continue;
    const v = parseDuration(t, bareUnit);
    if (v === null) invalid.push(t);
    else {
      total += v;
      values.push(v);
    }
  }
  return { total, count: values.length, invalid, values };
}

/** Everything needed to format a moment, already resolved to one time zone. */
export type DateParts = {
  year: number;
  month: number; // 1–12
  day: number;
  hour: number; // 0–23
  minute: number;
  second: number;
  ms: number;
  weekday: number; // 0 = Sunday
  /** Minutes east of UTC (IST = 330). */
  offset: number;
  /** Short zone name for %Z, e.g. "IST", "GMT+5:30". */
  zoneName: string;
  /** Unix milliseconds. */
  epochMs: number;
  /** Locale used for month/day names. */
  locale: string;
};

const pad = (n: number, w = 2) => String(Math.abs(n)).padStart(w, "0");

function names(locale: string) {
  const fmt = (opts: Intl.DateTimeFormatOptions, d: Date) => new Intl.DateTimeFormat(locale, { ...opts, timeZone: "UTC" }).format(d);
  return {
    month: (m: number, style: "long" | "short") => fmt({ month: style }, new Date(Date.UTC(2021, m - 1, 15))),
    weekday: (w: number, style: "long" | "short") => fmt({ weekday: style }, new Date(Date.UTC(2021, 0, 3 + w))), // 2021-01-03 is a Sunday
  };
}

export function offsetString(minutes: number, colon = true): string {
  const sign = minutes < 0 ? "-" : "+";
  const a = Math.abs(minutes);
  return `${sign}${pad(Math.floor(a / 60))}${colon ? ":" : ""}${pad(a % 60)}`;
}

function dayOfYear(p: DateParts): number {
  return Math.round((Date.UTC(p.year, p.month - 1, p.day) - Date.UTC(p.year, 0, 1)) / 86_400_000) + 1;
}

function isoWeekOf(p: DateParts): { year: number; week: number } {
  const t = new Date(Date.UTC(p.year, p.month - 1, p.day));
  const wd = (t.getUTCDay() + 6) % 7;
  t.setUTCDate(t.getUTCDate() - wd + 3);
  const y = t.getUTCFullYear();
  return { year: y, week: Math.floor((t.getTime() - Date.UTC(y, 0, 1)) / 604_800_000) + 1 };
}

/** C / Python / PHP-style strftime. Unknown directives are left as typed. */
export function strftime(p: DateParts, pattern: string): string {
  const n = names(p.locale);
  const h12 = p.hour % 12 || 12;
  const map: Record<string, () => string> = {
    Y: () => String(p.year),
    C: () => pad(Math.floor(p.year / 100)),
    y: () => pad(p.year % 100),
    m: () => pad(p.month),
    d: () => pad(p.day),
    e: () => String(p.day).padStart(2, " "),
    H: () => pad(p.hour),
    k: () => String(p.hour).padStart(2, " "),
    I: () => pad(h12),
    l: () => String(h12).padStart(2, " "),
    M: () => pad(p.minute),
    S: () => pad(p.second),
    L: () => pad(p.ms, 3),
    f: () => pad(p.ms * 1000, 6),
    p: () => (p.hour < 12 ? "AM" : "PM"),
    P: () => (p.hour < 12 ? "am" : "pm"),
    A: () => n.weekday(p.weekday, "long"),
    a: () => n.weekday(p.weekday, "short"),
    B: () => n.month(p.month, "long"),
    b: () => n.month(p.month, "short"),
    h: () => n.month(p.month, "short"),
    j: () => pad(dayOfYear(p), 3),
    u: () => String(p.weekday || 7),
    w: () => String(p.weekday),
    V: () => pad(isoWeekOf(p).week),
    G: () => String(isoWeekOf(p).year),
    U: () => pad(Math.floor((dayOfYear(p) + 6 - p.weekday) / 7)),
    W: () => pad(Math.floor((dayOfYear(p) + 6 - ((p.weekday + 6) % 7)) / 7)),
    z: () => offsetString(p.offset, false),
    Z: () => p.zoneName,
    s: () => String(Math.floor(p.epochMs / 1000)),
    F: () => `${p.year}-${pad(p.month)}-${pad(p.day)}`,
    T: () => `${pad(p.hour)}:${pad(p.minute)}:${pad(p.second)}`,
    R: () => `${pad(p.hour)}:${pad(p.minute)}`,
    D: () => `${pad(p.month)}/${pad(p.day)}/${pad(p.year % 100)}`,
    r: () => `${pad(h12)}:${pad(p.minute)}:${pad(p.second)} ${p.hour < 12 ? "AM" : "PM"}`,
    c: () => `${n.weekday(p.weekday, "short")} ${n.month(p.month, "short")} ${String(p.day).padStart(2, " ")} ${pad(p.hour)}:${pad(p.minute)}:${pad(p.second)} ${p.year}`,
    x: () => `${pad(p.month)}/${pad(p.day)}/${pad(p.year % 100)}`,
    X: () => `${pad(p.hour)}:${pad(p.minute)}:${pad(p.second)}`,
    n: () => "\n",
    t: () => "\t",
    "%": () => "%",
  };
  return pattern.replace(/%(-?)([a-zA-Z%])/g, (all, noPad: string, k: string) => {
    const f = map[k];
    if (!f) return all;
    const v = f();
    return noPad ? v.replace(/^[0 ]+(?=.)/, "") : v;
  });
}

/**
 * Moment / Day.js-style tokens: YYYY YY MMMM MMM MM M DD D Do dddd ddd d
 * HH H hh h mm m ss s SSS A a Z ZZ X x Q DDDD W. Text in [brackets] is literal.
 */
export function formatTokens(p: DateParts, pattern: string): string {
  const n = names(p.locale);
  const h12 = p.hour % 12 || 12;
  const ord = (x: number) => {
    const s = x % 100;
    return `${x}${s >= 11 && s <= 13 ? "th" : (["th", "st", "nd", "rd"][x % 10] ?? "th")}`;
  };
  const t: Record<string, () => string> = {
    YYYY: () => String(p.year),
    YY: () => pad(p.year % 100),
    Q: () => String(Math.ceil(p.month / 3)),
    MMMM: () => n.month(p.month, "long"),
    MMM: () => n.month(p.month, "short"),
    MM: () => pad(p.month),
    M: () => String(p.month),
    DDDD: () => pad(dayOfYear(p), 3),
    DD: () => pad(p.day),
    Do: () => ord(p.day),
    D: () => String(p.day),
    dddd: () => n.weekday(p.weekday, "long"),
    ddd: () => n.weekday(p.weekday, "short"),
    d: () => String(p.weekday),
    HH: () => pad(p.hour),
    H: () => String(p.hour),
    hh: () => pad(h12),
    h: () => String(h12),
    mm: () => pad(p.minute),
    m: () => String(p.minute),
    ss: () => pad(p.second),
    s: () => String(p.second),
    SSS: () => pad(p.ms, 3),
    A: () => (p.hour < 12 ? "AM" : "PM"),
    a: () => (p.hour < 12 ? "am" : "pm"),
    ZZ: () => offsetString(p.offset, false),
    Z: () => offsetString(p.offset),
    X: () => String(Math.floor(p.epochMs / 1000)),
    x: () => String(p.epochMs),
    W: () => String(isoWeekOf(p).week),
  };
  return pattern.replace(/\[([^\]]*)\]|YYYY|YY|Q|MMMM|MMM|MM|M|DDDD|DD|Do|D|dddd|ddd|d|HH|H|hh|h|mm|m|ss|s|SSS|A|a|ZZ|Z|X|x|W/g, (tok, literal?: string) =>
    literal !== undefined ? literal : t[tok]()
  );
}

/** ISO 8601 with offset: 2026-12-02T14:30:00+05:30 (Z for UTC). */
export function iso8601(p: DateParts, withMs = false): string {
  const base = `${p.year}-${pad(p.month)}-${pad(p.day)}T${pad(p.hour)}:${pad(p.minute)}:${pad(p.second)}${withMs ? `.${pad(p.ms, 3)}` : ""}`;
  return base + (p.offset === 0 ? "Z" : offsetString(p.offset));
}

/** RFC 2822 / RFC 5322 (email headers): Wed, 02 Dec 2026 14:30:00 +0530. Always English names. */
export function rfc2822(p: DateParts): string {
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${days[p.weekday]}, ${pad(p.day)} ${months[p.month - 1]} ${p.year} ${pad(p.hour)}:${pad(p.minute)}:${pad(p.second)} ${offsetString(p.offset, false)}`;
}

/** DateParts for a Unix time in UTC (used by tests and as a fallback). */
export function utcParts(epochMs: number, locale = "en-US"): DateParts {
  const d = new Date(epochMs);
  return {
    year: d.getUTCFullYear(),
    month: d.getUTCMonth() + 1,
    day: d.getUTCDate(),
    hour: d.getUTCHours(),
    minute: d.getUTCMinutes(),
    second: d.getUTCSeconds(),
    ms: d.getUTCMilliseconds(),
    weekday: d.getUTCDay(),
    offset: 0,
    zoneName: "UTC",
    epochMs,
    locale,
  };
}

export type RelUnit = "year" | "month" | "week" | "day" | "hour" | "minute" | "second";

/**
 * Picks the natural unit for a difference (in ms; negative = past), using
 * calendar-ish thresholds: under 45 s → seconds, under 45 min → minutes, under
 * 22 h → hours, under 7 days → days, under 4 weeks → weeks, under 11 months →
 * months, otherwise years.
 */
export function bestRelativeUnit(diffMs: number): { value: number; unit: RelUnit } {
  const a = Math.abs(diffMs) / 1000;
  const sign = diffMs < 0 ? -1 : 1;
  const r = (x: number) => sign * Math.round(x);
  if (a < 45) return { value: r(a), unit: "second" };
  if (a < 45 * 60) return { value: r(a / 60), unit: "minute" };
  if (a < 22 * 3600) return { value: r(a / 3600), unit: "hour" };
  if (a < 7 * 86400) return { value: r(a / 86400), unit: "day" };
  if (a < 28 * 86400) return { value: r(a / 604800), unit: "week" };
  if (a < 330 * 86400) return { value: r(Math.max(1, a / (30.436875 * 86400))), unit: "month" };
  return { value: r(Math.max(1, a / (365.2425 * 86400))), unit: "year" };
}

const UNIT_SECONDS: Record<RelUnit, number> = { year: 31_556_952, month: 2_629_746, week: 604_800, day: 86_400, hour: 3_600, minute: 60, second: 1 };

/** The difference expressed in one fixed unit (rounded toward zero, rounded to 2 decimals for display). */
export function inUnit(diffMs: number, unit: RelUnit): number {
  return Math.round((diffMs / 1000 / UNIT_SECONDS[unit]) * 100) / 100;
}
