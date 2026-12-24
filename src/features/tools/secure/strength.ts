/**
 * Password strength estimator in the spirit of zxcvbn (Wheeler, USENIX
 * Security 2016), written from scratch and kept small:
 *
 *  1. Find every pattern an attacker's cracking rules would try first:
 *     dictionary words (also reversed and with l33t substitutions), letter
 *     and digit sequences, repeats, keyboard walks, dates and years.
 *  2. Give each match a guess count (how far down an attacker's list it is).
 *  3. Choose the cheapest way to cover the whole password with matches and
 *     brute-force gaps (dynamic programming), multiplying the guesses.
 *
 * The result is an estimate of guesses, not a measurement. It runs entirely
 * in the browser and keeps nothing.
 */
import { STRENGTH_RANKS } from "./strength-dict";
import { makeTranslate, type Translate } from "@/i18n/format";
import { msg } from "@/i18n/msg";

export type PatternKind = "dictionary" | "sequence" | "repeat" | "keyboard" | "date" | "year" | "bruteforce";

export type Match = {
  kind: PatternKind;
  i: number;
  j: number;
  token: string;
  guesses: number;
  /** Plain-language description, e.g. "common password (#3)". */
  label: string;
  /** A dictionary word disguised with look-alike symbols. */
  leet?: boolean;
};

export type StrengthResult = {
  guesses: number;
  log10: number;
  score: 0 | 1 | 2 | 3 | 4;
  sequence: Match[];
  /** Naive "character pool" entropy, for comparison. */
  poolBits: number;
  /** Bits implied by the guess estimate (log2 of guesses). */
  bits: number;
  crack: { scenario: string; rate: string; seconds: number }[];
  warnings: string[];
  suggestions: string[];
};

const YEAR_NOW = 2026;
const MIN_YEAR_SPACE = 20;

/* ---------------- dictionary ---------------- */

const L33T: Record<string, string[]> = {
  "4": ["a"], "@": ["a"], "8": ["b"], "(": ["c"], "{": ["c"], "3": ["e"], "6": ["g"], "9": ["g"], "1": ["i", "l"], "!": ["i"],
  "|": ["i", "l"], "0": ["o"], "$": ["s"], "5": ["s"], "7": ["t"], "+": ["t"], "2": ["z"], "%": ["x"],
};

function caseVariations(token: string): number {
  if (token === token.toLowerCase()) return 1;
  const upper = [...token].filter((c) => c !== c.toLowerCase()).length;
  const lower = [...token].filter((c) => c !== c.toUpperCase()).length;
  // First letter capitalised, last letter capitalised or all caps: very common, cheap rules.
  if (/^[A-Z][^A-Z]+$/.test(token) || /^[^A-Z]+[A-Z]$/.test(token) || token === token.toUpperCase()) return 2;
  let v = 0;
  for (let k = 1; k <= Math.min(upper, lower); k++) v += binom(upper + lower, k);
  return Math.max(2, v);
}

function binom(n: number, k: number): number {
  if (k > n) return 0;
  let r = 1;
  for (let d = 1; d <= k; d++) r = (r * (n - k + d)) / d;
  return r;
}

/** All l33t-decoded readings of a token (bounded), with the number of substitutions. */
function unl33t(token: string): { text: string; subs: number }[] {
  let out: { text: string; subs: number }[] = [{ text: "", subs: 0 }];
  for (const ch of token.toLowerCase()) {
    const opts = L33T[ch];
    const next: { text: string; subs: number }[] = [];
    for (const o of out) {
      next.push({ text: o.text + ch, subs: o.subs });
      if (opts) for (const r of opts) next.push({ text: o.text + r, subs: o.subs + 1 });
    }
    out = next.length > 64 ? next.slice(0, 64) : next;
  }
  return out.filter((o) => o.subs > 0);
}

function dictionaryMatches(pw: string, t: Translate): Match[] {
  const out: Match[] = [];
  const n = pw.length;
  const lower = pw.toLowerCase();
  for (let i = 0; i < n; i++) {
    for (let j = i + 2; j < Math.min(n, i + 24); j++) {
      const token = pw.slice(i, j + 1);
      const word = lower.slice(i, j + 1);
      const rank = STRENGTH_RANKS.get(word);
      if (rank) out.push({ kind: "dictionary", i, j, token, guesses: rank * caseVariations(token), label: t("common word or password (#{rank} on the list)", { rank }) });
      const rev = [...word].reverse().join("");
      const rrank = STRENGTH_RANKS.get(rev);
      if (rrank && rev !== word) out.push({ kind: "dictionary", i, j, token, guesses: rrank * 2 * caseVariations(token), label: t("common word reversed (#{rank} on the list)", { rank: rrank }) });
      if (/[^a-z]/.test(word)) {
        for (const r of unl33t(word)) {
          const lr = STRENGTH_RANKS.get(r.text);
          if (lr) {
            out.push({ kind: "dictionary", i, j, token, guesses: lr * caseVariations(token) * 2 ** Math.min(r.subs, 4), label: t("common word with look-alike substitutions (#{rank} on the list)", { rank: lr }), leet: true });
            break;
          }
        }
      }
    }
  }
  return out;
}

/* ---------------- sequences and repeats ---------------- */

function sequenceMatches(pw: string, t: Translate): Match[] {
  const out: Match[] = [];
  const chars = [...pw];
  const cls = (c: string) => (/[a-z]/i.test(c) ? "a" : /\d/.test(c) ? "0" : "");
  const delta = (k: number) => {
    const a = chars[k - 1];
    const b = chars[k];
    if (!cls(a) || cls(a) !== cls(b)) return 0;
    return b.toLowerCase().codePointAt(0)! - a.toLowerCase().codePointAt(0)!;
  };
  let i = 0;
  while (i < chars.length - 1) {
    const d = delta(i + 1);
    if (Math.abs(d) !== 1) {
      i++;
      continue;
    }
    let j = i + 1;
    while (j + 1 < chars.length && delta(j + 1) === d) j++;
    if (j - i + 1 >= 3) {
      const token = chars.slice(i, j + 1).join("");
      const first = token[0].toLowerCase();
      const base = /[019az]/.test(first) ? 4 : /\d/.test(first) ? 10 : 26;
      out.push({ kind: "sequence", i, j, token, guesses: base * token.length * (d < 0 ? 2 : 1), label: d > 0 ? t("ascending sequence") : t("descending sequence") });
    }
    i = j;
  }
  return out;
}

function repeatMatches(pw: string, t: Translate): Match[] {
  const out: Match[] = [];
  const re = /(.+?)\1+/gu;
  let m: RegExpExecArray | null;
  while ((m = re.exec(pw))) {
    const token = m[0];
    const unit = m[1];
    if ([...token].length >= 3) {
      const reps = token.length / unit.length;
      out.push({ kind: "repeat", i: m.index, j: m.index + token.length - 1, token, guesses: Math.max(10, bruteforce(unit)) * reps, label: t("{length}-character chunk repeated {times}×", { length: [...unit].length, times: reps }) });
    }
    re.lastIndex = m.index + Math.max(1, token.length);
  }
  return out;
}

/* ---------------- keyboard walks ---------------- */

const ROWS = ["`1234567890-=", "qwertyuiop[]\\", "asdfghjkl;'", "zxcvbnm,./"];
const SHIFTED = "~!@#$%^&*()_+QWERTYUIOP{}|ASDFGHJKL:\"ZXCVBNM<>?";
const UNSHIFTED = "`1234567890-=qwertyuiop[]\\asdfghjkl;'zxcvbnm,./";
const OFFSET = [0, 0.5, 0.75, 1.25];
const POS = new Map<string, { x: number; y: number }>();
ROWS.forEach((row, y) => [...row].forEach((c, x) => POS.set(c, { x: x + OFFSET[y], y })));
const keyOf = (c: string) => {
  const k = SHIFTED.indexOf(c);
  return k >= 0 ? UNSHIFTED[k] : c.toLowerCase();
};

function adjacent(a: string, b: string): { dx: number; dy: number } | null {
  const p = POS.get(keyOf(a));
  const q = POS.get(keyOf(b));
  if (!p || !q || (p.x === q.x && p.y === q.y)) return null;
  const dx = q.x - p.x;
  const dy = q.y - p.y;
  if ((dy === 0 && Math.abs(dx) === 1) || (Math.abs(dy) === 1 && Math.abs(dx) <= 0.75)) return { dx: Math.sign(dx), dy };
  return null;
}

function keyboardMatches(pw: string, t: Translate): Match[] {
  const out: Match[] = [];
  const chars = [...pw];
  let i = 0;
  while (i < chars.length - 2) {
    let j = i;
    let turns = 0;
    let dir: string | null = null;
    while (j + 1 < chars.length) {
      const a = adjacent(chars[j], chars[j + 1]);
      if (!a) break;
      const d = `${a.dx},${a.dy}`;
      if (dir !== null && d !== dir) turns++;
      dir = d;
      j++;
    }
    if (j - i + 1 >= 3) {
      const token = chars.slice(i, j + 1).join("");
      const shifted = [...token].filter((c) => SHIFTED.includes(c)).length;
      const guesses = 47 * (j - i + 1) * 6 ** (turns + 1) * (shifted ? 2 : 1);
      out.push({ kind: "keyboard", i, j, token, guesses, label: !turns ? t("straight keyboard row") : turns === 1 ? t("keyboard pattern with 1 turn") : t("keyboard pattern with {count} turns", { count: turns }) });
      i = j;
    } else i++;
  }
  return out;
}

/* ---------------- dates and years ---------------- */

function yearSpace(y: number) {
  return Math.max(Math.abs(y - YEAR_NOW), MIN_YEAR_SPACE);
}

const fullYear = (y: string) => (y.length === 2 ? (+y > 50 ? 1900 + +y : 2000 + +y) : +y);

/** The year of the first valid (day, month, year) reading, or null. */
function readDate(parts: [string, string, string][]): number | null {
  for (const [d, m, y] of parts) {
    const yy = fullYear(y);
    if (+m >= 1 && +m <= 12 && +d >= 1 && +d <= 31 && yy >= 1900 && yy <= 2099) return yy;
  }
  return null;
}

function dateMatches(pw: string, t: Translate): Match[] {
  const out: Match[] = [];
  const add = (i: number, token: string, year: number, sep: boolean) =>
    out.push({ kind: "date", i, j: i + token.length - 1, token, guesses: 365 * yearSpace(year) * (sep ? 4 : 1), label: t("a date") });

  // With separators: 12/05/1990, 1990-05-12, 5.12.90
  const sep = /(\d{1,4})([\s/._-])(\d{1,2})\2(\d{1,4})/g;
  let m: RegExpExecArray | null;
  while ((m = sep.exec(pw))) {
    const [token, a, , b, c] = m;
    const y =
      a.length === 4 ? readDate([[c, b, a]]) : c.length === 4 || c.length === 2 ? readDate([[a, b, c], [b, a, c]]) : null;
    if (y && (a.length <= 2 || c.length <= 2)) add(m.index, token, y, true);
    sep.lastIndex = m.index + 1;
  }
  // Without separators, inside runs of digits: 12051990, 19900512, 120590.
  const run = /\d{6,}/g;
  while ((m = run.exec(pw))) {
    const digits = m[0];
    for (let i = 0; i < digits.length; i++) {
      for (const len of [8, 6]) {
        const s = digits.slice(i, i + len);
        if (s.length !== len) continue;
        const y =
          len === 8
            ? readDate([[s.slice(0, 2), s.slice(2, 4), s.slice(4)], [s.slice(2, 4), s.slice(0, 2), s.slice(4)], [s.slice(6), s.slice(4, 6), s.slice(0, 4)]])
            : readDate([[s.slice(0, 2), s.slice(2, 4), s.slice(4)], [s.slice(2, 4), s.slice(0, 2), s.slice(4)], [s.slice(4), s.slice(2, 4), s.slice(0, 2)]]);
        if (y) add(m.index + i, s, y, false);
      }
    }
  }
  const yr = /(19\d\d|20\d\d)/g;
  while ((m = yr.exec(pw))) {
    out.push({ kind: "year", i: m.index, j: m.index + 3, token: m[0], guesses: yearSpace(+m[0]), label: t("a recent year") });
    yr.lastIndex = m.index + 1;
  }
  return out;
}

/* ---------------- brute force and search ---------------- */

const BRUTEFORCE_CARDINALITY = 10;

export function poolSize(s: string): number {
  let n = 0;
  if (/[a-z]/.test(s)) n += 26;
  if (/[A-Z]/.test(s)) n += 26;
  if (/\d/.test(s)) n += 10;
  if (/[ -/:-@[-`{-~]/.test(s)) n += 33;
  if (/[^\x00-\x7f]/u.test(s)) n += 100;
  return n || 10;
}

function bruteforce(s: string): number {
  return Math.pow(Math.max(10, poolSize(s)), [...s].length);
}

function factorial(n: number): number {
  let r = 1;
  for (let k = 2; k <= n; k++) r *= k;
  return r;
}

/** Index matches by UTF-16 positions → convert sequence/keyboard (code point indexed) matches to the same space. */
function toUnitIndices(pw: string, m: Match): Match {
  if (!/[\uD800-\uDFFF]/.test(pw)) return m;
  const cps = [...pw];
  const off = (k: number) => cps.slice(0, k).join("").length;
  return { ...m, i: off(m.i), j: off(m.j + 1) - 1 };
}

/** Longer input is analysed up to this many characters (already far beyond any attack). */
export const MAX_ANALYSED = 200;

export function estimate(input: string, t: Translate = makeTranslate(undefined)): StrengthResult {
  const pw = input.slice(0, MAX_ANALYSED);
  const n = pw.length;
  if (!n) {
    return { guesses: 1, log10: 0, score: 0, sequence: [], poolBits: 0, bits: 0, crack: crackTimes(1), warnings: [], suggestions: [] };
  }
  const matches = [
    ...dictionaryMatches(pw, t),
    ...sequenceMatches(pw, t).map((m) => toUnitIndices(pw, m)),
    ...repeatMatches(pw, t),
    ...keyboardMatches(pw, t).map((m) => toUnitIndices(pw, m)),
    ...dateMatches(pw, t),
  ];
  // Like zxcvbn, unmatched characters cost 10 guesses each: a deliberately
  // conservative figure, since attackers rarely brute-force the full pool.
  const pool = BRUTEFORCE_CARDINALITY;
  // best[k] = minimum log10 guesses covering pw[0..k) and how we got there.
  const best: { cost: number; segs: number; prev: number; match: Match | null }[] = Array.from({ length: n + 1 }, () => ({ cost: Infinity, segs: 0, prev: -1, match: null }));
  best[0] = { cost: 0, segs: 0, prev: -1, match: null };
  const byEnd = new Map<number, Match[]>();
  for (const m of matches) byEnd.set(m.j + 1, [...(byEnd.get(m.j + 1) ?? []), m]);
  for (let k = 1; k <= n; k++) {
    // Brute-force gap ending at k, from any earlier position.
    for (let s = 0; s < k; s++) {
      if (!Number.isFinite(best[s].cost)) continue;
      const len = k - s;
      const startsGap = best[s].match !== null || s === 0 ? 1 : 0;
      const cost = best[s].cost + len * Math.log10(pool);
      const segs = best[s].segs + startsGap;
      if (cost + Math.log10(factorial(segs)) < best[k].cost + Math.log10(factorial(best[k].segs))) best[k] = { cost, segs, prev: s, match: null };
    }
    for (const m of byEnd.get(k) ?? []) {
      const s = m.i;
      if (!Number.isFinite(best[s].cost)) continue;
      const cost = best[s].cost + Math.log10(Math.max(1, m.guesses));
      const segs = best[s].segs + 1;
      if (cost + Math.log10(factorial(segs)) < best[k].cost + Math.log10(factorial(best[k].segs))) best[k] = { cost, segs, prev: s, match: m };
    }
  }
  // Walk back to collect the sequence, merging brute-force steps.
  const seq: Match[] = [];
  for (let k = n; k > 0; ) {
    const b = best[k];
    if (b.match) seq.unshift(b.match);
    else {
      const token = pw.slice(b.prev, k);
      const last = seq[0];
      if (last && last.kind === "bruteforce" && last.i === k) {
        seq[0] = { ...last, i: b.prev, token: token + last.token, guesses: Math.pow(pool, (token + last.token).length) };
      } else seq.unshift({ kind: "bruteforce", i: b.prev, j: k - 1, token, guesses: Math.pow(pool, token.length), label: t("random characters") });
    }
    k = b.prev;
  }
  const log10 = Math.max(0, best[n].cost + Math.log10(factorial(seq.length)));
  const guesses = Math.pow(10, log10);
  const score = (log10 < 3 ? 0 : log10 < 6 ? 1 : log10 < 8 ? 2 : log10 < 10 ? 3 : 4) as StrengthResult["score"];
  const { warnings, suggestions } = feedback(pw, seq, score, t);
  return {
    guesses,
    log10,
    score,
    sequence: seq,
    poolBits: [...pw].length * Math.log2(Math.max(2, poolSize(pw))),
    bits: log10 * Math.log2(10),
    crack: crackTimes(guesses),
    warnings,
    suggestions,
  };
}

export function crackTimes(guesses: number) {
  return [
    { scenario: msg("Online, rate-limited"), rate: msg("100 guesses / hour"), seconds: guesses / (100 / 3600) },
    { scenario: msg("Online, no rate limit"), rate: msg("10 guesses / second"), seconds: guesses / 10 },
    { scenario: msg("Offline, slow hash (bcrypt, Argon2)"), rate: msg("10,000 guesses / second"), seconds: guesses / 1e4 },
    { scenario: msg("Offline, fast hash (MD5, SHA-1) on GPUs"), rate: msg("10 billion guesses / second"), seconds: guesses / 1e10 },
  ];
}

/** "3 hours", "12 years", "centuries". Expects the expected time to guess (half the space on average is ignored on purpose: worst-case for the attacker is shown). */
export function humanTime(seconds: number, t: Translate = makeTranslate(undefined)): string {
  if (seconds < 1) return t("less than a second");
  const units: [number, (count: number) => string][] = [
    [60, (count) => (count === 1 ? t("1 second") : t("{count} seconds", { count }))],
    [60, (count) => (count === 1 ? t("1 minute") : t("{count} minutes", { count }))],
    [24, (count) => (count === 1 ? t("1 hour") : t("{count} hours", { count }))],
    [30.44, (count) => (count === 1 ? t("1 day") : t("{count} days", { count }))],
    [12, (count) => (count === 1 ? t("1 month") : t("{count} months", { count }))],
    [100, (count) => (count === 1 ? t("1 year") : t("{count} years", { count }))],
  ];
  let v = seconds;
  for (const [size, say] of units) {
    if (v < size) return say(Math.round(v));
    v /= size;
  }
  return v < 1e6 ? t("centuries") : t("longer than the age of the universe");
}

function feedback(pw: string, seq: Match[], score: number, t: Translate) {
  const warnings: string[] = [];
  const suggestions: string[] = [];
  const kinds = new Set(seq.map((m) => m.kind));
  const dict = seq.filter((m) => m.kind === "dictionary");
  if (dict.some((m) => m.guesses < 200 && m.token.length === pw.length)) warnings.push(t("This is one of the most common passwords. It would be guessed almost instantly."));
  // Never echo the password itself: the UI may be hiding it.
  else if (dict.length) warnings.push(dict.length > 1 ? t("Contains {count} common words or passwords (see Patterns found).", { count: dict.length }) : t("Contains a common word or password (see Patterns found)."));
  if (dict.some((m) => m.leet)) warnings.push(t("Swapping letters for look-alike symbols (a→@, o→0) doesn't help much; cracking tools try these first."));
  if (kinds.has("sequence")) warnings.push(t("Sequences like abc or 123 are easy to guess."));
  if (kinds.has("repeat")) warnings.push(t("Repeated characters or chunks add very little strength."));
  if (kinds.has("keyboard")) warnings.push(t("Keyboard patterns (qwerty, asdf, 1qaz) are in every cracking list."));
  if (kinds.has("date") || kinds.has("year")) warnings.push(t("Dates and years are easy to guess, especially birthdays and anniversaries."));
  if (/^[A-Z][^A-Z]*$/.test(pw) && /[a-z]/.test(pw)) suggestions.push(t("A capital first letter is the first thing attackers try; capitalise somewhere unpredictable or not at all."));
  if (/\d{1,4}[!?.]?$/.test(pw) && score < 4) suggestions.push(t("Numbers or a symbol stuck on the end are predictable."));
  if (pw.length < 12) suggestions.push(t("Use at least 12 characters, ideally 16 or more."));
  if (score < 3) suggestions.push(t("Try a passphrase of 5–6 random words, or let a password manager generate one."));
  if (score >= 3 && !warnings.length) suggestions.push(t("Looks good. Use it for one account only, and store it in a password manager."));
  return { warnings, suggestions };
}
