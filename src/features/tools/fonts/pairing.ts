import { CATEGORY_LABELS, FONTS, type FontFamily } from "./catalog";

/** How strongly a category wants to be the heading of a pair. */
const HEADING_RANK: Record<FontFamily["cat"], number> = { display: 4, handwriting: 4, serif: 3, sans: 2, mono: 1 };

/** Orders two families as [heading, body]: the more expressive one leads; ties keep the given order. */
export function headingFirst(a: FontFamily, b: FontFamily): [FontFamily, FontFamily] {
  return HEADING_RANK[b.cat] > HEADING_RANK[a.cat] ? [b, a] : [a, b];
}

export type CuratedPair = { id: string; group: string; heading: string; body: string; name: string; use: string };

/** Hand-picked heading/body pairs from the library. */
export const CURATED_PAIRS: CuratedPair[] = [
  { id: "playfair-display-lato", group: "Editorial", heading: "playfair-display", body: "lato", name: "Classic editorial", use: "Magazines, wedding sites, restaurant menus" },
  { id: "montserrat-lora", group: "Brand & agency", heading: "montserrat", body: "lora", name: "Confident and warm", use: "Agency sites, portfolios, newsletters" },
  { id: "fraunces-inter", group: "Startup & SaaS", heading: "fraunces", body: "inter", name: "Soft serif, crisp UI", use: "Product marketing, food and lifestyle brands" },
  { id: "dm-serif-display-dm-sans", group: "Startup & SaaS", heading: "dm-serif-display", body: "dm-sans", name: "Same family DNA", use: "Startups, landing pages" },
  { id: "instrument-serif-instrument-sans", group: "Brand & agency", heading: "instrument-serif", body: "instrument-sans", name: "Studio minimal", use: "Design studios, case studies" },
  { id: "space-grotesk-space-mono", group: "Tech & developer", heading: "space-grotesk", body: "space-mono", name: "Tech zine", use: "Developer tools, hackathons, changelogs" },
  { id: "bebas-neue-montserrat", group: "Bold & display", heading: "bebas-neue", body: "montserrat", name: "Poster bold", use: "Events, fitness, sport" },
  { id: "oswald-open-sans", group: "Editorial", heading: "oswald", body: "open-sans", name: "News bulletin", use: "Dashboards, news, sports scores" },
  { id: "cormorant-garamond-jost", group: "Luxury & fashion", heading: "cormorant-garamond", body: "jost", name: "Quiet luxury", use: "Fashion, interiors, boutique hotels" },
  { id: "bodoni-moda-jost", group: "Luxury & fashion", heading: "bodoni-moda", body: "jost", name: "Fashion masthead", use: "Lookbooks, beauty brands" },
  { id: "libre-baskerville-work-sans", group: "Editorial", heading: "libre-baskerville", body: "work-sans", name: "Bookish modern", use: "Publishers, essays, long reads" },
  { id: "merriweather-montserrat", group: "Editorial", heading: "merriweather", body: "montserrat", name: "Readable report", use: "Annual reports, NGOs, documentation" },
  { id: "roboto-slab-roboto", group: "Tech & developer", heading: "roboto-slab", body: "roboto", name: "Android native", use: "Apps, help centres" },
  { id: "abril-fatface-poppins", group: "Bold & display", heading: "abril-fatface", body: "poppins", name: "Loud and friendly", use: "Campaigns, posters, social graphics" },
  { id: "unbounded-manrope", group: "Bold & display", heading: "unbounded", body: "manrope", name: "Web3 wide", use: "Crypto, gaming, launches" },
  { id: "syne-inter", group: "Brand & agency", heading: "syne", body: "inter", name: "Art school", use: "Galleries, festivals, portfolios" },
  { id: "young-serif-outfit", group: "Playful & handmade", heading: "young-serif", body: "outfit", name: "Cosy retro", use: "Cafés, bakeries, podcasts" },
  { id: "gloock-urbanist", group: "Luxury & fashion", heading: "gloock", body: "urbanist", name: "Gallery label", use: "Architecture, photography" },
  { id: "newsreader-figtree", group: "Editorial", heading: "newsreader", body: "figtree", name: "Modern newsroom", use: "Blogs, newsletters, Substack-style sites" },
  { id: "eb-garamond-lato", group: "Editorial", heading: "eb-garamond", body: "lato", name: "Scholarly", use: "Universities, theses, literary sites" },
  { id: "cinzel-lato", group: "Luxury & fashion", heading: "cinzel", body: "lato", name: "Monumental", use: "Law firms, heritage, invitations" },
  { id: "alfa-slab-one-roboto", group: "Bold & display", heading: "alfa-slab-one", body: "roboto", name: "Workshop sign", use: "Craft beer, hardware, BBQ" },
  { id: "righteous-nunito-sans", group: "Playful & handmade", heading: "righteous", body: "nunito-sans", name: "Retro arcade", use: "Kids' brands, games, playful apps" },
  { id: "pacifico-quicksand", group: "Playful & handmade", heading: "pacifico", body: "quicksand", name: "Beach café", use: "Ice cream, surf, summer events" },
  { id: "great-vibes-cormorant-garamond", group: "Luxury & fashion", heading: "great-vibes", body: "cormorant-garamond", name: "Wedding invitation", use: "Invitations, place cards, stationery" },
  { id: "dancing-script-josefin-sans", group: "Playful & handmade", heading: "dancing-script", body: "josefin-sans", name: "Handmade boutique", use: "Florists, Etsy shops" },
  { id: "caveat-inter", group: "Playful & handmade", heading: "caveat", body: "inter", name: "Margin notes", use: "Annotations, onboarding, notebooks" },
  { id: "permanent-marker-karla", group: "Bold & display", heading: "permanent-marker", body: "karla", name: "Street poster", use: "Workshops, youth events" },
  { id: "plus-jakarta-sans-ibm-plex-mono", group: "Startup & SaaS", heading: "plus-jakarta-sans", body: "ibm-plex-mono", name: "SaaS dashboard", use: "B2B products, pricing pages" },
  { id: "sora-inter", group: "Startup & SaaS", heading: "sora", body: "inter", name: "Fintech clean", use: "Banking apps, crypto wallets" },
  { id: "bricolage-grotesque-newsreader", group: "Brand & agency", heading: "bricolage-grotesque", body: "newsreader", name: "Indie magazine", use: "Culture sites, zines" },
  { id: "archivo-black-archivo", group: "Bold & display", heading: "archivo-black", body: "archivo", name: "Brutalist", use: "Bold brands, manifestos" },
  { id: "raleway-merriweather", group: "Editorial", heading: "raleway", body: "merriweather", name: "Elegant blog", use: "Personal blogs, travel" },
  { id: "josefin-sans-playfair-display", group: "Brand & agency", heading: "josefin-sans", body: "playfair-display", name: "Vintage geometric", use: "Photography, events" },
  { id: "lexend-source-serif-4", group: "Startup & SaaS", heading: "lexend", body: "source-serif-4", name: "Readable learning", use: "Education, e-learning, accessibility-first sites" },
  { id: "geist-geist-mono", group: "Tech & developer", heading: "geist", body: "geist-mono", name: "Developer docs", use: "API docs, terminals, developer portfolios" },
  { id: "rozha-one-hind", group: "Hindi & bilingual", heading: "rozha-one", body: "hind", name: "Hindi headline", use: "Hindi news, Diwali campaigns, posters" },
  { id: "tiro-devanagari-hindi-noto-sans-devanagari", group: "Hindi & bilingual", heading: "tiro-devanagari-hindi", body: "noto-sans-devanagari", name: "Hindi reading", use: "Hindi books, government notices, long articles" },
  { id: "baloo-2-mukta", group: "Hindi & bilingual", heading: "baloo-2", body: "mukta", name: "Friendly Hindi", use: "Apps, schools, children's books in Hindi" },
  { id: "martel-poppins", group: "Hindi & bilingual", heading: "martel", body: "poppins", name: "Bilingual brand", use: "Hindi–English menus and packaging" },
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
