// Copied from kissthepdf-web/src/features/tools/text/extract-core.ts by scripts/sync-from-web.mjs (source sha256 4766711655b0).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
/** Text Extractor: pull emails, links, phone numbers, numbers, hashtags, mentions and IPs out of text. */

export type ExtractKind = "emails" | "urls" | "phones" | "numbers" | "hashtags" | "mentions" | "ips";

export const EXTRACT_KINDS: { id: ExtractKind; label: string; singular: string }[] = [
  { id: "emails", label: "Emails", singular: "email address" },
  { id: "urls", label: "URLs", singular: "link" },
  { id: "phones", label: "Phone numbers", singular: "phone number" },
  { id: "numbers", label: "Numbers", singular: "number" },
  { id: "hashtags", label: "Hashtags", singular: "hashtag" },
  { id: "mentions", label: "Mentions", singular: "mention" },
  { id: "ips", label: "IP addresses", singular: "IP address" },
];

export const isExtractKind = (v: string): v is ExtractKind => EXTRACT_KINDS.some((k) => k.id === v);

const EMAIL = /(?<![\p{L}\p{N}._%+-])[\p{L}\p{N}](?:[\p{L}\p{N}._%+-]*[\p{L}\p{N}_%+-])?@(?:[\p{L}\p{N}](?:[\p{L}\p{N}-]*[\p{L}\p{N}])?\.)+\p{L}{2,}/gu;
const URL_RE = /\b(?:https?:\/\/|ftp:\/\/|www\.)[^\s<>"'`{}|\\^]+/gi;
const PHONE = /(?<![\w.])(?:\+\d{1,3}[\s.-]?)?(?:\(\d{1,5}\)[\s.-]?)?\d{2,5}(?:[\s.-]?\d{2,5}){1,5}(?![\w.]\d)/g;
/** Numbers; parts of IP addresses and versions (1.2.3) are skipped. */
const NUMBER = /(?<![\p{L}\d.,])[-+−]?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?(?:[eE][-+]?\d+)?(?![.\d]*\.\d)(?:\.(?!\d))?%?/gu;
const HASHTAG = /(?<![\p{L}\p{N}_&#/])#([\p{L}\p{M}\p{N}_]*[\p{L}_][\p{L}\p{M}\p{N}_]*)/gu;
const MENTION = /(?<![\p{L}\p{N}_.@/])@([A-Za-z0-9_](?:[A-Za-z0-9_.]*[A-Za-z0-9_])?)/gu;
const IPV4 = /(?<![\d.])(?:(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.){3}(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(?![\d.]\d)/g;

/** Trim punctuation that ends a sentence rather than the link; keep balanced brackets. */
export function trimUrl(url: string): string {
  let u = url;
  for (;;) {
    const last = u[u.length - 1];
    if (/[.,;:!?'"*]/.test(last)) u = u.slice(0, -1);
    else if (last === ")" && (u.match(/\(/g)?.length ?? 0) < (u.match(/\)/g)?.length ?? 0)) u = u.slice(0, -1);
    else if (last === "]" && (u.match(/\[/g)?.length ?? 0) < (u.match(/\]/g)?.length ?? 0)) u = u.slice(0, -1);
    else break;
  }
  return u;
}

function matchesFor(text: string, kind: ExtractKind): string[] {
  switch (kind) {
    case "emails":
      return [...text.matchAll(EMAIL)].map((m) => m[0]);
    case "urls":
      return [...text.matchAll(URL_RE)].map((m) => trimUrl(m[0])).filter((u) => u.length > 4 && !/^www\.?$/i.test(u));
    case "phones":
      return [...text.matchAll(PHONE)]
        .map((m) => m[0].trim())
        .filter((p) => {
          const digits = p.replace(/\D/g, "").length;
          if (digits < 7 || digits > 15) return false;
          if (/^\d{4}[-./]\d{1,2}[-./]\d{1,2}$|^\d{1,2}[-./]\d{1,2}[-./]\d{2,4}$/.test(p)) return false; // dates
          if (/^\d+$/.test(p) && digits > 12) return false; // long IDs, not phones
          return true;
        });
    case "numbers":
      return [...text.matchAll(NUMBER)].map((m) => m[0].replace(/\.$/, "").replace("−", "-"));
    case "hashtags":
      return [...text.matchAll(HASHTAG)].map((m) => `#${m[1]}`);
    case "mentions":
      return [...text.matchAll(MENTION)].map((m) => `@${m[1]}`);
    case "ips":
      return [...text.matchAll(IPV4)].map((m) => m[0]);
  }
}

export type ExtractOptions = {
  unique: boolean;
  sort: boolean;
  /** Compare case-insensitively when removing duplicates (emails, hashtags, mentions, domains). */
  ignoreCase: boolean;
};

export type ExtractItem = { value: string; count: number };

/** Extracted items in order of first appearance (or sorted), with how often each appeared. */
export function extract(text: string, kind: ExtractKind, o: ExtractOptions): { items: ExtractItem[]; total: number } {
  const all = matchesFor(text, kind);
  const fold = (s: string) => (o.ignoreCase && kind !== "urls" ? s.toLocaleLowerCase() : s);
  let items: ExtractItem[];
  if (o.unique) {
    const map = new Map<string, ExtractItem>();
    for (const v of all) {
      const k = fold(v);
      const hit = map.get(k);
      if (hit) hit.count++;
      else map.set(k, { value: o.ignoreCase && kind !== "urls" && kind !== "mentions" ? v.toLocaleLowerCase() : v, count: 1 });
    }
    items = [...map.values()];
  } else items = all.map((value) => ({ value, count: 1 }));
  if (o.sort) {
    if (kind === "numbers") items.sort((a, b) => toNumber(a.value) - toNumber(b.value));
    else items.sort((a, b) => a.value.localeCompare(b.value, undefined, { numeric: true, sensitivity: "base" }));
  }
  return { items, total: all.length };
}

/** The numeric value of an extracted number ("1,234.5" → 1234.5, "12%" → 12). */
export const toNumber = (s: string) => Number(s.replace(/[,%+]/g, ""));

/** Sum, min, max and mean of extracted numbers (percent signs ignored). */
export function numberStats(values: string[]): { count: number; sum: number; min: number; max: number; mean: number } | null {
  const nums = values.map(toNumber).filter(Number.isFinite);
  if (!nums.length) return null;
  const sum = nums.reduce((a, b) => a + b, 0);
  return { count: nums.length, sum, min: Math.min(...nums), max: Math.max(...nums), mean: sum / nums.length };
}

/** Domain counts for extracted emails or URLs. */
export function domains(values: string[], kind: "emails" | "urls"): ExtractItem[] {
  const map = new Map<string, number>();
  for (const v of values) {
    let d = "";
    if (kind === "emails") d = v.split("@")[1]?.toLowerCase() ?? "";
    else {
      try {
        d = new URL(/^www\./i.test(v) ? `http://${v}` : v).hostname.replace(/^www\./, "");
      } catch {
        d = "";
      }
    }
    if (d) map.set(d, (map.get(d) ?? 0) + 1);
  }
  return [...map.entries()].map(([value, count]) => ({ value, count })).sort((a, b) => b.count - a.count || a.value.localeCompare(b.value));
}

export type JoinStyle = "lines" | "comma" | "semicolon" | "space";
export const JOINERS: Record<JoinStyle, string> = { lines: "\n", comma: ", ", semicolon: "; ", space: " " };
