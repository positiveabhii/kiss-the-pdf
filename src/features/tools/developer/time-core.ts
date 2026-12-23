/** Unix timestamp ⇄ date conversions in any IANA time zone. Pure; uses Intl only. */
import { msg } from "@/i18n/msg";

export type EpochUnit = "auto" | "s" | "ms" | "us" | "ns";

export const UNIT_LABEL: Record<Exclude<EpochUnit, "auto">, string> = { s: "seconds", ms: "milliseconds", us: "microseconds", ns: "nanoseconds" };

/** Picks a unit from the number of integer digits (a 10-digit number is seconds until the year 2286). */
export function guessUnit(intDigits: number): Exclude<EpochUnit, "auto"> {
  if (intDigits <= 11) return "s";
  if (intDigits <= 14) return "ms";
  if (intDigits <= 17) return "us";
  return "ns";
}

/** `detected` is the English text; `parts` are its translatable pieces (first one, then any qualifiers). */
export type Parsed = { ms: number; detected: string; parts: string[] };

const UNIT_SOURCE: Record<Exclude<EpochUnit, "auto">, string> = {
  s: msg("Unix time in seconds"),
  ms: msg("Unix time in milliseconds"),
  us: msg("Unix time in microseconds"),
  ns: msg("Unix time in nanoseconds"),
};

const MAX_MS = 8.64e15; // ECMAScript Date range: ±100,000,000 days

/** Parses an epoch number (any unit) or a date string (ISO 8601, RFC 2822, "now"). */
export function parseTime(input: string, unit: EpochUnit = "auto"): Parsed {
  const s = input.trim();
  if (!s) throw new Error(msg("Enter a Unix timestamp or a date."));
  if (/^now$/i.test(s)) return { ms: Date.now(), detected: "Current time", parts: [msg("Current time")] };
  const numeric = s.replace(/[_,\s]/g, "");
  if (/^[-+]?\d+(\.\d+)?$/.test(numeric)) {
    const neg = numeric.startsWith("-");
    const intDigits = numeric.replace(/^[-+]/, "").split(".")[0].replace(/^0+(?=\d)/, "").length;
    const u = unit === "auto" ? guessUnit(intDigits) : unit;
    const n = Number(numeric);
    const ms = u === "s" ? n * 1000 : u === "ms" ? n : u === "us" ? n / 1000 : n / 1e6;
    if (!Number.isFinite(ms) || Math.abs(ms) > MAX_MS) throw new Error(msg("That timestamp is outside the range a date can represent (about ±275,000 years)."));
    return {
      ms: u === "s" || u === "ms" ? ms : Math.trunc(ms * 1000) / 1000,
      detected: `Unix time in ${UNIT_LABEL[u]}${unit === "auto" ? " (detected from length)" : ""}${neg ? ", before 1970" : ""}`,
      parts: [UNIT_SOURCE[u], ...(unit === "auto" ? [msg("detected from length")] : []), ...(neg ? [msg("before 1970")] : [])],
    };
  }
  // Date strings. Date.parse handles ISO 8601 and RFC 2822 reliably in every engine.
  const iso = /^\d{4}-\d{2}-\d{2}([T ]\d{2}:\d{2}(:\d{2}(\.\d+)?)?)?(Z|[+-]\d{2}:?\d{2})?$/i.test(s);
  const ms = Date.parse(iso ? s.replace(" ", "T") : s);
  if (Number.isNaN(ms)) throw new Error(msg('Not recognised. Use a Unix timestamp (1700000000), ISO 8601 (2024-05-01T12:00:00Z) or RFC 2822 (Wed, 01 May 2024 12:00:00 GMT).'));
  const hasZone = /(Z|[+-]\d{2}:?\d{2}|GMT|UTC|[ECMP][SD]T)\s*$/i.test(s);
  const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(s);
  const detected = dateOnly ? msg("ISO date (read as midnight UTC)") : hasZone ? msg("Date string with time zone") : msg("Date string without a zone (read in your local time zone)");
  return { ms, detected, parts: [detected] };
}

/** Offset of `zone` from UTC at instant `ms`, in minutes (e.g. +330 for India). */
export function zoneOffset(ms: number, zone: string): number {
  const dtf = new Intl.DateTimeFormat("en-US", { timeZone: zone, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", era: "short" });
  const p: Record<string, string> = {};
  for (const x of dtf.formatToParts(new Date(ms))) p[x.type] = x.value;
  let year = Number(p.year);
  if (p.era === "BC" || p.era === "B") year = 1 - year;
  const asUtc = Date.UTC(year, Number(p.month) - 1, Number(p.day), Number(p.hour), Number(p.minute), Number(p.second));
  const whole = Math.floor(ms / 1000) * 1000;
  return Math.round((asUtc - whole) / 60000);
}

export function formatOffset(min: number, colon = true): string {
  const sign = min < 0 ? "-" : "+";
  const a = Math.abs(min);
  const h = String(Math.floor(a / 60)).padStart(2, "0");
  const m = String(a % 60).padStart(2, "0");
  return `${sign}${h}${colon ? ":" : ""}${m}`;
}

const pad = (n: number, w = 2) => String(Math.abs(n)).padStart(w, "0");
const yyyy = (y: number) => (y < 0 ? "-" + pad(-y, 6) : y > 9999 ? "+" + pad(y, 6) : pad(y, 4));

/** Wall-clock fields of instant `ms` in `zone`. */
export function wallClock(ms: number, zone: string) {
  const off = zoneOffset(ms, zone);
  const d = new Date(ms + off * 60000);
  return { y: d.getUTCFullYear(), mo: d.getUTCMonth() + 1, d: d.getUTCDate(), h: d.getUTCHours(), mi: d.getUTCMinutes(), s: d.getUTCSeconds(), msec: d.getUTCMilliseconds(), dow: d.getUTCDay(), off };
}

/** ISO 8601 / RFC 3339 with the zone's offset, e.g. 2024-05-01T17:30:00.000+05:30. */
export function isoInZone(ms: number, zone: string, withMs = true): string {
  const w = wallClock(ms, zone);
  const frac = withMs ? `.${pad(w.msec, 3)}` : "";
  return `${yyyy(w.y)}-${pad(w.mo)}-${pad(w.d)}T${pad(w.h)}:${pad(w.mi)}:${pad(w.s)}${frac}${w.off === 0 && zone === "UTC" ? "Z" : formatOffset(w.off)}`;
}

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** RFC 2822 / RFC 5322 date, e.g. "Wed, 01 May 2024 17:30:00 +0530". */
export function rfc2822(ms: number, zone: string): string {
  const w = wallClock(ms, zone);
  return `${DAYS[w.dow]}, ${pad(w.d)} ${MONTHS[w.mo - 1]} ${w.y} ${pad(w.h)}:${pad(w.mi)}:${pad(w.s)} ${formatOffset(w.off, false)}`;
}

/** ISO week number and week-year (weeks start Monday; week 1 holds the first Thursday). */
export function isoWeek(y: number, m: number, d: number): { week: number; year: number } {
  const date = new Date(Date.UTC(y, m - 1, d));
  const day = date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate() + 4 - day);
  const yearStart = Date.UTC(date.getUTCFullYear(), 0, 1);
  return { week: Math.ceil(((date.getTime() - yearStart) / 86400000 + 1) / 7), year: date.getUTCFullYear() };
}

export function dayOfYear(y: number, m: number, d: number): number {
  return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(y, 0, 1)) / 86400000) + 1;
}

export const isLeap = (y: number) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;

/**
 * UTC instant for a wall-clock time in `zone`. For a time skipped by a DST jump
 * the result is shifted forward (like most libraries); for a repeated hour the
 * earlier instant is returned. `gap`/`ambiguous` flag those cases.
 */
export function zonedToUtc(y: number, mo: number, d: number, h: number, mi: number, s: number, zone: string): { ms: number; gap: boolean; ambiguous: boolean } {
  const naive = Date.UTC(y, mo - 1, d, h, mi, s);
  const before = zoneOffset(naive - 43200000, zone);
  const after = zoneOffset(naive + 43200000, zone);
  const matches = (ms: number) => {
    const w = wallClock(ms, zone);
    return w.h === h && w.mi === mi && w.d === d;
  };
  const candidates = [...new Set([naive - before * 60000, naive - after * 60000])].filter(matches).sort((p, q) => p - q);
  if (!candidates.length) return { ms: naive - before * 60000, gap: true, ambiguous: false };
  return { ms: candidates[0], gap: false, ambiguous: candidates.length > 1 };
}

/** Zone list for selects: the browser's IANA list, with UTC first. */
export function timeZones(): string[] {
  const intl = Intl as unknown as { supportedValuesOf?: (k: string) => string[] };
  const list = intl.supportedValuesOf ? intl.supportedValuesOf("timeZone") : ["Asia/Kolkata", "America/New_York", "Europe/London"];
  return ["UTC", ...list.filter((z) => z !== "UTC")];
}

/** Human date in a zone, e.g. "Wednesday, 1 May 2024 at 17:30:00 IST". */
export function humanInZone(ms: number, zone: string, locale?: string): string {
  return new Intl.DateTimeFormat(locale, { timeZone: zone, dateStyle: "full", timeStyle: "long" }).format(new Date(ms));
}
