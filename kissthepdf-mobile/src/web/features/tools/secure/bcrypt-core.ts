// Copied from kissthepdf-web/src/features/tools/secure/bcrypt-core.ts by scripts/sync-from-web.mjs (source sha256 a9c8e20b3ff8).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
/**
 * bcrypt helpers around bcryptjs (pure JS, BSD-3-Clause). Hashing and
 * verifying run in bcrypt.worker.ts so a high cost never freezes the page;
 * this file holds the parts that are pure and testable.
 */

export const MIN_COST = 4;
export const MAX_COST = 15;
/** OWASP's current minimum for bcrypt is a work factor of 10. */
export const DEFAULT_COST = 12;

export type ParsedBcrypt = { version: string; cost: number; salt: string; hash: string };

const BCRYPT_RE = /^\$(2[abxy])\$(\d{2})\$([./A-Za-z0-9]{22})([./A-Za-z0-9]{31})$/;

/** Splits "$2b$12$<22-char salt><31-char hash>" into its parts, or explains what's wrong. */
export function parseBcrypt(text: string): ParsedBcrypt | { error: string } {
  const s = text.trim();
  if (!s) return { error: "Paste a bcrypt hash." };
  if (!s.startsWith("$2")) return { error: "A bcrypt hash starts with $2a$, $2b$ or $2y$." };
  const m = BCRYPT_RE.exec(s);
  if (!m) return { error: `A bcrypt hash is exactly 60 characters ($2b$, a two-digit cost, $, then 53 characters of ./A–Z a–z 0–9). This one is ${s.length}.` };
  const cost = Number(m[2]);
  if (cost < 4 || cost > 31) return { error: `Cost ${cost} is outside bcrypt's range of 04–31.` };
  return { version: m[1], cost, salt: m[3], hash: m[4] };
}

/** bcrypt only uses the first 72 bytes of the UTF-8 password. */
export function utf8Length(s: string): number {
  return new TextEncoder().encode(s).length;
}

/** Rough time for a cost relative to a measured time at another cost (each +1 doubles the work). */
export function scaleTime(ms: number, fromCost: number, toCost: number): number {
  return ms * 2 ** (toCost - fromCost);
}

export type BcryptJob = { op: "hash"; password: string; cost: number } | { op: "verify"; password: string; hash: string };
export type BcryptRequest = BcryptJob & { id: number };
export type BcryptResponse =
  | { id: number; type: "progress"; value: number }
  | { id: number; type: "done"; result: string | boolean; ms: number }
  | { id: number; type: "error"; message: string };
