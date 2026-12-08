// Copied from kissthepdf-web/src/features/tools/social/meme-templates.ts by scripts/sync-from-web.mjs (source sha256 4ddbdf76e2f4).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
/**
 * Original meme layouts for the Meme Generator. None uses or names a famous
 * meme photo: each is a frame you fill with your own picture, and every
 * picture slot without a photo gets an original pattern drawn in code
 * (tpl-visual-patterns.ts), so they also work as text-only posts.
 */

import type { TemplateMeta } from "@/kit/template-types";
import type { Meme, MemeLayout } from "./tpl-visual-meme";

export type MemeText = Pick<Meme, "top" | "bottom" | "caption" | "labels" | "name" | "handle">;
export type MemeStyle = Omit<Meme, keyof MemeText | "layout">;
export type MemeTemplate = TemplateMeta & { layout: MemeLayout; text: MemeText; style: MemeStyle; group: string; description: string };

const INK = "#111111";
const WHITE = "#ffffff";

const st = (p: Partial<MemeStyle>): MemeStyle => ({
  uppercase: true,
  fill: WHITE,
  stroke: "#000000",
  strokeScale: 1,
  sizeScale: 1,
  position: "above",
  bar: WHITE,
  ink: INK,
  font: "impact",
  captionSize: 5,
  align: "left",
  blankColor: "#5b3df5",
  pattern: "rays",
  patA: "#ffd45c",
  patB: "#ff9ccf",
  ...p,
});

const tx = (p: Partial<MemeText>): MemeText => ({ top: "", bottom: "", caption: "", labels: ["", "", "", ""], name: "Your Name", handle: "@yourname", ...p });

export const MEME_TEMPLATES: MemeTemplate[] = [
  /* ------------------------------------------------------------ Classic */
  {
    id: "classic-white",
    name: "Classic outline",
    group: "Classic",
    description: "White capitals with a black outline at the top and bottom of your picture.",
    tags: ["top text", "bottom text", "impact", "caps"],
    layout: "classic",
    text: tx({ top: "When the code works on the first try", bottom: "Suspicious, but I'll take it" }),
    style: st({ blankColor: "#4338ca", pattern: "rays", patA: "#818cf8" }),
  },
  {
    id: "classic-yellow",
    name: "Yellow shout",
    group: "Classic",
    description: "Bright yellow outlined text that stands out on busy photos.",
    tags: ["yellow", "loud", "outline"],
    layout: "classic",
    text: tx({ top: "Me: I'll sleep early tonight", bottom: "Also me at 2 am: one more episode" }),
    style: st({ fill: "#ffe14d", stroke: "#000000", strokeScale: 1.2, blankColor: "#0f172a", pattern: "stars", patA: "#e0e7ff", patB: "#ffe14d" }),
  },
  {
    id: "classic-modern",
    name: "Modern clean",
    group: "Classic",
    description: "Sentence case in a bold sans with a soft outline, for a less shouty look.",
    tags: ["modern", "sans", "lowercase"],
    layout: "classic",
    text: tx({ top: "Nobody:", bottom: "My phone at 1% battery: let me update 47 apps" }),
    style: st({ uppercase: false, font: "inter", strokeScale: 0.6, sizeScale: 0.85, blankColor: "#0d9488", pattern: "dots", patA: WHITE }),
  },
  {
    id: "classic-bottom",
    name: "Punchline only",
    group: "Classic",
    description: "Just one line at the bottom, letting the picture set up the joke.",
    tags: ["one line", "bottom", "minimal"],
    layout: "classic",
    text: tx({ top: "", bottom: "Monday has entered the chat" }),
    style: st({ font: "anton", blankColor: "#be123c", pattern: "halftone", patA: "#fda4af" }),
  },

  /* ------------------------------------------------------------ Caption */
  {
    id: "caption-top",
    name: "Caption above",
    group: "Caption",
    description: "A clean white bar above the picture, the most shared caption style today.",
    tags: ["caption", "white bar", "above", "modern"],
    layout: "caption",
    text: tx({ caption: "When the meeting could have been an email and it's now going into its second hour" }),
    style: st({ uppercase: false, font: "inter", bar: WHITE, ink: INK, blankColor: "#f59e0b", pattern: "blobs", patA: "#fde68a", patB: "#fb923c" }),
  },
  {
    id: "caption-dark",
    name: "Dark caption",
    group: "Caption",
    description: "Black bar with white text, good for night photos and screenshots.",
    tags: ["caption", "black bar", "dark"],
    layout: "caption",
    text: tx({ caption: "My plants after I water them once in three weeks and call myself a plant parent" }),
    style: st({ uppercase: false, font: "dm-sans", bar: "#111111", ink: WHITE, blankColor: "#14532d", pattern: "sparkles", patA: "#bbf7d0" }),
  },
  {
    id: "caption-below",
    name: "Caption below, centred",
    group: "Caption",
    description: "Centred serif caption under the picture, like a gallery label.",
    tags: ["caption", "below", "serif", "centred"],
    layout: "caption",
    text: tx({ caption: "Portrait of a person who said they would start the project early" }),
    style: st({ uppercase: false, position: "below", align: "center", font: "lora", bar: "#fffaf0", ink: "#1f2937", captionSize: 4.5, blankColor: "#7c3aed", pattern: "mesh", patA: "#f0abfc", patB: "#93c5fd" }),
  },
  {
    id: "notebook",
    name: "Notebook confession",
    group: "No picture needed",
    description: "Handwritten-style confession on lined paper; no photo required.",
    tags: ["text only", "notebook", "handwritten", "confession"],
    layout: "caption",
    text: tx({ caption: "Confession: I have read the first chapter of nine different books this month" }),
    style: st({ uppercase: false, font: "caveat", captionSize: 6.5, bar: "#fffdf5", ink: "#1e3a8a", blankColor: "#fffdf5", pattern: "notebook", patA: "#60a5fa", patB: "#f87171" }),
  },

  /* ------------------------------------------------------------ Compare */
  {
    id: "compare-side",
    name: "Plan versus result",
    group: "Compare",
    description: "Two pictures side by side with a label under each.",
    tags: ["two panel", "comparison", "versus", "expectation"],
    layout: "compare",
    text: tx({ caption: "Weekend plans", labels: ["What I planned", "What happened", "", ""] }),
    style: st({ uppercase: false, font: "inter", bar: WHITE, ink: INK, blankColor: "#0ea5e9", pattern: "dots", patA: WHITE, patB: "#fde047" }),
  },
  {
    id: "before-after",
    name: "Before and after",
    group: "Compare",
    description: "Bold before and after panels for transformations and fixes.",
    tags: ["before", "after", "two panel", "transformation"],
    layout: "compare",
    text: tx({ labels: ["Before coffee", "After coffee", "", ""] }),
    style: st({ font: "anton", bar: "#111111", ink: "#ffe14d", blankColor: "#78350f", pattern: "stripes", patA: "#fbbf24" }),
  },
  {
    id: "stack-choice",
    name: "No thanks, yes please",
    group: "Compare",
    description: "Two rows, each a picture beside a line of text: reject the first, pick the second.",
    tags: ["two rows", "choice", "prefer", "reaction"],
    layout: "stack",
    text: tx({ labels: ["Reading the instructions", "Pressing every button until it works", "", ""] }),
    style: st({ uppercase: false, font: "dm-sans", bar: WHITE, ink: INK, blankColor: "#f97316", pattern: "rays", patA: "#fed7aa" }),
  },
  {
    id: "stack-dark",
    name: "Rows on black",
    group: "Compare",
    description: "Two-row choice layout with white text on black.",
    tags: ["two rows", "dark", "choice"],
    layout: "stack",
    text: tx({ labels: ["Saving money", "Buying a third notebook I won't use", "", ""] }),
    style: st({ uppercase: false, font: "space-grotesk", bar: "#0b0b0f", ink: WHITE, blankColor: "#334155", pattern: "grid", patA: "#94a3b8" }),
  },

  /* -------------------------------------------------------- Four panels */
  {
    id: "grid-week",
    name: "Four-panel week",
    group: "Four panels",
    description: "Four pictures with a caption on each, for a story in four beats.",
    tags: ["four panel", "grid", "story", "week"],
    layout: "grid4",
    text: tx({ caption: "My energy this week", labels: ["Monday", "Tuesday", "Thursday", "Friday 5 pm"] }),
    style: st({ font: "impact", bar: WHITE, ink: INK, blankColor: "#16a34a", pattern: "confetti", patA: "#bbf7d0", patB: "#fde047" }),
  },
  {
    id: "grid-levels",
    name: "Levels of expertise",
    group: "Four panels",
    description: "Four escalating panels, from beginner to wizard.",
    tags: ["four panel", "levels", "escalating", "galaxy"],
    layout: "grid4",
    text: tx({ labels: ["Uses a calculator", "Uses a spreadsheet", "Writes a formula", "Names every cell"] }),
    style: st({ uppercase: false, font: "inter", strokeScale: 0.8, bar: "#111111", ink: WHITE, blankColor: "#1e1b4b", pattern: "stars", patA: "#c4b5fd", patB: "#fde047" }),
  },

  /* --------------------------------------------------------- Post cards */
  {
    id: "post-light",
    name: "Post screenshot, light",
    group: "Post card",
    description: "Your text and picture in an original social post card, light theme.",
    tags: ["post", "card", "screenshot", "tweet style"],
    layout: "post",
    text: tx({ caption: "Day 3 of learning to cook: the smoke alarm now cheers me on.", name: "Your Name", handle: "@yourname" }),
    style: st({ uppercase: false, font: "inter", bar: WHITE, ink: "#0f1419", patA: "#5b3df5", blankColor: "#fde68a", pattern: "blobs", patB: "#f472b6" }),
  },
  {
    id: "post-dark",
    name: "Post screenshot, dark",
    group: "Post card",
    description: "The same post card in a dark theme.",
    tags: ["post", "card", "dark mode"],
    layout: "post",
    text: tx({ caption: "Opened my laptop to do one small task. That was four hours and eleven tabs ago.", name: "Your Name", handle: "@yourname" }),
    style: st({ uppercase: false, font: "inter", bar: "#15181c", ink: "#e7e9ea", patA: "#38bdf8", blankColor: "#1e293b", pattern: "grid", patB: "#38bdf8" }),
  },

  /* ------------------------------------------------------------ Posters */
  {
    id: "poster-black",
    name: "Motivation poster",
    group: "Poster",
    description: "Black frame, thin border and a spaced serif title with a dry subtitle.",
    tags: ["poster", "motivation", "frame", "serif"],
    layout: "poster",
    text: tx({ top: "Ambition", bottom: "Starting four new hobbies in one week and finishing none of them." }),
    style: st({ font: "playfair-display", bar: "#000000", ink: WHITE, blankColor: "#334155", pattern: "mesh", patA: "#f97316", patB: "#6366f1" }),
  },
  {
    id: "poster-cream",
    name: "Gallery print",
    group: "Poster",
    description: "Cream mount with a museum-style title, quiet and deadpan.",
    tags: ["poster", "gallery", "museum", "cream"],
    layout: "poster",
    text: tx({ top: "Still life with laundry", bottom: "Mixed media, chair, since March" }),
    style: st({ uppercase: false, font: "instrument-serif", bar: "#f5efe0", ink: "#1c1917", blankColor: "#a8a29e", pattern: "arches", patA: "#e7e5e4", patB: "#78716c" }),
  },
  {
    id: "polaroid",
    name: "Instant photo",
    group: "Poster",
    description: "White instant-photo frame with a handwritten caption.",
    tags: ["polaroid", "instant photo", "handwritten", "memory"],
    layout: "polaroid",
    text: tx({ caption: "The day I said it would only take five minutes" }),
    style: st({ uppercase: false, font: "caveat", bar: "#fbfaf7", ink: "#1f2937", blankColor: "#38bdf8", pattern: "waves", patA: WHITE }),
  },

  /* ------------------------------------------------------- Video frames */
  {
    id: "subtitle-yellow",
    name: "Film subtitle",
    group: "Video frame",
    description: "Yellow subtitle text at the bottom, like a paused film scene.",
    tags: ["subtitle", "movie", "film", "scene"],
    layout: "subtitle",
    text: tx({ caption: "We don't talk about the group project." }),
    style: st({ uppercase: false, font: "inter", fill: "#ffe14d", stroke: "#000000", strokeScale: 0.7, captionSize: 4.2, blankColor: "#1f2937", pattern: "mesh", patA: "#0ea5e9", patB: "#f97316" }),
  },
  {
    id: "subtitle-white",
    name: "Quiet subtitle",
    group: "Video frame",
    description: "Understated white subtitle for dramatic reaction shots.",
    tags: ["subtitle", "white", "dramatic"],
    layout: "subtitle",
    text: tx({ caption: "And that was the last time anyone asked me to reply all." }),
    style: st({ uppercase: false, font: "dm-sans", fill: WHITE, stroke: "#000000", strokeScale: 0.6, captionSize: 3.8, blankColor: "#111827", pattern: "stars", patA: "#cbd5e1", patB: "#fde68a" }),
  },
  {
    id: "live-banner",
    name: "Live update banner",
    group: "Video frame",
    description: "A tag and headline bar over your picture, like a breaking update.",
    tags: ["news", "live", "banner", "lower third"],
    layout: "live",
    text: tx({ caption: "Local person finally finds the end of the sticky tape", labels: ["Live", "", "", ""] }),
    style: st({ uppercase: false, font: "inter", fill: WHITE, bar: WHITE, ink: INK, patA: "#b91c1c", captionSize: 3.6, blankColor: "#1d4ed8", pattern: "grid", patB: WHITE }),
  },
  {
    id: "sticker-pop",
    name: "Sticker caption",
    group: "Video frame",
    description: "A tilted sticker with a thick outline in the lower corner.",
    tags: ["sticker", "label", "tilted", "fun"],
    layout: "sticker",
    text: tx({ caption: "Certified snack inspector" }),
    style: st({ font: "bricolage-grotesque", bar: "#ffe14d", ink: INK, stroke: "#111111", captionSize: 6, blankColor: "#ec4899", pattern: "halftone", patA: "#fbcfe8" }),
  },

  /* -------------------------------------------------- No picture needed */
  {
    id: "rant-sunburst",
    name: "Sunburst rant",
    group: "No picture needed",
    description: "Big outlined text on an original sunburst, for text-only jokes.",
    tags: ["text only", "sunburst", "background", "no image"],
    layout: "classic",
    text: tx({ top: "Hot take", bottom: "Voice notes longer than one minute should come with chapters" }),
    style: st({ blankColor: "#ea580c", pattern: "rays", patA: "#fdba74", strokeScale: 1 }),
  },
  {
    id: "night-thought",
    name: "Late night thought",
    group: "No picture needed",
    description: "A shower-thought style line on an original night sky.",
    tags: ["text only", "night", "thought", "stars"],
    layout: "classic",
    text: tx({ top: "", bottom: "If you clean a vacuum cleaner, you become the vacuum cleaner" }),
    style: st({ uppercase: false, font: "fraunces", strokeScale: 0.5, sizeScale: 0.8, blankColor: "#0f172a", pattern: "stars", patA: "#e2e8f0", patB: "#facc15" }),
  },
  {
    id: "fact-grid",
    name: "Fake fact card",
    group: "No picture needed",
    description: "Grid paper and a sticker label for silly made-up facts.",
    tags: ["text only", "fact", "grid", "sticker"],
    layout: "sticker",
    text: tx({ caption: "Fun fact: socks go missing to start new lives" }),
    style: st({ uppercase: false, font: "space-grotesk", bar: WHITE, ink: INK, stroke: "#111111", captionSize: 5.2, blankColor: "#dbeafe", pattern: "grid", patA: "#1d4ed8" }),
  },
];

export const MEME_TEMPLATE_BY_ID = new Map(MEME_TEMPLATES.map((x) => [x.id, x]));
