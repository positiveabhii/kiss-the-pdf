// Copied from kissthepdf-web/src/features/tools/developer/cipher-core.ts by scripts/sync-from-web.mjs (source sha256 6dad594f83d0).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
/** ROT13, Caesar, ROT5, ROT18 and ROT47. Pure; tested in cipher-core.test.ts. */

export type RotMode = "rot13" | "caesar" | "rot5" | "rot18" | "rot47";

const mod = (n: number, m: number) => ((n % m) + m) % m;

/** Shifts A–Z and a–z by `shift` (negative to decode); optionally digits by the same shift mod 10. */
export function caesar(text: string, shift: number, digits = false): string {
  let out = "";
  for (const ch of text) {
    const c = ch.charCodeAt(0);
    if (c >= 65 && c <= 90) out += String.fromCharCode(65 + mod(c - 65 + shift, 26));
    else if (c >= 97 && c <= 122) out += String.fromCharCode(97 + mod(c - 97 + shift, 26));
    else if (digits && c >= 48 && c <= 57) out += String.fromCharCode(48 + mod(c - 48 + shift, 10));
    else out += ch;
  }
  return out;
}

export function rot5(text: string): string {
  return text.replace(/[0-9]/g, (d) => String.fromCharCode(48 + ((d.charCodeAt(0) - 48 + 5) % 10)));
}

/** ROT47: rotates the 94 printable ASCII characters ! to ~ by 47. */
export function rot47(text: string): string {
  let out = "";
  for (const ch of text) {
    const c = ch.charCodeAt(0);
    out += c >= 33 && c <= 126 && ch.length === 1 ? String.fromCharCode(33 + ((c - 33 + 47) % 94)) : ch;
  }
  return out;
}

export function rotate(text: string, mode: RotMode, shift = 3, decode = false, digits = false): string {
  switch (mode) {
    case "rot13":
      return caesar(text, 13);
    case "rot5":
      return rot5(text);
    case "rot18":
      return rot5(caesar(text, 13));
    case "rot47":
      return rot47(text);
    case "caesar":
      return caesar(text, decode ? -shift : shift, digits);
  }
}

// Relative letter frequencies in English text (percent), A–Z.
const ENGLISH = [8.2, 1.5, 2.8, 4.3, 12.7, 2.2, 2.0, 6.1, 7.0, 0.15, 0.77, 4.0, 2.4, 6.7, 7.5, 1.9, 0.095, 6.0, 6.3, 9.1, 2.8, 0.98, 2.4, 0.15, 2.0, 0.074];

/** Chi-squared distance from English letter frequencies; lower is more English-like. */
export function englishScore(text: string): number {
  const counts = new Array(26).fill(0);
  let n = 0;
  for (const ch of text.toUpperCase()) {
    const c = ch.charCodeAt(0) - 65;
    if (c >= 0 && c < 26) {
      counts[c]++;
      n++;
    }
  }
  if (!n) return Infinity;
  return counts.reduce((s, o, i) => {
    const e = (ENGLISH[i] / 100) * n;
    return s + ((o - e) * (o - e)) / e;
  }, 0);
}

/** All 25 Caesar decodings, with the one closest to English marked. */
export function bruteForce(text: string): { shift: number; text: string; best: boolean }[] {
  const rows = Array.from({ length: 25 }, (_, i) => ({ shift: i + 1, text: caesar(text, -(i + 1)), score: 0 }));
  rows.forEach((r) => (r.score = englishScore(r.text)));
  const min = Math.min(...rows.map((r) => r.score));
  return rows.map((r) => ({ shift: r.shift, text: r.text, best: Number.isFinite(min) && r.score === min }));
}
