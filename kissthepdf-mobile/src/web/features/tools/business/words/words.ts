// Copied from kissthepdf-web/src/features/tools/business/words/words.ts by scripts/sync-from-web.mjs (source sha256 7adc3f7b13d9).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
/**
 * Numbers and money amounts in English words, in the Indian (lakh, crore) and
 * international (million, billion) systems. Works on decimal strings and
 * BigInt so large amounts and paise/cents are exact (no floating point).
 */

export type NumberSystem = "indian" | "international";
export type LetterCase = "title" | "upper" | "sentence" | "lower";

const ONES = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
const INTL_SCALES = ["", "thousand", "million", "billion", "trillion", "quadrillion", "quintillion", "sextillion", "septillion", "octillion", "nonillion", "decillion"];

export type WordOptions = {
  system?: NumberSystem;
  /** "one hundred and five" (British/Indian English) instead of "one hundred five". */
  useAnd?: boolean;
  /** "forty-two" instead of "forty two". */
  hyphen?: boolean;
};

/** 0–99. */
function underHundred(n: number, hyphen: boolean): string {
  if (n < 20) return ONES[n];
  const t = TENS[Math.floor(n / 10)];
  const o = n % 10;
  return o ? `${t}${hyphen ? "-" : " "}${ONES[o]}` : t;
}

/** 0–999 (returns "" for 0). */
function underThousand(n: number, o: Required<WordOptions>): string {
  const h = Math.floor(n / 100);
  const rest = n % 100;
  const parts: string[] = [];
  if (h) parts.push(`${ONES[h]} hundred`);
  if (rest) parts.push((h && o.useAnd ? "and " : "") + underHundred(rest, o.hyphen));
  return parts.join(" ");
}

function withDefaults(o: WordOptions = {}): Required<WordOptions> {
  return { system: o.system ?? "international", useAnd: o.useAnd ?? false, hyphen: o.hyphen ?? true };
}

/** A non-negative whole number in lower-case words. */
export function integerToWords(value: bigint | number | string, options?: WordOptions): string {
  const o = withDefaults(options);
  let n = typeof value === "bigint" ? value : BigInt(typeof value === "number" ? Math.trunc(value) : value);
  if (n < BigInt(0)) return `minus ${integerToWords(-n, o)}`;
  if (n === BigInt(0)) return "zero";

  const parts: string[] = [];
  if (o.system === "indian") {
    // Crore can repeat: 1,00,00,00,00,000 → "one lakh crore".
    const crore = BigInt(10_000_000);
    if (n >= crore) {
      parts.push(`${integerToWords(n / crore, o)} crore`);
      n %= crore;
    }
    const v = Number(n);
    const lakh = Math.floor(v / 100000);
    const thousand = Math.floor((v % 100000) / 1000);
    const rest = v % 1000;
    if (lakh) parts.push(`${underHundred(lakh, o.hyphen)} lakh`);
    if (thousand) parts.push(`${underHundred(thousand, o.hyphen)} thousand`);
    if (rest) parts.push(underThousand(rest, { ...o, useAnd: o.useAnd }));
    // "and" before the last group under a hundred: "one thousand and five".
    if (o.useAnd && rest > 0 && rest < 100 && parts.length > 1) parts[parts.length - 1] = `and ${parts[parts.length - 1]}`;
    return parts.join(" ");
  }

  const groups: number[] = [];
  const k = BigInt(1000);
  while (n > BigInt(0)) {
    groups.push(Number(n % k));
    n /= k;
  }
  if (groups.length > INTL_SCALES.length) throw new Error("That number is too large to write in words.");
  for (let i = groups.length - 1; i >= 0; i--) {
    if (!groups[i]) continue;
    parts.push(underThousand(groups[i], o) + (INTL_SCALES[i] ? ` ${INTL_SCALES[i]}` : ""));
  }
  if (o.useAnd && groups[0] > 0 && groups[0] < 100 && parts.length > 1) parts[parts.length - 1] = `and ${parts[parts.length - 1]}`;
  return parts.join(" ");
}

const ORDINAL_EXCEPTIONS: Record<string, string> = {
  one: "first", two: "second", three: "third", five: "fifth", eight: "eighth", nine: "ninth", twelve: "twelfth",
};

/** "twenty-one" → "twenty-first", "one hundred" → "one hundredth". */
export function toOrdinalWords(cardinal: string): string {
  const m = /([a-z]+)$/.exec(cardinal);
  if (!m) return cardinal;
  const last = m[1];
  let ord: string;
  if (ORDINAL_EXCEPTIONS[last]) ord = ORDINAL_EXCEPTIONS[last];
  else if (last.endsWith("y")) ord = `${last.slice(0, -1)}ieth`;
  else ord = `${last}th`;
  return cardinal.slice(0, cardinal.length - last.length) + ord;
}

/** 1 → "1st", 22 → "22nd", 113 → "113th". */
export function ordinalSuffix(n: bigint | number): string {
  const v = BigInt(n);
  const abs = v < BigInt(0) ? -v : v;
  const h = Number(abs % BigInt(100));
  const t = Number(abs % BigInt(10));
  const suf = h >= 11 && h <= 13 ? "th" : t === 1 ? "st" : t === 2 ? "nd" : t === 3 ? "rd" : "th";
  return `${v}${suf}`;
}

/** Applies a letter case to a phrase. Title case keeps "and" lower-case. */
export function applyCase(text: string, c: LetterCase): string {
  if (c === "upper") return text.toUpperCase();
  if (c === "lower") return text.toLowerCase();
  if (c === "sentence") return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
  return text
    .split(" ")
    .map((w, i) => (i > 0 && (w === "and" || w === "of") ? w : w.replace(/(^|-)([a-z])/g, (_, a: string, b: string) => a + b.toUpperCase())))
    .join(" ");
}

/** Parses "1,23,456.789" / "-42" / "1e3"-free decimal text. Returns sign, integer digits and fraction digits. */
export function parseDecimal(input: string): { negative: boolean; int: bigint; frac: string } {
  const s = input.replace(/[,\s_']/g, "").trim();
  if (!s) throw new Error("Enter a number.");
  const m = /^([+-])?(\d*)(?:\.(\d*))?$/.exec(s);
  if (!m || (!m[2] && !m[3])) throw new Error("Use digits only, with an optional decimal point (for example 125000.50).");
  if ((m[2] ?? "").length > 36) throw new Error("That number is too large to write in words.");
  return { negative: m[1] === "-", int: BigInt(m[2] || "0"), frac: m[3] ?? "" };
}

export type CurrencyWords = {
  code: string;
  /** Main unit singular / plural. */
  major: [string, string];
  /** Sub-unit singular / plural; null when the currency has none in practice. */
  minor: [string, string] | null;
  /** Number of minor units in one major unit (100, or 1000 for dinars). */
  minorDigits: number;
  system: NumberSystem;
  /** Indian cheques put the currency first: "Rupees One Thousand Only". */
  prefix: boolean;
};

export const CURRENCY_WORDS: CurrencyWords[] = [
  { code: "INR", major: ["rupee", "rupees"], minor: ["paisa", "paise"], minorDigits: 2, system: "indian", prefix: true },
  { code: "USD", major: ["dollar", "dollars"], minor: ["cent", "cents"], minorDigits: 2, system: "international", prefix: false },
  { code: "EUR", major: ["euro", "euros"], minor: ["cent", "cents"], minorDigits: 2, system: "international", prefix: false },
  { code: "GBP", major: ["pound", "pounds"], minor: ["penny", "pence"], minorDigits: 2, system: "international", prefix: false },
  { code: "AED", major: ["dirham", "dirhams"], minor: ["fils", "fils"], minorDigits: 2, system: "international", prefix: false },
  { code: "SAR", major: ["riyal", "riyals"], minor: ["halala", "halalas"], minorDigits: 2, system: "international", prefix: false },
  { code: "AUD", major: ["dollar", "dollars"], minor: ["cent", "cents"], minorDigits: 2, system: "international", prefix: false },
  { code: "CAD", major: ["dollar", "dollars"], minor: ["cent", "cents"], minorDigits: 2, system: "international", prefix: false },
  { code: "SGD", major: ["dollar", "dollars"], minor: ["cent", "cents"], minorDigits: 2, system: "international", prefix: false },
  { code: "NZD", major: ["dollar", "dollars"], minor: ["cent", "cents"], minorDigits: 2, system: "international", prefix: false },
  { code: "PKR", major: ["rupee", "rupees"], minor: ["paisa", "paisa"], minorDigits: 2, system: "indian", prefix: true },
  { code: "NPR", major: ["rupee", "rupees"], minor: ["paisa", "paisa"], minorDigits: 2, system: "indian", prefix: true },
  { code: "LKR", major: ["rupee", "rupees"], minor: ["cent", "cents"], minorDigits: 2, system: "international", prefix: true },
  { code: "BDT", major: ["taka", "taka"], minor: ["poisha", "poisha"], minorDigits: 2, system: "indian", prefix: false },
  { code: "ZAR", major: ["rand", "rand"], minor: ["cent", "cents"], minorDigits: 2, system: "international", prefix: false },
  { code: "NGN", major: ["naira", "naira"], minor: ["kobo", "kobo"], minorDigits: 2, system: "international", prefix: false },
  { code: "KES", major: ["shilling", "shillings"], minor: ["cent", "cents"], minorDigits: 2, system: "international", prefix: false },
  { code: "MYR", major: ["ringgit", "ringgit"], minor: ["sen", "sen"], minorDigits: 2, system: "international", prefix: false },
  { code: "PHP", major: ["peso", "pesos"], minor: ["centavo", "centavos"], minorDigits: 2, system: "international", prefix: false },
  { code: "CHF", major: ["franc", "francs"], minor: ["centime", "centimes"], minorDigits: 2, system: "international", prefix: false },
  { code: "JPY", major: ["yen", "yen"], minor: null, minorDigits: 0, system: "international", prefix: false },
  { code: "CNY", major: ["yuan", "yuan"], minor: ["fen", "fen"], minorDigits: 2, system: "international", prefix: false },
  { code: "KWD", major: ["dinar", "dinars"], minor: ["fils", "fils"], minorDigits: 3, system: "international", prefix: false },
];

export function currencyWords(code: string): CurrencyWords {
  return CURRENCY_WORDS.find((c) => c.code === code) ?? { code, major: [code, code], minor: ["cent", "cents"], minorDigits: 2, system: "international", prefix: false };
}

export type AmountOptions = WordOptions & {
  currency?: string;
  /** "Rupees One Hundred" (prefix) or "One Hundred Rupees" (suffix). Defaults to the currency's custom. */
  prefix?: boolean;
  /** Add "Only" at the end, as on cheques. */
  only?: boolean;
  /** "and 45/100" instead of "and forty-five cents" (US cheque style). */
  fraction?: boolean;
  case?: LetterCase;
};

/** Rounds decimal text to `digits` places exactly (half up), returning [whole, minor]. */
export function splitAmount(int: bigint, frac: string, digits: number): [bigint, bigint] {
  if (digits === 0) {
    const up = frac.length > 0 && Number(frac[0]) >= 5;
    return [int + (up ? BigInt(1) : BigInt(0)), BigInt(0)];
  }
  const padded = (frac + "0".repeat(digits + 1)).slice(0, digits + 1);
  let minor = BigInt(padded.slice(0, digits));
  if (Number(padded[digits]) >= 5) minor += BigInt(1);
  const base = BigInt(10) ** BigInt(digits);
  if (minor >= base) return [int + BigInt(1), minor - base];
  return [int, minor];
}

/** A money amount in words, e.g. "Rupees One Lakh Twenty Thousand and Fifty Paise Only". */
export function amountToWords(input: string | number, options: AmountOptions = {}): string {
  const cur = currencyWords(options.currency ?? "INR");
  const o = { system: options.system ?? cur.system, useAnd: options.useAnd ?? false, hyphen: options.hyphen ?? cur.system !== "indian" };
  const prefix = options.prefix ?? cur.prefix;
  const { negative, int, frac } = parseDecimal(typeof input === "number" ? input.toFixed(cur.minorDigits || 0) : input);
  const [whole, minor] = splitAmount(int, frac, cur.minorDigits);

  const major = whole === BigInt(1) ? cur.major[0] : cur.major[1];
  const wholeWords = integerToWords(whole, o);
  let text: string;
  if (options.fraction && cur.minor) {
    const f = `${minor.toString().padStart(cur.minorDigits, "0")}/${BigInt(10) ** BigInt(cur.minorDigits)}`;
    text = prefix ? `${major} ${wholeWords} and ${f}` : `${wholeWords} and ${f} ${cur.major[1]}`;
  } else {
    text = prefix ? `${major} ${wholeWords}` : `${wholeWords} ${major}`;
    if (minor > BigInt(0) && cur.minor) {
      const mw = `${integerToWords(minor, o)} ${minor === BigInt(1) ? cur.minor[0] : cur.minor[1]}`;
      text = whole === BigInt(0) && !prefix ? mw : `${text} and ${mw}`;
    }
  }
  if (negative && (whole > BigInt(0) || minor > BigInt(0))) text = `minus ${text}`;
  if (options.only) text += " only";
  return applyCase(text, options.case ?? "title");
}

/** A plain number (with optional decimals read digit by digit) in words. */
export function numberToWords(input: string, options: WordOptions & { ordinal?: boolean; case?: LetterCase } = {}): string {
  const { negative, int, frac } = parseDecimal(input);
  const o = withDefaults(options);
  let text = integerToWords(int, o);
  if (options.ordinal) {
    if (frac.replace(/0+$/, "")) throw new Error("Ordinals only work for whole numbers.");
    text = toOrdinalWords(text);
  } else if (frac) {
    text += ` point ${frac.split("").map((d) => ONES[Number(d)]).join(" ")}`;
  }
  if (negative && (int > BigInt(0) || /[1-9]/.test(frac))) text = `minus ${text}`;
  return applyCase(text, options.case ?? "sentence");
}

/** Groups digits the Indian way (12,34,567) or the international way (1,234,567). */
export function groupDigits(int: bigint, system: NumberSystem): string {
  const s = (int < BigInt(0) ? -int : int).toString();
  const sign = int < BigInt(0) ? "-" : "";
  if (system === "international" || s.length <= 3) return sign + s.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  const last3 = s.slice(-3);
  const rest = s.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ",");
  return `${sign}${rest},${last3}`;
}
