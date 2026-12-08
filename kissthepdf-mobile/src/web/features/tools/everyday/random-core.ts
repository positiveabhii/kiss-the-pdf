// Copied from kissthepdf-web/src/features/tools/everyday/random-core.ts by scripts/sync-from-web.mjs (source sha256 642f9dca7256).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
/**
 * Randomness for the random tools. Everything draws from Web Crypto through
 * `cryptoRng`, without modulo bias; functions take an `rng` so tests can pass
 * a deterministic one.
 */

/** Returns a uniform integer in [0, max). */
export type Rng = (max: number) => number;

/** Uniform integer in [0, max) from crypto.getRandomValues; supports max up to 2^53. */
export const cryptoRng: Rng = (max) => {
  if (!Number.isInteger(max) || max <= 0 || max > Number.MAX_SAFE_INTEGER) throw new RangeError("max must be a positive safe integer");
  if (max === 1) return 0;
  if (max <= 2 ** 32) {
    const limit = Math.floor(2 ** 32 / max) * max;
    const buf = new Uint32Array(1);
    for (;;) {
      crypto.getRandomValues(buf);
      if (buf[0] < limit) return buf[0] % max;
    }
  }
  // 53-bit draw: 21 high bits + 32 low bits, with rejection.
  const limit = Math.floor(2 ** 53 / max) * max;
  const buf = new Uint32Array(2);
  for (;;) {
    crypto.getRandomValues(buf);
    const v = (buf[0] & 0x1fffff) * 2 ** 32 + buf[1];
    if (v < limit) return v % max;
  }
};

/** Deterministic generator for tests and seeded demos (mulberry32). */
export function seededRng(seed: number): Rng {
  let a = seed >>> 0;
  return (max) => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    const f = ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    return Math.floor(f * max);
  };
}

/** Integer in [min, max], both inclusive. */
export function randomBetween(min: number, max: number, rng: Rng = cryptoRng): number {
  if (min > max) [min, max] = [max, min];
  return min + rng(max - min + 1);
}

export function shuffle<T>(arr: readonly T[], rng: Rng = cryptoRng): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = rng(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export type NumberOptions = { min: number; max: number; count: number; unique: boolean; decimals: number; sort: "none" | "asc" | "desc" };

/** A batch of random numbers. With decimals, values are drawn on the grid of that precision. */
export function randomNumbers(o: NumberOptions, rng: Rng = cryptoRng): number[] {
  if (!Number.isFinite(o.min) || !Number.isFinite(o.max)) throw new Error("Enter a minimum and a maximum.");
  const lo = Math.min(o.min, o.max);
  const hi = Math.max(o.min, o.max);
  const dec = Math.max(0, Math.min(6, Math.trunc(o.decimals)));
  const scale = 10 ** dec;
  const a = Math.ceil(lo * scale - 1e-9);
  const b = Math.floor(hi * scale + 1e-9);
  const span = b - a + 1;
  if (span < 1) throw new Error("No value of that precision exists between the minimum and maximum.");
  if (span > Number.MAX_SAFE_INTEGER) throw new Error("That range is too large. Narrow it or use fewer decimals.");
  const count = Math.trunc(o.count);
  if (!(count >= 1)) throw new Error("Generate at least one number.");
  if (count > 10000) throw new Error("Generate at most 10,000 numbers at a time.");
  if (o.unique && count > span) throw new Error(`Only ${span.toLocaleString("en-US")} different values exist in that range, so ${count.toLocaleString("en-US")} unique numbers are impossible.`);
  let ints: number[];
  if (o.unique) {
    if (span <= 50_000) {
      // Partial Fisher–Yates over the whole range.
      const pool = Array.from({ length: span }, (_, i) => a + i);
      for (let i = 0; i < count; i++) {
        const j = i + rng(span - i);
        [pool[i], pool[j]] = [pool[j], pool[i]];
      }
      ints = pool.slice(0, count);
    } else {
      const seen = new Set<number>();
      while (seen.size < count) seen.add(a + rng(span));
      ints = [...seen];
    }
  } else {
    ints = Array.from({ length: count }, () => a + rng(span));
  }
  if (o.sort === "asc") ints.sort((x, y) => x - y);
  if (o.sort === "desc") ints.sort((x, y) => y - x);
  return ints.map((i) => (dec ? Number((i / scale).toFixed(dec)) : i));
}

/* ---------------------------------- Dice ---------------------------------- */

export type DiceTerm =
  | { kind: "dice"; sign: 1 | -1; count: number; sides: number; keep?: { which: "h" | "l"; n: number }; drop?: { which: "h" | "l"; n: number }; label: string }
  | { kind: "const"; sign: 1 | -1; value: number; label: string };

/**
 * Parses dice notation: "3d6+2", "d20", "2d20kh1" (advantage), "4d6dl1"
 * (drop lowest), "1d8+1d6-1", "d%" (= d100), "3dF" is not supported.
 */
export function parseDice(expr: string): DiceTerm[] {
  if (/[\dd%]\s+\d/i.test(expr)) throw new Error("Put + or - between terms, e.g. 2d6 + 3.");
  const s = expr.replace(/\s+/g, "").toLowerCase();
  if (!s) throw new Error("Type a roll such as 3d6+2.");
  const re = /([+-])?(?:(\d*)d(\d+|%)((?:k|kh|kl|d|dh|dl)\d+)?|(\d+))/gy;
  const terms: DiceTerm[] = [];
  let m: RegExpExecArray | null;
  let pos = 0;
  while (pos < s.length) {
    re.lastIndex = pos;
    m = re.exec(s);
    if (!m || m[0] === "") throw new Error(`Couldn't read "${s.slice(pos)}". Use notation like 2d6+3, d20 or 4d6dl1.`);
    if (terms.length && !m[1]) throw new Error(`Put + or - between terms (at "${m[0]}").`);
    const sign = m[1] === "-" ? -1 : 1;
    if (m[5] !== undefined) {
      terms.push({ kind: "const", sign, value: Number(m[5]), label: m[5] });
    } else {
      const count = m[2] ? Number(m[2]) : 1;
      const sides = m[3] === "%" ? 100 : Number(m[3]);
      if (count < 1 || count > 1000) throw new Error("Roll between 1 and 1,000 dice per term.");
      if (sides < 2 || sides > 1000) throw new Error("Dice need between 2 and 1,000 sides.");
      const term: DiceTerm = { kind: "dice", sign, count, sides, label: `${count}d${sides}` };
      if (m[4]) {
        const mod = /^(k|kh|kl|d|dh|dl)(\d+)$/.exec(m[4])!;
        const n = Number(mod[2]);
        if (n < 1 || n >= count + (mod[1].startsWith("k") ? 1 : 0)) throw new Error(`"${m[4]}" must keep or drop fewer dice than you roll.`);
        if (mod[1].startsWith("k")) term.keep = { which: mod[1] === "kl" ? "l" : "h", n };
        else term.drop = { which: mod[1] === "dh" ? "h" : "l", n };
        term.label += m[4];
      }
      terms.push(term);
    }
    pos = re.lastIndex;
  }
  if (!terms.some((t) => t.kind === "dice")) throw new Error("Add at least one die, e.g. 1d20.");
  return terms;
}

export type RolledTerm = { label: string; sign: 1 | -1; rolls: number[]; kept: boolean[]; subtotal: number };

export function rollDice(terms: DiceTerm[], rng: Rng = cryptoRng): { total: number; terms: RolledTerm[] } {
  let total = 0;
  const out: RolledTerm[] = [];
  for (const t of terms) {
    if (t.kind === "const") {
      total += t.sign * t.value;
      out.push({ label: t.label, sign: t.sign, rolls: [t.value], kept: [true], subtotal: t.value });
      continue;
    }
    const rolls = Array.from({ length: t.count }, () => 1 + rng(t.sides));
    const kept = rolls.map(() => true);
    const order = rolls.map((v, i) => ({ v, i })).sort((a, b) => a.v - b.v || a.i - b.i);
    if (t.keep) {
      const keepIdx = new Set((t.keep.which === "h" ? order.slice(-t.keep.n) : order.slice(0, t.keep.n)).map((x) => x.i));
      kept.forEach((_, i) => (kept[i] = keepIdx.has(i)));
    } else if (t.drop) {
      const dropIdx = new Set((t.drop.which === "l" ? order.slice(0, t.drop.n) : order.slice(-t.drop.n)).map((x) => x.i));
      kept.forEach((_, i) => (kept[i] = !dropIdx.has(i)));
    }
    const subtotal = rolls.reduce((s, v, i) => s + (kept[i] ? v : 0), 0);
    total += t.sign * subtotal;
    out.push({ label: t.label, sign: t.sign, rolls, kept, subtotal });
  }
  return { total, terms: out };
}

/** Minimum, maximum and mean of an expression (exact for plain NdS terms; keep/drop terms use their bounds and a sampled mean). */
export function diceStats(terms: DiceTerm[]): { min: number; max: number; mean: number } {
  let min = 0;
  let max = 0;
  let mean = 0;
  for (const t of terms) {
    if (t.kind === "const") {
      min += t.sign * t.value;
      max += t.sign * t.value;
      mean += t.sign * t.value;
      continue;
    }
    const used = t.keep ? t.keep.n : t.drop ? t.count - t.drop.n : t.count;
    const lo = used;
    const hi = used * t.sides;
    let avg = (used * (t.sides + 1)) / 2;
    if (t.keep || t.drop) {
      // Estimate with a fixed-seed simulation so the figure is stable.
      const rng = seededRng(12345);
      let sum = 0;
      for (let i = 0; i < 4000; i++) sum += rollDice([{ ...t, sign: 1 }], rng).total;
      avg = sum / 4000;
    }
    if (t.sign > 0) {
      min += lo;
      max += hi;
    } else {
      min -= hi;
      max -= lo;
    }
    mean += t.sign * avg;
  }
  return { min, max, mean };
}

/* ---------------------------------- Lists --------------------------------- */

/** Splits pasted names: one per line, or comma/semicolon separated when on a single line. Trims and drops blanks. */
export function parseList(text: string): string[] {
  const lines = text.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
  const items = lines.length === 1 && /[,;]/.test(lines[0]) ? lines[0].split(/[,;]/) : lines;
  return items.map((s) => s.trim()).filter(Boolean);
}

/**
 * Splits people into teams as evenly as possible (sizes differ by at most
 * one). `by: "teams"` → `n` teams; `by: "size"` → teams of about `n` people.
 * Optional `captains` (already in `people` or not) are placed one per team first.
 */
export function makeTeams(people: string[], by: "teams" | "size", n: number, rng: Rng = cryptoRng, captains: string[] = []): string[][] {
  const total = people.length;
  if (total < 2) throw new Error("Add at least two names.");
  if (!(n >= 1)) throw new Error(by === "teams" ? "Make at least one team." : "Teams need at least one person.");
  const teams = by === "teams" ? Math.min(Math.trunc(n), total) : Math.max(1, Math.round(total / Math.trunc(n)));
  if (captains.length > teams) throw new Error(`You picked ${captains.length} captains for ${teams} teams. Use at most one captain per team.`);
  const capSet = new Set(captains);
  const rest = shuffle(people.filter((p) => !capSet.has(p)), rng);
  const out: string[][] = Array.from({ length: teams }, () => []);
  shuffle(captains, rng).forEach((c, i) => out[i].push(c));
  // Fill the currently smallest team each time (ties broken by order), so sizes stay balanced.
  for (const p of rest) {
    let best = 0;
    for (let i = 1; i < teams; i++) if (out[i].length < out[best].length) best = i;
    out[best].push(p);
  }
  return out;
}

/* ---------------------------------- Wheel --------------------------------- */

/** Pure: final rotation (degrees, clockwise) that stops segment `index` of `n` under the top pointer. */
export function spinTarget(current: number, index: number, n: number, turns: number, fraction: number): number {
  const seg = 360 / n;
  const want = (360 - (index + fraction) * seg + 360) % 360;
  const now = ((current % 360) + 360) % 360;
  return current + turns * 360 + ((want - now + 360) % 360);
}

/** Pure: which segment sits under the pointer for a rotation. */
export function segmentAt(rotation: number, n: number): number {
  const a = (360 - (((rotation % 360) + 360) % 360)) % 360;
  return Math.min(n - 1, Math.floor(a / (360 / n)));
}
