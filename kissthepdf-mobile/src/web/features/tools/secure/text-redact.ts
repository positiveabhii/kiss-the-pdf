// Copied from kissthepdf-web/src/features/tools/secure/text-redact.ts by scripts/sync-from-web.mjs (source sha256 8636b35fe5de).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
/**
 * Find and mask personal data and secrets in plain text. Pattern matching
 * with real checksum validation where a format has one (Luhn for cards,
 * ISO 7064 mod-97 for IBAN, Verhoeff for Aadhaar), so random digit runs
 * aren't flagged. It cannot find names, addresses or free-form personal
 * details: the result must always be reviewed by a person.
 */

export type RedactType =
  | "custom"
  | "privateKey"
  | "jwt"
  | "apiKey"
  | "email"
  | "iban"
  | "card"
  | "aadhaar"
  | "ssn"
  | "pan"
  | "phone"
  | "ipv6"
  | "ipv4"
  | "token";

export const TYPE_INFO: Record<RedactType, { label: string; tag: string }> = {
  custom: { label: "Custom", tag: "REDACTED" },
  privateKey: { label: "Private key", tag: "PRIVATE_KEY" },
  jwt: { label: "JWT", tag: "JWT" },
  apiKey: { label: "API key / secret", tag: "SECRET" },
  email: { label: "Email", tag: "EMAIL" },
  iban: { label: "IBAN", tag: "IBAN" },
  card: { label: "Card number", tag: "CARD" },
  aadhaar: { label: "Aadhaar", tag: "AADHAAR" },
  ssn: { label: "US SSN", tag: "SSN" },
  pan: { label: "PAN (India)", tag: "PAN" },
  phone: { label: "Phone", tag: "PHONE" },
  ipv6: { label: "IPv6", tag: "IP" },
  ipv4: { label: "IPv4", tag: "IP" },
  token: { label: "Long random token", tag: "TOKEN" },
};

/** Categories the user can switch on and off, in display order. */
export const CATEGORIES = ["email", "phone", "card", "iban", "ip", "aadhaar", "pan", "ssn", "secrets", "token"] as const;
export type Category = (typeof CATEGORIES)[number];
export const CATEGORY_LABEL: Record<Category, string> = {
  email: "Emails",
  phone: "Phone numbers",
  card: "Card numbers",
  iban: "IBANs",
  ip: "IP addresses",
  aadhaar: "Aadhaar",
  pan: "PAN",
  ssn: "US SSN",
  secrets: "API keys & secrets",
  token: "Long random tokens",
};
const CATEGORY_OF: Record<RedactType, Category | null> = {
  custom: null,
  privateKey: "secrets",
  jwt: "secrets",
  apiKey: "secrets",
  email: "email",
  iban: "iban",
  card: "card",
  aadhaar: "aadhaar",
  ssn: "ssn",
  pan: "pan",
  phone: "phone",
  ipv6: "ip",
  ipv4: "ip",
  token: "token",
};

export type MaskStyle = "label" | "redacted" | "block" | "partial" | "pseudonym";

export interface Finding {
  type: RedactType;
  start: number;
  end: number;
  value: string;
  replacement: string;
}

export interface RedactOptions {
  categories: Category[];
  style: MaskStyle;
  /** Comma- or newline-separated words/phrases, matched case-insensitively as whole words. */
  customWords?: string;
  /** One JavaScript regular expression (without slashes). */
  customRegex?: string;
}

export interface RedactResult {
  output: string;
  findings: Finding[];
  /** Output split into plain text and replaced parts, for highlighting. */
  segments: { text: string; finding?: Finding }[];
  counts: Partial<Record<RedactType, number>>;
  warning?: string;
}

// ---- checksums ------------------------------------------------------------------

export function luhnValid(digits: string): boolean {
  if (!/^\d+$/.test(digits)) return false;
  let sum = 0;
  for (let i = 0; i < digits.length; i++) {
    let n = digits.charCodeAt(digits.length - 1 - i) - 48;
    if (i % 2 === 1) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
  }
  return sum % 10 === 0;
}

/** ISO 13616 IBAN check (mod 97 = 1), any country, 15–34 characters. */
export function ibanValid(iban: string): boolean {
  const s = iban.replace(/\s+/g, "").toUpperCase();
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(s)) return false;
  const moved = s.slice(4) + s.slice(0, 4);
  let rem = 0;
  for (const ch of moved) {
    const v = ch >= "A" ? String(ch.charCodeAt(0) - 55) : ch;
    for (const dgt of v) rem = (rem * 10 + Number(dgt)) % 97;
  }
  return rem === 1;
}

const VD = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  [1, 2, 3, 4, 0, 6, 7, 8, 9, 5],
  [2, 3, 4, 0, 1, 7, 8, 9, 5, 6],
  [3, 4, 0, 1, 2, 8, 9, 5, 6, 7],
  [4, 0, 1, 2, 3, 9, 5, 6, 7, 8],
  [5, 9, 8, 7, 6, 0, 4, 3, 2, 1],
  [6, 5, 9, 8, 7, 1, 0, 4, 3, 2],
  [7, 6, 5, 9, 8, 2, 1, 0, 4, 3],
  [8, 7, 6, 5, 9, 3, 2, 1, 0, 4],
  [9, 8, 7, 6, 5, 4, 3, 2, 1, 0],
];
const VP = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  [1, 5, 7, 6, 2, 8, 3, 0, 9, 4],
  [5, 8, 0, 3, 7, 9, 6, 1, 4, 2],
  [8, 9, 1, 6, 0, 4, 3, 5, 2, 7],
  [9, 4, 5, 3, 1, 2, 6, 8, 7, 0],
  [4, 2, 8, 6, 5, 7, 3, 9, 0, 1],
  [2, 7, 9, 3, 8, 0, 6, 4, 1, 5],
  [7, 0, 4, 6, 9, 1, 3, 2, 5, 8],
];
const VINV = [0, 4, 3, 2, 1, 5, 6, 7, 8, 9];

export function verhoeffValid(digits: string): boolean {
  if (!/^\d+$/.test(digits)) return false;
  let c = 0;
  const r = digits.split("").reverse();
  for (let i = 0; i < r.length; i++) c = VD[c][VP[i % 8][Number(r[i])]];
  return c === 0;
}

/** The Verhoeff check digit to append to `digits`. */
export function verhoeffDigit(digits: string): number {
  let c = 0;
  const r = digits.split("").reverse();
  for (let i = 0; i < r.length; i++) c = VD[c][VP[(i + 1) % 8][Number(r[i])]];
  return VINV[c];
}

function shannon(s: string): number {
  const freq = new Map<string, number>();
  for (const ch of s) freq.set(ch, (freq.get(ch) ?? 0) + 1);
  let h = 0;
  for (const n of freq.values()) {
    const p = n / s.length;
    h -= p * Math.log2(p);
  }
  return h;
}

function ipv6Valid(s: string): boolean {
  const parts = s.split("::");
  if (parts.length > 2) return false;
  const groups = (x: string) => (x ? x.split(":") : []);
  const all = parts.flatMap(groups);
  if (!all.every((g) => /^[0-9a-f]{1,4}$/i.test(g))) return false;
  if (parts.length === 2) return all.length <= 7;
  return all.length === 8;
}

// ---- detectors --------------------------------------------------------------------

type Detector = { type: RedactType; re: RegExp; group?: number; valid?: (m: string) => boolean };

const DETECTORS: Detector[] = [
  { type: "privateKey", re: /-----BEGIN (?:[A-Z0-9]+ )*PRIVATE KEY(?: BLOCK)?-----[\s\S]*?-----END (?:[A-Z0-9]+ )*PRIVATE KEY(?: BLOCK)?-----/g },
  { type: "jwt", re: /\beyJ[A-Za-z0-9_-]{5,}\.eyJ[A-Za-z0-9_-]{5,}\.[A-Za-z0-9_-]{10,}/g },
  {
    type: "apiKey",
    re: /\b(?:(?:AKIA|ASIA)[0-9A-Z]{16}|gh[pousr]_[A-Za-z0-9]{36,255}|github_pat_[A-Za-z0-9_]{22,255}|xox[abposr]-[A-Za-z0-9-]{10,}|xapp-[A-Za-z0-9-]{10,}|(?:sk|rk|pk)_(?:live|test)_[A-Za-z0-9]{16,}|AIza[0-9A-Za-z_-]{35}|sk-(?:ant-|proj-)?[A-Za-z0-9_-]{20,}|glpat-[A-Za-z0-9_-]{20,}|npm_[A-Za-z0-9]{36}|SG\.[A-Za-z0-9_-]{22}\.[A-Za-z0-9_-]{43}|hf_[A-Za-z0-9]{30,}|AC[0-9a-f]{32}|SK[0-9a-f]{32})\b/g,
  },
  // key = value / "secret": "value" — only the value is masked.
  {
    type: "apiKey",
    re: /\b(?:api[_-]?key|apikey|secret(?:[_-]?key)?|client[_-]?secret|access[_-]?(?:key|token)|auth[_-]?token|token|passw(?:or)?d|pwd|private[_-]?key)["']?\s*[:=]\s*["']?([^\s"',;}{)]{6,})/gi,
    group: 1,
  },
  { type: "email", re: /[A-Za-z0-9._%+-]+@(?:[A-Za-z0-9-]+\.)+[A-Za-z]{2,}\b/g },
  { type: "iban", re: /\b[A-Z]{2}\d{2}(?: ?[A-Z0-9]){11,30}\b/g, valid: ibanValid },
  { type: "card", re: /(?<![\d-])\d(?:[ -]?\d){12,18}(?![\d-])/g, valid: (m) => { const d = m.replace(/\D/g, ""); return d.length >= 13 && d.length <= 19 && !/^(\d)\1+$/.test(d) && luhnValid(d); } },
  { type: "aadhaar", re: /(?<![\d-])[2-9]\d{3}([ -]?)\d{4}\1\d{4}(?![\d-])/g, valid: (m) => verhoeffValid(m.replace(/\D/g, "")) },
  { type: "ssn", re: /(?<![\d-])(?!000|666|9\d\d)\d{3}([- ])(?!00)\d{2}\1(?!0000)\d{4}(?![\d-])/g },
  { type: "pan", re: /\b[A-Z]{3}[ABCFGHJLPT][A-Z]\d{4}[A-Z]\b/g },
  {
    type: "phone",
    re: /(?:\+\d{1,3}[\s.-]?(?:\(\d{1,4}\)[\s.-]?)?\d{1,5}(?:[\s.-]?\d{2,5}){1,4}|(?<![\d.])\(\d{3}\)\s?\d{3}[\s.-]\d{4}|(?<![\d.-])\d{3}[.-]\d{3}[.-]\d{4}(?![\d.-])|(?<![\d+.-])0?[6-9]\d{4}[\s-]?\d{5}(?![\d.-])|(?<![\d.-])0\d{2,4}[\s-]\d{6,8}(?![\d.-]))/g,
    valid: (m) => {
      const n = m.replace(/\D/g, "").length;
      return n >= 8 && n <= 15;
    },
  },
  { type: "ipv6", re: /(?<![\w:.])(?:[0-9A-Fa-f]{1,4}:){1,7}(?::|(?::[0-9A-Fa-f]{1,4}){1,7}|[0-9A-Fa-f]{1,4})(?![\w:])|(?<![\w:])::(?:[0-9A-Fa-f]{1,4}(?::[0-9A-Fa-f]{1,4}){0,6})?(?![\w:])/g, valid: ipv6Valid },
  { type: "ipv4", re: /(?<![\d.])(?:(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.){3}(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(?![\d.])/g },
  {
    type: "token",
    re: /(?<![A-Za-z0-9_+/=-])[A-Za-z0-9_+/-]{32,}={0,2}(?![A-Za-z0-9_+/=-])/g,
    valid: (m) => /\d/.test(m) && /[A-Za-z]/.test(m) && shannon(m) >= 3.5,
  },
];

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Reject patterns that are invalid or likely to hang (nested quantifiers). */
export function compileCustomRegex(src: string): RegExp {
  if (src.length > 300) throw new Error("Custom pattern is too long (300 characters max).");
  if (/\((?:[^()\\]|\\.)*[+*}](?:[^()\\]|\\.)*\)\s*[+*{]/.test(src)) {
    throw new Error("Custom pattern has a repeated group with a repeat inside it, e.g. (a+)+, which can freeze the page. Simplify it.");
  }
  try {
    return new RegExp(src, "giu");
  } catch (e) {
    throw new Error(`Custom pattern isn't a valid regular expression: ${e instanceof Error ? e.message.replace(/^Invalid regular expression: /, "") : String(e)}`);
  }
}

function wordsRegex(list: string): RegExp | null {
  const words = list
    .split(/[\n,]/)
    .map((w) => w.trim())
    .filter(Boolean)
    .sort((a, b) => b.length - a.length);
  if (!words.length) return null;
  const parts = words.map((w) => `${/^[\p{L}\p{N}_]/u.test(w) ? "(?<![\\p{L}\\p{N}_])" : ""}${escapeRe(w)}${/[\p{L}\p{N}_]$/u.test(w) ? "(?![\\p{L}\\p{N}_])" : ""}`);
  return new RegExp(parts.join("|"), "giu");
}

// ---- masking -------------------------------------------------------------------------

function partial(type: RedactType, v: string): string {
  if (type === "email") {
    const at = v.lastIndexOf("@");
    return `${v[0]}${"*".repeat(Math.max(1, at - 1))}${v.slice(at)}`;
  }
  // Keep the last four letters/digits; mask the rest, keeping separators.
  const chars = Array.from(v);
  let keep = 4;
  for (let i = chars.length - 1; i >= 0; i--) {
    if (/[\p{L}\p{N}]/u.test(chars[i])) {
      if (keep > 0) keep--;
      else chars[i] = "*";
    }
  }
  return chars.join("");
}

export function redactText(text: string, o: RedactOptions): RedactResult {
  let warning: string | undefined;
  const raw: Omit<Finding, "replacement">[] = [];
  const add = (re: RegExp, type: RedactType, group?: number, valid?: (m: string) => boolean) => {
    re.lastIndex = 0;
    let m: RegExpExecArray | null;
    let guard = 0;
    while ((m = re.exec(text)) && guard++ < 100000) {
      if (m[0] === "") {
        re.lastIndex++;
        continue;
      }
      const value = group ? m[group] : m[0];
      if (!value) continue;
      const start = group ? m.index + m[0].lastIndexOf(value) : m.index;
      if (valid && !valid(value)) continue;
      raw.push({ type, start, end: start + value.length, value });
    }
  };

  const words = o.customWords ? wordsRegex(o.customWords) : null;
  if (words) add(words, "custom");
  if (o.customRegex?.trim()) {
    try {
      add(compileCustomRegex(o.customRegex.trim()), "custom");
    } catch (e) {
      warning = e instanceof Error ? e.message : String(e);
    }
  }
  const enabled = new Set(o.categories);
  for (const d of DETECTORS) {
    const cat = CATEGORY_OF[d.type];
    if (cat && enabled.has(cat)) add(new RegExp(d.re.source, d.re.flags), d.type, d.group, d.valid);
  }

  // Earlier detectors win; within one, the earlier match wins. No overlaps.
  const taken: Omit<Finding, "replacement">[] = [];
  for (const f of raw) {
    if (!taken.some((t) => f.start < t.end && t.start < f.end)) taken.push(f);
  }
  taken.sort((a, b) => a.start - b.start);

  const pseudo = new Map<string, string>();
  const perType: Partial<Record<string, number>> = {};
  const counts: Partial<Record<RedactType, number>> = {};
  const findings: Finding[] = taken.map((f) => {
    counts[f.type] = (counts[f.type] ?? 0) + 1;
    const tag = TYPE_INFO[f.type].tag;
    let replacement: string;
    switch (o.style) {
      case "label":
        replacement = `[${tag}]`;
        break;
      case "redacted":
        replacement = "[REDACTED]";
        break;
      case "block":
        replacement = "█".repeat(Array.from(f.value).length);
        break;
      case "partial":
        replacement = partial(f.type, f.value);
        break;
      case "pseudonym": {
        const key = `${tag}\u0000${f.type === "email" || f.type === "custom" ? f.value.toLowerCase() : f.value.replace(/[\s-]/g, "")}`;
        if (!pseudo.has(key)) {
          perType[tag] = (perType[tag] ?? 0) + 1;
          pseudo.set(key, `[${tag}_${perType[tag]}]`);
        }
        replacement = pseudo.get(key)!;
        break;
      }
    }
    return { ...f, replacement };
  });

  const segments: RedactResult["segments"] = [];
  let pos = 0;
  for (const f of findings) {
    if (f.start > pos) segments.push({ text: text.slice(pos, f.start) });
    segments.push({ text: f.replacement, finding: f });
    pos = f.end;
  }
  if (pos < text.length) segments.push({ text: text.slice(pos) });
  return { output: segments.map((s) => s.text).join(""), findings, segments, counts, warning };
}
