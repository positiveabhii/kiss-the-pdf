// Copied from kissthepdf-web/src/features/tools/resume/templates.ts by scripts/sync-from-web.mjs (source sha256 7b97bd3f940a).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
import type { TemplateMeta } from "@/kit/template-types";
import type { SectionKind } from "./model";

/**
 * Resume templates. A template is a set of layout rules (columns, header,
 * heading and entry styles, default font and colour) that layout.ts turns
 * into pages; the same pages drive the preview, the thumbnails and the PDF.
 *
 * All designs are original to KissThePDF.
 */

export type HeaderStyle = "center" | "left" | "split" | "banner" | "sidebar" | "monogram";
export type HeadingStyle = "rule" | "caps" | "bar" | "band" | "underline" | "rule-after" | "rule-above" | "center-rules" | "label";
export type EntryStyle = "classic" | "company-first" | "inline" | "date-left" | "timeline";
export type BulletStyle = "dot" | "dash" | "square" | "triangle" | "ring";
export type Columns = "one" | "sidebar-left" | "sidebar-right" | "rail-right";
export type SideFill = "tint" | "accent" | "dark" | "none";

export type ResumeTemplate = TemplateMeta & {
  group: string;
  /** Single column, real text, standard headings: safe for applicant tracking systems. */
  ats: boolean;
  columns: Columns;
  /** Side column width as a share of the page (two-column templates). */
  side?: number;
  sideFill?: SideFill;
  /** Section kinds placed in the side column. */
  sideKinds?: SectionKind[];
  header: HeaderStyle;
  /** Header background: a filled band (banner) uses the accent or a dark shade of it. */
  headerFill?: "accent" | "dark";
  heading: HeadingStyle;
  headingCase: "upper" | "title";
  /** Letter spacing of headings, in em (0 for ATS templates). */
  tracking: number;
  headingSize: number;
  entry: EntryStyle;
  bullet: BulletStyle;
  nameSize: number;
  nameCase: "upper" | "normal";
  nameColor: "ink" | "accent";
  titleColor: "accent" | "muted" | "ink";
  /** Company / school in the accent colour. */
  subtitleAccent: boolean;
  bodySize: number;
  font: string;
  headingFont?: string;
  accent: string;
  photo: "circle" | "square" | "none";
  skills: "inline" | "tags" | "bars";
  /** Thin accent bar across the top of each page / down the left edge. */
  topStripe?: boolean;
  leftStripe?: boolean;
  /** Extra page margin in points (academic and executive layouts breathe more). */
  marginAdd?: number;
};

const SIDE: SectionKind[] = ["skills", "languages", "certifications", "awards", "details", "list"];

export const TEMPLATE_GROUPS = ["ATS-friendly", "Modern", "Two-column", "Creative", "Executive", "Academic CV", "Fresher", "Indian format"] as const;

export const TEMPLATES: ResumeTemplate[] = [
  // --- ATS-friendly: one column, real text, standard headings ----------------
  {
    id: "ats-classic",
    name: "Classic",
    group: "ATS-friendly",
    description: "Centred name, ruled section headings and a serif face. Safe for every applicant tracking system.",
    tags: ["ats", "traditional", "serif", "one column"],
    ats: true, columns: "one", header: "center", heading: "rule", headingCase: "upper", tracking: 0, headingSize: 10.5,
    entry: "classic", bullet: "dot", nameSize: 22, nameCase: "normal", nameColor: "ink", titleColor: "muted", subtitleAccent: false,
    bodySize: 10, font: "pt-serif", accent: "#1d2733", photo: "none", skills: "inline",
  },
  {
    id: "ats-clean",
    name: "Clean",
    group: "ATS-friendly",
    description: "Left-aligned header and coloured headings with plenty of white space. A strong default for online applications.",
    tags: ["ats", "simple", "sans", "one column"],
    ats: true, columns: "one", header: "left", heading: "caps", headingCase: "upper", tracking: 0, headingSize: 10.5,
    entry: "classic", bullet: "dot", nameSize: 24, nameCase: "normal", nameColor: "ink", titleColor: "accent", subtitleAccent: false,
    bodySize: 10, font: "source-sans-3", accent: "#1f4e79", photo: "none", skills: "inline",
  },
  {
    id: "ats-compact",
    name: "Compact",
    group: "ATS-friendly",
    description: "Tight spacing and one-line job headers that fit ten years of experience on one page.",
    tags: ["ats", "dense", "one page", "experienced"],
    ats: true, columns: "one", header: "left", heading: "rule-after", headingCase: "upper", tracking: 0, headingSize: 10,
    entry: "inline", bullet: "dash", nameSize: 21, nameCase: "normal", nameColor: "ink", titleColor: "muted", subtitleAccent: false,
    bodySize: 9.4, font: "ibm-plex-sans", accent: "#2d3748", photo: "none", skills: "inline",
  },
  {
    id: "ats-standard",
    name: "Standard",
    group: "ATS-friendly",
    description: "Company first, then role: the familiar order recruiters scan fastest. Title-case headings with a rule above.",
    tags: ["ats", "corporate", "company first"],
    ats: true, columns: "one", header: "center", heading: "rule-above", headingCase: "title", tracking: 0, headingSize: 11.5,
    entry: "company-first", bullet: "dot", nameSize: 22, nameCase: "normal", nameColor: "ink", titleColor: "accent", subtitleAccent: true,
    bodySize: 10, font: "lato", accent: "#0f5c4d", photo: "none", skills: "inline",
  },
  {
    id: "ats-sharp",
    name: "Sharp",
    group: "ATS-friendly",
    description: "Name in your accent colour and crisp ruled headings in Inter. Modern look, still fully parseable.",
    tags: ["ats", "modern", "inter"],
    ats: true, columns: "one", header: "left", heading: "rule", headingCase: "upper", tracking: 0, headingSize: 10,
    entry: "classic", bullet: "square", nameSize: 23, nameCase: "normal", nameColor: "accent", titleColor: "ink", subtitleAccent: true,
    bodySize: 9.6, font: "inter", accent: "#3a3f9e", photo: "none", skills: "inline",
  },

  // --- Modern -----------------------------------------------------------------
  {
    id: "modern-accent",
    name: "Accent Bar",
    group: "Modern",
    description: "A colour stripe across the top and short accent bars beside each heading.",
    tags: ["modern", "colour", "tech"],
    ats: false, columns: "one", header: "left", heading: "bar", headingCase: "upper", tracking: 0.04, headingSize: 10.5,
    entry: "classic", bullet: "dot", nameSize: 26, nameCase: "normal", nameColor: "ink", titleColor: "accent", subtitleAccent: true,
    bodySize: 9.7, font: "inter", accent: "#2563eb", photo: "square", skills: "inline", topStripe: true,
  },
  {
    id: "modern-band",
    name: "Header Band",
    group: "Modern",
    description: "Your name on a full-width colour band, with an optional round photo.",
    tags: ["modern", "banner", "photo"],
    ats: false, columns: "one", header: "banner", headerFill: "accent", heading: "caps", headingCase: "upper", tracking: 0.06, headingSize: 10.5,
    entry: "classic", bullet: "dot", nameSize: 26, nameCase: "normal", nameColor: "ink", titleColor: "muted", subtitleAccent: true,
    bodySize: 9.8, font: "dm-sans", accent: "#0e7490", photo: "circle", skills: "inline",
  },
  {
    id: "modern-timeline",
    name: "Timeline",
    group: "Modern",
    description: "Dates in a left rail joined by a thin timeline, so career progression reads at a glance.",
    tags: ["modern", "timeline", "dates left"],
    ats: false, columns: "one", header: "left", heading: "rule-after", headingCase: "upper", tracking: 0.05, headingSize: 10.5,
    entry: "timeline", bullet: "dot", nameSize: 25, nameCase: "normal", nameColor: "ink", titleColor: "accent", subtitleAccent: true,
    bodySize: 9.6, font: "figtree", accent: "#7c3aed", photo: "none", skills: "inline",
  },
  {
    id: "modern-minimal",
    name: "Minimal",
    group: "Modern",
    description: "Section names in a quiet left column and generous margins. Calm and very readable.",
    tags: ["minimal", "label column", "whitespace"],
    ats: false, columns: "one", header: "left", heading: "label", headingCase: "upper", tracking: 0.08, headingSize: 9,
    entry: "classic", bullet: "dash", nameSize: 24, nameCase: "normal", nameColor: "ink", titleColor: "muted", subtitleAccent: false,
    bodySize: 9.6, font: "work-sans", accent: "#111827", photo: "none", skills: "inline", marginAdd: 4,
  },

  // --- Two-column -------------------------------------------------------------
  {
    id: "two-sidebar",
    name: "Sidebar",
    group: "Two-column",
    description: "A tinted left sidebar with photo, contact, skills and languages; experience gets the wide column.",
    tags: ["two column", "sidebar", "photo"],
    ats: false, columns: "sidebar-left", side: 0.32, sideFill: "tint", sideKinds: SIDE, header: "sidebar", heading: "underline", headingCase: "upper", tracking: 0.05, headingSize: 10.5,
    entry: "classic", bullet: "dot", nameSize: 21, nameCase: "normal", nameColor: "ink", titleColor: "accent", subtitleAccent: true,
    bodySize: 9.5, font: "source-sans-3", accent: "#1e40af", photo: "circle", skills: "bars",
  },
  {
    id: "two-slate",
    name: "Slate",
    group: "Two-column",
    description: "A deep slate sidebar with white text beside a clean main column.",
    tags: ["two column", "dark sidebar", "photo"],
    ats: false, columns: "sidebar-left", side: 0.33, sideFill: "dark", sideKinds: SIDE, header: "sidebar", heading: "caps", headingCase: "upper", tracking: 0.08, headingSize: 10.5,
    entry: "classic", bullet: "dot", nameSize: 21, nameCase: "normal", nameColor: "ink", titleColor: "accent", subtitleAccent: true,
    bodySize: 9.5, font: "lato", accent: "#334155", photo: "circle", skills: "bars",
  },
  {
    id: "two-rail",
    name: "Right Rail",
    group: "Two-column",
    description: "Experience on the left, skills and credentials in a ruled right rail. No coloured blocks, prints well.",
    tags: ["two column", "print", "rail"],
    ats: false, columns: "rail-right", side: 0.3, sideFill: "none", sideKinds: [...SIDE, "education"], header: "left", heading: "rule", headingCase: "upper", tracking: 0.04, headingSize: 10,
    entry: "classic", bullet: "dot", nameSize: 25, nameCase: "normal", nameColor: "ink", titleColor: "accent", subtitleAccent: true,
    bodySize: 9.5, font: "ibm-plex-sans", accent: "#0f766e", photo: "none", skills: "inline",
  },
  {
    id: "two-split",
    name: "Split",
    group: "Two-column",
    description: "A dark header band over a main column and a tinted right column.",
    tags: ["two column", "banner", "bold"],
    ats: false, columns: "sidebar-right", side: 0.31, sideFill: "tint", sideKinds: SIDE, header: "banner", headerFill: "dark", heading: "bar", headingCase: "upper", tracking: 0.05, headingSize: 10.5,
    entry: "classic", bullet: "dot", nameSize: 26, nameCase: "normal", nameColor: "ink", titleColor: "muted", subtitleAccent: true,
    bodySize: 9.5, font: "manrope", accent: "#9f1239", photo: "circle", skills: "bars",
  },

  // --- Creative ---------------------------------------------------------------
  {
    id: "creative-monogram",
    name: "Monogram",
    group: "Creative",
    description: "Your initials in a colour disc, skill tags and a light right rail. Made for designers.",
    tags: ["creative", "designer", "tags", "initials"],
    ats: false, columns: "rail-right", side: 0.3, sideFill: "none", sideKinds: SIDE, header: "monogram", heading: "underline", headingCase: "upper", tracking: 0.08, headingSize: 10,
    entry: "classic", bullet: "ring", nameSize: 25, nameCase: "normal", nameColor: "ink", titleColor: "accent", subtitleAccent: true,
    bodySize: 9.4, font: "poppins", accent: "#e11d48", photo: "circle", skills: "tags",
  },
  {
    id: "creative-bold",
    name: "Bold Type",
    group: "Creative",
    description: "A big display name, a colour edge down the left side and confident headings.",
    tags: ["creative", "display", "marketing"],
    ats: false, columns: "one", header: "left", heading: "caps", headingCase: "upper", tracking: 0.1, headingSize: 11,
    entry: "classic", bullet: "triangle", nameSize: 34, nameCase: "upper", nameColor: "ink", titleColor: "accent", subtitleAccent: true,
    bodySize: 9.6, font: "dm-sans", headingFont: "montserrat", accent: "#ea580c", photo: "none", skills: "tags", leftStripe: true,
  },
  {
    id: "creative-studio",
    name: "Studio",
    group: "Creative",
    description: "A solid colour column on the right for skills and tools, with Raleway headings.",
    tags: ["creative", "colour column", "portfolio"],
    ats: false, columns: "sidebar-right", side: 0.31, sideFill: "accent", sideKinds: SIDE, header: "left", heading: "underline", headingCase: "upper", tracking: 0.08, headingSize: 10.5,
    entry: "classic", bullet: "dot", nameSize: 27, nameCase: "normal", nameColor: "accent", titleColor: "ink", subtitleAccent: true,
    bodySize: 9.4, font: "figtree", headingFont: "raleway", accent: "#4f46e5", photo: "none", skills: "tags",
  },

  // --- Executive ----------------------------------------------------------------
  {
    id: "exec-serif",
    name: "Executive",
    group: "Executive",
    description: "Garamond, spaced capitals and centred headings between fine rules. For senior leadership roles.",
    tags: ["executive", "serif", "senior", "leadership"],
    ats: false, columns: "one", header: "center", heading: "center-rules", headingCase: "upper", tracking: 0.12, headingSize: 11,
    entry: "company-first", bullet: "dot", nameSize: 26, nameCase: "upper", nameColor: "ink", titleColor: "accent", subtitleAccent: false,
    bodySize: 10.6, font: "eb-garamond", accent: "#5a4632", photo: "none", skills: "inline", marginAdd: 4,
  },
  {
    id: "exec-boardroom",
    name: "Boardroom",
    group: "Executive",
    description: "Navy header band, Baskerville name and section labels in a left column.",
    tags: ["executive", "navy", "director"],
    ats: false, columns: "one", header: "banner", headerFill: "dark", heading: "label", headingCase: "upper", tracking: 0.08, headingSize: 9,
    entry: "classic", bullet: "square", nameSize: 26, nameCase: "normal", nameColor: "ink", titleColor: "muted", subtitleAccent: true,
    bodySize: 9.7, font: "lato", headingFont: "libre-baskerville", accent: "#1e3a5f", photo: "none", skills: "inline",
  },

  // --- Academic CV --------------------------------------------------------------
  {
    id: "academic-cv",
    name: "Academic CV",
    group: "Academic CV",
    description: "Years in the left margin, ruled headings and a book face. Handles long publication lists.",
    tags: ["academic", "cv", "phd", "publications"],
    ats: false, columns: "one", header: "center", heading: "rule", headingCase: "upper", tracking: 0.06, headingSize: 10.5,
    entry: "date-left", bullet: "dash", nameSize: 22, nameCase: "normal", nameColor: "ink", titleColor: "muted", subtitleAccent: false,
    bodySize: 10, font: "spectral", accent: "#7a1f2b", photo: "none", skills: "inline", marginAdd: 4,
  },
  {
    id: "academic-research",
    name: "Research",
    group: "Academic CV",
    description: "A label column for sections and compact one-line entries for research, grants and teaching.",
    tags: ["academic", "research", "label column"],
    ats: false, columns: "one", header: "left", heading: "label", headingCase: "upper", tracking: 0.06, headingSize: 8.8,
    entry: "inline", bullet: "dash", nameSize: 23, nameCase: "normal", nameColor: "accent", titleColor: "muted", subtitleAccent: false,
    bodySize: 9.8, font: "source-serif-4", accent: "#1b4d3e", photo: "none", skills: "inline",
  },

  // --- Fresher ------------------------------------------------------------------
  {
    id: "fresher-campus",
    name: "Campus",
    group: "Fresher",
    description: "Tinted heading bands that make education, projects and internships easy to find. ATS-safe.",
    tags: ["fresher", "student", "graduate", "ats"],
    ats: true, columns: "one", header: "left", heading: "band", headingCase: "upper", tracking: 0, headingSize: 10,
    entry: "classic", bullet: "dot", nameSize: 23, nameCase: "normal", nameColor: "ink", titleColor: "accent", subtitleAccent: true,
    bodySize: 9.8, font: "nunito-sans", accent: "#0369a1", photo: "none", skills: "inline",
  },
  {
    id: "fresher-launch",
    name: "First Job",
    group: "Fresher",
    description: "A friendly two-column layout with skill tags on the right. Fills a page nicely with little experience.",
    tags: ["fresher", "student", "internship", "two column"],
    ats: false, columns: "sidebar-right", side: 0.32, sideFill: "tint", sideKinds: SIDE, header: "left", heading: "underline", headingCase: "upper", tracking: 0.05, headingSize: 10.5,
    entry: "classic", bullet: "dot", nameSize: 25, nameCase: "normal", nameColor: "ink", titleColor: "accent", subtitleAccent: true,
    bodySize: 9.5, font: "poppins", accent: "#059669", photo: "circle", skills: "tags",
  },

  // --- Indian format ------------------------------------------------------------
  {
    id: "india-corporate",
    name: "Corporate (India)",
    group: "Indian format",
    description: "The format Indian HR teams expect: career objective, grey heading bands, personal details and a declaration.",
    tags: ["india", "naukri", "declaration", "personal details", "ats"],
    ats: true, columns: "one", header: "center", heading: "band", headingCase: "upper", tracking: 0, headingSize: 10,
    entry: "classic", bullet: "dot", nameSize: 21, nameCase: "upper", nameColor: "ink", titleColor: "muted", subtitleAccent: false,
    bodySize: 9.8, font: "open-sans", accent: "#1f3a68", photo: "square", skills: "inline",
  },
  {
    id: "india-placement",
    name: "Placement",
    group: "Indian format",
    description: "Campus-placement style: name and contact split across the top, CGPA up front, compact entries.",
    tags: ["india", "campus placement", "fresher", "cgpa"],
    ats: false, columns: "one", header: "split", heading: "rule", headingCase: "upper", tracking: 0.03, headingSize: 10,
    entry: "inline", bullet: "dot", nameSize: 22, nameCase: "normal", nameColor: "accent", titleColor: "ink", subtitleAccent: false,
    bodySize: 9.6, font: "roboto", accent: "#8b1e3f", photo: "none", skills: "inline",
  },
];

export const TEMPLATE_BY_ID = new Map(TEMPLATES.map((t) => [t.id, t]));

export function templateFor(id: string): ResumeTemplate {
  return TEMPLATE_BY_ID.get(id) ?? TEMPLATES[1];
}

/** Accent swatches offered next to the custom colour picker. */
export const ACCENTS = ["#1f4e79", "#1d2733", "#2563eb", "#0e7490", "#0f766e", "#15803d", "#7c3aed", "#9f1239", "#e11d48", "#ea580c", "#b45309", "#5a4632"];
