/**
 * URL helpers for the URL parser, URL cleaner, query string builder and UTM
 * builder. Query strings are handled as raw text (split on "&") rather than
 * through URLSearchParams, so parameters that are kept stay byte-for-byte as
 * they were and duplicate keys keep their order.
 */

import { UiError } from "../ui-error";
import { msg } from "@/i18n/msg";
import { makeTranslate, type Translate } from "@/i18n/format";

const en: Translate = makeTranslate(undefined);
export const DEFAULT_PORTS: Record<string, string> = { "http:": "80", "https:": "443", "ws:": "80", "wss:": "443", "ftp:": "21" };

/** Decodes a query component: "+" as space, invalid %-escapes left as typed. */
export function decodeQueryComponent(s: string, plusAsSpace = true): string {
  const t = plusAsSpace ? s.replace(/\+/g, " ") : s;
  try {
    return decodeURIComponent(t);
  } catch {
    return t.replace(/%([0-9a-fA-F]{2})/g, (m, h: string) => {
      const c = parseInt(h, 16);
      return c < 0x80 ? String.fromCharCode(c) : m;
    });
  }
}

export type QueryPair = { key: string; value: string; hasValue: boolean };

/** Splits a raw query string ("a=1&b", with or without "?") into decoded pairs. */
export function parseQuery(raw: string, plusAsSpace = true): QueryPair[] {
  const q = raw.replace(/^\?/, "");
  if (!q) return [];
  return q
    .split("&")
    .filter((p) => p !== "")
    .map((p) => {
      const eq = p.indexOf("=");
      return eq < 0
        ? { key: decodeQueryComponent(p, plusAsSpace), value: "", hasValue: false }
        : { key: decodeQueryComponent(p.slice(0, eq), plusAsSpace), value: decodeQueryComponent(p.slice(eq + 1), plusAsSpace), hasValue: true };
    });
}

/** Splits a URL string into [before query, raw query without "?", hash with "#"]. */
export function splitUrl(url: string): { base: string; query: string; hash: string } {
  const hashAt = url.indexOf("#");
  const hash = hashAt >= 0 ? url.slice(hashAt) : "";
  const rest = hashAt >= 0 ? url.slice(0, hashAt) : url;
  const qAt = rest.indexOf("?");
  return qAt >= 0 ? { base: rest.slice(0, qAt), query: rest.slice(qAt + 1), hash } : { base: rest, query: "", hash };
}

// ---------- URL parser ----------

export type UrlParts = {
  protocol: string;
  username: string;
  password: string;
  hostname: string;
  port: string;
  pathname: string;
  query: QueryPair[];
  hash: string;
};

export type ParsedUrl = { parts: UrlParts; href: string; origin: string; note?: string; special: boolean };

const SPECIAL = new Set(["http:", "https:", "ws:", "wss:", "ftp:", "file:"]);

/** Parses a URL; a bare host or path ("example.com/a") is read as https://. */
export function parseUrl(input: string): ParsedUrl {
  const s = input.trim();
  if (!s) throw new Error(msg("Paste a URL to break it into parts."));
  let note: string | undefined;
  let text = s;
  if (!/^[a-z][a-z0-9+.-]*:/i.test(s) || /^[^:/]+:\d+(\/|$)/.test(s)) {
    text = `https://${s.replace(/^\/\//, "")}`;
    note = msg("The URL has no scheme, so https:// was assumed.");
  }
  let u: URL;
  try {
    u = new URL(text);
  } catch {
    throw new UiError(msg("\"{s}\" is not a valid URL. Check for spaces in the host name or a stray character after the scheme."), { s });
  }
  const { query } = splitUrl(u.href);
  return {
    href: u.href,
    origin: u.origin,
    note,
    special: SPECIAL.has(u.protocol),
    parts: {
      protocol: u.protocol,
      username: decodeQueryComponent(u.username, false),
      password: decodeQueryComponent(u.password, false),
      hostname: u.hostname,
      port: u.port,
      pathname: u.pathname,
      query: parseQuery(query),
      hash: u.hash.replace(/^#/, ""),
    },
  };
}

/** Encodes a userinfo component (RFC 3986 userinfo excludes : @ / ? #). */
const encUser = (s: string) => encodeURIComponent(s);

/** Rebuilds a URL from (possibly edited) parts. Query keys/values are encoded with %20 for spaces. */
export function buildUrl(p: UrlParts): string {
  const protocol = p.protocol.endsWith(":") ? p.protocol : `${p.protocol}:`;
  const special = SPECIAL.has(protocol.toLowerCase());
  let out = protocol;
  if (special || p.hostname) {
    out += "//";
    if (p.username || p.password) out += `${encUser(p.username)}${p.password ? `:${encUser(p.password)}` : ""}@`;
    out += p.hostname;
    if (p.port) out += `:${p.port}`;
  }
  let path = p.pathname;
  if ((special || p.hostname) && path && !path.startsWith("/")) path = `/${path}`;
  out += path.replace(/[ "<>`]/g, (c) => encodeURIComponent(c));
  const q = p.query.map((r) => (r.hasValue || r.value ? `${encodeURIComponent(r.key)}=${encodeURIComponent(r.value)}` : encodeURIComponent(r.key))).join("&");
  if (q) out += `?${q}`;
  if (p.hash) out += `#${p.hash.replace(/^#/, "")}`;
  return out;
}

/** Decoded path segments, e.g. "/a%20b/c/" → ["a b", "c"]. */
export function pathSegments(pathname: string): string[] {
  return pathname
    .split("/")
    .filter(Boolean)
    .map((s) => decodeQueryComponent(s, false));
}

// ---------- URL cleaner ----------

type Matcher = string | RegExp;
export type TrackerGroup = { id: string; label: string; short: string; hint: string; params: Matcher[]; hosts?: RegExp };

export const TRACKER_GROUPS: TrackerGroup[] = [
  { id: "utm", label: msg("UTM campaign tags"), short: msg("UTM tags"), hint: msg("utm_source, utm_medium, utm_campaign, utm_term, utm_content, utm_id…"), params: [/^utm_/i] },
  {
    id: "ads",
    label: msg("Ad click IDs"), short: msg("Ad click IDs"),
    hint: msg("gclid, fbclid, msclkid, ttclid, twclid, yclid, dclid, gbraid, wbraid, li_fat_id, epik…"),
    params: ["gclid", "gclsrc", "dclid", "gbraid", "wbraid", "gad_source", "gad_campaignid", "fbclid", "msclkid", "yclid", "ttclid", "twclid", "li_fat_id", "epik", "sccid", "scclid", "irclickid", "rdt_cid", "wickedid", "srsltid", "obclid", "vmcid"],
  },
  {
    id: "email",
    label: msg("Email and marketing automation"), short: msg("Email marketing IDs"),
    hint: msg("Mailchimp mc_eid/mc_cid, HubSpot _hsenc/_hsmi/__hstc, Marketo mkt_tok, Vero, Klaviyo _kx…"),
    params: ["mc_eid", "mc_cid", "_hsenc", "_hsmi", "__hssc", "__hstc", "__hsfp", "hsctatracking", "mkt_tok", "vero_id", "vero_conv", "oly_anon_id", "oly_enc_id", "_kx", "ck_subscriber_id", "ml_subscriber", "ml_subscriber_hash", "sc_cid", "rb_clickid", "s_cid", "et_rid", "et_cid"],
  },
  {
    id: "analytics",
    label: msg("Analytics cross-domain IDs"), short: msg("Analytics IDs"),
    hint: msg("_ga, _gl (Google Analytics linker), s_kwcid and ef_id (Adobe), _openstat, cmpid…"),
    params: ["_ga", "_gl", "_gac", "s_kwcid", "ef_id", "_openstat", "cmpid", "icid", "trk_contact", "trk_msg", "trk_module", "trk_sid"],
  },
  {
    id: "social",
    label: msg("Social share IDs"), short: msg("Social share IDs"),
    hint: msg("igshid/igsh (Instagram), ref_src and ref_url (X/Twitter), trk/trkCampaign (LinkedIn), si on YouTube and Spotify links, share_id…"),
    params: ["igshid", "igsh", "ref_src", "ref_url", "trk", "trkcampaign", "lipi", "share_id", "mibextid", "rdid", "xmt", "slof"],
  },
  { id: "share-si", label: msg("si on YouTube and Spotify"), short: msg("si (YouTube, Spotify)"), hint: msg("Removed only on YouTube and Spotify links; elsewhere si can be a real parameter."), params: ["si", "pp", "feature"], hosts: /(^|\.)(youtube\.com|youtu\.be|spotify\.com|spotify\.link)$/i },
  {
    id: "amazon",
    label: msg("Amazon referral tags"), short: msg("Amazon tags"),
    hint: msg("pd_rd_*, pf_rd_*, ref_, _encoding, crid, sprefix, qid, sr, content-id… on amazon.* only. The affiliate tag= is kept unless you add it below."),
    params: [/^pd_rd_/i, /^pf_rd_/i, "ref_", "_encoding", "crid", "sprefix", "qid", "sr", "content-id", "dib", "dib_tag", "psc_ref", "linkcode", "linkid", "ascsubtag"],
    hosts: /(^|\.)amazon\.[a-z.]+$/i,
  },
];

export type CleanOptions = {
  groups: string[];
  /** Extra keys to strip; "name*" matches a prefix. */
  custom: string[];
  removeAllParams: boolean;
  removeHash: boolean;
};

export type CleanResult = { original: string; cleaned: string; removed: string[]; error?: string };

function hostOf(url: string): string {
  try {
    return new URL(url).hostname;
  } catch {
    return "";
  }
}

const matches = (m: Matcher, key: string) => (typeof m === "string" ? m === key.toLowerCase() : m.test(key));

/** Strips tracking parameters from one URL, keeping all other characters as they were. */
export function cleanUrl(url: string, opts: CleanOptions): CleanResult {
  const host = hostOf(url);
  if (!host && !/^[a-z][a-z0-9+.-]*:/i.test(url)) return { original: url, cleaned: url, removed: [], error: "Not a URL" };
  const { base, query, hash } = splitUrl(url);
  const removed: string[] = [];
  const kept: string[] = [];
  const groups = TRACKER_GROUPS.filter((g) => opts.groups.includes(g.id) && (!g.hosts || g.hosts.test(host)));
  const custom = opts.custom.map((c) => c.trim().toLowerCase()).filter(Boolean);
  for (const pair of query ? query.split("&") : []) {
    if (!pair) continue;
    const eq = pair.indexOf("=");
    const key = decodeQueryComponent(eq < 0 ? pair : pair.slice(0, eq));
    const drop =
      opts.removeAllParams ||
      groups.some((g) => g.params.some((m) => matches(m, key))) ||
      custom.some((c) => (c.endsWith("*") ? key.toLowerCase().startsWith(c.slice(0, -1)) : key.toLowerCase() === c));
    if (drop) removed.push(key);
    else kept.push(pair);
  }
  let outBase = base;
  // Amazon also hides a referral marker in the path: /dp/B000/ref=sr_1_1
  if (opts.groups.includes("amazon") && /(^|\.)amazon\.[a-z.]+$/i.test(host)) {
    const m = /\/ref=[^/?#]*$/.exec(outBase);
    if (m) {
      removed.push("/ref=… (path)");
      outBase = outBase.slice(0, m.index);
    }
  }
  let cleaned = outBase + (kept.length ? `?${kept.join("&")}` : "");
  if (hash && !opts.removeHash) cleaned += hash;
  else if (hash && opts.removeHash) removed.push(hash.length > 24 ? `${hash.slice(0, 24)}… (fragment)` : `${hash} (fragment)`);
  return { original: url, cleaned, removed };
}

const URL_RE = /\b(?:https?:\/\/|www\.)[^\s<>"'`]+/gi;

/** Trims sentence punctuation and unbalanced closing brackets from the end of a URL found in text. */
function trimUrlEnd(u: string): string {
  let s = u;
  for (;;) {
    const last = s[s.length - 1];
    if (/[.,;:!?'"]/.test(last)) s = s.slice(0, -1);
    else if (last === ")" && (s.match(/\(/g)?.length ?? 0) < (s.match(/\)/g)?.length ?? 0)) s = s.slice(0, -1);
    else if (last === "]" && (s.match(/\[/g)?.length ?? 0) < (s.match(/\]/g)?.length ?? 0)) s = s.slice(0, -1);
    else return s;
  }
}

/** Cleans every URL found in a block of text (one per line, or URLs inside prose). */
export function cleanText(text: string, opts: CleanOptions): { output: string; results: CleanResult[] } {
  const results: CleanResult[] = [];
  const output = text.replace(URL_RE, (raw) => {
    const url = trimUrlEnd(raw);
    const tail = raw.slice(url.length);
    const r = cleanUrl(url, opts);
    results.push(r);
    return r.cleaned + tail;
  });
  return { output, results };
}

// ---------- Query string builder ----------

export type QsOptions = {
  space: "plus" | "percent";
  arrays: "repeat" | "brackets" | "comma";
  sort: boolean;
  skipEmpty: boolean;
  leadingQuestion: boolean;
};

/** Builds a query string from key/value rows. Rows sharing a key form an array, written per `arrays`. */
export function buildQuery(rows: { key: string; value: string }[], o: QsOptions): string {
  const enc = (s: string) => {
    const e = encodeURIComponent(s);
    return o.space === "plus" ? e.replace(/%20/g, "+") : e;
  };
  let list = rows.filter((r) => r.key !== "" && !(o.skipEmpty && r.value === ""));
  if (o.sort) list = [...list].sort((a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : 0));
  const groups = new Map<string, string[]>();
  for (const r of list) groups.set(r.key, [...(groups.get(r.key) ?? []), r.value]);
  const parts: string[] = [];
  for (const [key, values] of groups) {
    if (values.length === 1 || o.arrays === "repeat") values.forEach((v) => parts.push(`${enc(key)}=${enc(v)}`));
    else if (o.arrays === "brackets") values.forEach((v) => parts.push(`${enc(key)}[]=${enc(v)}`));
    else parts.push(`${enc(key)}=${values.map(enc).join(",")}`);
  }
  const s = parts.join("&");
  return s && o.leadingQuestion ? `?${s}` : s;
}

/** Extracts the query part from a full URL, "?a=1", or a bare "a=1&b=2" string. */
export function extractQuery(input: string): string {
  const s = input.trim();
  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(s) || /^[^?=&]*\?/.test(s)) return splitUrl(s).query;
  return s.replace(/^\?/, "").split("#")[0];
}

// ---------- UTM builder ----------

export type UtmFields = { source: string; medium: string; campaign: string; term: string; content: string; id: string };
export type UtmOptions = { lowercase: boolean; spaces: "underscore" | "dash" | "plus" | "keep" };

export const UTM_KEYS: (keyof UtmFields)[] = ["source", "medium", "campaign", "id", "term", "content"];

export function normaliseUtmValue(v: string, o: UtmOptions): string {
  let s = v.trim();
  if (o.lowercase) s = s.toLowerCase();
  if (o.spaces === "underscore") s = s.replace(/\s+/g, "_");
  if (o.spaces === "dash") s = s.replace(/\s+/g, "-");
  return s;
}

/** Adds utm_* parameters to a URL, replacing any existing ones and keeping other params and the #fragment. */
export function buildUtmUrl(baseUrl: string, fields: UtmFields, o: UtmOptions, t: Translate = en): { url: string; error?: string } {
  const raw = baseUrl.trim();
  if (!raw) return { url: "", error: t("Enter the page URL people should land on.") };
  let u: URL;
  try {
    u = new URL(/^[a-z][a-z0-9+.-]*:/i.test(raw) ? raw : `https://${raw}`);
  } catch {
    return { url: "", error: t("\"{url}\" is not a valid URL.", { url: raw }) };
  }
  if (u.protocol !== "http:" && u.protocol !== "https:") return { url: "", error: t("UTM tags only work on http:// or https:// links.") };
  const href = /^[a-z][a-z0-9+.-]*:/i.test(raw) ? raw : `https://${raw}`;
  const { base, query, hash } = splitUrl(href);
  const keys = new Set(UTM_KEYS.filter((k) => fields[k].trim()).map((k) => `utm_${k}`));
  const kept = (query ? query.split("&") : []).filter((p) => p && !keys.has(decodeQueryComponent(p.split("=")[0]).toLowerCase()));
  const enc = (s: string) => (o.spaces === "plus" ? encodeURIComponent(s).replace(/%20/g, "+") : encodeURIComponent(s));
  const added = UTM_KEYS.filter((k) => fields[k].trim()).map((k) => `utm_${k}=${enc(normaliseUtmValue(fields[k], o))}`);
  const q = [...kept, ...added].join("&");
  const error = !fields.source.trim() ? t("utm_source is required by Google Analytics: say where the traffic comes from (google, newsletter, facebook…).") : undefined;
  return { url: base + (q ? `?${q}` : "") + hash, error };
}
