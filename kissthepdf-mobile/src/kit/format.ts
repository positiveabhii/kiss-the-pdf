// @mobile-adapted from kissthepdf-web/src/features/tools/kit/format.ts (source sha256 920cae5a496c).
// Change: the locale comes from setFormatLocale() (called at startup with the device locale via expo-localization)
// instead of navigator.language, which React Native does not provide.
/**
 * Number, money, size and time formatting for calculators and converters.
 * Everything uses Intl with the visitor's own locale, so 1,00,000 (en-IN) and
 * 100,000 (en-US) both look right without any settings.
 */

let deviceLocale = "en-US";
/** Called once at startup with the device locale (e.g. "en-IN"). */
export function setFormatLocale(tag: string | null | undefined): void {
  if (tag) deviceLocale = tag;
}
const loc = () => deviceLocale;

/** A plain number with up to `max` decimals (trailing zeros dropped). */
export function num(value: number, max = 2, min = 0): string {
  if (!Number.isFinite(value)) return "—";
  return new Intl.NumberFormat(loc(), { maximumFractionDigits: max, minimumFractionDigits: min }).format(value);
}

/** A money amount in `currency` (ISO 4217), e.g. money(1234.5, "INR") → "₹1,234.50". */
export function money(value: number, currency: string, decimals = 2): string {
  if (!Number.isFinite(value)) return "—";
  try {
    return new Intl.NumberFormat(loc(), { style: "currency", currency, maximumFractionDigits: decimals, minimumFractionDigits: decimals }).format(value);
  } catch {
    return `${currency} ${num(value, decimals, decimals)}`;
  }
}

/** 0.1234 → "12.34%". Pass `isFraction=false` when the value is already a percentage. */
export function pct(value: number, decimals = 2, isFraction = true): string {
  if (!Number.isFinite(value)) return "—";
  return `${num(isFraction ? value * 100 : value, decimals)}%`;
}

/** Bytes in binary units: 1536 → "1.5 KB". */
export function bytes(n: number, decimals = 1): string {
  if (!Number.isFinite(n)) return "—";
  const units = ["B", "KB", "MB", "GB", "TB"];
  let i = 0;
  let v = Math.abs(n);
  while (v >= 1024 && i < units.length - 1) {
    v /= 1024;
    i++;
  }
  return `${n < 0 ? "-" : ""}${num(v, i ? decimals : 0)} ${units[i]}`;
}

/** Seconds → "1h 02m 03s" (drops leading zero units). */
export function duration(totalSeconds: number): string {
  if (!Number.isFinite(totalSeconds)) return "—";
  const s = Math.round(Math.abs(totalSeconds));
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const parts: string[] = [];
  if (d) parts.push(`${d}d`);
  if (d || h) parts.push(`${d ? String(h).padStart(2, "0") : h}h`);
  if (d || h || m) parts.push(`${d || h ? String(m).padStart(2, "0") : m}m`);
  parts.push(`${d || h || m ? String(sec).padStart(2, "0") : sec}s`);
  return (totalSeconds < 0 ? "-" : "") + parts.join(" ");
}

/** ISO date "2026-12-02" for <input type="date">, from a Date (local time). */
export function isoDate(d: Date = new Date()): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/** A date in the visitor's long format: "2 December 2026". */
export function longDate(d: Date): string {
  return Number.isNaN(d.getTime()) ? "—" : new Intl.DateTimeFormat(loc(), { dateStyle: "long" }).format(d);
}

const REGION_CURRENCY: Record<string, string> = {
  IN: "INR", US: "USD", GB: "GBP", CA: "CAD", AU: "AUD", NZ: "NZD", SG: "SGD", AE: "AED", SA: "SAR", JP: "JPY", CN: "CNY",
  BR: "BRL", MX: "MXN", ZA: "ZAR", NG: "NGN", KE: "KES", PK: "PKR", BD: "BDT", LK: "LKR", NP: "NPR", ID: "IDR", MY: "MYR",
  PH: "PHP", TH: "THB", VN: "VND", KR: "KRW", CH: "CHF", SE: "SEK", NO: "NOK", DK: "DKK", PL: "PLN", TR: "TRY", RU: "RUB",
  DE: "EUR", FR: "EUR", ES: "EUR", IT: "EUR", NL: "EUR", PT: "EUR", IE: "EUR", BE: "EUR", AT: "EUR", FI: "EUR", GR: "EUR",
};

/** Best guess at the visitor's currency from their browser locale ("en-IN" → "INR"); USD otherwise. */
export function defaultCurrency(): string {
  const region = loc().split("-")[1]?.toUpperCase();
  return (region && REGION_CURRENCY[region]) || "USD";
}

/** Currencies offered in money fields, most common first. */
export const CURRENCIES = ["INR", "USD", "EUR", "GBP", "AED", "AUD", "CAD", "SGD", "JPY", "CNY", "BRL", "ZAR", "NGN", "PKR", "BDT", "MYR", "IDR", "PHP", "CHF", "SEK", "MXN", "KRW", "SAR", "NZD"];
