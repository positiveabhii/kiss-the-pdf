/**
 * Semantic Versioning 2.0.0 parsing, precedence, bumping, and npm-style
 * range matching (compatible with node-semver's default, non-loose mode).
 */

import { UiError } from "../ui-error";
import { msg } from "@/i18n/msg";
import { makeTranslate, type Translate } from "@/i18n/format";

const en: Translate = makeTranslate(undefined);
export type Ident = string | number;

export type SemVer = {
  major: number;
  minor: number;
  patch: number;
  prerelease: Ident[];
  build: string[];
};

const NUM = "0|[1-9]\\d*";
const PRE_ID = `(?:${NUM}|\\d*[a-zA-Z-][a-zA-Z0-9-]*)`;
const BUILD_ID = "[0-9A-Za-z-]+";
const FULL = new RegExp(`^v?=?\\s*(${NUM})\\.(${NUM})\\.(${NUM})(?:-(${PRE_ID}(?:\\.${PRE_ID})*))?(?:\\+(${BUILD_ID}(?:\\.${BUILD_ID})*))?$`);

function toInt(s: string, what: string): number {
  const n = Number(s);
  if (!Number.isSafeInteger(n)) throw new UiError(msg("The {what} number {s} is too large."), { what, s });
  return n;
}

function parseIdents(pre: string | undefined): Ident[] {
  if (!pre) return [];
  return pre.split(".").map((id) => (/^\d+$/.test(id) ? toInt(id, "prerelease") : id));
}

/** Parses a version like "1.2.3", "v1.2.3-beta.1+build.5". Returns null if invalid. */
export function parse(input: string): SemVer | null {
  const m = FULL.exec(input.trim());
  if (!m) return null;
  try {
    return {
      major: toInt(m[1], "major"),
      minor: toInt(m[2], "minor"),
      patch: toInt(m[3], "patch"),
      prerelease: parseIdents(m[4]),
      build: m[5] ? m[5].split(".") : [],
    };
  } catch {
    return null;
  }
}

/** Explains why a version string is not valid SemVer. */
export function explainInvalid(input: string, t: Translate = en): string {
  const s = input.trim();
  if (!s) return t("Enter a version such as 1.4.2.");
  if (/^v?\d+(\.\d+)?$/.test(s)) return t("\"{input}\" is missing parts. SemVer needs MAJOR.MINOR.PATCH, for example {example}.", { input: s, example: s.replace(/^v/, "") + (s.split(".").length === 1 ? ".0.0" : ".0") });
  if (/(^|\.)0\d/.test(s.split(/[-+]/)[0])) return t("Numbers must not have leading zeros (01 is invalid, use 1).");
  const pre = s.split("+")[0].split("-").slice(1).join("-");
  if (pre && pre.split(".").some((p) => /^0\d+$/.test(p))) return t("Numeric prerelease identifiers must not have leading zeros (beta.01 is invalid).");
  if (/[-+.]\.|\.\.|[-+.]$/.test(s)) return t("Identifiers must not be empty (check for doubled or trailing dots).");
  if (/[^0-9A-Za-z.+\-v=\s]/.test(s)) return t("Only letters, digits, hyphens and dots are allowed in identifiers.");
  return t("\"{input}\" is not a valid SemVer version (expected MAJOR.MINOR.PATCH[-prerelease][+build]).", { input: s });
}

export function format(v: SemVer, withBuild = false): string {
  let s = `${v.major}.${v.minor}.${v.patch}`;
  if (v.prerelease.length) s += `-${v.prerelease.join(".")}`;
  if (withBuild && v.build.length) s += `+${v.build.join(".")}`;
  return s;
}

function compareIdents(a: Ident, b: Ident): number {
  const an = typeof a === "number";
  const bn = typeof b === "number";
  if (an && bn) return a === b ? 0 : (a as number) < (b as number) ? -1 : 1;
  if (an) return -1;
  if (bn) return 1;
  return a === b ? 0 : (a as string) < (b as string) ? -1 : 1;
}

export function compareMain(a: SemVer, b: SemVer): number {
  return Math.sign(a.major - b.major) || Math.sign(a.minor - b.minor) || Math.sign(a.patch - b.patch);
}

export function comparePre(a: SemVer, b: SemVer): number {
  if (a.prerelease.length && !b.prerelease.length) return -1;
  if (!a.prerelease.length && b.prerelease.length) return 1;
  const n = Math.max(a.prerelease.length, b.prerelease.length);
  for (let i = 0; i < n; i++) {
    const x = a.prerelease[i];
    const y = b.prerelease[i];
    if (x === undefined && y === undefined) return 0;
    if (x === undefined) return -1;
    if (y === undefined) return 1;
    const c = compareIdents(x, y);
    if (c) return c;
  }
  return 0;
}

/** -1, 0 or 1 by SemVer precedence (build metadata ignored). */
export function compare(a: SemVer, b: SemVer): number {
  return compareMain(a, b) || comparePre(a, b);
}

/** Explains which part decided the comparison of two versions. */
export function explainCompare(a: SemVer, b: SemVer, t: Translate = en): string {
  const parts: [string, number, number][] = [
    ["major", a.major, b.major],
    ["minor", a.minor, b.minor],
    ["patch", a.patch, b.patch],
  ];
  for (const [name, x, y] of parts) if (x !== y) return t("The {name} numbers differ ({x} vs {y}).", { name, x: String(x), y: String(y) });
  if (!a.prerelease.length && !b.prerelease.length) {
    const ba = a.build.join(".");
    const bb = b.build.join(".");
    return ba !== bb ? t("Equal precedence: build metadata is ignored when comparing.") : t("The versions are identical.");
  }
  if (!a.prerelease.length || !b.prerelease.length) return t("A prerelease has lower precedence than the release with the same numbers.");
  const n = Math.max(a.prerelease.length, b.prerelease.length);
  for (let i = 0; i < n; i++) {
    const x = a.prerelease[i];
    const y = b.prerelease[i];
    if (x === undefined || y === undefined) return t("All shared prerelease identifiers are equal, so the one with more identifiers is higher.");
    if (compareIdents(x, y)) {
      if (typeof x === "number" && typeof y === "number") return t("Prerelease identifier {index} compared numerically ({x} vs {y}).", { index: i + 1, x: String(x), y: String(y) });
      if (typeof x === "number" || typeof y === "number") return t("Prerelease identifier {index}: numeric identifiers are lower than alphanumeric ones ({x} vs {y}).", { index: i + 1, x: String(x), y: String(y) });
      return t("Prerelease identifier {index} compared in ASCII order (\"{x}\" vs \"{y}\").", { index: i + 1, x: String(x), y: String(y) });
    }
  }
  return t("The versions have equal precedence.");
}

export type ReleaseType = "major" | "minor" | "patch" | "premajor" | "preminor" | "prepatch" | "prerelease";
export const RELEASE_TYPES: ReleaseType[] = ["major", "minor", "patch", "premajor", "preminor", "prepatch", "prerelease"];

function incPre(v: SemVer, identifier: string) {
  if (v.prerelease.length === 0) v.prerelease = [0];
  else {
    let i = v.prerelease.length;
    let done = false;
    while (--i >= 0) {
      const id = v.prerelease[i];
      if (typeof id === "number") {
        v.prerelease[i] = id + 1;
        done = true;
        break;
      }
    }
    if (!done) v.prerelease.push(0);
  }
  if (identifier) {
    if (compareIdents(v.prerelease[0], identifier) === 0) {
      if (typeof v.prerelease[1] !== "number") v.prerelease = [identifier, 0];
    } else v.prerelease = [identifier, 0];
  }
}

/** Same rules as `npm version` / semver.inc. `identifier` is e.g. "beta". */
export function inc(input: SemVer, type: ReleaseType, identifier = ""): SemVer {
  const v: SemVer = { ...input, prerelease: [...input.prerelease], build: [] };
  switch (type) {
    case "premajor":
      v.prerelease = [];
      v.major++;
      v.minor = 0;
      v.patch = 0;
      incPre(v, identifier);
      break;
    case "preminor":
      v.prerelease = [];
      v.minor++;
      v.patch = 0;
      incPre(v, identifier);
      break;
    case "prepatch":
      v.prerelease = [];
      v.patch++;
      incPre(v, identifier);
      break;
    case "prerelease":
      if (v.prerelease.length === 0) v.patch++;
      incPre(v, identifier);
      break;
    case "major":
      if (v.minor !== 0 || v.patch !== 0 || v.prerelease.length === 0) v.major++;
      v.minor = 0;
      v.patch = 0;
      v.prerelease = [];
      break;
    case "minor":
      if (v.patch !== 0 || v.prerelease.length === 0) v.minor++;
      v.patch = 0;
      v.prerelease = [];
      break;
    case "patch":
      if (v.prerelease.length === 0) v.patch++;
      v.prerelease = [];
      break;
  }
  return v;
}

/** The biggest difference between two versions, like semver.diff. */
export function diff(a: SemVer, b: SemVer): string | null {
  if (compare(a, b) === 0) return null;
  const [low, high] = compare(a, b) < 0 ? [a, b] : [b, a];
  const lowPre = low.prerelease.length > 0;
  const highPre = high.prerelease.length > 0;
  if (lowPre && !highPre) {
    if (!low.patch && !low.minor) return "major";
    if (compareMain(low, high) === 0) {
      if (low.minor && !low.patch) return "minor";
      return "patch";
    }
  }
  const prefix = highPre ? "pre" : "";
  if (a.major !== b.major) return prefix + "major";
  if (a.minor !== b.minor) return prefix + "minor";
  if (a.patch !== b.patch) return prefix + "patch";
  return "prerelease";
}

// ---------------------------------------------------------------- ranges

export type Operator = "" | "=" | "<" | "<=" | ">" | ">=";
export type Comparator = { op: Operator; version: SemVer | null /* null = any */ };

const XR = "(?:0|[1-9]\\d*|x|X|\\*)";
const PARTIAL = `v?=?\\s*(${XR})(?:\\.(${XR})(?:\\.(${XR})(?:-?(${PRE_ID}(?:\\.${PRE_ID})*))?(?:\\+${BUILD_ID}(?:\\.${BUILD_ID})*)?)?)?`;
const HYPHEN = new RegExp(`^\\s*(${PARTIAL})\\s+-\\s+(${PARTIAL})\\s*$`);
const TILDE = new RegExp(`^(?:~>?)\\s*${PARTIAL}$`);
const CARET = new RegExp(`^\\^\\s*${PARTIAL}$`);
const XRANGE_OP = new RegExp(`^((?:<|>)?=?)\\s*${PARTIAL}$`);

const isX = (s: string | undefined) => !s || s === "x" || s === "X" || s === "*";

function pre(p: string | undefined) {
  return p ? `-${p}` : "";
}

function caret(m: RegExpExecArray, z: string): string {
  const [, M, mi, p, pr] = m;
  if (isX(M)) return "";
  const Mj = Number(M);
  if (isX(mi)) return `>=${Mj}.0.0${z} <${Mj + 1}.0.0-0`;
  const mn = Number(mi);
  if (isX(p)) return Mj === 0 ? `>=${Mj}.${mn}.0${z} <${Mj}.${mn + 1}.0-0` : `>=${Mj}.${mn}.0${z} <${Mj + 1}.0.0-0`;
  const pt = Number(p);
  const lo = `>=${Mj}.${mn}.${pt}${pre(pr)}`;
  if (Mj === 0) {
    if (mn === 0) return `${lo} <${Mj}.${mn}.${pt + 1}-0`;
    return `${lo} <${Mj}.${mn + 1}.0-0`;
  }
  return `${lo} <${Mj + 1}.0.0-0`;
}

function tilde(m: RegExpExecArray, z: string): string {
  const [, M, mi, p, pr] = m;
  if (isX(M)) return "";
  const Mj = Number(M);
  if (isX(mi)) return `>=${Mj}.0.0${z} <${Mj + 1}.0.0-0`;
  const mn = Number(mi);
  if (isX(p)) return `>=${Mj}.${mn}.0${z} <${Mj}.${mn + 1}.0-0`;
  return `>=${Mj}.${mn}.${p}${pre(pr)} <${Mj}.${mn + 1}.0-0`;
}

function xrange(comp: string, m: RegExpExecArray, z: string): string {
  let gtlt = m[1];
  const [, , M, mi, p] = m;
  let Mj = Number(M);
  let mn = Number(mi);
  let pt = Number(p);
  const xM = isX(M);
  const xm = xM || isX(mi);
  const xp = xm || isX(p);
  const anyX = xp;
  if (gtlt === "=" && anyX) gtlt = "";
  let prs = z;
  if (xM) return gtlt === ">" || gtlt === "<" ? "<0.0.0-0" : "*";
  if (gtlt && anyX) {
    if (xm) mn = 0;
    pt = 0;
    if (gtlt === ">") {
      gtlt = ">=";
      if (xm) {
        Mj += 1;
        mn = 0;
        pt = 0;
      } else {
        mn += 1;
        pt = 0;
      }
    } else if (gtlt === "<=") {
      gtlt = "<";
      if (xm) Mj += 1;
      else mn += 1;
    }
    if (gtlt === "<") prs = "-0";
    return `${gtlt}${Mj}.${mn}.${pt}${prs}`;
  }
  if (xm) return `>=${Mj}.0.0${z} <${Mj + 1}.0.0-0`;
  if (xp) return `>=${Mj}.${mn}.0${z} <${Mj}.${mn + 1}.0-0`;
  return comp;
}

type Parts = (string | undefined)[];

function hyphen([fM, fm, fp, fpr]: Parts, [tM, tm, tp, tpr]: Parts, z: string): string {
  let lo: string;
  if (isX(fM)) lo = "";
  else if (isX(fm)) lo = `>=${fM}.0.0${z}`;
  else if (isX(fp)) lo = `>=${fM}.${fm}.0${z}`;
  else lo = `>=${fM}.${fm}.${fp}${fpr ? `-${fpr}` : z}`;
  let hi: string;
  if (isX(tM)) hi = "";
  else if (isX(tm)) hi = `<${Number(tM) + 1}.0.0-0`;
  else if (isX(tp)) hi = `<${tM}.${Number(tm) + 1}.0-0`;
  else if (tpr) hi = `<=${tM}.${tm}.${tp}-${tpr}`;
  else if (z) hi = `<${tM}.${tm}.${Number(tp) + 1}-0`;
  else hi = `<=${tM}.${tm}.${tp}`;
  return `${lo} ${hi}`.trim();
}

function parseComparator(token: string): Comparator {
  if (token === "" || token === "*") return { op: "", version: null };
  const m = /^(<=|>=|<|>|=)?(.*)$/.exec(token)!;
  const v = parse(m[2]);
  if (!v) throw new UiError(msg("\"{token}\" is not a valid comparator."), { token });
  return { op: (m[1] ?? "") as Operator, version: v };
}

export type Range = { raw: string; sets: Comparator[][]; includePrerelease: boolean };

/** Parses an npm range ("^1.2.0 || >=2.1.0 <3", "1.x", "1.2.3 - 2.3.4", "~1.2"). Throws with a reason. */
export function parseRange(input: string, includePrerelease = false): Range {
  const z = includePrerelease ? "-0" : "";
  const raw = input.trim().replace(/\s+/g, " ");
  const sets = raw.split(/\s*\|\|\s*/).map((part, i) => {
    const h = HYPHEN.exec(part);
    let expanded: string;
    if (h) {
      // Groups: 1 = whole "from", 2–5 its parts; 6 = whole "to", 7–10 its parts.
      expanded = hyphen(h.slice(2, 6), h.slice(7, 11), z);
    } else {
      // Glue operators to their versions: ">= 1.2.3" → ">=1.2.3", "^ 1.2" → "^1.2".
      const glued = part.replace(/(<=|>=|<|>|=|~>|~|\^)\s+/g, "$1");
      const tokens = glued.split(" ").filter(Boolean);
      expanded = tokens
        .map((t) => {
          let m: RegExpExecArray | null;
          if ((m = CARET.exec(t))) return caret(m, z);
          if ((m = TILDE.exec(t))) return tilde(m, z);
          if ((m = XRANGE_OP.exec(t))) return xrange(t, m, z);
          throw new UiError(msg("\"{t}\" in part {i} is not a valid version or comparator."), { t, i: i + 1 });
        })
        .join(" ");
    }
    const gte0 = includePrerelease ? ">=0.0.0-0" : ">=0.0.0";
    const seen = new Map<string, Comparator>();
    for (const token of expanded.split(" ").filter(Boolean)) {
      // ">=0.0.0" adds nothing; "<0.0.0-0" can never match, so the set is empty.
      if (token === gte0) continue;
      const c = parseComparator(token);
      if (c.op === "<" && c.version && format(c.version) === "0.0.0-0") return [c];
      seen.set(comparatorToString(c), c);
    }
    // "*" among others is redundant; a set of only "*" (or empty) matches anything.
    const real = [...seen.values()].filter((c) => c.version !== null);
    return real.length ? real : [{ op: "" as Operator, version: null }];
  });
  return { raw, sets, includePrerelease };
}

export function comparatorToString(c: Comparator): string {
  if (!c.version) return "*";
  return `${c.op}${format(c.version)}`;
}

/** The range desugared to plain comparators, like semver.validRange. */
export function describeRange(r: Range): string {
  return r.sets.map((s) => s.map(comparatorToString).join(" ")).join(" || ");
}

function testComparator(c: Comparator, v: SemVer): boolean {
  if (!c.version) return true;
  const x = compare(v, c.version);
  switch (c.op) {
    case "":
    case "=":
      return x === 0;
    case "<":
      return x < 0;
    case "<=":
      return x <= 0;
    case ">":
      return x > 0;
    case ">=":
      return x >= 0;
  }
}

function testSet(set: Comparator[], v: SemVer, includePrerelease: boolean): boolean {
  if (!set.every((c) => testComparator(c, v))) return false;
  if (v.prerelease.length && !includePrerelease) {
    // A prerelease only matches if some comparator in this set is a prerelease
    // of the same major.minor.patch (so ^1.2.3 never picks up 2.0.0-beta).
    return set.some((c) => c.version !== null && c.version.prerelease.length > 0 && compareMain(c.version, v) === 0);
  }
  return true;
}

export function satisfies(v: SemVer, r: Range): boolean {
  return r.sets.some((s) => testSet(s, v, r.includePrerelease));
}

/** Highest version in `list` that satisfies the range. */
export function maxSatisfying(list: SemVer[], r: Range): SemVer | null {
  let best: SemVer | null = null;
  for (const v of list) if (satisfies(v, r) && (!best || compare(v, best) > 0)) best = v;
  return best;
}

/** Plain-English reading of each comparator set. */
export function explainRange(r: Range, t: Translate = en): string[] {
  const words: Record<Operator, string> = { "": msg("exactly {version}"), "=": msg("exactly {version}"), "<": msg("below {version}"), "<=": msg("at most {version}"), ">": msg("above {version}"), ">=": msg("at least {version}") };
  return r.sets.map((s) => {
    if (s.length === 1 && !s[0].version) return t("any version (prereleases excluded)");
    return s
      .map((c) => {
        const v = c.version!;
        // "<2.0.0-0" means "below 2.0.0 and its prereleases".
        if (c.op === "<" && v.prerelease.length === 1 && v.prerelease[0] === 0) return t("below {version}", { version: `${v.major}.${v.minor}.${v.patch}` });
        return t(words[c.op], { version: format(v) });
      })
      .join(` ${t("and")} `);
  });
}
