/**
 * Resistor colour code (IEC 60062). 4-band: digit, digit, multiplier,
 * tolerance. 5-band: three digits, multiplier, tolerance. 6-band adds a
 * temperature coefficient.
 */
import { msg } from "@/i18n/msg";
import { UserError } from "./user-error";

export type Colour = {
  id: string;
  name: string;
  hex: string;
  digit?: number;
  multiplier?: number;
  tolerance?: number;
  tempco?: number;
};

export const COLOURS: Colour[] = [
  { id: "black", name: msg("Black"), hex: "#1f1f1f", digit: 0, multiplier: 1, tempco: 250 },
  { id: "brown", name: msg("Brown"), hex: "#7a4a24", digit: 1, multiplier: 10, tolerance: 1, tempco: 100 },
  { id: "red", name: msg("Red"), hex: "#d62828", digit: 2, multiplier: 100, tolerance: 2, tempco: 50 },
  { id: "orange", name: msg("Orange"), hex: "#f77f00", digit: 3, multiplier: 1e3, tolerance: 0.05, tempco: 15 },
  { id: "yellow", name: msg("Yellow"), hex: "#fcbf49", digit: 4, multiplier: 1e4, tolerance: 0.02, tempco: 25 },
  { id: "green", name: msg("Green"), hex: "#2a9d55", digit: 5, multiplier: 1e5, tolerance: 0.5, tempco: 20 },
  { id: "blue", name: msg("Blue"), hex: "#2f6fdb", digit: 6, multiplier: 1e6, tolerance: 0.25, tempco: 10 },
  { id: "violet", name: msg("Violet"), hex: "#8a4fd8", digit: 7, multiplier: 1e7, tolerance: 0.1, tempco: 5 },
  { id: "grey", name: msg("Grey"), hex: "#8d8d8d", digit: 8, multiplier: 1e8, tolerance: 0.01, tempco: 1 },
  { id: "white", name: msg("White"), hex: "#f4f4f4", digit: 9, multiplier: 1e9 },
  { id: "gold", name: msg("Gold"), hex: "#c9a227", multiplier: 0.1, tolerance: 5 },
  { id: "silver", name: msg("Silver"), hex: "#b8bcc2", multiplier: 0.01, tolerance: 10 },
  { id: "none", name: msg("None"), hex: "transparent", tolerance: 20 },
];

export const colour = (id: string) => COLOURS.find((c) => c.id === id) as Colour;

export type BandRole = "digit" | "multiplier" | "tolerance" | "tempco";

export const BAND_ROLES: Record<4 | 5 | 6, BandRole[]> = {
  4: ["digit", "digit", "multiplier", "tolerance"],
  5: ["digit", "digit", "digit", "multiplier", "tolerance"],
  6: ["digit", "digit", "digit", "multiplier", "tolerance", "tempco"],
};

export const optionsFor = (role: BandRole, first: boolean) =>
  COLOURS.filter((c) => {
    if (role === "digit") return c.digit !== undefined && !(first && c.digit === 0);
    if (role === "multiplier") return c.multiplier !== undefined;
    if (role === "tolerance") return c.tolerance !== undefined;
    return c.tempco !== undefined;
  });

/** Avoids 4.7 × 1000 = 4700.000000000001. */
const clean = (v: number) => Number(v.toPrecision(12));

export function decode(bands: string[]): { ohms: number; tolerance: number; tempco?: number } {
  const roles = BAND_ROLES[bands.length as 4 | 5 | 6];
  if (!roles) throw new Error(msg("Choose 4, 5 or 6 bands."));
  let digits = 0;
  let mult = 1;
  let tolerance = 20;
  let tempco: number | undefined;
  roles.forEach((role, i) => {
    const c = colour(bands[i]);
    if (!c) throw new Error(msg("Pick a colour for every band."));
    if (role === "digit") {
      if (c.digit === undefined) throw new UserError(msg("{colour} is not a digit colour."), { colour: c.name });
      digits = digits * 10 + c.digit;
    } else if (role === "multiplier") {
      if (c.multiplier === undefined) throw new UserError(msg("{colour} is not a multiplier colour."), { colour: c.name });
      mult = c.multiplier;
    } else if (role === "tolerance") {
      if (c.tolerance === undefined) throw new UserError(msg("{colour} is not a tolerance colour."), { colour: c.name });
      tolerance = c.tolerance;
    } else tempco = c.tempco;
  });
  return { ohms: clean(digits * mult), tolerance, tempco };
}

/** Parses "4.7k", "4k7", "470R", "2.2M", "1R5", "100 Ω" into ohms. */
export function parseOhms(text: string): number {
  const t = text.trim().replace(/\s|Ω|ohms?/gi, "");
  const units: Record<string, number> = { r: 1, k: 1e3, m: 1e6, g: 1e9 };
  let m = t.match(/^(\d+)([rRkKmMgG])(\d+)$/); // 4k7, 1R5
  if (m) return clean(Number(`${m[1]}.${m[3]}`) * units[m[2].toLowerCase()]);
  m = t.match(/^(\d*\.?\d+)([rRkKmMgG])?$/);
  if (m) return clean(Number(m[1]) * (m[2] ? units[m[2].toLowerCase()] : 1));
  throw new Error(msg("Enter a resistance such as 470, 4.7k, 4k7 or 2.2M."));
}

/** Colour bands for a value. Throws if it needs more significant digits than the band count allows. */
export function encode(ohms: number, bandCount: 4 | 5 | 6, toleranceId: string, tempcoId = "brown"): string[] {
  if (!(ohms > 0)) throw new Error(msg("Enter a resistance above 0 Ω."));
  const sig = bandCount === 4 ? 2 : 3;
  // Find the exponent so that ohms = digits × 10^exp with `sig` digits.
  for (let exp = -2; exp <= 9; exp++) {
    const digits = ohms / 10 ** exp;
    const rounded = Math.round(digits);
    if (Math.abs(digits - rounded) < 1e-9 * Math.max(1, digits) && rounded < 10 ** sig) {
      const ds = String(rounded).padStart(sig, "0").split("").map(Number);
      if (ds[0] === 0) continue; // the first band is never black
      const mult = COLOURS.find((c) => c.multiplier !== undefined && Math.abs(c.multiplier - 10 ** exp) < 1e-12);
      if (!mult) break;
      const bands = ds.map((d) => (COLOURS.find((c) => c.digit === d) as Colour).id);
      bands.push(mult.id, toleranceId);
      if (bandCount === 6) bands.push(tempcoId);
      return bands;
    }
  }
  const vars = { ohms, bands: bandCount, digits: sig };
  if (sig === 2) throw new UserError(msg("{ohms} Ω cannot be shown with {bands} bands. Use a 5-band code for three significant digits, or a value between 0.1 Ω and 99 GΩ with at most {digits} significant digits."), vars);
  throw new UserError(msg("{ohms} Ω cannot be shown with {bands} bands. Use a value between 0.1 Ω and 999 GΩ with at most {digits} significant digits."), vars);
}

/** "4.7 kΩ" */
export function formatOhms(ohms: number): string {
  const steps: [number, string][] = [
    [1e9, "GΩ"],
    [1e6, "MΩ"],
    [1e3, "kΩ"],
    [1, "Ω"],
  ];
  const [d, u] = steps.find(([s]) => ohms >= s) ?? [1, "Ω"];
  return `${clean(ohms / d)} ${u}`;
}

/** E-series check: is the value a standard E12/E24 preferred value? */
const E12 = [10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82];
const E24 = [10, 11, 12, 13, 15, 16, 18, 20, 22, 24, 27, 30, 33, 36, 39, 43, 47, 51, 56, 62, 68, 75, 82, 91];
export function eSeries(ohms: number): string | null {
  const exp = Math.floor(Math.log10(ohms)) - 1;
  const two = Math.round(ohms / 10 ** exp);
  if (Math.abs(ohms / 10 ** exp - two) > 1e-6) return null;
  if (E12.includes(two)) return "E12";
  if (E24.includes(two)) return "E24";
  return null;
}
