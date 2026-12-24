import Bowser from "bowser";
import { msg } from "@/i18n/msg";
import { makeTranslate, type Translate } from "@/i18n/format";

/** User-agent parsing (bowser) flattened for display, tables and reports. */
export type ParsedUa = {
  browser: string;
  browserVersion: string;
  engine: string;
  engineVersion: string;
  os: string;
  osVersion: string;
  osVersionName: string;
  platform: string;
  vendor: string;
  model: string;
  bot: boolean;
  /** Chrome-style reduced UA: the minor/build version and OS version are frozen placeholders. */
  reduced: boolean;
};

/** Fills {placeholders} only; callers pass their `t` to get the page's language. */
const english: Translate = makeTranslate(undefined);

const BOT_RE = /bot|crawler|spider|slurp|curl\/|wget\/|python-requests|httpclient|okhttp|go-http-client|headless|lighthouse|facebookexternalhit|preview/i;

export function parseUa(ua: string, t: Translate = english): ParsedUa {
  const r = ua.trim() ? Bowser.parse(ua.trim()) : { browser: {}, os: {}, platform: {}, engine: {} } as Bowser.Parser.ParsedResult;
  const browserVersion = r.browser.version ?? "";
  const reduced =
    /Chrome\/\d+\.0\.0\.0/.test(ua) && (/Windows NT 10\.0/.test(ua) || /Macintosh; Intel Mac OS X 10_15_7/.test(ua) || /Linux; Android 10; K\)/.test(ua) || /X11; Linux x86_64/.test(ua));
  const frozenMac = r.os.name === "macOS" && /Mac OS X 10[_.]15(?:[_.]7)?[;)\s]/.test(ua);
  // Non-browser clients (curl/8.7.1, python-requests/2.32) are "product/version" tokens bowser doesn't name.
  const tool = !r.browser.name ? /^([A-Za-z][\w.-]*)\/([\w.-]+)/.exec(ua.trim()) : null;
  return {
    browser: r.browser.name || tool?.[1] || "",
    browserVersion: browserVersion || tool?.[2] || "",
    engine: r.engine.name ?? "",
    engineVersion: r.engine.version ?? "",
    os: r.os.name ?? "",
    // Browsers freeze these: every Mac reports 10.15(.7), every Windows 10+ PC reports NT 10.0.
    osVersion: frozenMac ? t("10.15 or later") : (r.os.version ?? ""),
    osVersionName: frozenMac ? "" : r.os.name === "Windows" && r.os.version === "NT 10.0" ? t("10 or 11") : (r.os.versionName ?? ""),
    platform: r.platform.type || (tool ? "bot" : ""),
    vendor: r.platform.vendor ?? "",
    model: r.platform.model ?? "",
    bot: BOT_RE.test(ua) || r.platform.type === "bot",
    reduced,
  };
}

/** One-line summary like "Chrome 131 on Windows 10 (desktop)". */
export function summarizeUa(p: ParsedUa, t: Translate = english): string {
  if (!p.browser && !p.os) return t("Unknown client");
  const major = p.browserVersion.split(".")[0];
  const os = [p.os, p.osVersionName || p.osVersion].filter(Boolean).join(" ");
  const device = [p.vendor, p.model].filter(Boolean).join(" ");
  return [`${p.browser || t("Unknown browser")}${major ? ` ${major}` : ""}`, os && t("on {os}", { os }), (device || p.platform) && `(${[device, p.platform].filter(Boolean).join(", ")})`]
    .filter(Boolean)
    .join(" ");
}

export const UA_COLUMNS = [msg("User agent"), msg("Browser"), msg("Version"), msg("Engine"), msg("OS"), msg("OS version"), msg("Platform"), msg("Vendor"), msg("Model"), msg("Bot")];

/** Rows for bulk mode: one non-empty line per UA. */
export function bulkRows(text: string, t: Translate = english): string[][] {
  return text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .map((ua) => {
      const p = parseUa(ua, t);
      return [ua, p.browser || "—", p.browserVersion || "—", [p.engine, p.engineVersion].filter(Boolean).join(" ") || "—", p.os || "—", p.osVersionName ? `${p.osVersion} (${p.osVersionName})` : p.osVersion || "—", p.platform || "—", p.vendor || "—", p.model || "—", p.bot ? t("yes") : t("no")];
    });
}

export const SAMPLE_UAS: { label: string; ua: string }[] = [
  { label: "Chrome, Windows", ua: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36" },
  { label: "Safari, iPhone", ua: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1" },
  { label: "Firefox, Linux", ua: "Mozilla/5.0 (X11; Ubuntu; Linux x86_64; rv:128.0) Gecko/20100101 Firefox/128.0" },
  { label: "Edge, Windows", ua: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.0.0" },
  { label: "Samsung Internet", ua: "Mozilla/5.0 (Linux; Android 14; SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/25.0 Chrome/121.0.0.0 Mobile Safari/537.36" },
  { label: "Safari, Mac", ua: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Safari/605.1.15" },
  { label: "Chrome, Android", ua: "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36" },
  { label: "Googlebot", ua: "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)" },
  { label: "curl", ua: "curl/8.7.1" },
];
