import { CATEGORY_LABELS, FONTS, type FontFamily } from "./catalog";

/** How strongly a category wants to be the heading of a pair. */
const HEADING_RANK: Record<FontFamily["cat"], number> = { display: 4, handwriting: 4, serif: 3, sans: 2, mono: 1 };

/** Orders two families as [heading, body]: the more expressive one leads; ties keep the given order. */
export function headingFirst(a: FontFamily, b: FontFamily): [FontFamily, FontFamily] {
  return HEADING_RANK[b.cat] > HEADING_RANK[a.cat] ? [b, a] : [a, b];
}

export type CuratedPair = { heading: string; body: string; name: string; use: string };

/** Hand-picked heading/body pairs from the library. */
export const CURATED_PAIRS: CuratedPair[] = [
  { heading: "playfair-display", body: "lato", name: "Classic editorial", use: "Magazines, wedding sites, restaurant menus" },
  { heading: "montserrat", body: "lora", name: "Confident and warm", use: "Agency sites, portfolios, newsletters" },
  { heading: "fraunces", body: "inter", name: "Soft serif, crisp UI", use: "Product marketing, food and lifestyle brands" },
  { heading: "dm-serif-display", body: "dm-sans", name: "Same family DNA", use: "Startups, landing pages" },
  { heading: "instrument-serif", body: "instrument-sans", name: "Studio minimal", use: "Design studios, case studies" },
  { heading: "space-grotesk", body: "space-mono", name: "Tech zine", use: "Developer tools, hackathons, changelogs" },
  { heading: "bebas-neue", body: "montserrat", name: "Poster bold", use: "Events, fitness, sport" },
  { heading: "oswald", body: "open-sans", name: "News bulletin", use: "Dashboards, news, sports scores" },
  { heading: "cormorant-garamond", body: "jost", name: "Quiet luxury", use: "Fashion, interiors, boutique hotels" },
  { heading: "bodoni-moda", body: "jost", name: "Fashion masthead", use: "Lookbooks, beauty brands" },
  { heading: "libre-baskerville", body: "work-sans", name: "Bookish modern", use: "Publishers, essays, long reads" },
  { heading: "merriweather", body: "montserrat", name: "Readable report", use: "Annual reports, NGOs, documentation" },
  { heading: "roboto-slab", body: "roboto", name: "Android native", use: "Apps, help centres" },
  { heading: "abril-fatface", body: "poppins", name: "Loud and friendly", use: "Campaigns, posters, social graphics" },
  { heading: "unbounded", body: "manrope", name: "Web3 wide", use: "Crypto, gaming, launches" },
  { heading: "syne", body: "inter", name: "Art school", use: "Galleries, festivals, portfolios" },
  { heading: "young-serif", body: "outfit", name: "Cosy retro", use: "Cafés, bakeries, podcasts" },
  { heading: "gloock", body: "urbanist", name: "Gallery label", use: "Architecture, photography" },
  { heading: "newsreader", body: "figtree", name: "Modern newsroom", use: "Blogs, newsletters, Substack-style sites" },
  { heading: "eb-garamond", body: "lato", name: "Scholarly", use: "Universities, theses, literary sites" },
  { heading: "cinzel", body: "lato", name: "Monumental", use: "Law firms, heritage, invitations" },
  { heading: "alfa-slab-one", body: "roboto", name: "Workshop sign", use: "Craft beer, hardware, BBQ" },
  { heading: "righteous", body: "nunito-sans", name: "Retro arcade", use: "Kids' brands, games, playful apps" },
  { heading: "pacifico", body: "quicksand", name: "Beach café", use: "Ice cream, surf, summer events" },
  { heading: "great-vibes", body: "cormorant-garamond", name: "Wedding invitation", use: "Invitations, place cards, stationery" },
  { heading: "dancing-script", body: "josefin-sans", name: "Handmade boutique", use: "Florists, Etsy shops" },
  { heading: "caveat", body: "inter", name: "Margin notes", use: "Annotations, onboarding, notebooks" },
  { heading: "permanent-marker", body: "karla", name: "Street poster", use: "Workshops, youth events" },
  { heading: "plus-jakarta-sans", body: "ibm-plex-mono", name: "SaaS dashboard", use: "B2B products, pricing pages" },
  { heading: "sora", body: "inter", name: "Fintech clean", use: "Banking apps, crypto wallets" },
  { heading: "bricolage-grotesque", body: "newsreader", name: "Indie magazine", use: "Culture sites, zines" },
  { heading: "archivo-black", body: "archivo", name: "Brutalist", use: "Bold brands, manifestos" },
  { heading: "raleway", body: "merriweather", name: "Elegant blog", use: "Personal blogs, travel" },
  { heading: "josefin-sans", body: "playfair-display", name: "Vintage geometric", use: "Photography, events" },
  { heading: "lexend", body: "source-serif-4", name: "Readable learning", use: "Education, e-learning, accessibility-first sites" },
  { heading: "geist", body: "geist-mono", name: "Developer docs", use: "API docs, terminals, developer portfolios" },
  { heading: "rozha-one", body: "hind", name: "Hindi headline", use: "Hindi news, Diwali campaigns, posters" },
  { heading: "tiro-devanagari-hindi", body: "noto-sans-devanagari", name: "Hindi reading", use: "Hindi books, government notices, long articles" },
  { heading: "baloo-2", body: "mukta", name: "Friendly Hindi", use: "Apps, schools, children's books in Hindi" },
  { heading: "martel", body: "poppins", name: "Bilingual brand", use: "Hindi–English menus and packaging" },
];

export type PairSuggestion = { body: FontFamily; score: number; reasons: string[] };

/**
 * Rule-based body suggestions for a heading font:
 * - contrast of classification (serif heading + sans body, or the reverse) scores highest;
 * - a body face must be readable: no display or handwriting faces, a tall or medium x-height,
 *   and at least a regular and a bold weight;
 * - similar x-height keeps the two faces looking the same size next to each other;
 * - editorial pairings and popularity break ties;
 * - for an Indian-script heading, the body must cover the same script.
 */
export function suggestBodies(heading: FontFamily, pool: FontFamily[] = FONTS, limit = 6): PairSuggestion[] {
  const out: PairSuggestion[] = [];
  for (const b of pool) {
    if (b.slug === heading.slug || b.cat === "display" || b.cat === "handwriting") continue;
    if (heading.nativeScript && !b.subsets.includes(heading.nativeScript)) continue;
    const reasons: string[] = [];
    let score = 0;
    if (b.cat !== heading.cat) {
      score += b.cat === "mono" ? 1 : 3;
      reasons.push(`${CATEGORY_LABELS[heading.cat]} heading with ${CATEGORY_LABELS[b.cat].toLowerCase()} body: clear contrast`);
    } else if (b.style !== heading.style) {
      score += 1;
      reasons.push(`Both ${CATEGORY_LABELS[b.cat].toLowerCase()}, but ${b.style.toLowerCase()} vs ${heading.style.toLowerCase()}`);
    } else {
      score -= 2;
    }
    if (b.x === "tall") {
      score += 1;
      reasons.push("Tall x-height reads well at small sizes");
    } else if (b.x === "low") score -= 1.5;
    if (b.x === heading.x) {
      score += 0.5;
      reasons.push("Matching x-height keeps sizes in step");
    }
    if (b.weights.includes(400) && b.weights.includes(700)) score += 1;
    else score -= 1;
    if (heading.pairs.includes(b.slug) || b.pairs.includes(heading.slug)) {
      score += 3;
      reasons.unshift("Editor’s pick");
    }
    if (b.pop) score += Math.max(0, 1 - b.pop / 50);
    if (heading.nativeScript) reasons.push(`Covers ${heading.nativeScript}`);
    out.push({ body: b, score: Math.round(score * 100) / 100, reasons });
  }
  return out.sort((a, b) => b.score - a.score || a.body.family.localeCompare(b.body.family)).slice(0, limit);
}
