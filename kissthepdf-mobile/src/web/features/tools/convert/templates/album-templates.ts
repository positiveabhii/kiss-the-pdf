// Copied from kissthepdf-web/src/features/tools/convert/templates/album-templates.ts by scripts/sync-from-web.mjs (source sha256 412fb8c4f93d).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
import type { TemplateMeta } from "@/kit/template-types";
import { PLAIN_STYLE, type AlbumStyle } from "../ops/album-style";
import type { AlbumPerPage, FitMode } from "../ops/layout";

/**
 * Photo album layouts, each made for one real use. A template sets the page,
 * grid, spacing, colours, frame and caption style; your photos, their order
 * and your caption text are never touched.
 */
export interface AlbumSettings {
  pageSize: "A4" | "Letter";
  orientation: "portrait" | "landscape";
  perPage: AlbumPerPage;
  marginMm: number;
  gapMm: number;
  background: string;
  fit: FitMode;
  captions: boolean;
}

export interface AlbumTemplate extends TemplateMeta {
  settings: AlbumSettings;
  style: AlbumStyle;
  /** Suggested cover title (used as the field's placeholder). */
  coverHint?: string;
}

const s = (o: Partial<AlbumStyle>): AlbumStyle => ({ ...PLAIN_STYLE, ...o });
const page = (o: Partial<AlbumSettings>): AlbumSettings => ({
  pageSize: "A4",
  orientation: "portrait",
  perPage: 4,
  marginMm: 12,
  gapMm: 5,
  background: "#ffffff",
  fit: "fit",
  captions: false,
  ...o,
});

export const ALBUM_TEMPLATES: AlbumTemplate[] = [
  // Family & events
  {
    id: "wedding-classic",
    name: "Wedding classic",
    group: "Celebrations",
    description: "Two photos a page on ivory with a fine gold rule, italic serif captions and a title page.",
    tags: ["wedding", "anniversary", "engagement"],
    settings: page({ perPage: 2, marginMm: 18, gapMm: 10, background: "#fbf8f1", captions: true }),
    style: s({ borderPt: 0.75, borderColor: "#b89b5e", captionFont: "serif-italic", captionSize: 10, captionColor: "#5b4a2e", cover: true, coverFont: "serif-italic", coverAccent: "#b89b5e" }),
    coverHint: "Priya & Arjun · 14 February 2026",
  },
  {
    id: "wedding-modern",
    name: "Wedding modern",
    group: "Celebrations",
    description: "One photo per page, cropped full to wide white margins, with a clean sans title page.",
    tags: ["wedding", "minimal", "full page"],
    settings: page({ perPage: 1, marginMm: 22, background: "#ffffff", fit: "fill" }),
    style: s({ cover: true, coverFont: "sans", coverAccent: "#111827" }),
    coverHint: "Our wedding day",
  },
  {
    id: "baby-first-year",
    name: "Baby's first year",
    group: "Celebrations",
    description: "Four photos a page on soft peach with white mats, a light shadow and month captions.",
    tags: ["baby", "milestones", "family"],
    settings: page({ perPage: 4, marginMm: 14, gapMm: 8, background: "#fdf3ec", captions: true }),
    style: s({ matPt: 6, matColor: "#ffffff", shadow: true, captionFont: "sans-bold", captionSize: 9, captionColor: "#b45a4a", cover: true, coverFont: "serif", coverAccent: "#e8a598" }),
    coverHint: "Aarav's first year",
  },
  {
    id: "birthday-party",
    name: "Birthday party",
    group: "Celebrations",
    description: "Six instant-print frames a page on warm yellow, captions written in the white bottom mat.",
    tags: ["birthday", "party", "instant print"],
    settings: page({ perPage: 6, marginMm: 12, gapMm: 7, background: "#fff4d6", captions: true }),
    style: s({ matPt: 5, matBottomPt: 18, matColor: "#ffffff", shadow: true, captionFont: "sans", captionSize: 8.5, captionInMat: true }),
  },
  {
    id: "graduation",
    name: "Graduation",
    group: "Celebrations",
    description: "Landscape pairs on deep navy with thin white mats and serif captions.",
    tags: ["graduation", "convocation", "school"],
    settings: page({ orientation: "landscape", perPage: 2, marginMm: 16, gapMm: 10, background: "#14213d", captions: true }),
    style: s({ matPt: 3, matColor: "#ffffff", captionFont: "serif", captionSize: 10, cover: true, coverFont: "serif", coverAccent: "#d4a72c" }),
    coverHint: "Class of 2026",
  },
  {
    id: "family-reunion",
    name: "Family reunion",
    group: "Celebrations",
    description: "Nine photos a page, tightly spaced, with name captions under each.",
    tags: ["family", "group", "names"],
    settings: page({ perPage: 9, marginMm: 10, gapMm: 4, background: "#ffffff", fit: "fill", captions: true }),
    style: s({ captionFont: "sans", captionSize: 7.5 }),
  },
  // Travel
  {
    id: "travel-journal",
    name: "Travel journal",
    group: "Travel",
    description: "Kraft-paper pages with instant-print frames and typewriter captions in the mat.",
    tags: ["travel", "trip", "journal", "holiday"],
    settings: page({ orientation: "landscape", perPage: 2, marginMm: 16, gapMm: 12, background: "#efe6d6", captions: true }),
    style: s({ matPt: 7, matBottomPt: 24, matColor: "#fffdf8", shadow: true, captionFont: "mono", captionSize: 9, captionInMat: true, captionColor: "#3f3a33", cover: true, coverFont: "mono", coverAccent: "#a16207" }),
    coverHint: "Kerala backwaters · Oct 2026",
  },
  {
    id: "road-trip-polaroids",
    name: "Road trip frames",
    group: "Travel",
    description: "Six instant-print frames a page on stone grey for quick trip recaps.",
    tags: ["road trip", "instant print", "holiday"],
    settings: page({ perPage: 6, marginMm: 12, gapMm: 8, background: "#e7e2d8", captions: true }),
    style: s({ matPt: 5, matBottomPt: 18, matColor: "#ffffff", shadow: true, captionFont: "sans", captionSize: 8, captionInMat: true }),
  },
  {
    id: "city-guide",
    name: "City guide",
    group: "Travel",
    description: "Landscape 2×2 grid, photos cropped to fill, bold uppercase place names.",
    tags: ["city", "guide", "places"],
    settings: page({ orientation: "landscape", perPage: 4, marginMm: 12, gapMm: 6, background: "#ffffff", fit: "fill", captions: true }),
    style: s({ captionFont: "sans-bold", captionSize: 8, captionUpper: true, captionColor: "#0f766e" }),
  },
  {
    id: "postcard-grid",
    name: "Postcard grid",
    group: "Travel",
    description: "Four postcard-style photos per landscape page with white borders and a grey hairline.",
    tags: ["postcard", "travel", "border"],
    settings: page({ orientation: "landscape", perPage: 4, marginMm: 14, gapMm: 9, background: "#f1f5f9", fit: "fill" }),
    style: s({ matPt: 6, matColor: "#ffffff", borderPt: 0.5, borderColor: "#cbd5e1" }),
  },
  // Portfolio
  {
    id: "portfolio-minimal",
    name: "Portfolio minimal",
    group: "Portfolio",
    description: "One landscape photo a page, generous white space, small uppercase titles.",
    tags: ["portfolio", "photography", "minimal"],
    settings: page({ orientation: "landscape", perPage: 1, marginMm: 24, background: "#ffffff", captions: true }),
    style: s({ captionFont: "sans", captionSize: 8, captionUpper: true, captionColor: "#64748b", cover: true, coverFont: "sans", coverAccent: "#0f172a" }),
    coverHint: "Selected work 2026",
  },
  {
    id: "black-gallery",
    name: "Black gallery",
    group: "Portfolio",
    description: "Photos on near-black pages, the way galleries show prints, with light captions.",
    tags: ["dark", "gallery", "exhibition"],
    settings: page({ orientation: "landscape", perPage: 1, marginMm: 18, background: "#111111", captions: true }),
    style: s({ captionFont: "sans", captionSize: 8.5, cover: true, coverFont: "sans", coverAccent: "#a3a3a3" }),
    coverHint: "Exhibition prints",
  },
  {
    id: "architecture-portfolio",
    name: "Architecture",
    group: "Portfolio",
    description: "Landscape pairs cropped edge to edge with a narrow gap, for buildings and interiors.",
    tags: ["architecture", "interiors", "projects"],
    settings: page({ orientation: "landscape", perPage: 2, marginMm: 12, gapMm: 3, background: "#f5f5f4", fit: "fill", captions: true }),
    style: s({ captionFont: "sans", captionSize: 8, captionColor: "#44403c" }),
  },
  {
    id: "photo-essay",
    name: "Photo essay",
    group: "Portfolio",
    description: "One portrait photo per page with an italic serif caption, like a printed essay.",
    tags: ["essay", "story", "documentary"],
    settings: page({ perPage: 1, marginMm: 20, background: "#ffffff", captions: true }),
    style: s({ captionFont: "serif-italic", captionSize: 11, captionColor: "#1f2937", cover: true, coverFont: "serif", coverAccent: "#9a3412" }),
    coverHint: "A day at the harbour",
  },
  {
    id: "lookbook-full-bleed",
    name: "Lookbook grid",
    group: "Portfolio",
    description: "Four photos per page edge to edge with no margins, for fashion and product lookbooks.",
    tags: ["lookbook", "fashion", "full bleed"],
    settings: page({ perPage: 4, marginMm: 0, gapMm: 0, background: "#ffffff", fit: "fill" }),
    style: s({}),
  },
  // Business
  {
    id: "real-estate-listing",
    name: "Property listing",
    group: "Business",
    description: "Six cropped room photos a page with bold room captions and a cover for the address.",
    tags: ["real estate", "property", "rental", "listing"],
    settings: page({ perPage: 6, marginMm: 12, gapMm: 5, background: "#ffffff", fit: "fill", captions: true }),
    style: s({ captionFont: "sans-bold", captionSize: 8.5, captionColor: "#134e4a", cover: true, coverFont: "sans-bold", coverAccent: "#0d9488" }),
    coverHint: "3 BHK, Indiranagar, Bengaluru",
  },
  {
    id: "product-catalogue",
    name: "Product catalogue",
    group: "Business",
    description: "Nine products a page shown whole on white with a hairline frame and the product name.",
    tags: ["catalogue", "products", "shop", "sku"],
    settings: page({ perPage: 9, marginMm: 12, gapMm: 6, background: "#ffffff", captions: true }),
    style: s({ matPt: 4, matColor: "#ffffff", borderPt: 0.5, borderColor: "#d4d4d8", captionFont: "sans", captionSize: 7.5 }),
  },
  {
    id: "menu-dish-gallery",
    name: "Menu dish gallery",
    group: "Business",
    description: "Four dishes a page on warm cream with serif dish names, for menus and tasting notes.",
    tags: ["restaurant", "menu", "food", "cafe"],
    settings: page({ perPage: 4, marginMm: 14, gapMm: 8, background: "#fff9f0", fit: "fill", captions: true }),
    style: s({ captionFont: "serif", captionSize: 10, captionColor: "#7c2d12" }),
  },
  {
    id: "event-recap",
    name: "Event recap",
    group: "Business",
    description: "Six landscape shots per page, cropped to fill, with short captions for reports and decks.",
    tags: ["event", "conference", "report"],
    settings: page({ orientation: "landscape", perPage: 6, marginMm: 12, gapMm: 5, background: "#ffffff", fit: "fill", captions: true }),
    style: s({ captionFont: "sans", captionSize: 8, cover: true, coverFont: "sans-bold", coverAccent: "#4f46e5" }),
    coverHint: "Annual meet 2026 · highlights",
  },
  {
    id: "site-inspection",
    name: "Site inspection",
    group: "Business",
    description: "Six whole photos a page with a border and monospaced captions for evidence and snag lists.",
    tags: ["inspection", "snag list", "evidence", "construction"],
    settings: page({ perPage: 6, marginMm: 12, gapMm: 6, background: "#ffffff", captions: true }),
    style: s({ borderPt: 0.75, borderColor: "#94a3b8", captionFont: "mono", captionSize: 7.5, captionColor: "#0f172a" }),
  },
  {
    id: "before-after",
    name: "Before and after",
    group: "Business",
    description: "Two photos side by side on a landscape page with bold captions to compare work.",
    tags: ["before after", "renovation", "comparison"],
    settings: page({ orientation: "landscape", perPage: 2, marginMm: 14, gapMm: 8, background: "#ffffff", captions: true }),
    style: s({ captionFont: "sans-bold", captionSize: 10, captionUpper: true, captionColor: "#111827" }),
  },
  // Memories
  {
    id: "yearbook",
    name: "Yearbook",
    group: "Memories",
    description: "Nine portraits a page, cropped evenly, thin white mats and bold names underneath.",
    tags: ["yearbook", "school", "class", "names"],
    settings: page({ perPage: 9, marginMm: 12, gapMm: 5, background: "#eef2ff", fit: "fill", captions: true }),
    style: s({ matPt: 2.5, matColor: "#ffffff", captionFont: "sans-bold", captionSize: 7.5, captionColor: "#312e81", cover: true, coverFont: "sans-bold", coverAccent: "#4338ca" }),
    coverHint: "Class 10 B · 2026",
  },
  {
    id: "memorial-tribute",
    name: "Memorial tribute",
    group: "Memories",
    description: "One photo per page in a wide white mat on warm grey, with a quiet serif caption.",
    tags: ["memorial", "tribute", "remembrance"],
    settings: page({ perPage: 1, marginMm: 26, background: "#f2efea", captions: true }),
    style: s({ matPt: 14, matColor: "#ffffff", shadow: true, captionFont: "serif-italic", captionSize: 11, captionColor: "#44403c", cover: true, coverFont: "serif", coverAccent: "#a8a29e" }),
    coverHint: "In loving memory",
  },
  {
    id: "pet-album",
    name: "Pet album",
    group: "Memories",
    description: "Four instant-print frames a page on mint green with names in the bottom mat.",
    tags: ["pets", "dog", "cat", "instant print"],
    settings: page({ perPage: 4, marginMm: 14, gapMm: 10, background: "#e6f4ee", captions: true }),
    style: s({ matPt: 6, matBottomPt: 22, matColor: "#ffffff", shadow: true, captionFont: "sans-bold", captionSize: 9.5, captionInMat: true, captionColor: "#166534" }),
  },
  {
    id: "print-cut-sheet",
    name: "Cut-out print sheet",
    group: "Memories",
    description: "Four photos cropped to fill with thin gaps, ready to print and trim for frames or scrapbooks.",
    tags: ["print", "scrapbook", "trim"],
    settings: page({ perPage: 4, marginMm: 6, gapMm: 2, background: "#ffffff", fit: "fill" }),
    style: s({}),
  },
];
