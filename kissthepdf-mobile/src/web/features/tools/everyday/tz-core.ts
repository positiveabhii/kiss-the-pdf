// Copied from kissthepdf-web/src/features/tools/everyday/tz-core.ts by scripts/sync-from-web.mjs (source sha256 2c8f02ed152d).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
/**
 * Time-zone maths on top of Intl (the browser's own IANA tz database), so
 * daylight-saving rules are always the browser's current ones.
 */

import type { DateParts } from "./time-core";

const fmtCache = new Map<string, Intl.DateTimeFormat>();
function partsFormatter(zone: string): Intl.DateTimeFormat {
  let f = fmtCache.get(zone);
  if (!f) {
    f = new Intl.DateTimeFormat("en-US", {
      timeZone: zone,
      hourCycle: "h23",
      year: "numeric",
      month: "numeric",
      day: "numeric",
      hour: "numeric",
      minute: "numeric",
      second: "numeric",
      weekday: "short",
      era: "short",
    });
    fmtCache.set(zone, f);
  }
  return f;
}

const WD: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

/** Wall-clock fields of a Unix time in `zone`. */
export function wallTime(epochMs: number, zone: string) {
  const out: Record<string, string> = {};
  for (const p of partsFormatter(zone).formatToParts(new Date(epochMs))) out[p.type] = p.value;
  let year = Number(out.year);
  if (out.era === "BC" || out.era === "B") year = 1 - year;
  return {
    year,
    month: Number(out.month),
    day: Number(out.day),
    hour: Number(out.hour) % 24,
    minute: Number(out.minute),
    second: Number(out.second),
    weekday: WD[out.weekday] ?? 0,
  };
}

/** Offset of `zone` from UTC at that instant, in minutes (IST = 330, New York in winter = -300). */
export function zoneOffset(epochMs: number, zone: string): number {
  const w = wallTime(epochMs, zone);
  const t = new Date(0);
  t.setUTCFullYear(w.year, w.month - 1, w.day);
  t.setUTCHours(w.hour, w.minute, w.second, 0);
  return Math.round((t.getTime() - Math.floor(epochMs / 1000) * 1000) / 60000);
}

export type ZonedResolution = {
  epochMs: number;
  /** The wall time does not exist (clocks jumped forward); epochMs is shifted past the gap. */
  gap: boolean;
  /** The wall time happens twice (clocks went back); epochMs is the first (earlier) one. */
  ambiguous: boolean;
};

/** The Unix time at which the wall clock in `zone` shows the given date and time. */
export function zonedToEpoch(y: number, mo: number, d: number, h: number, mi: number, zone: string, s = 0): ZonedResolution {
  const t = new Date(0);
  t.setUTCFullYear(y, mo - 1, d);
  t.setUTCHours(h, mi, s, 0);
  const naive = t.getTime();
  // Try the offsets in force a day either side; one or two of them will round-trip.
  const offsets = new Set([zoneOffset(naive - 86_400_000, zone), zoneOffset(naive, zone), zoneOffset(naive + 86_400_000, zone)]);
  const hits: number[] = [];
  for (const off of offsets) {
    const cand = naive - off * 60000;
    if (zoneOffset(cand, zone) === off) hits.push(cand);
  }
  if (hits.length) {
    hits.sort((a, b) => a - b);
    return { epochMs: hits[0], gap: false, ambiguous: new Set(hits).size > 1 };
  }
  // In a spring-forward gap: use the offset before the jump, which lands just after it.
  const before = zoneOffset(naive - 86_400_000, zone);
  return { epochMs: naive - before * 60000, gap: true, ambiguous: false };
}

/** Short zone label such as "IST", "PST", "CET", or "GMT+5:30". */
export function zoneAbbr(epochMs: number, zone: string, locale = "en-US"): string {
  try {
    const p = new Intl.DateTimeFormat(locale, { timeZone: zone, timeZoneName: "short" }).formatToParts(new Date(epochMs));
    return p.find((x) => x.type === "timeZoneName")?.value ?? zone;
  } catch {
    return zone;
  }
}

/** "IST · UTC+5:30" when the zone has a real abbreviation, otherwise just "UTC+5:30". */
export function zoneTag(epochMs: number, zone: string): string {
  const abbr = zoneAbbr(epochMs, zone);
  const off = offsetLabel(zoneOffset(epochMs, zone));
  return /^(GMT|UTC)([+\-\u2212]|$)/.test(abbr) && abbr !== "GMT" ? off : `${abbr} · ${off}`;
}

/** The best-known city name for a zone ("Asia/Kolkata" → "New Delhi"). */
export function zoneLabel(zone: string): string {
  return CITIES.find((c) => c.zone === zone)?.city ?? zoneCity(zone);
}

/** Long zone name such as "India Standard Time" or "Central European Summer Time". */
export function zoneLongName(epochMs: number, zone: string, locale = "en-US"): string {
  try {
    const p = new Intl.DateTimeFormat(locale, { timeZone: zone, timeZoneName: "long" }).formatToParts(new Date(epochMs));
    return p.find((x) => x.type === "timeZoneName")?.value ?? zone;
  } catch {
    return zone;
  }
}

export function isValidZone(zone: string): boolean {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: zone });
    return true;
  } catch {
    return false;
  }
}

/** DateParts (for the pattern formatters) of an instant in a zone. */
export function zonedParts(epochMs: number, zone: string, locale = "en-US"): DateParts {
  const w = wallTime(epochMs, zone);
  const off = zoneOffset(epochMs, zone);
  return { ...w, ms: ((epochMs % 1000) + 1000) % 1000, offset: off, zoneName: zoneAbbr(epochMs, zone), epochMs, locale };
}

/** Legacy ICU names some browsers still report, mapped to the names people know. */
const PREFERRED: Record<string, string> = {
  "Asia/Calcutta": "Asia/Kolkata",
  "Asia/Katmandu": "Asia/Kathmandu",
  "Asia/Saigon": "Asia/Ho_Chi_Minh",
  "Asia/Rangoon": "Asia/Yangon",
  "Europe/Kiev": "Europe/Kyiv",
  "America/Buenos_Aires": "America/Argentina/Buenos_Aires",
  "Atlantic/Faeroe": "Atlantic/Faroe",
  "Pacific/Truk": "Pacific/Chuuk",
  "Pacific/Ponape": "Pacific/Pohnpei",
  "America/Godthab": "America/Nuuk",
  "Pacific/Enderbury": "Pacific/Kanton",
  "Etc/UTC": "UTC",
  "Etc/GMT": "UTC",
};

export function preferredZoneName(zone: string): string {
  return PREFERRED[zone] ?? zone;
}

/** Every IANA zone the browser knows (preferred spellings), plus UTC. */
export function allZones(): string[] {
  let list: string[] = [];
  try {
    list = (Intl as unknown as { supportedValuesOf?: (k: string) => string[] }).supportedValuesOf?.("timeZone") ?? [];
  } catch {
    list = [];
  }
  const set = new Set<string>(["UTC"]);
  for (const z of list.length ? list : CITIES.map((c) => c.zone)) set.add(preferredZoneName(z));
  return [...set].filter(isValidZone).sort();
}

/** The visitor's own zone. */
export function localZone(): string {
  try {
    return preferredZoneName(Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC");
  } catch {
    return "UTC";
  }
}

/** "America/Argentina/Buenos_Aires" → "Buenos Aires". */
export function zoneCity(zone: string): string {
  if (zone === "UTC") return "UTC";
  return (zone.split("/").pop() ?? zone).replace(/_/g, " ");
}

/** Cities people search for, with the zone they use and a country for disambiguation. */
export const CITIES: { city: string; country: string; zone: string; aka?: string[] }[] = [
  { city: "New Delhi", country: "India", zone: "Asia/Kolkata", aka: ["delhi", "mumbai", "bombay", "bangalore", "bengaluru", "chennai", "kolkata", "calcutta", "hyderabad", "pune", "ahmedabad", "jaipur", "india", "ist"] },
  { city: "New York", country: "United States", zone: "America/New_York", aka: ["nyc", "boston", "washington", "miami", "atlanta", "philadelphia", "eastern", "est", "edt", "et"] },
  { city: "Chicago", country: "United States", zone: "America/Chicago", aka: ["dallas", "houston", "austin", "central", "cst", "cdt", "ct"] },
  { city: "Denver", country: "United States", zone: "America/Denver", aka: ["salt lake city", "mountain", "mst", "mdt"] },
  { city: "Phoenix", country: "United States", zone: "America/Phoenix", aka: ["arizona"] },
  { city: "Los Angeles", country: "United States", zone: "America/Los_Angeles", aka: ["la", "san francisco", "sf", "seattle", "san jose", "silicon valley", "pacific", "pst", "pdt", "pt", "las vegas"] },
  { city: "Anchorage", country: "United States", zone: "America/Anchorage", aka: ["alaska", "akst"] },
  { city: "Honolulu", country: "United States", zone: "Pacific/Honolulu", aka: ["hawaii", "hst"] },
  { city: "Toronto", country: "Canada", zone: "America/Toronto", aka: ["ottawa", "montreal"] },
  { city: "Vancouver", country: "Canada", zone: "America/Vancouver" },
  { city: "Mexico City", country: "Mexico", zone: "America/Mexico_City" },
  { city: "São Paulo", country: "Brazil", zone: "America/Sao_Paulo", aka: ["sao paulo", "rio de janeiro", "brasilia", "brazil"] },
  { city: "Buenos Aires", country: "Argentina", zone: "America/Argentina/Buenos_Aires", aka: ["argentina"] },
  { city: "Bogotá", country: "Colombia", zone: "America/Bogota", aka: ["bogota", "colombia"] },
  { city: "Lima", country: "Peru", zone: "America/Lima" },
  { city: "London", country: "United Kingdom", zone: "Europe/London", aka: ["uk", "england", "manchester", "edinburgh", "gmt", "bst"] },
  { city: "Dublin", country: "Ireland", zone: "Europe/Dublin" },
  { city: "Lisbon", country: "Portugal", zone: "Europe/Lisbon" },
  { city: "Paris", country: "France", zone: "Europe/Paris", aka: ["france", "cet", "cest"] },
  { city: "Berlin", country: "Germany", zone: "Europe/Berlin", aka: ["germany", "munich", "frankfurt", "hamburg"] },
  { city: "Amsterdam", country: "Netherlands", zone: "Europe/Amsterdam" },
  { city: "Madrid", country: "Spain", zone: "Europe/Madrid", aka: ["barcelona", "spain"] },
  { city: "Rome", country: "Italy", zone: "Europe/Rome", aka: ["milan", "italy"] },
  { city: "Zurich", country: "Switzerland", zone: "Europe/Zurich", aka: ["geneva"] },
  { city: "Stockholm", country: "Sweden", zone: "Europe/Stockholm" },
  { city: "Warsaw", country: "Poland", zone: "Europe/Warsaw" },
  { city: "Athens", country: "Greece", zone: "Europe/Athens", aka: ["eet"] },
  { city: "Kyiv", country: "Ukraine", zone: "Europe/Kyiv", aka: ["kiev"] },
  { city: "Istanbul", country: "Türkiye", zone: "Europe/Istanbul", aka: ["turkey", "ankara"] },
  { city: "Moscow", country: "Russia", zone: "Europe/Moscow", aka: ["msk"] },
  { city: "Cairo", country: "Egypt", zone: "Africa/Cairo" },
  { city: "Lagos", country: "Nigeria", zone: "Africa/Lagos", aka: ["nigeria", "abuja", "wat"] },
  { city: "Nairobi", country: "Kenya", zone: "Africa/Nairobi", aka: ["kenya", "eat"] },
  { city: "Johannesburg", country: "South Africa", zone: "Africa/Johannesburg", aka: ["cape town", "south africa", "sast"] },
  { city: "Dubai", country: "United Arab Emirates", zone: "Asia/Dubai", aka: ["abu dhabi", "uae", "gst"] },
  { city: "Riyadh", country: "Saudi Arabia", zone: "Asia/Riyadh", aka: ["jeddah", "saudi"] },
  { city: "Doha", country: "Qatar", zone: "Asia/Qatar" },
  { city: "Tehran", country: "Iran", zone: "Asia/Tehran" },
  { city: "Karachi", country: "Pakistan", zone: "Asia/Karachi", aka: ["lahore", "islamabad", "pakistan", "pkt"] },
  { city: "Kathmandu", country: "Nepal", zone: "Asia/Kathmandu", aka: ["nepal"] },
  { city: "Dhaka", country: "Bangladesh", zone: "Asia/Dhaka", aka: ["bangladesh"] },
  { city: "Colombo", country: "Sri Lanka", zone: "Asia/Colombo", aka: ["sri lanka"] },
  { city: "Bangkok", country: "Thailand", zone: "Asia/Bangkok" },
  { city: "Jakarta", country: "Indonesia", zone: "Asia/Jakarta" },
  { city: "Ho Chi Minh City", country: "Vietnam", zone: "Asia/Ho_Chi_Minh", aka: ["saigon", "hanoi", "vietnam"] },
  { city: "Singapore", country: "Singapore", zone: "Asia/Singapore", aka: ["sgt"] },
  { city: "Kuala Lumpur", country: "Malaysia", zone: "Asia/Kuala_Lumpur", aka: ["malaysia"] },
  { city: "Manila", country: "Philippines", zone: "Asia/Manila", aka: ["philippines"] },
  { city: "Hong Kong", country: "China", zone: "Asia/Hong_Kong", aka: ["hkt"] },
  { city: "Shanghai", country: "China", zone: "Asia/Shanghai", aka: ["beijing", "shenzhen", "china"] },
  { city: "Taipei", country: "Taiwan", zone: "Asia/Taipei" },
  { city: "Seoul", country: "South Korea", zone: "Asia/Seoul", aka: ["korea", "kst"] },
  { city: "Tokyo", country: "Japan", zone: "Asia/Tokyo", aka: ["osaka", "japan", "jst"] },
  { city: "Perth", country: "Australia", zone: "Australia/Perth", aka: ["awst"] },
  { city: "Adelaide", country: "Australia", zone: "Australia/Adelaide", aka: ["acst"] },
  { city: "Brisbane", country: "Australia", zone: "Australia/Brisbane" },
  { city: "Sydney", country: "Australia", zone: "Australia/Sydney", aka: ["melbourne", "canberra", "australia", "aest", "aedt"] },
  { city: "Auckland", country: "New Zealand", zone: "Pacific/Auckland", aka: ["wellington", "new zealand", "nzst", "nzdt"] },
  { city: "UTC", country: "Coordinated Universal Time", zone: "UTC", aka: ["gmt", "zulu", "z", "utc"] },
];

export type ZoneOption = { zone: string; label: string; detail: string };

/** Search by city, country, alias/abbreviation or IANA name. Cities rank first. */
export function searchZones(query: string, zones: string[], limit = 30): ZoneOption[] {
  const q = query.trim().toLowerCase().replace(/[_/]/g, " ");
  const out: ZoneOption[] = [];
  const seen = new Set<string>();
  const push = (o: ZoneOption) => {
    const key = `${o.zone}|${o.label}`;
    if (!seen.has(key)) {
      seen.add(key);
      out.push(o);
    }
  };
  for (const c of CITIES) {
    const hay = [c.city, c.country, ...(c.aka ?? [])].map((s) => s.toLowerCase());
    if (!q || hay.some((h) => h.startsWith(q) || (q.length > 2 && h.includes(q)))) {
      const viaAlias = q && !c.city.toLowerCase().startsWith(q) ? c.aka?.find((a) => a.startsWith(q)) : undefined;
      push({ zone: c.zone, label: c.city, detail: `${c.country}${viaAlias && viaAlias.length > 3 ? ` · matches ${viaAlias}` : ""} · ${c.zone}` });
    }
  }
  if (q) {
    for (const z of zones) {
      if (out.length >= limit) break;
      if (z.toLowerCase().replace(/[_/]/g, " ").includes(q)) push({ zone: z, label: zoneCity(z), detail: z });
    }
  }
  return out.slice(0, limit);
}

/** "+5:30" style offset label. */
export function offsetLabel(minutes: number): string {
  const sign = minutes < 0 ? "−" : "+";
  const a = Math.abs(minutes);
  return `UTC${sign}${Math.floor(a / 60)}${a % 60 ? `:${String(a % 60).padStart(2, "0")}` : ""}`;
}
