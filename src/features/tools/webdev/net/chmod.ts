/**
 * Unix permission maths: a mode is a 12-bit number (setuid 4000, setgid 2000,
 * sticky 1000, then rwx for owner, group, others).
 */

import { UiError } from "../ui-error";
import { msg } from "@/i18n/msg";
import { makeTranslate, type Translate } from "@/i18n/format";
export const SETUID = 0o4000;
export const SETGID = 0o2000;
export const STICKY = 0o1000;

export type Who = "u" | "g" | "o";
export const WHO: { key: Who; label: string; shift: number }[] = [
  { key: "u", label: msg("Owner"), shift: 6 },
  { key: "g", label: msg("Group"), shift: 3 },
  { key: "o", label: msg("Others"), shift: 0 },
];
export const PERMS: { key: "r" | "w" | "x"; label: string; bit: number }[] = [
  { key: "r", label: msg("Read"), bit: 4 },
  { key: "w", label: msg("Write"), bit: 2 },
  { key: "x", label: msg("Execute"), bit: 1 },
];

/** "755", "0755", "4755" → mode number. */
export function parseOctal(text: string): number {
  const s = text.trim().replace(/^0o/i, "");
  if (!/^[0-7]{1,4}$/.test(s)) throw new UiError(msg("\"{text}\" is not an octal mode: use 3 or 4 digits from 0 to 7, e.g. 755 or 2775."), { text: text.trim() });
  return parseInt(s, 8);
}

/** Mode → "0755" (4 digits when special bits are set, else 3 unless `always4`). */
export function toOctal(mode: number, always4 = false): string {
  const s = (mode & 0o7777).toString(8);
  return always4 || mode & 0o7000 ? s.padStart(4, "0") : s.padStart(3, "0");
}

/** Mode → "rwxr-xr-x" with s/S/t/T for the special bits. */
export function toSymbolic(mode: number): string {
  const tri = (shift: number, special: boolean, ch: string) => {
    const r = mode & (4 << shift) ? "r" : "-";
    const w = mode & (2 << shift) ? "w" : "-";
    const xBit = mode & (1 << shift);
    const x = special ? (xBit ? ch : ch.toUpperCase()) : xBit ? "x" : "-";
    return r + w + x;
  };
  return tri(6, !!(mode & SETUID), "s") + tri(3, !!(mode & SETGID), "s") + tri(0, !!(mode & STICKY), "t");
}

/** "rwxr-xr-x" (optionally with a leading file-type char like "-" or "d") → mode. */
export function parseSymbolic(text: string): number {
  let s = text.trim();
  if (s.length === 10 && /^[-dlcbps]/.test(s)) s = s.slice(1);
  if (!/^[r-][w-][xsS-][r-][w-][xsS-][r-][w-][xtT-]$/.test(s)) {
    throw new UiError(msg("\"{text}\" is not a 9-character permission string like rwxr-xr-x (s/S and t/T allowed for special bits)."), { text: text.trim() });
  }
  let mode = 0;
  const triples = [s.slice(0, 3), s.slice(3, 6), s.slice(6, 9)];
  triples.forEach((t, i) => {
    const shift = 6 - i * 3;
    if (t[0] === "r") mode |= 4 << shift;
    if (t[1] === "w") mode |= 2 << shift;
    if (t[2] === "x" || t[2] === "s" || t[2] === "t") mode |= 1 << shift;
    if (t[2] === "s" || t[2] === "S") mode |= i === 0 ? SETUID : SETGID;
    if (t[2] === "t" || t[2] === "T") mode |= STICKY;
  });
  return mode;
}

/**
 * Applies a chmod symbolic expression ("u+x,go-w", "a=r", "+x", "o=u") to `mode`.
 * A bare "+x" (no who) acts on all three classes; this tool ignores umask for it.
 * `isDir` controls capital X (execute only for directories or if any x is set).
 */
export function applySymbolic(mode: number, expr: string, isDir = false): number {
  const clauses = expr.split(",").map((c) => c.trim()).filter(Boolean);
  if (!clauses.length) throw new Error(msg("Enter a symbolic mode such as u+x, go-w or a=r."));
  let m = mode & 0o7777;
  for (const clause of clauses) {
    const match = clause.match(/^([ugoa]*)((?:[+\-=][rwxXstugo]*)+)$/);
    if (!match) throw new UiError(msg("\"{clause}\" is not a valid clause. Use who (u, g, o, a), an operator (+, -, =) and permissions (r, w, x, X, s, t), e.g. g+w."), { clause });
    let who = match[1] || "a";
    if (who.includes("a")) who = "ugo";
    const ops = match[2].match(/[+\-=][rwxXstugo]*/g)!;
    for (const op of ops) {
      const sign = op[0];
      const perms = op.slice(1);
      let bits = 0;
      for (const cls of who) {
        const shift = cls === "u" ? 6 : cls === "g" ? 3 : 0;
        let tri = 0;
        for (const p of perms) {
          if (p === "r") tri |= 4;
          else if (p === "w") tri |= 2;
          else if (p === "x") tri |= 1;
          else if (p === "X") {
            if (isDir || m & 0o111) tri |= 1;
          } else if (p === "u" || p === "g" || p === "o") {
            const src = p === "u" ? 6 : p === "g" ? 3 : 0;
            tri |= (m >> src) & 7;
          } else if (p === "s") {
            if (cls === "u") bits |= SETUID;
            if (cls === "g") bits |= SETGID;
          } else if (p === "t") {
            if (cls === "o") bits |= STICKY;
          }
        }
        bits |= tri << shift;
      }
      if (sign === "+") m |= bits;
      else if (sign === "-") m &= ~bits;
      else {
        let clear = 0;
        for (const cls of who) {
          clear |= 7 << (cls === "u" ? 6 : cls === "g" ? 3 : 0);
          if (cls === "u") clear |= SETUID;
          if (cls === "g") clear |= SETGID;
          if (cls === "o") clear |= STICKY;
        }
        m = (m & ~clear) | bits;
      }
    }
  }
  return m & 0o7777;
}

/** umask → default permissions for new files (from 666) and directories (from 777). */
export function umaskDefaults(umask: number) {
  const u = umask & 0o777;
  return { file: 0o666 & ~u, dir: 0o777 & ~u };
}

export const WORLD_WRITABLE_WARNING = msg("Warning: everyone on the system can write to this. Avoid world-writable files unless you really need them.");

/** Plain-language description of a mode; pass `t` to get it in the page's language. */
export function explain(mode: number, t: Translate = makeTranslate(undefined)): string[] {
  const lines: string[] = [];
  const words = (tri: number) => {
    const w = PERMS.filter((p) => tri & p.bit).map((p) => t(p.label).toLowerCase());
    return w.length ? w.join(", ") : t("no access");
  };
  for (const w of WHO) lines.push(`${t(w.label)}: ${words((mode >> w.shift) & 7)}.`);
  if (mode & SETUID) lines.push(t("Setuid: an executable runs with the file owner's privileges."));
  if (mode & SETGID) lines.push(t("Setgid: an executable runs with the file's group; on a directory, new files inherit the directory's group."));
  if (mode & STICKY) lines.push(t("Sticky bit: in a shared directory (like /tmp), only a file's owner can delete or rename it."));
  if (mode & 0o002) lines.push(t(WORLD_WRITABLE_WARNING));
  return lines;
}

export const PRESETS: { mode: string; label: string; use: string }[] = [
  { mode: "644", label: "644", use: msg("Regular files: owner edits, everyone reads") },
  { mode: "755", label: "755", use: msg("Scripts, programs and directories") },
  { mode: "600", label: "600", use: msg("Private files: SSH keys, .env, secrets") },
  { mode: "700", label: "700", use: msg("Private directories and scripts (~/.ssh)") },
  { mode: "664", label: "664", use: msg("Group-editable files") },
  { mode: "775", label: "775", use: msg("Group-shared directories") },
  { mode: "400", label: "400", use: msg("Read-only for the owner (e.g. AWS .pem keys)") },
  { mode: "1777", label: "1777", use: msg("Shared temp directory like /tmp") },
  { mode: "777", label: "777", use: msg("Everyone can do everything (avoid)") },
];
