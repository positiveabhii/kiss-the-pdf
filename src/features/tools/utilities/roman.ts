/**
 * Roman numerals. Standard form covers 1–3,999. With the vinculum (a bar over
 * a numeral multiplies it by 1,000) the range extends to 3,999,999: the
 * thousands are written as a barred numeral, followed by the remainder.
 * The bar is the combining overline U+0305 after each letter; input also
 * accepts the bracket shorthand "(IV)CCC" for 4,300.
 */
import { msg } from "@/i18n/msg";
import { UserError } from "./user-error";

const TABLE: [number, string][] = [
  [1000, "M"],
  [900, "CM"],
  [500, "D"],
  [400, "CD"],
  [100, "C"],
  [90, "XC"],
  [50, "L"],
  [40, "XL"],
  [10, "X"],
  [9, "IX"],
  [5, "V"],
  [4, "IV"],
  [1, "I"],
];

export const BAR = "̅";
export const MAX_STANDARD = 3999;
export const MAX_VINCULUM = 3999999;

function basic(n: number): string {
  let out = "";
  for (const [v, s] of TABLE) {
    while (n >= v) {
      out += s;
      n -= v;
    }
  }
  return out;
}

const overline = (s: string) => s.split("").map((c) => c + BAR).join("");

/** Number → Roman. Values ≥ 4,000 need `vinculum`. */
export function toRoman(n: number, vinculum = false): string {
  if (!Number.isInteger(n)) throw new Error(msg("Roman numerals only exist for whole numbers."));
  if (n < 1) throw new Error(msg("Roman numerals have no zero or negative numbers. Enter 1 or more."));
  if (n <= MAX_STANDARD) return basic(n);
  if (!vinculum) throw new UserError(msg("Standard Roman numerals stop at 3,999 (MMMCMXCIX). Turn on the vinculum (overline) option for numbers up to {max}."), { max: MAX_VINCULUM.toLocaleString("en-US") });
  if (n > MAX_VINCULUM) throw new UserError(msg("The largest number this notation can show is {max}."), { max: MAX_VINCULUM.toLocaleString("en-US") });
  const thousands = Math.floor(n / 1000);
  const rest = n % 1000;
  return overline(basic(thousands)) + basic(rest);
}

/** Roman → number. Strict: rejects non-canonical forms such as IIII, VX or IC and explains why. */
export function fromRoman(input: string): number {
  const raw = input.trim().toUpperCase().replace(/\s+/g, "");
  if (!raw) throw new Error(msg("Enter a Roman numeral such as XIV or MMXXVI."));
  // Bracket shorthand: (IV) = I̅V̅
  let s = raw.replace(/\(([IVXLCDM]+)\)/g, (_, g: string) => overline(g));
  s = s.replace(/[̄‾¯]/g, BAR); // other overline characters people paste

  let barred = "";
  let plain = "";
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (!"IVXLCDM".includes(c)) throw new UserError(msg('"{letter}" is not a Roman numeral letter. Use I, V, X, L, C, D and M.'), { letter: c });
    if (s[i + 1] === BAR) {
      if (plain) throw new Error(msg("Barred (×1,000) letters must come before the plain ones."));
      barred += c;
      i++;
    } else plain += c;
  }
  const value = (part: string) => {
    let total = 0;
    for (let i = 0; i < part.length; i++) {
      const v = TABLE.find(([, sym]) => sym === part[i])?.[0] as number;
      const next = TABLE.find(([, sym]) => sym === part[i + 1])?.[0] ?? 0;
      total += v < next ? -v : v;
    }
    return total;
  };
  const hi = barred ? value(barred) : 0;
  const lo = value(plain);
  const n = hi * 1000 + lo;
  if (!barred && lo > MAX_STANDARD) throw new UserError(msg("A letter can repeat at most three times, so plain numerals stop at 3,999. {value} is written {roman}."), { value: lo.toLocaleString("en-US"), roman: toRoman(lo, true) });
  if (n < 1) throw new Error(msg("That is not a valid Roman numeral."));
  // Validate by regenerating the canonical form.
  const canonical = barred ? overline(basic(hi)) + basic(lo) : basic(lo);
  const given = barred ? overline(barred) + plain : plain;
  if (barred && (hi > 3999 || basic(hi) !== barred || (lo > 999))) {
    throw new UserError(msg("Not a standard form. {value} is written {roman}."), { value: n.toLocaleString("en-US"), roman: toRoman(n, true) });
  }
  if (canonical !== given) {
    const hint = /(IIII|XXXX|CCCC|MMMM)/.test(plain)
      ? msg("A letter can repeat at most three times (write IV, not IIII).")
      : /(VV|LL|DD)/.test(plain)
        ? msg("V, L and D are never repeated.")
        : msg("Only I, X and C are subtracted, and only from the next two larger letters (IV, IX, XL, XC, CD, CM).");
    let suggestion = "";
    try {
      suggestion = toRoman(n, n > 3999);
    } catch {
      /* out of range: no suggestion */
    }
    if (!suggestion) throw new UserError(msg('"{input}" is not a valid Roman numeral. {hint}'), { input: input.trim(), hint });
    throw new UserError(msg('"{input}" is not a valid Roman numeral. {hint} The value {value} is written {roman}.'), { input: input.trim(), hint, value: n.toLocaleString("en-US"), roman: suggestion });
  }
  return n;
}

/** Step-by-step breakdown: 1994 → ["1000 = M", "900 = CM", "90 = XC", "4 = IV"]. */
export function romanSteps(n: number): string[] {
  const steps: string[] = [];
  const push = (x: number, mult: number) => {
    for (const [v, s] of TABLE) {
      while (x >= v) {
        steps.push(`${(v * mult).toLocaleString("en-US")} = ${mult > 1 ? overline(s) : s}`);
        x -= v;
      }
    }
  };
  if (n > MAX_STANDARD) {
    push(Math.floor(n / 1000), 1000);
    push(n % 1000, 1);
  } else push(n, 1);
  return steps;
}
