// Copied from kissthepdf-web/src/features/tools/social/bio-core.ts by scripts/sync-from-web.mjs (source sha256 9bb656825c07).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
/**
 * Bio generator (template-based, no AI) and the link-in-bio page builder's
 * HTML export. Pure functions, unit-tested in bio-core.test.ts.
 */

import { graphemeCount } from "../everyday/text-core";
import { LIMIT_BY_ID, type TextLimitId } from "./platforms";

/* ------------------------------------------------------------------ Bios */

export const BIO_TARGETS: TextLimitId[] = ["instagram-bio", "x-bio", "tiktok-bio", "threads-bio", "bluesky-bio", "linkedin-headline", "whatsapp-about"];

export type BioFields = {
  /** "Food photographer", "Product designer at Acme" */
  role: string;
  /** "street food, monsoon recipes" */
  topics: string;
  /** "home cooks", "early-stage founders" */
  audience: string;
  location: string;
  /** "Featured in Vogue India", "10 years in UX" */
  proof: string;
  /** "New recipe every Friday", "DM for collabs" */
  cta: string;
};

export type BioLayout = "lines" | "pipes" | "dots" | "sentence";

export const SEPARATORS: Record<Exclude<BioLayout, "lines" | "sentence">, string> = { pipes: " | ", dots: " · " };

const clean = (s: string) => s.replace(/\s+/g, " ").trim().replace(/[.;,]+$/, "");
const cap = (s: string) => (s ? s[0].toLocaleUpperCase() + s.slice(1) : s);

/** "a, b and c" from "a, b, c" (keeps the user's own separators otherwise). */
function topicList(s: string): string {
  const parts = s
    .split(/\s*[,;/]\s*|\s+&\s+|\s+and\s+/)
    .map(clean)
    .filter(Boolean);
  if (parts.length <= 1) return parts[0] ?? "";
  return `${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1]}`;
}

/** Joins parts in the chosen layout. */
export function joinBio(parts: string[], layout: BioLayout): string {
  const p = parts.map(clean).filter(Boolean);
  if (layout === "lines") return p.join("\n");
  if (layout === "sentence") return p.map((x) => (/[.!?]$/.test(x) ? x : `${x}.`)).join(" ");
  return p.join(SEPARATORS[layout]);
}

/** Every template the fields allow, in the chosen layout, de-duplicated. */
export function generateBios(f: BioFields, layout: BioLayout): string[] {
  const role = cap(clean(f.role));
  const topics = topicList(f.topics);
  const audience = clean(f.audience);
  const loc = clean(f.location);
  const proof = cap(clean(f.proof));
  const cta = cap(clean(f.cta));
  const based = loc ? `Based in ${loc}` : "";
  const t: string[][] = [
    [role, topics && `${cap(topics)}`, based, proof, cta],
    [role && loc ? `${role} in ${loc}` : role, topics && audience ? `Sharing ${topics} for ${audience}` : topics && `Sharing ${topics}`, cta],
    [audience && topics ? `Helping ${audience} with ${topics}` : topics && `All about ${topics}`, role, proof, cta],
    [role, proof, cta],
    [topics && `${cap(topics)}${loc ? ` from ${loc}` : ""}`, role, cta],
    [role && topics ? `${role} · ${topics}` : role, audience && `For ${audience}`, based, cta],
    [proof, role && audience ? `${role} for ${audience}` : role, cta],
  ];
  const out: string[] = [];
  for (const parts of t) {
    const filled = parts.filter((x) => x && x.trim());
    if (filled.length < 2) continue;
    // "Role · topics" must not be dotted again in pipe/dot layouts.
    const bio = joinBio(filled, layout).replace(/ · /g, layout === "pipes" ? " | " : " · ");
    if (!out.includes(bio)) out.push(bio);
  }
  return out;
}

export function bioLength(text: string): number {
  return graphemeCount(text);
}

export function limitFor(target: TextLimitId): number {
  return LIMIT_BY_ID.get(target)?.limit ?? 150;
}

/* ------------------------------------------------------------ Link in bio */

export type LinkItem = { id: string; label: string; url: string };

export type PageBackground = "solid" | "gradient" | "dots" | "grid" | "stripes" | "glow";
export type ButtonShadow = "none" | "soft" | "hard";

export type PageTheme = {
  bg: string;
  text: string;
  button: string;
  buttonText: string;
  shape: "pill" | "rounded" | "square";
  outline: boolean;
  font: string;
  /** Second background colour (gradient end, glow colour). */
  bg2?: string;
  background?: PageBackground;
  shadow?: ButtonShadow;
};

export type LinkPage = {
  name: string;
  bio: string;
  /** data: URL of the avatar, already downscaled. */
  avatar: string;
  links: LinkItem[];
  theme: PageTheme;
  /** Optional page description for search and link previews. */
  description: string;
};

export function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

/**
 * A safe href for a link the user typed, or null. Accepts http(s), mailto:
 * and tel:, adds https:// to bare domains, and rejects javascript:, data: and
 * anything else.
 */
export function normalizeUrl(raw: string): string | null {
  const s = raw.trim();
  if (!s) return null;
  if (/^mailto:[^\s@]+@[^\s@]+\.[^\s@]+$/i.test(s)) return s;
  if (/^tel:\+?[\d\s().-]{3,}$/i.test(s)) return s.replace(/\s/g, "");
  if (/^[^\s@:/]+@[^\s@]+\.[^\s@]+$/.test(s)) return `mailto:${s}`;
  const withScheme = /^[a-z][a-z0-9+.-]*:/i.test(s) ? s : `https://${s.replace(/^\/\//, "")}`;
  try {
    const u = new URL(withScheme);
    if (u.protocol !== "http:" && u.protocol !== "https:") return null;
    if (!u.hostname.includes(".") && u.hostname !== "localhost") return null;
    return u.href;
  } catch {
    return null;
  }
}

/** Is this a hex colour we can put in CSS as-is? */
const safeColor = (c: string, fallback: string) => (/^#[0-9a-f]{3,8}$/i.test(c.trim()) ? c.trim() : fallback);

/** A CSS font stack with only safe characters. */
const safeFont = (f: string) => f.replace(/[^\w\s,'"-]/g, "") || "system-ui, sans-serif";

export const RADIUS: Record<PageTheme["shape"], string> = { pill: "999px", rounded: "14px", square: "4px" };

/** "#rrggbb" + alpha → "rgba(r, g, b, a)" (3- and 6-digit hex; anything else → black). */
export function rgba(hex: string, a: number): string {
  let h = hex.trim().replace(/^#/, "");
  if (h.length === 3) h = [...h].map((c) => c + c).join("");
  const n = /^[0-9a-f]{6}/i.test(h) ? parseInt(h.slice(0, 6), 16) : 0;
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
}

/** The page's CSS `background` for a theme (patterns are pure CSS, no images). */
export function pageBackground(th: Pick<PageTheme, "bg" | "bg2" | "text" | "background">): string {
  const bg = safeColor(th.bg, "#fffaf0");
  const bg2 = safeColor(th.bg2 ?? "", bg);
  const fg = safeColor(th.text, "#1a1625");
  switch (th.background) {
    case "gradient":
      return `linear-gradient(160deg, ${bg} 0%, ${bg2} 100%)`;
    case "dots":
      return `radial-gradient(${rgba(fg, 0.13)} 1.2px, transparent 1.6px) 0 0 / 18px 18px, ${bg}`;
    case "grid":
      return `linear-gradient(${rgba(fg, 0.07)} 1px, transparent 1px) 0 0 / 24px 24px, linear-gradient(90deg, ${rgba(fg, 0.07)} 1px, transparent 1px) 0 0 / 24px 24px, ${bg}`;
    case "stripes":
      return `repeating-linear-gradient(135deg, ${rgba(fg, 0.05)} 0 12px, transparent 12px 24px), ${bg}`;
    case "glow":
      return `radial-gradient(circle at 15% 8%, ${bg2} 0, transparent 42%), radial-gradient(circle at 92% 88%, ${bg2} 0, transparent 46%), ${bg}`;
    default:
      return bg;
  }
}

/** The buttons' CSS `box-shadow` for a theme. */
export function buttonShadow(th: Pick<PageTheme, "text" | "shadow">): string {
  if (th.shadow === "hard") return `4px 4px 0 ${safeColor(th.text, "#1a1625")}`;
  if (th.shadow === "soft") return "0 6px 18px rgba(0, 0, 0, 0.16)";
  return "none";
}

/** Initials for the avatar placeholder. */
export function initials(name: string): string {
  const parts = name
    .split(/\s+/)
    .map((w) => Array.from(w.replace(/[^\p{L}\p{N}]/gu, "")))
    .filter((w) => w.length);
  if (!parts.length) return "";
  return (parts.length > 1 ? parts[0][0] + parts[parts.length - 1][0] : parts[0].slice(0, 2).join("")).toLocaleUpperCase();
}

/**
 * The whole page as one self-contained HTML file: no scripts, no external
 * requests (the avatar is embedded), works when opened from disk or any static
 * host.
 */
export function buildLinkPage(p: LinkPage): string {
  const th = p.theme;
  const fg = safeColor(th.text, "#1a1625");
  const btn = safeColor(th.button, "#5b3df5");
  const btnFg = safeColor(th.buttonText, "#ffffff");
  const name = p.name.trim() || "Your name";
  const links = p.links
    .map((l) => ({ label: l.label.trim(), href: normalizeUrl(l.url) }))
    .filter((l): l is { label: string; href: string } => Boolean(l.href));
  const avatar = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(p.avatar)
    ? `<img class="avatar" src="${p.avatar}" alt="${escapeHtml(name)}" width="112" height="112">`
    : `<div class="avatar initials" aria-hidden="true">${escapeHtml(initials(name) || "?")}</div>`;
  const desc = (p.description.trim() || p.bio.trim().replace(/\s+/g, " ")).slice(0, 200);
  const bioHtml = p.bio.trim() ? `\n    <p class="bio">${escapeHtml(p.bio.trim()).replace(/\n/g, "<br>")}</p>` : "";
  const items = links
    .map((l) => {
      const external = l.href.startsWith("http");
      return `      <li><a href="${escapeHtml(l.href)}"${external ? ' rel="noopener"' : ""}>${escapeHtml(l.label || l.href.replace(/^(https?:\/\/|mailto:|tel:)/, "").replace(/\/$/, ""))}</a></li>`;
    })
    .join("\n");
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(name)}</title>${desc ? `\n  <meta name="description" content="${escapeHtml(desc)}">\n  <meta property="og:title" content="${escapeHtml(name)}">\n  <meta property="og:description" content="${escapeHtml(desc)}">` : ""}
  <style>
    *, *::before, *::after { box-sizing: border-box; }
    body { margin: 0; min-height: 100vh; background: ${pageBackground(th)}; background-attachment: fixed; color: ${fg}; font-family: ${safeFont(th.font)}; line-height: 1.5; }
    main { max-width: 480px; margin: 0 auto; padding: 48px 20px 40px; text-align: center; }
    .avatar { display: block; width: 112px; height: 112px; margin: 0 auto 16px; border-radius: 50%; object-fit: cover; }
    .initials { display: flex; align-items: center; justify-content: center; background: ${btn}; color: ${btnFg}; font-size: 40px; font-weight: 700; }
    h1 { margin: 0 0 8px; font-size: 24px; line-height: 1.2; overflow-wrap: anywhere; }
    .bio { margin: 0 auto 28px; max-width: 36ch; font-size: 15px; opacity: .85; overflow-wrap: anywhere; }
    ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 12px; }
    a { display: block; padding: 14px 18px; border-radius: ${RADIUS[th.shape] ?? RADIUS.pill}; background: ${th.outline ? "transparent" : btn}; color: ${th.outline ? fg : btnFg}; border: 2px solid ${th.outline ? fg : btn}; box-shadow: ${buttonShadow(th)}; text-decoration: none; font-weight: 600; overflow-wrap: anywhere; transition: transform .15s ease; }
    a:hover { transform: translateY(-2px); }
    a:focus-visible { outline: 3px solid ${fg}; outline-offset: 3px; }
    @media (prefers-reduced-motion: reduce) { a { transition: none; } a:hover { transform: none; } }
  </style>
</head>
<body>
  <main>
    ${avatar}
    <h1>${escapeHtml(name)}</h1>${bioHtml}
    <ul>
${items}
    </ul>
  </main>
</body>
</html>
`;
}
