import { GENERATED_LIBRARY } from "./library.generated";
import type { GeneratedFamily } from "./library-types";
import { FAMILY_COPY_1 } from "./copy/families-1";
import { FAMILY_COPY_2 } from "./copy/families-2";
import { FAMILY_COPY_3 } from "./copy/families-3";
import { FAMILY_COPY_4 } from "./copy/families-4";
import type { FamilyCopy } from "./types";
import { msg } from "@/i18n/msg";

export type FontCategory = "sans" | "serif" | "display" | "handwriting" | "mono";
export type XHeight = "tall" | "mid" | "low";

export const CATEGORY_LABELS: Record<FontCategory, string> = {
  sans: msg("Sans serif"),
  serif: msg("Serif"),
  display: msg("Display"),
  handwriting: msg("Handwriting"),
  mono: msg("Monospace"),
};

/** Editorial data we add on top of Google's metadata: classification, popularity, x-height and pairings. */
type Editorial = {
  cat: FontCategory;
  /** Sub-classification shown on cards and used by the pairing rules. */
  style: string;
  /** Popularity rank among our families (1 = most used); omitted = not in the "popular" set. */
  pop?: number;
  x: XHeight;
  /** Suggested partners (library slugs), best first. */
  pairs: string[];
};

const E: Record<string, Editorial> = {
  inter: { cat: "sans", style: "Neo-grotesque", pop: 2, x: "tall", pairs: ["source-serif-4", "fraunces", "jetbrains-mono"] },
  montserrat: { cat: "sans", style: "Geometric", pop: 3, x: "tall", pairs: ["lora", "merriweather", "open-sans"] },
  poppins: { cat: "sans", style: "Geometric", pop: 4, x: "tall", pairs: ["lora", "inter", "dm-serif-display"] },
  "dm-sans": { cat: "sans", style: "Geometric", pop: 18, x: "tall", pairs: ["dm-serif-display", "newsreader", "space-mono"] },
  "plus-jakarta-sans": { cat: "sans", style: "Geometric", pop: 21, x: "tall", pairs: ["fraunces", "instrument-serif", "ibm-plex-mono"] },
  manrope: { cat: "sans", style: "Grotesque", pop: 22, x: "tall", pairs: ["newsreader", "playfair-display", "jetbrains-mono"] },
  outfit: { cat: "sans", style: "Geometric", pop: 20, x: "tall", pairs: ["young-serif", "lora", "dm-sans"] },
  urbanist: { cat: "sans", style: "Geometric", x: "tall", pairs: ["fraunces", "inter", "gloock"] },
  figtree: { cat: "sans", style: "Geometric", pop: 26, x: "tall", pairs: ["newsreader", "instrument-serif", "fira-code"] },
  "work-sans": { cat: "sans", style: "Grotesque", pop: 19, x: "tall", pairs: ["libre-baskerville", "lora", "ibm-plex-mono"] },
  "nunito-sans": { cat: "sans", style: "Humanist", pop: 13, x: "tall", pairs: ["playfair-display", "pt-serif", "nunito"] },
  nunito: { cat: "sans", style: "Rounded", pop: 9, x: "tall", pairs: ["lora", "pacifico", "nunito-sans"] },
  lexend: { cat: "sans", style: "Geometric", x: "tall", pairs: ["source-serif-4", "merriweather", "space-mono"] },
  sora: { cat: "sans", style: "Geometric", x: "tall", pairs: ["inter", "newsreader", "jetbrains-mono"] },
  "space-grotesk": { cat: "sans", style: "Grotesque", pop: 24, x: "tall", pairs: ["space-mono", "inter", "fraunces"] },
  archivo: { cat: "sans", style: "Grotesque", x: "tall", pairs: ["archivo-black", "spectral", "ibm-plex-mono"] },
  "archivo-black": { cat: "sans", style: "Grotesque", x: "tall", pairs: ["archivo", "lora", "work-sans"] },
  rubik: { cat: "sans", style: "Rounded", pop: 12, x: "tall", pairs: ["karla", "lora", "roboto-mono"] },
  barlow: { cat: "sans", style: "Grotesque", pop: 23, x: "mid", pairs: ["oswald", "source-serif-4", "roboto-mono"] },
  "ibm-plex-sans": { cat: "sans", style: "Grotesque", pop: 25, x: "mid", pairs: ["ibm-plex-mono", "source-serif-4", "newsreader"] },
  jost: { cat: "sans", style: "Geometric", x: "mid", pairs: ["cormorant-garamond", "eb-garamond", "lora"] },
  raleway: { cat: "sans", style: "Geometric", pop: 11, x: "mid", pairs: ["lato", "merriweather", "libre-baskerville"] },
  lato: { cat: "sans", style: "Humanist", pop: 6, x: "mid", pairs: ["playfair-display", "merriweather", "montserrat"] },
  "open-sans": { cat: "sans", style: "Humanist", pop: 5, x: "tall", pairs: ["montserrat", "lora", "playfair-display"] },
  roboto: { cat: "sans", style: "Neo-grotesque", pop: 1, x: "tall", pairs: ["roboto-slab", "roboto-mono", "lora"] },
  "source-sans-3": { cat: "sans", style: "Humanist", pop: 16, x: "mid", pairs: ["source-serif-4", "source-code-pro", "playfair-display"] },
  karla: { cat: "sans", style: "Grotesque", pop: 27, x: "tall", pairs: ["rubik", "spectral", "inconsolata"] },
  mulish: { cat: "sans", style: "Geometric", pop: 17, x: "mid", pairs: ["playfair-display", "lora", "dm-serif-display"] },
  "red-hat-display": { cat: "sans", style: "Geometric", x: "tall", pairs: ["inter", "source-serif-4", "fira-code"] },
  "albert-sans": { cat: "sans", style: "Geometric", x: "tall", pairs: ["newsreader", "libre-caslon-text", "ibm-plex-mono"] },
  onest: { cat: "sans", style: "Grotesque", x: "tall", pairs: ["newsreader", "gloock", "jetbrains-mono"] },
  "instrument-sans": { cat: "sans", style: "Neo-grotesque", x: "tall", pairs: ["instrument-serif", "fraunces", "geist-mono"] },
  "bricolage-grotesque": { cat: "sans", style: "Grotesque", x: "tall", pairs: ["inter", "newsreader", "space-mono"] },
  "schibsted-grotesk": { cat: "sans", style: "Grotesque", x: "tall", pairs: ["newsreader", "source-serif-4", "ibm-plex-mono"] },
  "hanken-grotesk": { cat: "sans", style: "Grotesque", x: "tall", pairs: ["fraunces", "lora", "jetbrains-mono"] },
  "public-sans": { cat: "sans", style: "Neo-grotesque", x: "tall", pairs: ["merriweather", "source-serif-4", "roboto-mono"] },
  "fira-sans": { cat: "sans", style: "Humanist", pop: 28, x: "mid", pairs: ["fira-code", "merriweather", "pt-serif"] },
  cabin: { cat: "sans", style: "Humanist", x: "mid", pairs: ["pt-serif", "lora", "libre-baskerville"] },
  ubuntu: { cat: "sans", style: "Humanist", pop: 29, x: "tall", pairs: ["roboto-mono", "lora", "open-sans"] },
  quicksand: { cat: "sans", style: "Rounded", pop: 30, x: "mid", pairs: ["playfair-display", "nunito", "pacifico"] },
  "varela-round": { cat: "sans", style: "Rounded", x: "tall", pairs: ["lora", "pacifico", "nunito-sans"] },
  "josefin-sans": { cat: "sans", style: "Geometric", pop: 31, x: "low", pairs: ["playfair-display", "cormorant-garamond", "lato"] },
  "league-spartan": { cat: "sans", style: "Geometric", x: "mid", pairs: ["libre-baskerville", "lora", "karla"] },
  "kumbh-sans": { cat: "sans", style: "Geometric", x: "tall", pairs: ["fraunces", "dm-serif-display", "inter"] },
  questrial: { cat: "sans", style: "Geometric", x: "tall", pairs: ["lora", "playfair-display", "open-sans"] },
  "didact-gothic": { cat: "sans", style: "Geometric", x: "mid", pairs: ["libre-baskerville", "eb-garamond", "lato"] },
  "tenor-sans": { cat: "sans", style: "Humanist", x: "mid", pairs: ["cormorant-garamond", "lora", "lato"] },
  geist: { cat: "sans", style: "Neo-grotesque", x: "tall", pairs: ["geist-mono", "instrument-serif", "newsreader"] },

  "playfair-display": { cat: "serif", style: "Transitional display", pop: 7, x: "tall", pairs: ["lato", "source-sans-3", "montserrat"] },
  fraunces: { cat: "serif", style: "Old-style display", pop: 32, x: "mid", pairs: ["inter", "plus-jakarta-sans", "space-grotesk"] },
  "dm-serif-display": { cat: "serif", style: "Transitional display", x: "mid", pairs: ["dm-sans", "inter", "poppins"] },
  "cormorant-garamond": { cat: "serif", style: "Garalde", pop: 33, x: "low", pairs: ["jost", "montserrat", "tenor-sans"] },
  "eb-garamond": { cat: "serif", style: "Garalde", pop: 34, x: "low", pairs: ["jost", "lato", "didact-gothic"] },
  "libre-baskerville": { cat: "serif", style: "Transitional", pop: 15, x: "tall", pairs: ["work-sans", "montserrat", "source-sans-3"] },
  lora: { cat: "serif", style: "Contemporary", pop: 10, x: "mid", pairs: ["montserrat", "open-sans", "poppins"] },
  merriweather: { cat: "serif", style: "Contemporary", pop: 8, x: "tall", pairs: ["montserrat", "lato", "open-sans"] },
  "crimson-pro": { cat: "serif", style: "Garalde", x: "low", pairs: ["work-sans", "inter", "fira-sans"] },
  "source-serif-4": { cat: "serif", style: "Transitional", pop: 35, x: "mid", pairs: ["source-sans-3", "inter", "ibm-plex-sans"] },
  spectral: { cat: "serif", style: "Garalde", x: "mid", pairs: ["karla", "archivo", "work-sans"] },
  "bodoni-moda": { cat: "serif", style: "Didone", x: "mid", pairs: ["jost", "montserrat", "lato"] },
  "libre-caslon-text": { cat: "serif", style: "Old-style", x: "mid", pairs: ["albert-sans", "work-sans", "lato"] },
  "young-serif": { cat: "serif", style: "Soft old-style", x: "tall", pairs: ["outfit", "inter", "dm-sans"] },
  "instrument-serif": { cat: "serif", style: "Condensed display", x: "mid", pairs: ["instrument-sans", "inter", "geist"] },
  newsreader: { cat: "serif", style: "Transitional", x: "mid", pairs: ["inter", "figtree", "schibsted-grotesk"] },
  gloock: { cat: "serif", style: "High-contrast display", x: "mid", pairs: ["inter", "onest", "urbanist"] },
  "roboto-slab": { cat: "serif", style: "Slab", pop: 14, x: "tall", pairs: ["roboto", "open-sans", "lato"] },
  "zilla-slab": { cat: "serif", style: "Slab", x: "mid", pairs: ["fira-sans", "open-sans", "inter"] },
  "pt-serif": { cat: "serif", style: "Transitional", pop: 36, x: "mid", pairs: ["fira-sans", "nunito-sans", "open-sans"] },
  cinzel: { cat: "serif", style: "Glyphic (capitals)", x: "mid", pairs: ["lato", "cormorant-garamond", "raleway"] },
  marcellus: { cat: "serif", style: "Glyphic", x: "mid", pairs: ["lato", "tenor-sans", "open-sans"] },
  prata: { cat: "serif", style: "Didone", x: "tall", pairs: ["lato", "montserrat", "mulish"] },

  "bebas-neue": { cat: "display", style: "Condensed (capitals)", pop: 37, x: "tall", pairs: ["montserrat", "open-sans", "lora"] },
  anton: { cat: "display", style: "Condensed", pop: 38, x: "tall", pairs: ["roboto", "open-sans", "lato"] },
  oswald: { cat: "display", style: "Condensed", pop: 39, x: "tall", pairs: ["open-sans", "lato", "barlow"] },
  "abril-fatface": { cat: "display", style: "Didone", x: "mid", pairs: ["lato", "poppins", "open-sans"] },
  righteous: { cat: "display", style: "Retro geometric", x: "tall", pairs: ["open-sans", "nunito-sans", "lato"] },
  bungee: { cat: "display", style: "Signage (capitals)", x: "tall", pairs: ["rubik", "karla", "space-mono"] },
  unbounded: { cat: "display", style: "Wide geometric", x: "tall", pairs: ["inter", "manrope", "jetbrains-mono"] },
  syne: { cat: "display", style: "Experimental", x: "tall", pairs: ["inter", "space-grotesk", "newsreader"] },
  "alfa-slab-one": { cat: "display", style: "Heavy slab", x: "tall", pairs: ["roboto", "lato", "open-sans"] },
  monoton: { cat: "display", style: "Inline (capitals)", x: "tall", pairs: ["raleway", "montserrat", "space-mono"] },
  shrikhand: { cat: "display", style: "Heavy italic", x: "tall", pairs: ["dm-sans", "karla", "nunito-sans"] },
  "rubik-mono-one": { cat: "display", style: "Wide (capitals)", x: "tall", pairs: ["rubik", "karla", "inter"] },
  lobster: { cat: "display", style: "Connected script", pop: 40, x: "mid", pairs: ["open-sans", "lato", "cabin"] },

  caveat: { cat: "handwriting", style: "Casual handwriting", pop: 41, x: "low", pairs: ["inter", "nunito", "work-sans"] },
  "dancing-script": { cat: "handwriting", style: "Casual script", pop: 42, x: "mid", pairs: ["montserrat", "lato", "josefin-sans"] },
  pacifico: { cat: "handwriting", style: "Brush script", pop: 43, x: "mid", pairs: ["quicksand", "nunito", "open-sans"] },
  "great-vibes": { cat: "handwriting", style: "Formal script", pop: 44, x: "low", pairs: ["cormorant-garamond", "lato", "montserrat"] },
  sacramento: { cat: "handwriting", style: "Monoline script", x: "low", pairs: ["josefin-sans", "raleway", "lora"] },
  satisfy: { cat: "handwriting", style: "Brush script", x: "mid", pairs: ["open-sans", "lato", "quicksand"] },
  kalam: { cat: "handwriting", style: "Casual handwriting", x: "mid", pairs: ["hind", "mukta", "nunito"] },
  "permanent-marker": { cat: "handwriting", style: "Marker", x: "tall", pairs: ["roboto", "karla", "open-sans"] },
  "shadows-into-light": { cat: "handwriting", style: "Casual handwriting", x: "mid", pairs: ["open-sans", "lato", "nunito"] },
  allura: { cat: "handwriting", style: "Formal script", x: "low", pairs: ["cormorant-garamond", "lato", "tenor-sans"] },
  parisienne: { cat: "handwriting", style: "Formal script", x: "low", pairs: ["playfair-display", "lato", "josefin-sans"] },
  "homemade-apple": { cat: "handwriting", style: "Handwriting", x: "mid", pairs: ["lato", "karla", "lora"] },
  yellowtail: { cat: "handwriting", style: "Brush script", x: "mid", pairs: ["oswald", "open-sans", "rubik"] },
  "kaushan-script": { cat: "handwriting", style: "Brush script", x: "mid", pairs: ["montserrat", "oswald", "open-sans"] },
  "indie-flower": { cat: "handwriting", style: "Casual handwriting", x: "mid", pairs: ["nunito", "open-sans", "quicksand"] },

  "jetbrains-mono": { cat: "mono", style: "Coding", pop: 45, x: "tall", pairs: ["inter", "manrope", "space-grotesk"] },
  "fira-code": { cat: "mono", style: "Coding", pop: 46, x: "tall", pairs: ["fira-sans", "inter", "figtree"] },
  "ibm-plex-mono": { cat: "mono", style: "Coding", x: "mid", pairs: ["ibm-plex-sans", "work-sans", "newsreader"] },
  "space-mono": { cat: "mono", style: "Retro", pop: 47, x: "mid", pairs: ["space-grotesk", "dm-sans", "rubik"] },
  "roboto-mono": { cat: "mono", style: "Coding", pop: 48, x: "tall", pairs: ["roboto", "roboto-slab", "public-sans"] },
  "source-code-pro": { cat: "mono", style: "Coding", pop: 49, x: "mid", pairs: ["source-sans-3", "source-serif-4", "inter"] },
  inconsolata: { cat: "mono", style: "Coding", x: "mid", pairs: ["karla", "inter", "lora"] },
  "geist-mono": { cat: "mono", style: "Coding", x: "tall", pairs: ["geist", "instrument-sans", "inter"] },

  "noto-sans-devanagari": { cat: "sans", style: "Devanagari sans", pop: 50, x: "tall", pairs: ["tiro-devanagari-hindi", "martel", "poppins"] },
  hind: { cat: "sans", style: "Devanagari sans", pop: 51, x: "tall", pairs: ["martel", "rozha-one", "tiro-devanagari-hindi"] },
  mukta: { cat: "sans", style: "Devanagari sans", pop: 52, x: "tall", pairs: ["martel", "rozha-one", "baloo-2"] },
  "baloo-2": { cat: "display", style: "Rounded Devanagari", x: "tall", pairs: ["mukta", "hind", "nunito"] },
  "tiro-devanagari-hindi": { cat: "serif", style: "Devanagari serif", x: "mid", pairs: ["noto-sans-devanagari", "hind", "mukta"] },
  "rozha-one": { cat: "display", style: "High-contrast Devanagari", x: "tall", pairs: ["hind", "mukta", "noto-sans-devanagari"] },
  martel: { cat: "serif", style: "Devanagari serif", x: "mid", pairs: ["hind", "mukta", "poppins"] },
  "noto-sans-tamil": { cat: "sans", style: "Tamil sans", x: "tall", pairs: ["noto-sans-devanagari", "inter", "lora"] },
  "noto-sans-bengali": { cat: "sans", style: "Bengali sans", x: "tall", pairs: ["noto-sans-devanagari", "inter", "lora"] },
  "noto-sans-gujarati": { cat: "sans", style: "Gujarati sans", x: "tall", pairs: ["noto-sans-devanagari", "inter", "lora"] },
};

const COPY: Record<string, FamilyCopy> = { ...FAMILY_COPY_1, ...FAMILY_COPY_2, ...FAMILY_COPY_3, ...FAMILY_COPY_4 };

/** Scripts we filter by. Indian scripts first, since many visitors look for them. */
export const SCRIPT_LABELS: Record<string, string> = {
  latin: msg("Latin"),
  "latin-ext": msg("Latin Extended"),
  devanagari: msg("Devanagari (Hindi, Marathi)"),
  tamil: msg("Tamil"),
  bengali: msg("Bengali"),
  gujarati: msg("Gujarati"),
  cyrillic: msg("Cyrillic"),
  greek: msg("Greek"),
  vietnamese: msg("Vietnamese"),
};

/** Native-script sample shown on cards for families whose main job is an Indian script. */
export const SCRIPT_SAMPLES: Record<string, string> = {
  devanagari: "नमस्ते दुनिया, यह एक नमूना है",
  tamil: "வணக்கம் உலகம், இது ஒரு மாதிரி",
  bengali: "নমস্কার বিশ্ব, এটি একটি নমুনা",
  gujarati: "નમસ્તે દુનિયા, આ એક નમૂનો છે",
};

export type FontFamily = GeneratedFamily &
  Editorial & {
    /** Landing page of this family, e.g. "/montserrat-font". */
    page: string;
    summary: string;
    /** Main non-Latin script for Indian families (sample text uses it). */
    nativeScript?: string;
  };

const PRIMARY_SCRIPTS = ["devanagari", "tamil", "bengali", "gujarati"];

export const FONTS: FontFamily[] = GENERATED_LIBRARY.map((g) => {
  const ed = E[g.slug] ?? { cat: "sans" as const, style: "Sans", x: "mid" as const, pairs: [] };
  const native = g.slug.startsWith("noto-sans-") || ["hind", "mukta", "baloo-2", "tiro-devanagari-hindi", "rozha-one", "martel"].includes(g.slug)
    ? PRIMARY_SCRIPTS.find((s) => g.subsets.includes(s))
    : undefined;
  return { ...g, ...ed, page: `/${g.slug}-font`, summary: COPY[g.slug]?.summary ?? `${g.family} by ${g.designer}.`, nativeScript: native };
});

export const FONT_BY_SLUG = new Map(FONTS.map((f) => [f.slug, f]));
export const FAMILY_COPY = COPY;
export const EDITORIAL = E;

/** Path of a library file served from our own domain. */
export const fontUrl = (slug: string, file: string) => `/fonts/library/${slug}/${file}`;

export const FALLBACKS: Record<FontCategory, string> = {
  sans: 'system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif',
  serif: 'Georgia, "Times New Roman", serif',
  display: 'system-ui, "Segoe UI", Arial, sans-serif',
  handwriting: "cursive",
  mono: 'ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace',
};

export const WEIGHT_NAMES: Record<number, string> = {
  100: msg("Thin"),
  200: msg("ExtraLight"),
  300: msg("Light"),
  400: msg("Regular"),
  500: msg("Medium"),
  600: msg("SemiBold"),
  700: msg("Bold"),
  800: msg("ExtraBold"),
  900: msg("Black"),
};
