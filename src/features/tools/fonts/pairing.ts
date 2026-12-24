import { CATEGORY_LABELS, FONTS, type FontFamily } from "./catalog";
import { msg } from "@/i18n/msg";
import { makeTranslate, type Translate } from "@/i18n/format";

/** How strongly a category wants to be the heading of a pair. */
const HEADING_RANK: Record<FontFamily["cat"], number> = { display: 4, handwriting: 4, serif: 3, sans: 2, mono: 1 };

/** Orders two families as [heading, body]: the more expressive one leads; ties keep the given order. */
export function headingFirst(a: FontFamily, b: FontFamily): [FontFamily, FontFamily] {
  return HEADING_RANK[b.cat] > HEADING_RANK[a.cat] ? [b, a] : [a, b];
}

export type CuratedPair = { id: string; group: string; heading: string; body: string; name: string; use: string };

/** Hand-picked heading/body pairs from the library. */
export const CURATED_PAIRS: CuratedPair[] = [
  { id: "playfair-display-lato", group: msg("Editorial"), heading: "playfair-display", body: "lato", name: msg("Classic editorial"), use: msg("Magazines, wedding sites, restaurant menus") },
  { id: "montserrat-lora", group: msg("Brand & agency"), heading: "montserrat", body: "lora", name: msg("Confident and warm"), use: msg("Agency sites, portfolios, newsletters") },
  { id: "fraunces-inter", group: msg("Startup & SaaS"), heading: "fraunces", body: "inter", name: msg("Soft serif, crisp UI"), use: msg("Product marketing, food and lifestyle brands") },
  { id: "dm-serif-display-dm-sans", group: msg("Startup & SaaS"), heading: "dm-serif-display", body: "dm-sans", name: msg("Same family DNA"), use: msg("Startups, landing pages") },
  { id: "instrument-serif-instrument-sans", group: msg("Brand & agency"), heading: "instrument-serif", body: "instrument-sans", name: msg("Studio minimal"), use: msg("Design studios, case studies") },
  { id: "space-grotesk-space-mono", group: msg("Tech & developer"), heading: "space-grotesk", body: "space-mono", name: msg("Tech zine"), use: msg("Developer tools, hackathons, changelogs") },
  { id: "bebas-neue-montserrat", group: msg("Bold & display"), heading: "bebas-neue", body: "montserrat", name: msg("Poster bold"), use: msg("Events, fitness, sport") },
  { id: "oswald-open-sans", group: msg("Editorial"), heading: "oswald", body: "open-sans", name: msg("News bulletin"), use: msg("Dashboards, news, sports scores") },
  { id: "cormorant-garamond-jost", group: msg("Luxury & fashion"), heading: "cormorant-garamond", body: "jost", name: msg("Quiet luxury"), use: msg("Fashion, interiors, boutique hotels") },
  { id: "bodoni-moda-jost", group: msg("Luxury & fashion"), heading: "bodoni-moda", body: "jost", name: msg("Fashion masthead"), use: msg("Lookbooks, beauty brands") },
  { id: "libre-baskerville-work-sans", group: msg("Editorial"), heading: "libre-baskerville", body: "work-sans", name: msg("Bookish modern"), use: msg("Publishers, essays, long reads") },
  { id: "merriweather-montserrat", group: msg("Editorial"), heading: "merriweather", body: "montserrat", name: msg("Readable report"), use: msg("Annual reports, NGOs, documentation") },
  { id: "roboto-slab-roboto", group: msg("Tech & developer"), heading: "roboto-slab", body: "roboto", name: msg("Android native"), use: msg("Apps, help centres") },
  { id: "abril-fatface-poppins", group: msg("Bold & display"), heading: "abril-fatface", body: "poppins", name: msg("Loud and friendly"), use: msg("Campaigns, posters, social graphics") },
  { id: "unbounded-manrope", group: msg("Bold & display"), heading: "unbounded", body: "manrope", name: msg("Web3 wide"), use: msg("Crypto, gaming, launches") },
  { id: "syne-inter", group: msg("Brand & agency"), heading: "syne", body: "inter", name: msg("Art school"), use: msg("Galleries, festivals, portfolios") },
  { id: "young-serif-outfit", group: msg("Playful & handmade"), heading: "young-serif", body: "outfit", name: msg("Cosy retro"), use: msg("Cafés, bakeries, podcasts") },
  { id: "gloock-urbanist", group: msg("Luxury & fashion"), heading: "gloock", body: "urbanist", name: msg("Gallery label"), use: msg("Architecture, photography") },
  { id: "newsreader-figtree", group: msg("Editorial"), heading: "newsreader", body: "figtree", name: msg("Modern newsroom"), use: msg("Blogs, newsletters, Substack-style sites") },
  { id: "eb-garamond-lato", group: msg("Editorial"), heading: "eb-garamond", body: "lato", name: msg("Scholarly"), use: msg("Universities, theses, literary sites") },
  { id: "cinzel-lato", group: msg("Luxury & fashion"), heading: "cinzel", body: "lato", name: msg("Monumental"), use: msg("Law firms, heritage, invitations") },
  { id: "alfa-slab-one-roboto", group: msg("Bold & display"), heading: "alfa-slab-one", body: "roboto", name: msg("Workshop sign"), use: msg("Craft beer, hardware, BBQ") },
  { id: "righteous-nunito-sans", group: msg("Playful & handmade"), heading: "righteous", body: "nunito-sans", name: msg("Retro arcade"), use: msg("Kids' brands, games, playful apps") },
  { id: "pacifico-quicksand", group: msg("Playful & handmade"), heading: "pacifico", body: "quicksand", name: msg("Beach café"), use: msg("Ice cream, surf, summer events") },
  { id: "great-vibes-cormorant-garamond", group: msg("Luxury & fashion"), heading: "great-vibes", body: "cormorant-garamond", name: msg("Wedding invitation"), use: msg("Invitations, place cards, stationery") },
  { id: "dancing-script-josefin-sans", group: msg("Playful & handmade"), heading: "dancing-script", body: "josefin-sans", name: msg("Handmade boutique"), use: msg("Florists, Etsy shops") },
  { id: "caveat-inter", group: msg("Playful & handmade"), heading: "caveat", body: "inter", name: msg("Margin notes"), use: msg("Annotations, onboarding, notebooks") },
  { id: "permanent-marker-karla", group: msg("Bold & display"), heading: "permanent-marker", body: "karla", name: msg("Street poster"), use: msg("Workshops, youth events") },
  { id: "plus-jakarta-sans-ibm-plex-mono", group: msg("Startup & SaaS"), heading: "plus-jakarta-sans", body: "ibm-plex-mono", name: msg("SaaS dashboard"), use: msg("B2B products, pricing pages") },
  { id: "sora-inter", group: msg("Startup & SaaS"), heading: "sora", body: "inter", name: msg("Fintech clean"), use: msg("Banking apps, crypto wallets") },
  { id: "bricolage-grotesque-newsreader", group: msg("Brand & agency"), heading: "bricolage-grotesque", body: "newsreader", name: msg("Indie magazine"), use: msg("Culture sites, zines") },
  { id: "archivo-black-archivo", group: msg("Bold & display"), heading: "archivo-black", body: "archivo", name: msg("Brutalist"), use: msg("Bold brands, manifestos") },
  { id: "raleway-merriweather", group: msg("Editorial"), heading: "raleway", body: "merriweather", name: msg("Elegant blog"), use: msg("Personal blogs, travel") },
  { id: "josefin-sans-playfair-display", group: msg("Brand & agency"), heading: "josefin-sans", body: "playfair-display", name: msg("Vintage geometric"), use: msg("Photography, events") },
  { id: "lexend-source-serif-4", group: msg("Startup & SaaS"), heading: "lexend", body: "source-serif-4", name: msg("Readable learning"), use: msg("Education, e-learning, accessibility-first sites") },
  { id: "geist-geist-mono", group: msg("Tech & developer"), heading: "geist", body: "geist-mono", name: msg("Developer docs"), use: msg("API docs, terminals, developer portfolios") },
  { id: "rozha-one-hind", group: msg("Hindi & bilingual"), heading: "rozha-one", body: "hind", name: msg("Hindi headline"), use: msg("Hindi news, Diwali campaigns, posters") },
  { id: "tiro-devanagari-hindi-noto-sans-devanagari", group: msg("Hindi & bilingual"), heading: "tiro-devanagari-hindi", body: "noto-sans-devanagari", name: msg("Hindi reading"), use: msg("Hindi books, government notices, long articles") },
  { id: "baloo-2-mukta", group: msg("Hindi & bilingual"), heading: "baloo-2", body: "mukta", name: msg("Friendly Hindi"), use: msg("Apps, schools, children's books in Hindi") },
  { id: "martel-poppins", group: msg("Hindi & bilingual"), heading: "martel", body: "poppins", name: msg("Bilingual brand"), use: msg("Hindi–English menus and packaging") },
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
export function suggestBodies(heading: FontFamily, pool: FontFamily[] = FONTS, limit = 6, t: Translate = makeTranslate(undefined)): PairSuggestion[] {
  const out: PairSuggestion[] = [];
  for (const b of pool) {
    if (b.slug === heading.slug || b.cat === "display" || b.cat === "handwriting") continue;
    if (heading.nativeScript && !b.subsets.includes(heading.nativeScript)) continue;
    const reasons: string[] = [];
    let score = 0;
    if (b.cat !== heading.cat) {
      score += b.cat === "mono" ? 1 : 3;
      reasons.push(t("{heading} heading with {body} body: clear contrast", { heading: t(CATEGORY_LABELS[heading.cat]), body: t(CATEGORY_LABELS[b.cat]).toLowerCase() }));
    } else if (b.style !== heading.style) {
      score += 1;
      reasons.push(t("Both {category}, but {first} vs {second}", { category: t(CATEGORY_LABELS[b.cat]).toLowerCase(), first: b.style.toLowerCase(), second: heading.style.toLowerCase() }));
    } else {
      score -= 2;
    }
    if (b.x === "tall") {
      score += 1;
      reasons.push(t("Tall x-height reads well at small sizes"));
    } else if (b.x === "low") score -= 1.5;
    if (b.x === heading.x) {
      score += 0.5;
      reasons.push(t("Matching x-height keeps sizes in step"));
    }
    if (b.weights.includes(400) && b.weights.includes(700)) score += 1;
    else score -= 1;
    if (heading.pairs.includes(b.slug) || b.pairs.includes(heading.slug)) {
      score += 3;
      reasons.unshift(t("Editor’s pick"));
    }
    if (b.pop) score += Math.max(0, 1 - b.pop / 50);
    if (heading.nativeScript) reasons.push(t("Covers {script}", { script: heading.nativeScript }));
    out.push({ body: b, score: Math.round(score * 100) / 100, reasons });
  }
  return out.sort((a, b) => b.score - a.score || a.body.family.localeCompare(b.body.family)).slice(0, limit);
}
