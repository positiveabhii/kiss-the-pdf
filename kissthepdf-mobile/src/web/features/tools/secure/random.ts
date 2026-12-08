// Copied from kissthepdf-web/src/features/tools/secure/random.ts by scripts/sync-from-web.mjs (source sha256 945d84f4b897).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
/**
 * Cryptographically secure randomness (Web Crypto), without modulo bias.
 * Every generator in the security kit draws from here.
 */

/** Uniform integer in [0, max). Rejection sampling, so no value is favoured. */
export function randomInt(max: number): number {
  if (!Number.isInteger(max) || max <= 0 || max > 2 ** 32) throw new RangeError("max must be an integer in 1..2^32");
  const limit = Math.floor(2 ** 32 / max) * max;
  const buf = new Uint32Array(1);
  for (;;) {
    crypto.getRandomValues(buf);
    if (buf[0] < limit) return buf[0] % max;
  }
}

/** A string of `length` characters drawn uniformly from `alphabet`. */
export function randomFrom(alphabet: string, length: number): string {
  const chars = Array.from(alphabet);
  let out = "";
  for (let i = 0; i < length; i++) out += chars[randomInt(chars.length)];
  return out;
}

/** Fisher–Yates shuffle with secure randomness. */
export function shuffle<T>(arr: T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Entropy in bits of a value of `length` symbols from an alphabet of `size`. */
export function entropyBits(size: number, length: number): number {
  return size > 1 ? length * Math.log2(size) : 0;
}

/** Plain-language strength for an entropy figure. */
export function strengthLabel(bits: number): { label: string; tone: string; crack: string } {
  // Offline attack at 10^11 guesses/s (a fast GPU rig against a weak hash).
  const seconds = Math.pow(2, bits) / 2 / 1e11;
  const crack =
    seconds < 1 ? "instantly" : seconds < 3600 ? "in minutes" : seconds < 86400 * 30 ? "in days" : seconds < 3.15e7 * 100 ? "in years" : seconds < 3.15e7 * 1e6 ? "in centuries" : "practically never";
  if (bits < 40) return { label: "Weak", tone: "bg-coral", crack };
  if (bits < 60) return { label: "Fair", tone: "bg-butter", crack };
  if (bits < 80) return { label: "Strong", tone: "bg-mint", crack };
  return { label: "Very strong", tone: "bg-teal", crack };
}
