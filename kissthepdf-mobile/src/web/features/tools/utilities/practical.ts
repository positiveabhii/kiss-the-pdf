// Copied from kissthepdf-web/src/features/tools/utilities/practical.ts by scripts/sync-from-web.mjs (source sha256 52d77ef6f281).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
/**
 * Everyday cost and sport maths: fuel cost, electricity use and slab
 * tariffs, running pace.
 */

const KM_MI = 1.609344;
const L_GAL_US = 3.785411784;
const L_GAL_UK = 4.54609;

export type Efficiency = "kml" | "l100km" | "mpg_us" | "mpg_uk";

/** Fuel used (litres) for a distance in km. */
export function fuelLitres(distanceKm: number, efficiency: number, unit: Efficiency): number {
  if (!(efficiency > 0)) throw new Error("Enter a fuel efficiency above zero.");
  switch (unit) {
    case "kml":
      return distanceKm / efficiency;
    case "l100km":
      return (distanceKm * efficiency) / 100;
    case "mpg_us":
      return (distanceKm / KM_MI / efficiency) * L_GAL_US;
    case "mpg_uk":
      return (distanceKm / KM_MI / efficiency) * L_GAL_UK;
  }
}

export const LITRES_PER = { l: 1, gal_us: L_GAL_US, gal_uk: L_GAL_UK } as const;
export const KM_PER_MILE = KM_MI;

/* ---------------------------- Electricity ---------------------------- */

export type Appliance = { name: string; watts: number; qty: number; hours: number };

/** kWh used over `days` days. */
export const applianceKwh = (a: Appliance, days: number) => (a.watts * a.qty * a.hours * days) / 1000;

export type Slab = { upto: number | null; rate: number };

/**
 * Telescopic slab billing (how most Indian and many other utilities charge):
 * the first block of units at the first rate, the next block at the next
 * rate, and so on. `upto` is the cumulative upper limit; null = everything above.
 */
export function slabCharge(units: number, slabs: Slab[]): { total: number; parts: { from: number; to: number; units: number; rate: number; amount: number }[] } {
  let prev = 0;
  let total = 0;
  const parts: { from: number; to: number; units: number; rate: number; amount: number }[] = [];
  for (const s of slabs) {
    if (units <= prev) break;
    const cap = s.upto === null ? units : Math.min(units, s.upto);
    if (s.upto !== null && s.upto <= prev) continue;
    const u = cap - prev;
    if (u > 0) {
      parts.push({ from: prev, to: cap, units: u, rate: s.rate, amount: u * s.rate });
      total += u * s.rate;
    }
    prev = cap;
    if (s.upto === null) break;
  }
  if (units > prev) throw new Error("Add a final slab with no upper limit so every unit is charged.");
  return { total, parts };
}

/* ---------------------------- Pace ---------------------------- */

/** Parses "1:05:30", "25:00", "45" (minutes) or "1h 5m 30s" into seconds. */
export function parseDuration(text: string): number {
  const t = text.trim().toLowerCase();
  if (!t) return NaN;
  const hms = t.match(/^(?:(\d+(?:\.\d+)?)\s*h)?\s*(?:(\d+(?:\.\d+)?)\s*m(?:in)?)?\s*(?:(\d+(?:\.\d+)?)\s*s)?$/);
  if (hms && (hms[1] || hms[2] || hms[3])) return Number(hms[1] ?? 0) * 3600 + Number(hms[2] ?? 0) * 60 + Number(hms[3] ?? 0);
  const parts = t.split(":");
  if (parts.length > 3 || parts.some((p) => !/^\d+(\.\d+)?$/.test(p))) return NaN;
  const n = parts.map(Number);
  if (n.length === 1) return n[0] * 60;
  if (n.length === 2) return n[0] * 60 + n[1];
  return n[0] * 3600 + n[1] * 60 + n[2];
}

/** 3725 → "1:02:05"; 300 → "5:00". */
export function clock(seconds: number, decimals = 0): string {
  if (!Number.isFinite(seconds)) return "—";
  const neg = seconds < 0;
  let s = Math.abs(seconds);
  const f = 10 ** decimals;
  s = Math.round(s * f) / f;
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s - h * 3600 - m * 60;
  const ss = decimals ? sec.toFixed(decimals).padStart(3 + decimals, "0") : String(Math.round(sec)).padStart(2, "0");
  return `${neg ? "-" : ""}${h ? `${h}:${String(m).padStart(2, "0")}` : m}:${ss}`;
}

export const RACES = [
  { value: "5", label: "5K", km: 5 },
  { value: "10", label: "10K", km: 10 },
  { value: "21.0975", label: "Half marathon (21.0975 km)", km: 21.0975 },
  { value: "42.195", label: "Marathon (42.195 km)", km: 42.195 },
  { value: "1.609344", label: "1 mile", km: 1.609344 },
  { value: "custom", label: "Custom distance", km: NaN },
];

/** Split times every 1 unit (km or mile), plus the final partial split. */
export function splits(distance: number, totalSeconds: number): { at: number; time: number }[] {
  const pace = totalSeconds / distance;
  const out: { at: number; time: number }[] = [];
  for (let d = 1; d < distance + 1e-9; d++) out.push({ at: d, time: d * pace });
  if (distance - Math.floor(distance + 1e-9) > 1e-9) out.push({ at: distance, time: totalSeconds });
  return out;
}
