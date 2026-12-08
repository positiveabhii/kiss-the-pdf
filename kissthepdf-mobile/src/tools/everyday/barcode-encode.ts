/**
 * Pure-TypeScript linear barcode encoders for the Barcode Generator (the
 * website draws with jsbarcode, which the app doesn't ship). Each encoder
 * returns a module string: "1" = one module of bar, "0" = one module of space,
 * without quiet zones. Values should first pass barcode-core's validateBarcode
 * (which also completes GS1 check digits).
 *
 * References: ISO/IEC 15417 (Code 128), ISO/IEC 15420 (EAN/UPC), ISO/IEC 16390
 * (Interleaved 2 of 5 / ITF-14), ISO/IEC 16388 (Code 39). The tests pin the
 * output against jsbarcode for the same inputs.
 */

import type { BarcodeFormat } from "@web/features/tools/everyday/barcode-core";

export type EncodableFormat = Extract<BarcodeFormat, "CODE128" | "EAN13" | "EAN8" | "UPC" | "CODE39" | "ITF14">;
export const ENCODABLE: EncodableFormat[] = ["CODE128", "EAN13", "EAN8", "UPC", "CODE39", "ITF14"];

export type Encoded = {
  modules: string;
  /** Text printed under the bars. */
  text: string;
  /** Minimum quiet zone on each side, in modules. */
  quiet: number;
  /** For EAN/UPC: module ranges of guard bars, drawn taller. */
  guards?: [number, number][];
};

/* ----------------------------------------------------------------- Code 128 */

/** Bar/space widths for symbol values 0–105, then the stop pattern (106). */
export const CODE128_WIDTHS = [
  "212222", "222122", "222221", "121223", "121322", "131222", "122213", "122312", "132212", "221213",
  "221312", "231212", "112232", "122132", "122231", "113222", "123122", "123221", "223211", "221132",
  "221231", "213212", "223112", "312131", "311222", "321122", "321221", "312212", "322112", "322211",
  "212123", "212321", "232121", "111323", "131123", "131321", "112313", "132113", "132311", "211313",
  "231113", "231311", "112133", "112331", "132131", "113123", "113321", "133121", "313121", "211331",
  "231131", "213113", "213311", "213131", "311123", "311321", "331121", "312113", "312311", "332111",
  "314111", "221411", "431111", "111224", "111422", "121124", "121421", "141122", "141221", "112214",
  "112412", "122114", "122411", "142112", "142211", "241211", "221114", "413111", "241112", "134111",
  "111242", "121142", "121241", "114212", "124112", "124211", "411212", "421112", "421211", "212141",
  "214121", "412121", "111143", "111341", "131141", "114113", "114311", "411113", "411311", "113141",
  "114131", "311141", "411131", "211412", "211214", "211232", "2331112",
];

const START = { A: 103, B: 104, C: 105 } as const;
const CODE_A = 101;
const CODE_B = 100;
const CODE_C = 99;
const STOP = 106;

function widthsToModules(widths: string): string {
  let out = "";
  for (let i = 0; i < widths.length; i++) out += (i % 2 === 0 ? "1" : "0").repeat(Number(widths[i]));
  return out;
}

const isDigit = (c: number) => c >= 48 && c <= 57;

function digitRun(s: string, from: number): number {
  let n = 0;
  while (from + n < s.length && isDigit(s.charCodeAt(from + n))) n++;
  return n;
}

/** Symbol values (start … data … checksum, no stop) for ASCII text, choosing code sets A/B/C to keep it short. */
export function code128Values(text: string): number[] {
  if (!text.length) throw new Error("Enter a value to encode.");
  for (let i = 0; i < text.length; i++) if (text.charCodeAt(i) > 127) throw new Error("Code 128 supports ASCII characters only.");
  const values: number[] = [];
  let set: "A" | "B" | "C";
  const lead = digitRun(text, 0);
  const textSet = (from: number): "A" | "B" => {
    // A only if a control character comes before any lower-case letter.
    for (let i = from; i < text.length; i++) {
      const c = text.charCodeAt(i);
      if (c < 32) return "A";
      if (c >= 96) return "B";
    }
    return "B";
  };
  if ((lead >= 4 && lead !== 5) || (lead === text.length && lead >= 2 && lead % 2 === 0)) set = "C";
  else if (lead === text.length && lead >= 4) set = "C";
  else set = textSet(0);
  values.push(START[set]);

  let i = 0;
  while (i < text.length) {
    if (set === "C") {
      const run = digitRun(text, i);
      if (run >= 2) {
        values.push(Number(text.slice(i, i + 2)));
        i += 2;
        continue;
      }
      set = textSet(i);
      values.push(set === "A" ? CODE_A : CODE_B);
      continue;
    }
    const run = digitRun(text, i);
    // Switch to C for a long digit run: 4+ digits at the end, 6+ in the middle (even part only).
    if (run >= 6 || (run >= 4 && i + run === text.length)) {
      if (run % 2 === 1) {
        values.push(text.charCodeAt(i) - 32);
        i++;
      }
      set = "C";
      values.push(CODE_C);
      continue;
    }
    const c = text.charCodeAt(i);
    if (set === "B" && c < 32) {
      set = "A";
      values.push(CODE_A);
      continue;
    }
    if (set === "A" && c >= 96) {
      set = "B";
      values.push(CODE_B);
      continue;
    }
    values.push(set === "A" ? (c < 32 ? c + 64 : c - 32) : c - 32);
    i++;
  }
  values.push(code128Checksum(values));
  return values;
}

/** Mod-103 checksum: start value + Σ(position × value). */
export function code128Checksum(values: number[]): number {
  let sum = values[0];
  for (let i = 1; i < values.length; i++) sum += i * values[i];
  return sum % 103;
}

export function encodeCode128(text: string): Encoded {
  const values = code128Values(text);
  const modules = [...values, STOP].map((v) => widthsToModules(CODE128_WIDTHS[v])).join("");
  return { modules, text: text.replace(/[\x00-\x1f\x7f]/g, "·"), quiet: 10 };
}

/* ----------------------------------------------------------------- EAN/UPC */

const L = ["0001101", "0011001", "0010011", "0111101", "0100011", "0110001", "0101111", "0111011", "0110111", "0001011"];
const R = L.map((p) => p.replace(/./g, (b) => (b === "0" ? "1" : "0")));
const G = R.map((p) => p.split("").reverse().join(""));
const PARITY = ["LLLLLL", "LLGLGG", "LLGGLG", "LLGGGL", "LGLLGG", "LGGLLG", "LGGGLL", "LGLGLG", "LGLGGL", "LGGLGL"];

function digitsOf(value: string, n: number, name: string): number[] {
  if (!new RegExp(`^\\d{${n}}$`).test(value)) throw new Error(`${name} needs exactly ${n} digits including the check digit.`);
  return value.split("").map(Number);
}

export function encodeEan13(value: string): Encoded {
  const d = digitsOf(value, 13, "EAN-13");
  const parity = PARITY[d[0]];
  let left = "";
  for (let i = 0; i < 6; i++) left += (parity[i] === "L" ? L : G)[d[i + 1]];
  const right = d.slice(7).map((x) => R[x]).join("");
  const modules = `101${left}01010${right}101`;
  return { modules, text: value, quiet: 11, guards: [[0, 3], [45, 50], [92, 95]] };
}

export function encodeUpcA(value: string): Encoded {
  digitsOf(value, 12, "UPC-A");
  return { ...encodeEan13(`0${value}`), text: value, quiet: 9 };
}

export function encodeEan8(value: string): Encoded {
  const d = digitsOf(value, 8, "EAN-8");
  const modules = `101${d.slice(0, 4).map((x) => L[x]).join("")}01010${d.slice(4).map((x) => R[x]).join("")}101`;
  return { modules, text: value, quiet: 7, guards: [[0, 3], [31, 36], [64, 67]] };
}

/* ------------------------------------------------------------------ ITF-14 */

/** Narrow/wide pattern of each digit (5 elements, 2 wide). */
const ITF = ["nnwwn", "wnnnw", "nwnnw", "wwnnn", "nnwnw", "wnwnn", "nwwnn", "nnnww", "wnnwn", "nwnwn"];
const WIDE = 3;

export function encodeItf14(value: string): Encoded {
  const d = digitsOf(value, 14, "ITF-14");
  let modules = "1010";
  for (let i = 0; i < d.length; i += 2) {
    const bars = ITF[d[i]];
    const spaces = ITF[d[i + 1]];
    for (let k = 0; k < 5; k++) {
      modules += "1".repeat(bars[k] === "w" ? WIDE : 1);
      modules += "0".repeat(spaces[k] === "w" ? WIDE : 1);
    }
  }
  modules += `${"1".repeat(WIDE)}01`;
  return { modules, text: value, quiet: 10 };
}

/* ------------------------------------------------------------------ Code 39 */

const C39_CHARS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ-. $/+%*";
/** Each character's 15-module pattern (3 wide elements of 3 modules), as a number. */
const C39_BITS = [
  20957, 29783, 23639, 30485, 20951, 29813, 23669, 20855, 29789, 23645, 29975, 23831, 30533, 22295, 30149, 24005, 21623, 29981, 23837, 22301, 30023, 23879,
  30545, 22343, 30161, 24017, 21959, 30065, 23921, 22385, 29015, 18263, 29141, 17879, 29045, 18293, 17783, 29021, 18269, 17477, 17489, 17681, 20753, 17885,
];

export function code39Pattern(ch: string): string {
  const i = C39_CHARS.indexOf(ch);
  if (i < 0) throw new Error(`"${ch}" can't be encoded in Code 39.`);
  return C39_BITS[i].toString(2);
}

export function encodeCode39(value: string): Encoded {
  const v = value.toUpperCase();
  if (v.includes("*")) throw new Error("Code 39 uses * only as the start/stop character.");
  const modules = `*${v}*`
    .split("")
    .map(code39Pattern)
    .join("0");
  return { modules, text: v, quiet: 10 };
}

/* -------------------------------------------------------------------- all */

export function encodeBarcode(format: EncodableFormat, value: string): Encoded {
  switch (format) {
    case "CODE128":
      return encodeCode128(value);
    case "EAN13":
      return encodeEan13(value);
    case "EAN8":
      return encodeEan8(value);
    case "UPC":
      return encodeUpcA(value);
    case "ITF14":
      return encodeItf14(value);
    case "CODE39":
      return encodeCode39(value);
  }
}

/** Runs of bars as [startModule, width] pairs, for drawing. */
export function barRuns(modules: string): [number, number][] {
  const out: [number, number][] = [];
  let i = 0;
  while (i < modules.length) {
    if (modules[i] === "1") {
      let j = i;
      while (j < modules.length && modules[j] === "1") j++;
      out.push([i, j - i]);
      i = j;
    } else i++;
  }
  return out;
}

/** A standalone SVG of the barcode (white background, quiet zones, human-readable text). */
export function barcodeSvg(e: Encoded, opts: { moduleWidth?: number; height?: number; showText?: boolean; fg?: string; bg?: string } = {}): string {
  const mw = opts.moduleWidth ?? 2;
  const h = opts.height ?? 100;
  const fg = opts.fg ?? "#000000";
  const bg = opts.bg ?? "#ffffff";
  const textH = opts.showText === false ? 0 : 22;
  const width = (e.modules.length + e.quiet * 2) * mw;
  const total = h + textH + 10;
  const inGuard = (x: number) => e.guards?.some(([a, b]) => x >= a && x < b) ?? false;
  const rects = barRuns(e.modules)
    .map(([x, w]) => `<rect x="${(x + e.quiet) * mw}" y="5" width="${w * mw}" height="${inGuard(x) && textH ? h + 10 : h}"/>`)
    .join("");
  const esc = e.text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const label = textH ? `<text x="${width / 2}" y="${h + 5 + 18}" text-anchor="middle" font-family="monospace" font-size="18" fill="${fg}">${esc}</text>` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${total}" viewBox="0 0 ${width} ${total}"><rect width="100%" height="100%" fill="${bg}"/><g fill="${fg}">${rects}</g>${label}</svg>`;
}
