/**
 * Copied from kissthepdf-web/src/features/tools/secure/PasswordGenerator.tsx, where
 * this logic lives inside the UI file (so the sync script can't copy it on its own).
 */
import { randomFrom, randomInt, shuffle } from "@web/features/tools/secure/random";

const SETS = {
  upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  lower: "abcdefghijklmnopqrstuvwxyz",
  digits: "0123456789",
  symbols: "!@#$%^&*()-_=+[]{};:,.?/~",
};
const AMBIGUOUS = /[O0oIl1|`'"]/g;

export type PasswordOptions = { length: number; upper: boolean; lower: boolean; digits: boolean; symbols: boolean; noAmbiguous: boolean };

/** One password with at least one character from every chosen set. */
export function makePassword(o: PasswordOptions): string {
  const sets = (Object.keys(SETS) as (keyof typeof SETS)[]).filter((k) => o[k]).map((k) => (o.noAmbiguous ? SETS[k].replace(AMBIGUOUS, "") : SETS[k]));
  if (!sets.length) throw new Error("Pick at least one character type.");
  if (o.length < sets.length) throw new Error(`Length must be at least ${sets.length} to include every chosen type.`);
  const all = sets.join("");
  const required = sets.map((s) => s[randomInt(s.length)]);
  const rest = Array.from(randomFrom(all, o.length - required.length));
  return shuffle([...required, ...rest]).join("");
}

export function alphabetSize(o: PasswordOptions): number {
  return (Object.keys(SETS) as (keyof typeof SETS)[]).filter((k) => o[k]).reduce((n, k) => n + (o.noAmbiguous ? SETS[k].replace(AMBIGUOUS, "") : SETS[k]).length, 0);
}
