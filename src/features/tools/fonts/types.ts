/** Hand-written SEO copy for one family's landing page (/<slug>-font). */
export type FamilyCopy = {
  /** One plain sentence (60–120 characters) shown on the library card and as the page description. */
  summary: string;
  /** ≤ 47 characters; the site appends " | KissThePDF". */
  seoTitle: string;
  /** 110–140 characters. */
  seoDescription: string;
  /** 6–8 real search phrases. */
  keywords: string[];
  /** 130–200 words, unique: style, designer, history, best uses, pairing tips. */
  intro: string;
  /** 3–5 questions people actually ask about this font. */
  faqs: { question: string; answer: string }[];
};

/** How close a free font gets to a paid one. */
export type PremiumMatch = "very-close" | "close" | "similar-feel";

/** A commercial typeface we do NOT offer, described in our own words, with free look-alikes from our library. */
export type PremiumFont = {
  /** Stable id used in toolProps, e.g. "gotham". */
  id: string;
  /** The typeface's name, e.g. "Gotham". */
  name: string;
  /** Landing page slug, e.g. "gotham-font-alternative". */
  slug: string;
  /** Who sells or licenses it (foundry or owner). */
  foundry: string;
  designer: string;
  /** Year of first release, as text ("2000", "1957", "c. 1780s"). */
  year: string;
  /** e.g. "Geometric sans serif". */
  classification: string;
  group: "sans" | "serif" | "display" | "script";
  /** 2–3 sentences in our own words: what it looks like and where people know it from. */
  about: string;
  /** 3–5 short visual traits to look for, e.g. "wide, nearly circular O". */
  traits: string[];
  /** 2–4 free fonts from our library, best match first. `slug` is a library family slug. */
  alternatives: { slug: string; match: PremiumMatch; note: string }[];
  seoTitle: string;
  seoDescription: string;
  keywords: string[];
  /** 130–200 words, unique. */
  intro: string;
  faqs: { question: string; answer: string }[];
};
