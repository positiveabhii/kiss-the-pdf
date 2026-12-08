// Copied from kissthepdf-web/src/features/tools/social/linkinbio-templates.ts by scripts/sync-from-web.mjs (source sha256 dcc8e0b52a43).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
/**
 * Page themes for the link-in-bio builder. Colours, a CSS-only background
 * (no images, so the exported page stays one small file), button shape and
 * shadow, and a system font stack (the export makes no font requests). Every
 * pair of text and background colours meets WCAG AA (tested).
 */

import type { TemplateMeta } from "@/kit/template-types";
import type { ButtonShadow, PageBackground, PageTheme } from "./bio-core";

export type LinkTheme = TemplateMeta & {
  bg: string;
  bg2?: string;
  text: string;
  button: string;
  buttonText: string;
  background: PageBackground;
  shape: PageTheme["shape"];
  outline: boolean;
  shadow: ButtonShadow;
  /** A key of FONT_STACKS (sans, serif, mono, rounded, condensed, slab). */
  font: string;
};

export const LINK_THEMES: LinkTheme[] = [
  { id: "paper", name: "Paper", group: "Minimal", description: "Warm off-white with violet pills; friendly for any creator.", bg: "#fffaf0", text: "#1a1625", button: "#5b3df5", buttonText: "#ffffff", background: "solid", shape: "pill", outline: false, shadow: "none", font: "sans" },
  { id: "mono", name: "Mono", group: "Minimal", description: "Black and white, square buttons; lets your content speak.", bg: "#ffffff", text: "#111111", button: "#111111", buttonText: "#ffffff", background: "solid", shape: "square", outline: false, shadow: "none", font: "sans" },
  { id: "ink-outline", name: "Ink outline", group: "Minimal", description: "Outlined buttons on soft stone with a serif voice; good for writers.", bg: "#f4f1ea", text: "#1f1d1a", button: "#1f1d1a", buttonText: "#f4f1ea", background: "solid", shape: "rounded", outline: true, shadow: "none", font: "serif" },
  { id: "swiss-grid", name: "Swiss grid", group: "Minimal", description: "Fine grid, condensed type and a red accent for designers.", bg: "#ffffff", text: "#111111", button: "#c8102e", buttonText: "#ffffff", background: "grid", shape: "square", outline: false, shadow: "none", font: "condensed" },
  { id: "night", name: "Night", group: "Dark", description: "Deep navy with sky-blue buttons; easy on the eyes.", bg: "#0f172a", text: "#f8fafc", button: "#38bdf8", buttonText: "#0f172a", background: "solid", shape: "pill", outline: false, shadow: "none", font: "sans" },
  { id: "midnight-neon", name: "Midnight neon", group: "Dark", description: "Purple night gradient with glowing lilac buttons for streamers and DJs.", bg: "#0b0b12", bg2: "#2a1250", text: "#f5f3ff", button: "#c084fc", buttonText: "#1a0b2e", background: "gradient", shape: "pill", outline: false, shadow: "soft", font: "rounded" },
  { id: "terminal", name: "Terminal", group: "Dark", description: "Monospace on a dark grid with outlined buttons, for developers.", bg: "#0d1117", text: "#d1fae5", button: "#d1fae5", buttonText: "#0d1117", background: "grid", shape: "square", outline: true, shadow: "none", font: "mono" },
  { id: "charcoal-gold", name: "Charcoal and gold", group: "Dark", description: "Charcoal with warm gold and serif type; premium and calm.", bg: "#1c1917", text: "#fafaf9", button: "#d4a373", buttonText: "#1c1917", background: "solid", shape: "rounded", outline: false, shadow: "none", font: "serif" },
  { id: "coral-pop", name: "Coral pop", group: "Bold", description: "Coral page, white buttons and hard shadows; playful and loud.", bg: "#ff8a6b", text: "#1a1625", button: "#ffffff", buttonText: "#1a1625", background: "solid", shape: "rounded", outline: false, shadow: "hard", font: "sans" },
  { id: "brutalist", name: "Brutalist", group: "Bold", description: "Butter yellow, diagonal stripes, chunky square buttons.", bg: "#ffd45c", text: "#111111", button: "#ffffff", buttonText: "#111111", background: "stripes", shape: "square", outline: false, shadow: "hard", font: "condensed" },
  { id: "electric", name: "Electric", group: "Bold", description: "Violet to magenta gradient with white buttons for launches.", bg: "#4c2ad9", bg2: "#a3179f", text: "#ffffff", button: "#ffffff", buttonText: "#3b1fd1", background: "gradient", shape: "pill", outline: false, shadow: "soft", font: "sans" },
  { id: "sunset", name: "Sunset", group: "Bold", description: "Peach to pink with rust buttons; warm for lifestyle accounts.", bg: "#fed7aa", bg2: "#fbcfe8", text: "#431407", button: "#9a3412", buttonText: "#ffffff", background: "gradient", shape: "pill", outline: false, shadow: "soft", font: "rounded" },
  { id: "mint", name: "Mint", group: "Nature", description: "Fresh mint with dark green buttons for wellness and food.", bg: "#e7f9ef", text: "#10231a", button: "#10231a", buttonText: "#ffffff", background: "solid", shape: "pill", outline: false, shadow: "none", font: "sans" },
  { id: "forest", name: "Forest", group: "Nature", description: "Deep green gradient, pale leaf buttons, serif type.", bg: "#14532d", bg2: "#052e16", text: "#ecfdf5", button: "#bbf7d0", buttonText: "#052e16", background: "gradient", shape: "rounded", outline: false, shadow: "none", font: "serif" },
  { id: "sand", name: "Sand", group: "Nature", description: "Sand with fine dots and earthy brown buttons for makers.", bg: "#f5e6d3", text: "#3f2a1d", button: "#7c4f2c", buttonText: "#ffffff", background: "dots", shape: "pill", outline: false, shadow: "none", font: "serif" },
  { id: "ocean", name: "Ocean", group: "Nature", description: "Light sea-blue gradient and deep blue pills for travel.", bg: "#e0f2fe", bg2: "#bae6fd", text: "#0c4a6e", button: "#0369a1", buttonText: "#ffffff", background: "gradient", shape: "pill", outline: false, shadow: "soft", font: "sans" },
  { id: "lavender", name: "Lavender glow", group: "Soft", description: "Soft lavender with pink glows and purple buttons.", bg: "#f3e8ff", bg2: "#fbcfe8", text: "#3b0764", button: "#7e22ce", buttonText: "#ffffff", background: "glow", shape: "rounded", outline: false, shadow: "soft", font: "rounded" },
  { id: "peach-cream", name: "Peach cream", group: "Soft", description: "Peach dots with terracotta buttons for bakers and crafters.", bg: "#fff1e6", text: "#4a2c2a", button: "#b4442b", buttonText: "#ffffff", background: "dots", shape: "pill", outline: false, shadow: "none", font: "rounded" },
  { id: "butter", name: "Butter", group: "Soft", description: "Buttery yellow with dark pills and a soft lift.", bg: "#fff7cc", text: "#2b2200", button: "#2b2200", buttonText: "#fff7cc", background: "solid", shape: "pill", outline: false, shadow: "soft", font: "sans" },
  { id: "corporate", name: "Corporate", group: "Professional", description: "Cool white with confident blue buttons for consultants and teams.", bg: "#f8fafc", text: "#0f172a", button: "#1d4ed8", buttonText: "#ffffff", background: "solid", shape: "rounded", outline: false, shadow: "soft", font: "sans" },
  { id: "editorial", name: "Editorial", group: "Professional", description: "Magazine-style serif with outlined square buttons.", bg: "#fdfcf8", text: "#1a1a1a", button: "#1a1a1a", buttonText: "#fdfcf8", background: "solid", shape: "square", outline: true, shadow: "none", font: "serif" },
  { id: "clinic", name: "Clinic", group: "Professional", description: "Calm teal for doctors, therapists and studios.", bg: "#f0fdfa", text: "#134e4a", button: "#0f766e", buttonText: "#ffffff", background: "solid", shape: "pill", outline: false, shadow: "soft", font: "rounded" },
  { id: "retro", name: "Retro", group: "Creative", description: "Cream stripes, slab type and teal buttons with hard shadows.", bg: "#fef3c7", text: "#7c2d12", button: "#0e7490", buttonText: "#ffffff", background: "stripes", shape: "rounded", outline: false, shadow: "hard", font: "slab" },
  { id: "riso", name: "Riso print", group: "Creative", description: "Pink paper, navy ink and dots, like a risograph zine.", bg: "#fde2e4", text: "#1e1b4b", button: "#1e1b4b", buttonText: "#fde2e4", background: "dots", shape: "square", outline: false, shadow: "hard", font: "slab" },
];
