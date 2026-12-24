import { msg } from "@/i18n/msg";
import { makeTranslate, type Translate } from "@/i18n/format";
// Pure Web & SEO algorithms: RFC 3492 Punycode/IDN, keyword density n-grams,
// robots.txt parser/tester/generator, sitemap.xml parser/validator/generator,
// HTML SEO analyzer, heading audit, link extractor, schema markup builder,
// redirect rules generator, hreflang generator, meta/OG/Twitter tags, manifest, bandwidth.

/** Fills {placeholders} only; callers pass their `t` to get the page's language. */
const english: Translate = makeTranslate(undefined);

const BASE = 36;
const TMIN = 1;
const TMAX = 26;
const SKEW = 38;
const DAMP = 700;
const INITIAL_BIAS = 72;
const INITIAL_N = 128;

function adapt(delta: number, numpoints: number, firsttime: boolean): number {
  let d = firsttime ? Math.floor(delta / DAMP) : delta >> 1;
  d += Math.floor(d / numpoints);
  let k = 0;
  while (d > ((BASE - TMIN) * TMAX) >> 1) {
    d = Math.floor(d / (BASE - TMIN));
    k += BASE;
  }
  return Math.floor(k + ((BASE - TMIN + 1) * d) / (d + SKEW));
}

function digitToBasic(digit: number): number {
  return digit + 22 + 75 * (digit < 26 ? 1 : 0);
}

function basicToDigit(cp: number): number {
  if (cp - 48 < 10) return cp - 22;
  if (cp - 65 < 26) return cp - 65;
  if (cp - 97 < 26) return cp - 97;
  return BASE;
}

/** RFC 3492 Punycode encode of a single Unicode label (without `xn--`). */
export function punycodeEncode(input: string): string {
  const cps = Array.from(input).map((c) => c.codePointAt(0)!);
  const output: string[] = [];
  for (const cp of cps) {
    if (cp < 0x80) output.push(String.fromCodePoint(cp));
  }
  const basicLen = output.length;
  let handled = basicLen;
  if (basicLen > 0) output.push("-");

  let n = INITIAL_N;
  let delta = 0;
  let bias = INITIAL_BIAS;

  while (handled < cps.length) {
    let m = 0x10ffff;
    for (const cp of cps) {
      if (cp >= n && cp < m) m = cp;
    }
    delta += (m - n) * (handled + 1);
    n = m;
    for (const cp of cps) {
      if (cp < n) delta++;
      if (cp === n) {
        let q = delta;
        for (let k = BASE; ; k += BASE) {
          const t = k <= bias ? TMIN : k >= bias + TMAX ? TMAX : k - bias;
          if (q < t) break;
          output.push(String.fromCharCode(digitToBasic(t + ((q - t) % (BASE - t)))));
          q = Math.floor((q - t) / (BASE - t));
        }
        output.push(String.fromCharCode(digitToBasic(q)));
        bias = adapt(delta, handled + 1, handled === basicLen);
        delta = 0;
        handled++;
      }
    }
    delta++;
    n++;
  }
  return output.join("");
}

/** RFC 3492 Punycode decode of a label (without `xn--`). */
export function punycodeDecode(input: string): string {
  const output: number[] = [];
  const basic = input.lastIndexOf("-");
  let index = 0;

  if (basic > 0) {
    for (let j = 0; j < basic; j++) {
      const cp = input.charCodeAt(j);
      if (cp >= 0x80) throw new Error(msg("Invalid non-ASCII basic code point in Punycode."));
      output.push(cp);
    }
    index = basic + 1;
  }

  let n = INITIAL_N;
  let i = 0;
  let bias = INITIAL_BIAS;

  while (index < input.length) {
    const oldi = i;
    let w = 1;
    for (let k = BASE; ; k += BASE) {
      if (index >= input.length) throw new Error(msg("Unexpected end of Punycode input."));
      const digit = basicToDigit(input.charCodeAt(index++));
      if (digit >= BASE) throw new Error(msg("Invalid Punycode character."));
      i += digit * w;
      const t = k <= bias ? TMIN : k >= bias + TMAX ? TMAX : k - bias;
      if (digit < t) break;
      w *= BASE - t;
    }
    bias = adapt(i - oldi, output.length + 1, oldi === 0);
    n += Math.floor(i / (output.length + 1));
    i %= output.length + 1;
    output.splice(i, 0, n);
    i++;
  }
  return String.fromCodePoint(...output);
}

/** Converts a Unicode domain (or email domain) to Punycode ASCII (`xn--...`) and vice versa. */
export function domainToASCII(domain: string): string {
  return domain
    .trim()
    .split(".")
    .map((label) => (/^[\x00-\x7f]*$/.test(label) ? label.toLowerCase() : `xn--${punycodeEncode(label.toLowerCase())}`))
    .join(".");
}

export function domainToUnicode(domain: string): string {
  return domain
    .trim()
    .split(".")
    .map((label) => (label.toLowerCase().startsWith("xn--") ? punycodeDecode(label.slice(4)) : label))
    .join(".");
}

// ---------------- Keyword Density ----------------

const STOPWORDS = new Set([
  "the", "be", "to", "of", "and", "a", "in", "that", "have", "i", "it", "for", "not", "on", "with", "he",
  "as", "you", "do", "at", "this", "but", "his", "by", "from", "they", "we", "say", "her", "she", "or",
  "an", "will", "my", "one", "all", "would", "there", "their", "what", "so", "up", "out", "if", "about",
  "who", "get", "which", "go", "me", "when", "make", "can", "like", "no", "just", "him", "know", "take",
  "into", "your", "some", "could", "them", "see", "other", "than", "then", "now", "look", "only", "come",
  "its", "over", "also", "back", "after", "use", "two", "how", "our", "work", "first", "well", "way",
  "even", "new", "want", "because", "any", "these", "give", "most", "us", "is", "are", "was", "were", "has",
]);

export type KeywordStat = { term: string; count: number; densityPct: number };

export function stripHtmlTags(raw: string): string {
  return raw
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/\s+/g, " ")
    .trim();
}

export function analyzeKeywordDensity(
  input: string,
  options?: { stripHtml?: boolean; ignoreStopwords?: boolean; minWordLen?: number; targetKeyword?: string }
): {
  totalWords: number;
  filteredWords: number;
  uniqueWords: number;
  targetStats: { term: string; count: number; densityPct: number } | null;
  unigrams: KeywordStat[];
  bigrams: KeywordStat[];
  trigrams: KeywordStat[];
} {
  const cleanText = options?.stripHtml ? stripHtmlTags(input) : input;
  const rawTokens = cleanText
    .toLowerCase()
    .match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu) ?? [];

  const minLen = options?.minWordLen ?? 2;
  const tokens = rawTokens.filter((w) => w.length >= minLen && (!options?.ignoreStopwords || !STOPWORDS.has(w)));
  const totalWords = rawTokens.length;
  const denom = Math.max(1, totalWords);

  const countNgrams = (n: number): KeywordStat[] => {
    const map = new Map<string, number>();
    for (let i = 0; i <= tokens.length - n; i++) {
      const gram = tokens.slice(i, i + n).join(" ");
      map.set(gram, (map.get(gram) ?? 0) + 1);
    }
    return [...map.entries()]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, 25)
      .map(([term, count]) => ({ term, count, densityPct: (count * n * 100) / denom }));
  };

  let targetStats: { term: string; count: number; densityPct: number } | null = null;
  const kw = options?.targetKeyword?.trim().toLowerCase();
  if (kw) {
    const kwWords = kw.split(/\s+/).length;
    const escaped = kw.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const matches = cleanText.toLowerCase().match(new RegExp(`(?<!\\p{L})${escaped}(?!\\p{L})`, "gu")) ?? [];
    targetStats = {
      term: kw,
      count: matches.length,
      densityPct: (matches.length * kwWords * 100) / denom,
    };
  }

  return {
    totalWords,
    filteredWords: tokens.length,
    uniqueWords: new Set(tokens).size,
    targetStats,
    unigrams: countNgrams(1),
    bigrams: countNgrams(2),
    trigrams: countNgrams(3),
  };
}

// ---------------- robots.txt ----------------

export type RobotsIssue = { line: number; level: "error" | "warning"; message: string };
export type RobotsRule = { type: "allow" | "disallow"; path: string; line: number };
export type RobotsGroup = { agents: string[]; rules: RobotsRule[]; crawlDelay?: string };

export function parseRobotsTxt(content: string, t: Translate = english): {
  groups: RobotsGroup[];
  sitemaps: string[];
  issues: RobotsIssue[];
} {
  const lines = content.split(/\r?\n/);
  const groups: RobotsGroup[] = [];
  const sitemaps: string[] = [];
  const issues: RobotsIssue[] = [];
  let current: RobotsGroup | null = null;
  let seenRuleInGroup = false;

  lines.forEach((rawLine, idx) => {
    const lineNum = idx + 1;
    const stripped = rawLine.replace(/#.*$/, "").trim();
    if (!stripped) return;

    const colon = stripped.indexOf(":");
    if (colon === -1) {
      issues.push({ line: lineNum, level: "error", message: t("Syntax error: missing ':' in \"{line}\"", { line: stripped }) });
      return;
    }
    const key = stripped.slice(0, colon).trim().toLowerCase();
    const val = stripped.slice(colon + 1).trim();

    if (key === "user-agent") {
      if (!val) {
        issues.push({ line: lineNum, level: "error", message: t("Empty User-agent value.") });
        return;
      }
      if (!current || seenRuleInGroup) {
        current = { agents: [val], rules: [] };
        groups.push(current);
        seenRuleInGroup = false;
      } else {
        current.agents.push(val);
      }
    } else if (key === "disallow" || key === "allow") {
      if (!current) {
        issues.push({ line: lineNum, level: "error", message: t("{directive} appears before any User-agent directive.", { directive: key }) });
        return;
      }
      seenRuleInGroup = true;
      if (val && !val.startsWith("/") && !val.startsWith("*")) {
        issues.push({ line: lineNum, level: "warning", message: t("Path \"{path}\" should start with '/'.", { path: val }) });
      }
      current.rules.push({ type: key, path: val, line: lineNum });
    } else if (key === "sitemap") {
      if (!/^https?:\/\//i.test(val)) {
        issues.push({ line: lineNum, level: "error", message: t("Sitemap \"{url}\" must be a full http(s):// URL.", { url: val }) });
      }
      sitemaps.push(val);
    } else if (key === "crawl-delay") {
      if (!current) {
        issues.push({ line: lineNum, level: "error", message: t("Crawl-delay appears before User-agent.") });
      } else {
        current.crawlDelay = val;
        if (!/^\d+(\.\d+)?$/.test(val)) {
          issues.push({ line: lineNum, level: "warning", message: t("Invalid Crawl-delay number \"{value}\".", { value: val }) });
        }
      }
      issues.push({ line: lineNum, level: "warning", message: t("Note: Googlebot ignores Crawl-delay; Bing and Yandex honor it.") });
    } else if (key === "host") {
      issues.push({ line: lineNum, level: "warning", message: t("Host directive is deprecated / non-standard outside Yandex.") });
    } else {
      issues.push({ line: lineNum, level: "warning", message: t("Unknown directive \"{directive}\".", { directive: key }) });
    }
  });

  if (groups.length === 0 && lines.some((l) => l.trim())) {
    issues.push({ line: 1, level: "error", message: t("No User-agent group found.") });
  }
  return { groups, sitemaps, issues };
}

function robotsPatternMatches(pattern: string, urlPath: string): boolean {
  if (pattern === "") return false;
  const endAnchor = pattern.endsWith("$");
  const core = endAnchor ? pattern.slice(0, -1) : pattern;
  const regexStr =
    "^" +
    core
      .split("*")
      .map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
      .join(".*") +
    (endAnchor ? "$" : "");
  return new RegExp(regexStr).test(urlPath);
}

/** Tests whether `testPath` (e.g. `/admin/settings`) is allowed for `agent` using longest-match RFC 9309 precedence. */
export function testRobotsUrl(content: string, agent: string, testPath: string): {
  allowed: boolean;
  matchedRule: RobotsRule | null;
  matchedAgent: string | null;
} {
  const { groups } = parseRobotsTxt(content);
  const normPath = testPath.startsWith("http")
    ? new URL(testPath).pathname + new URL(testPath).search
    : testPath.startsWith("/")
      ? testPath
      : `/${testPath}`;

  const needle = agent.toLowerCase();
  const specific = groups.filter((g) => g.agents.some((a) => a.toLowerCase() === needle));
  const fallback = groups.filter((g) => g.agents.includes("*"));
  const chosen = specific.length > 0 ? specific : fallback;
  if (chosen.length === 0) return { allowed: true, matchedRule: null, matchedAgent: null };

  let bestRule: RobotsRule | null = null;
  for (const g of chosen) {
    for (const r of g.rules) {
      if (!r.path) continue;
      if (robotsPatternMatches(r.path, normPath)) {
        if (
          !bestRule ||
          r.path.length > bestRule.path.length ||
          (r.path.length === bestRule.path.length && r.type === "allow")
        ) {
          bestRule = r;
        }
      }
    }
  }
  return {
    allowed: bestRule ? bestRule.type === "allow" : true,
    matchedRule: bestRule,
    matchedAgent: chosen[0].agents[0] ?? null,
  };
}

export function buildRobotsTxt(opts: {
  defaultAccess: "allow" | "disallow";
  disallowPaths: string[];
  allowPaths: string[];
  sitemapUrl?: string;
  crawlDelay?: number;
  aiBotsAction?: "keep" | "block";
}): string {
  const lines: string[] = [];
  if (opts.aiBotsAction === "block") {
    for (const bot of ["GPTBot", "ChatGPT-User", "CCBot", "ClaudeBot", "Google-Extended", "anthropic-ai"]) {
      lines.push(`User-agent: ${bot}`);
      lines.push("Disallow: /", "");
    }
  }
  lines.push("User-agent: *");
  if (opts.defaultAccess === "disallow") {
    lines.push("Disallow: /");
    for (const p of opts.allowPaths.filter(Boolean)) lines.push(`Allow: ${p.startsWith("/") ? p : `/${p}`}`);
  } else {
    for (const p of opts.allowPaths.filter(Boolean)) lines.push(`Allow: ${p.startsWith("/") ? p : `/${p}`}`);
    const dis = opts.disallowPaths.filter(Boolean);
    if (dis.length === 0) lines.push("Disallow:");
    else for (const p of dis) lines.push(`Disallow: ${p.startsWith("/") ? p : `/${p}`}`);
  }
  if (opts.crawlDelay && opts.crawlDelay > 0) lines.push(`Crawl-delay: ${opts.crawlDelay}`);
  if (opts.sitemapUrl?.trim()) lines.push("", `Sitemap: ${opts.sitemapUrl.trim()}`);
  return lines.join("\n").trim() + "\n";
}

// ---------------- sitemap.xml ----------------

export type SitemapUrlEntry = { loc: string; lastmod?: string; changefreq?: string; priority?: string };

const VALID_CHANGEFREQ = new Set(["always", "hourly", "daily", "weekly", "monthly", "yearly", "never"]);

export function validateSitemapXml(xml: string, t: Translate = english): {
  valid: boolean;
  kind: "urlset" | "sitemapindex" | "unknown";
  urls: SitemapUrlEntry[];
  errors: string[];
  warnings: string[];
} {
  const errors: string[] = [];
  const warnings: string[] = [];
  const urls: SitemapUrlEntry[] = [];
  const trimmed = xml.trim();
  if (!trimmed) {
    return { valid: false, kind: "unknown", urls: [], errors: [t("Sitemap XML is empty.")], warnings: [] };
  }

  const hasUrlset = /<urlset[\s>]/i.test(trimmed) && /<\/urlset>/i.test(trimmed);
  const hasIndex = /<sitemapindex[\s>]/i.test(trimmed) && /<\/sitemapindex>/i.test(trimmed);
  const kind: "urlset" | "sitemapindex" | "unknown" = hasUrlset ? "urlset" : hasIndex ? "sitemapindex" : "unknown";
  if (kind === "unknown") {
    errors.push(t("Missing matching <urlset>...</urlset> or <sitemapindex>...</sitemapindex> root element."));
  }

  const blockTag = kind === "sitemapindex" ? "sitemap" : "url";
  const blocks = trimmed.match(new RegExp(`<${blockTag}[\\s>][\\s\\S]*?<\\/${blockTag}>`, "gi")) ?? [];
  const seen = new Set<string>();

  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i];
    const loc = /<loc>([\s\S]*?)<\/loc>/i.exec(b)?.[1]?.trim() ?? "";
    const lastmod = /<lastmod>([\s\S]*?)<\/lastmod>/i.exec(b)?.[1]?.trim();
    const changefreq = /<changefreq>([\s\S]*?)<\/changefreq>/i.exec(b)?.[1]?.trim();
    const priority = /<priority>([\s\S]*?)<\/priority>/i.exec(b)?.[1]?.trim();

    if (!loc) {
      errors.push(t("Entry #{n}: missing <loc> URL.", { n: i + 1 }));
      continue;
    }
    try {
      const parsed = new URL(loc);
      if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
        errors.push(t("Entry #{n}: <loc> must use http or https ({url}).", { n: i + 1, url: loc }));
      }
    } catch {
      errors.push(t("Entry #{n}: invalid absolute URL \"{url}\".", { n: i + 1, url: loc }));
    }
    if (seen.has(loc)) warnings.push(t("Duplicate URL: {url}", { url: loc }));
    seen.add(loc);

    if (lastmod && !/^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}(:\d{2})?(\.\d+)?(Z|[+-]\d{2}:\d{2})?)?$/.test(lastmod)) {
      warnings.push(t("Entry #{n}: <lastmod> \"{value}\" is not W3C/ISO-8601 format.", { n: i + 1, value: lastmod }));
    }
    if (changefreq && !VALID_CHANGEFREQ.has(changefreq.toLowerCase())) {
      errors.push(t("Entry #{n}: invalid <changefreq> \"{value}\".", { n: i + 1, value: changefreq }));
    }
    if (priority !== undefined) {
      const p = Number(priority);
      if (!Number.isFinite(p) || p < 0 || p > 1) {
        errors.push(t("Entry #{n}: <priority> \"{value}\" must be between 0.0 and 1.0.", { n: i + 1, value: priority }));
      }
    }
    urls.push({ loc, lastmod, changefreq, priority });
  }

  if (urls.length === 0 && kind !== "unknown") {
    errors.push(t("No <{tag}> entries found inside <{root}>.", { tag: blockTag, root: kind }));
  }
  if (urls.length > 50000) {
    errors.push(t("Sitemap contains {count} URLs, exceeding the 50,000 URL limit per file.", { count: urls.length }));
  }
  return { valid: errors.length === 0, kind, urls, errors, warnings };
}

function escapeXml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export function buildSitemapXml(entries: SitemapUrlEntry[]): string {
  const rows = entries
    .filter((e) => e.loc.trim())
    .map((e) => {
      const parts = [`    <loc>${escapeXml(e.loc.trim())}</loc>`];
      if (e.lastmod?.trim()) parts.push(`    <lastmod>${escapeXml(e.lastmod.trim())}</lastmod>`);
      if (e.changefreq?.trim()) parts.push(`    <changefreq>${escapeXml(e.changefreq.trim())}</changefreq>`);
      if (e.priority?.trim()) parts.push(`    <priority>${escapeXml(e.priority.trim())}</priority>`);
      return `  <url>\n${parts.join("\n")}\n  </url>`;
    });
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rows.join("\n")}\n</urlset>\n`;
}

// ---------------- HTML SEO Analyzer, Headings & Links ----------------

function parseAttr(tag: string, attr: string): string | null {
  const re = new RegExp(`\\b${attr}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s"'>]+))`, "i");
  const m = re.exec(tag);
  return m ? (m[1] ?? m[2] ?? m[3] ?? "") : null;
}

export type HeadingNode = { level: number; text: string };
export function extractHeadings(html: string, t: Translate = english): { headings: HeadingNode[]; warnings: string[] } {
  const headings: HeadingNode[] = [];
  const re = /<(h[1-6])\b[^>]*>([\s\S]*?)<\/\1>/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html)) !== null) {
    const level = Number(m[1][1]);
    const text = stripHtmlTags(m[2]);
    headings.push({ level, text: text || t("(empty heading)") });
  }
  const warnings: string[] = [];
  const h1Count = headings.filter((h) => h.level === 1).length;
  if (h1Count === 0) warnings.push(t("Missing <h1> tag: every page should have one clear main heading."));
  if (h1Count > 1) warnings.push(t("Found {count} <h1> tags: prefer a single <h1> per page.", { count: h1Count }));
  for (let i = 1; i < headings.length; i++) {
    if (headings[i].level - headings[i - 1].level > 1) {
      warnings.push(t("Skipped heading level: <h{from}> followed directly by <h{to}> (\"{text}\").", { from: headings[i - 1].level, to: headings[i].level, text: headings[i].text }));
    }
  }
  return { headings, warnings };
}

export type ExtractedLink = { url: string; text: string; kind: "internal" | "external" | "other"; rel: string };

export function extractLinks(html: string, baseUrl?: string, t: Translate = english): ExtractedLink[] {
  const baseHost = (() => {
    try {
      return baseUrl ? new URL(baseUrl).hostname.toLowerCase() : null;
    } catch {
      return null;
    }
  })();

  const links: ExtractedLink[] = [];
  const anchorRe = /<a\b([^>]*)>([\s\S]*?)<\/a>/gi;
  let m: RegExpExecArray | null;
  while ((m = anchorRe.exec(html)) !== null) {
    const href = parseAttr(m[1], "href") ?? "";
    const rel = parseAttr(m[1], "rel") ?? "";
    const text = stripHtmlTags(m[2]) || t("(no anchor text)");
    if (!href) continue;
    let kind: ExtractedLink["kind"] = "other";
    if (href.startsWith("/") || href.startsWith("#")) {
      kind = "internal";
    } else if (/^https?:\/\//i.test(href)) {
      try {
        const host = new URL(href).hostname.toLowerCase();
        kind = baseHost && (host === baseHost || host.endsWith(`.${baseHost}`)) ? "internal" : "external";
      } catch {
        kind = "other";
      }
    }
    links.push({ url: href, text, kind, rel });
  }

  if (links.length === 0) {
    // Fallback for plain text containing URLs
    const urlMatches = html.match(/https?:\/\/[^\s"'<>]+/gi) ?? [];
    for (const url of urlMatches) {
      links.push({ url, text: url, kind: "external", rel: "" });
    }
  }
  return links;
}

export type SeoAuditCheck = { label: string; status: "pass" | "warn" | "fail"; detail: string };

export function analyzeOnPageSeo(html: string, targetKeyword = "", t: Translate = english): {
  score: number;
  title: string;
  description: string;
  canonical: string;
  robots: string;
  wordCount: number;
  checks: SeoAuditCheck[];
} {
  const title = stripHtmlTags(/<title\b[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1] ?? "");
  const metaTags = html.match(/<meta\b[^>]*>/gi) ?? [];
  const findMeta = (nameOrProp: string): string => {
    for (const tag of metaTags) {
      const n = (parseAttr(tag, "name") ?? parseAttr(tag, "property") ?? "").toLowerCase();
      if (n === nameOrProp.toLowerCase()) return parseAttr(tag, "content") ?? "";
    }
    return "";
  };

  const description = findMeta("description");
  const robots = findMeta("robots");
  const viewport = findMeta("viewport");
  const ogTitle = findMeta("og:title");
  const canonicalTag = (html.match(/<link\b[^>]*>/gi) ?? []).find((tag) => (parseAttr(tag, "rel") ?? "").toLowerCase() === "canonical");
  const canonical = canonicalTag ? (parseAttr(canonicalTag, "href") ?? "") : "";
  const htmlLang = parseAttr(/<html\b[^>]*>/i.exec(html)?.[0] ?? "", "lang") ?? "";

  const { headings, warnings: headingWarnings } = extractHeadings(html, t);
  const h1 = headings.filter((h) => h.level === 1);
  const imgs = html.match(/<img\b[^>]*>/gi) ?? [];
  const imgsMissingAlt = imgs.filter((tag) => parseAttr(tag, "alt") === null || parseAttr(tag, "alt")?.trim() === "").length;
  const wordCount = (stripHtmlTags(html).match(/[\p{L}\p{N}]+/gu) ?? []).length;

  const checks: SeoAuditCheck[] = [];
  checks.push({
    label: t("Title tag"),
    status: !title ? "fail" : title.length >= 30 && title.length <= 60 ? "pass" : "warn",
    detail: !title ? t("Missing <title>.") : t("{count} chars (ideal 30–60).", { count: title.length }),
  });
  checks.push({
    label: t("Meta description"),
    status: !description ? "fail" : description.length >= 110 && description.length <= 160 ? "pass" : "warn",
    detail: !description ? t("Missing meta description.") : t("{count} chars (ideal 110–160).", { count: description.length }),
  });
  checks.push({
    label: t("H1 heading"),
    status: h1.length === 1 && headingWarnings.length === 0 ? "pass" : h1.length === 0 ? "fail" : "warn",
    detail: h1.length === 1 ? `"${h1[0].text}"` : t("Found {count} H1 tags.", { count: h1.length }),
  });
  checks.push({
    label: t("Canonical URL"),
    status: canonical ? "pass" : "warn",
    detail: canonical || t("No <link rel=\"canonical\"> found."),
  });
  checks.push({
    label: t("Mobile viewport & html lang"),
    status: viewport && htmlLang ? "pass" : "warn",
    detail: t("viewport: {viewport} · lang: {lang}", { viewport: viewport ? t("yes") : t("no"), lang: htmlLang || t("missing") }),
  });
  checks.push({
    label: t("Open Graph tags"),
    status: ogTitle ? "pass" : "warn",
    detail: ogTitle ? `og:title = "${ogTitle}"` : t("No og:title detected."),
  });
  checks.push({
    label: t("Image alt text"),
    status: imgs.length === 0 || imgsMissingAlt === 0 ? "pass" : "warn",
    detail: imgs.length === 0 ? t("No <img> tags.") : t("{done}/{total} images have alt text.", { done: imgs.length - imgsMissingAlt, total: imgs.length }),
  });
  if (robots && /noindex/i.test(robots)) {
    checks.push({ label: t("Robots meta"), status: "warn", detail: t("noindex detected (\"{value}\") — blocks search indexing.", { value: robots }) });
  }
  if (targetKeyword.trim()) {
    const kw = targetKeyword.trim().toLowerCase();
    const inTitle = title.toLowerCase().includes(kw);
    const inH1 = h1.some((x) => x.text.toLowerCase().includes(kw));
    checks.push({
      label: t("Keyword \"{keyword}\"", { keyword: targetKeyword.trim() }),
      status: inTitle && inH1 ? "pass" : inTitle || inH1 ? "warn" : "fail",
      detail: t("In title: {title} · In H1: {h1}", { title: inTitle ? t("yes") : t("no"), h1: inH1 ? t("yes") : t("no") }),
    });
  }

  const pts = checks.reduce((s, c) => s + (c.status === "pass" ? 1 : c.status === "warn" ? 0.5 : 0), 0);
  const score = Math.round((pts / Math.max(1, checks.length)) * 100);
  return { score, title, description, canonical, robots, wordCount, checks };
}

// ---------------- Redirects / Hreflang / Bandwidth ----------------

export type RedirectPlatform = "htaccess" | "nginx" | "netlify" | "vercel" | "cloudflare";

export function generateRedirectRules(
  rules: { from: string; to: string; code: "301" | "302" }[],
  platform: RedirectPlatform
): string {
  const clean = rules.filter((r) => r.from.trim() && r.to.trim());
  if (platform === "htaccess") {
    return clean
      .map((r) => `Redirect ${r.code} ${r.from.trim()} ${r.to.trim()}`)
      .join("\n");
  }
  if (platform === "nginx") {
    return clean
      .map((r) => {
        const kw = r.code === "301" ? "permanent" : "redirect";
        const path = r.from.trim().startsWith("^") ? r.from.trim() : `^${r.from.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`;
        return `rewrite ${path} ${r.to.trim()} ${kw};`;
      })
      .join("\n");
  }
  if (platform === "netlify" || platform === "cloudflare") {
    return clean
      .map((r) => `${r.from.trim()}  ${r.to.trim()}  ${r.code}`)
      .join("\n");
  }
  return JSON.stringify(
    {
      redirects: clean.map((r) => ({
        source: r.from.trim(),
        destination: r.to.trim(),
        permanent: r.code === "301",
      })),
    },
    null,
    2
  );
}

export function generateHreflangTags(
  entries: { hreflang: string; url: string }[],
  mode: "html" | "xml"
): string {
  const clean = entries.filter((e) => e.hreflang.trim() && e.url.trim());
  if (mode === "html") {
    return clean.map((e) => `<link rel="alternate" hreflang="${escapeXml(e.hreflang.trim())}" href="${escapeXml(e.url.trim())}" />`).join("\n");
  }
  const links = clean
    .map((e) => `    <xhtml:link rel="alternate" hreflang="${escapeXml(e.hreflang.trim())}" href="${escapeXml(e.url.trim())}" />`)
    .join("\n");
  const primaryUrl = clean[0]?.url.trim() ?? "https://example.com/";
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n  <url>\n    <loc>${escapeXml(primaryUrl)}</loc>\n${links}\n  </url>\n</urlset>`;
}

export function estimateWebsiteBandwidth(
  monthlyPageviews: number,
  avgPageSizeMb: number,
  redundancyFactor = 1.1
): {
  monthlyGb: number;
  monthlyTb: number;
  dailyGb: number;
  avgMbps: number;
  peakMbps: number;
} {
  const monthlyMb = monthlyPageviews * avgPageSizeMb * redundancyFactor;
  const monthlyGb = monthlyMb / 1000;
  const monthlyTb = monthlyGb / 1000;
  const dailyGb = monthlyGb / 30;
  const avgMbps = (monthlyGb * 8000) / (30 * 86400);
  const peakMbps = avgMbps * 2.5;
  return { monthlyGb, monthlyTb, dailyGb, avgMbps, peakMbps };
}
