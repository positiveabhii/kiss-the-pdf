// Copied from kissthepdf-web/src/features/tools/developer/base-core.ts by scripts/sync-from-web.mjs (source sha256 7d64f398210b).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
/** Arbitrary-precision integer conversion between bases 2–36 (BigInt), with two's complement. */

const DIGITS = "0123456789abcdefghijklmnopqrstuvwxyz";

const PREFIX: Record<string, number> = { "0x": 16, "0b": 2, "0o": 8 };

export type ParsedNumber = { value: bigint; base: number };

/**
 * Parses `input` in `base`. Accepts a sign, a 0x/0b/0o prefix matching the base
 * (or any prefix when `base` is 0 = auto), and _ , spaces or ' as digit separators.
 */
export function parseInBase(input: string, base: number): ParsedNumber {
  let s = input.trim().toLowerCase();
  if (!s) throw new Error("Enter a number.");
  let neg = false;
  if (s[0] === "-" || s[0] === "+") {
    neg = s[0] === "-";
    s = s.slice(1).trim();
  }
  const pre = s.slice(0, 2);
  if (PREFIX[pre] && (base === 0 || base === PREFIX[pre])) {
    base = PREFIX[pre];
    s = s.slice(2);
  } else if (base === 0) base = 10;
  if (base < 2 || base > 36) throw new Error("Base must be between 2 and 36.");
  s = s.replace(/[_,\s']/g, "");
  if (!s) throw new Error("Enter some digits after the prefix.");
  if (s.includes(".")) throw new Error("Only whole numbers are supported. Remove the fractional part.");
  const b = BigInt(base);
  let v = BigInt(0);
  for (let i = 0; i < s.length; i++) {
    const d = DIGITS.indexOf(s[i]);
    if (d < 0 || d >= base) {
      const allowed = base <= 10 ? `0–${base - 1}` : `0–9 and a–${DIGITS[base - 1]}`;
      throw new Error(`"${s[i]}" is not a base-${base} digit (position ${i + 1}). Base ${base} uses ${allowed}.`);
    }
    v = v * b + BigInt(d);
  }
  return { value: neg ? -v : v, base };
}

export function toBase(value: bigint, base: number, upper = false): string {
  if (base < 2 || base > 36) throw new Error("Base must be between 2 and 36.");
  const s = value.toString(base);
  return upper ? s.toUpperCase() : s;
}

/** Inserts `sep` every `size` digits from the right ("1111 0000"). */
export function group(digits: string, size: number, sep = " "): string {
  if (size <= 0) return digits;
  const neg = digits.startsWith("-");
  const d = neg ? digits.slice(1) : digits;
  const out: string[] = [];
  for (let i = d.length; i > 0; i -= size) out.unshift(d.slice(Math.max(0, i - size), i));
  return (neg ? "-" : "") + out.join(sep);
}

/** Smallest standard width (8/16/32/64/128…) that holds `value` as a signed integer. */
export function fitWidth(value: bigint): number {
  for (let w = 8; ; w *= 2) {
    const min = -(BigInt(1) << BigInt(w - 1));
    const max = (BigInt(1) << BigInt(w - 1)) - BigInt(1);
    if (value >= min && value <= max) return w;
  }
}

/** Two's complement bit pattern of `value` in `width` bits (throws if it doesn't fit). */
export function twosComplement(value: bigint, width: number): bigint {
  const w = BigInt(width);
  const min = -(BigInt(1) << (w - BigInt(1)));
  const max = (BigInt(1) << (w - BigInt(1))) - BigInt(1);
  const umax = (BigInt(1) << w) - BigInt(1);
  if (value < min || value > umax) throw new Error(`${value} does not fit in ${width} bits (range ${min} to ${umax} unsigned / ${max} signed).`);
  return value < BigInt(0) ? (BigInt(1) << w) + value : value;
}

/** Reads a `width`-bit pattern as a signed (two's complement) integer. */
export function fromTwosComplement(pattern: bigint, width: number): bigint {
  const w = BigInt(width);
  if (pattern < BigInt(0) || pattern >= BigInt(1) << w) throw new Error(`The pattern is wider than ${width} bits.`);
  return pattern >= BigInt(1) << (w - BigInt(1)) ? pattern - (BigInt(1) << w) : pattern;
}

export const bitLength = (v: bigint) => (v === BigInt(0) ? 0 : (v < BigInt(0) ? -v : v).toString(2).length);
