import type { TemplateMeta } from "@/features/tools/kit/templates/TemplateGallery";
import type { IconShape } from "../icon-render";
import { msg } from "@/i18n/msg";

/** A text/emoji icon style shared by the favicon and app icon generators. */
export type IconTemplate = TemplateMeta & {
  text: string;
  /** System stack key or library key "lib:<slug>". */
  font: string;
  weight: number;
  fg: string;
  /** null = transparent background. */
  bg: string | null;
  gradient: { to: string; angle: number } | null;
  shape: IconShape;
  radius: number;
  padding: number;
  ring: { color: string; width: number } | null;
};

type I = Omit<IconTemplate, keyof TemplateMeta>;
const i = (o: Partial<I> & Pick<I, "text" | "fg" | "bg">): I => ({ font: "sans", weight: 800, gradient: null, shape: "rounded", radius: 22, padding: 16, ring: null, ...o });

export const EMOJI_GROUP = msg("Emoji");

/**
 * Icon styles: letter marks, monograms, gradient badges, emoji and rings.
 * Letters meet at least 3:1 contrast (large graphics, WCAG 1.4.11); see icons.test.ts.
 */
export const ICON_TEMPLATES: IconTemplate[] = [
  // Letter marks
  { id: "violet-letter", name: "Violet Letter", group: msg("Letter marks"), description: "Bold white initial on brand violet, rounded square.", ...i({ text: "K", font: "lib:plus-jakarta-sans", fg: "#ffffff", bg: "#5b3df5", padding: 18 }) },
  { id: "ink-circle", name: "Ink Circle", group: msg("Letter marks"), description: "Minimal black circle for portfolios and studios.", ...i({ text: "A", font: "lib:inter", fg: "#ffffff", bg: "#111827", shape: "circle", padding: 22 }) },
  { id: "serif-initial", name: "Serif Initial", group: msg("Letter marks"), description: "Editorial serif on cream for blogs and publishers.", ...i({ text: "R", font: "lib:fraunces", weight: 700, fg: "#1c1917", bg: "#f5efe0", radius: 18, padding: 14 }) },
  { id: "terminal-letter", name: "Terminal", group: msg("Letter marks"), description: "Mono green on black for developer tools.", ...i({ text: "D", font: "lib:geist-mono", weight: 700, fg: "#4ade80", bg: "#0b0f0b", shape: "square", padding: 18 }) },
  { id: "poster-letter", name: "Poster Block", group: msg("Letter marks"), description: "Heavy yellow letter on black, loud and legible.", ...i({ text: "M", font: "lib:archivo-black", weight: 400, fg: "#fde047", bg: "#111111", radius: 12, padding: 14 }) },
  // Monograms
  { id: "teal-monogram", name: "Teal Monogram", group: msg("Monograms"), description: "Two-letter mark for agencies and consultancies.", ...i({ text: "AB", font: "lib:sora", weight: 700, fg: "#ffffff", bg: "#0f766e", radius: 24, padding: 14 }) },
  { id: "crest-monogram", name: "Crest", group: msg("Monograms"), description: "Serif monogram with a fine ring, boutique feel.", ...i({ text: "Ms", font: "lib:playfair-display", weight: 700, fg: "#fef3c7", bg: "#7f1d1d", shape: "circle", padding: 24, ring: { color: "#fef3c7", width: 3 } }) },
  { id: "wide-duo", name: "Wide Duo", group: msg("Monograms"), description: "Wide geometric pair on butter yellow.", ...i({ text: "KP", font: "lib:unbounded", fg: "#111111", bg: "#ffd45c", radius: 20, padding: 14 }) },
  { id: "lowercase-pair", name: "Lowercase", group: msg("Monograms"), description: "Friendly lowercase pair on pink for apps.", ...i({ text: "hi", font: "lib:outfit", weight: 700, fg: "#ffffff", bg: "#be185d", shape: "circle", padding: 20 }) },
  // Gradient badges
  { id: "sunset-badge", name: "Sunset Badge", group: msg("Gradient badges"), description: "Orange-to-magenta gradient for creators.", ...i({ text: "S", font: "lib:bricolage-grotesque", fg: "#ffffff", bg: "#c2410c", gradient: { to: "#be185d", angle: 135 }, radius: 26 }) },
  { id: "ocean-badge", name: "Ocean Badge", group: msg("Gradient badges"), description: "Blue-to-indigo circle for SaaS and fintech.", ...i({ text: "W", font: "lib:sora", fg: "#ffffff", bg: "#0369a1", gradient: { to: "#4338ca", angle: 135 }, shape: "circle", padding: 20 }) },
  { id: "aurora-badge", name: "Aurora Badge", group: msg("Gradient badges"), description: "Violet-to-teal for AI and tech products.", ...i({ text: "N", font: "lib:space-grotesk", weight: 700, fg: "#ffffff", bg: "#6d28d9", gradient: { to: "#0e7490", angle: 160 } }) },
  { id: "mint-badge", name: "Mint Badge", group: msg("Gradient badges"), description: "Fresh mint gradient with dark letter, health and eco.", ...i({ text: "G", font: "lib:outfit", fg: "#052e16", bg: "#86efac", gradient: { to: "#2dd4bf", angle: 135 }, radius: 30 }) },
  { id: "night-badge", name: "Night Star", group: msg("Gradient badges"), description: "Gold star on a night-sky gradient.", ...i({ text: "✦", fg: "#fde68a", bg: "#1e1b4b", gradient: { to: "#581c87", angle: 160 }, shape: "circle", padding: 24 }) },
  // Emoji
  { id: "emoji-rocket", name: "Rocket", group: EMOJI_GROUP, description: "Launch-y emoji on soft indigo.", ...i({ text: "\u{1F680}", fg: "#000000", bg: "#e0e7ff", padding: 18 }) },
  { id: "emoji-coffee", name: "Coffee", group: EMOJI_GROUP, description: "Café and blog favourite on cream.", ...i({ text: "☕", fg: "#000000", bg: "#fef3c7", shape: "circle", padding: 22 }) },
  { id: "emoji-leaf", name: "Leaf", group: EMOJI_GROUP, description: "Plant emoji for eco and wellness sites.", ...i({ text: "\u{1F33F}", fg: "#000000", bg: "#dcfce7", padding: 18 }) },
  { id: "emoji-bolt", name: "Bolt", group: EMOJI_GROUP, description: "Lightning on dark for fast tools.", ...i({ text: "⚡", fg: "#000000", bg: "#111827", padding: 18 }) },
  { id: "emoji-books", name: "Books", group: EMOJI_GROUP, description: "Books for courses, notes and libraries.", ...i({ text: "\u{1F4DA}", fg: "#000000", bg: "#fce7f3", shape: "circle", padding: 22 }) },
  // Rings and outlines
  { id: "ring-letter", name: "Outline Ring", group: msg("Rings & outlines"), description: "Violet letter in a ring on white.", ...i({ text: "O", font: "lib:inter", fg: "#5b3df5", bg: "#ffffff", shape: "circle", padding: 28, ring: { color: "#5b3df5", width: 6 } }) },
  { id: "stamp", name: "Stamp", group: msg("Rings & outlines"), description: "Red serif stamp on paper, artisanal brands.", ...i({ text: "P", font: "lib:young-serif", weight: 400, fg: "#b91c1c", bg: "#fff7ed", shape: "circle", padding: 26, ring: { color: "#b91c1c", width: 5 } }) },
  { id: "neon-ring", name: "Neon Ring", group: msg("Rings & outlines"), description: "Cyan ring on navy, safe in dark tab bars.", ...i({ text: "B", font: "lib:space-grotesk", weight: 700, fg: "#ffffff", bg: "#0f172a", padding: 24, ring: { color: "#38bdf8", width: 4 } }) },
  // Transparent and playful
  { id: "transparent-letter", name: "Transparent Letter", group: msg("Transparent & playful"), description: "Letter only, no background: blends into any tab.", ...i({ text: "Z", font: "lib:plus-jakarta-sans", fg: "#5b3df5", bg: null, shape: "square", padding: 4 }) },
  { id: "handwritten", name: "Handwritten", group: msg("Transparent & playful"), description: "Hand-lettered initials on lemon for kids and crafts.", ...i({ text: "Jo", font: "lib:caveat", weight: 700, fg: "#1e3a8a", bg: "#fde047", radius: 28, padding: 14 }) },
];
