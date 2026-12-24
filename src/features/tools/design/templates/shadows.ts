import type { TemplateMeta } from "@/features/tools/kit/templates/TemplateGallery";
import type { ShadowLayer, TextShadowLayer } from "../css-core";
import { extrude3d, longShadow, neon, outline } from "../css-core";
import { msg } from "@/i18n/msg";

/* ------------------------------------------------------------------ box-shadow */

export type BoxShadowTemplate = TemplateMeta & { layers: ShadowLayer[]; box: string; stage: string; radius: number };

const L = (x: number, y: number, blur: number, spread: number, opacity: number, color = "#000000", inset = false): ShadowLayer => ({ x, y, blur, spread, color, opacity, inset });
const light = { box: "#ffffff", stage: "#f1f5f9" };
const dark = { box: "#1f2937", stage: "#0b1120" };

/** Elevation and effect presets that read like a UI kit's shadow page. */
export const BOX_SHADOW_TEMPLATES: BoxShadowTemplate[] = [
  // Elevation scale
  { id: "elev-1-hairline", name: "Elevation 1 · Hairline", group: msg("Elevation scale"), description: "Resting list items and table rows.", ...light, radius: 10, layers: [L(0, 1, 2, 0, 6, "#0f172a")] },
  { id: "elev-2-card", name: "Elevation 2 · Card", group: msg("Elevation scale"), description: "Default card at rest.", ...light, radius: 14, layers: [L(0, 1, 3, 0, 8, "#0f172a"), L(0, 1, 2, -1, 8, "#0f172a")] },
  { id: "elev-3-raised", name: "Elevation 3 · Raised", group: msg("Elevation scale"), description: "Card on hover, sticky headers.", ...light, radius: 14, layers: [L(0, 4, 6, -1, 10, "#0f172a"), L(0, 2, 4, -2, 10, "#0f172a")] },
  { id: "elev-4-dropdown", name: "Elevation 4 · Dropdown", group: msg("Elevation scale"), description: "Menus, popovers and date pickers.", ...light, radius: 12, layers: [L(0, 10, 15, -3, 12, "#0f172a"), L(0, 4, 6, -4, 10, "#0f172a")] },
  { id: "elev-5-modal", name: "Elevation 5 · Modal", group: msg("Elevation scale"), description: "Dialogs and sheets above the page.", ...light, radius: 18, layers: [L(0, 20, 25, -5, 14, "#0f172a"), L(0, 8, 10, -6, 12, "#0f172a")] },
  { id: "elev-6-overlay", name: "Elevation 6 · Overlay", group: msg("Elevation scale"), description: "Command palettes and full-screen overlays.", ...light, radius: 20, layers: [L(0, 25, 50, -12, 28, "#0f172a")] },
  // Smooth and natural
  { id: "smooth-layered", name: "Smooth Layered", group: msg("Soft & natural"), description: "Five stacked layers for a very natural falloff.", ...light, radius: 16, layers: [L(0, 1, 1, 0, 6), L(0, 2, 2, 0, 6), L(0, 4, 4, 0, 6), L(0, 8, 8, 0, 6), L(0, 16, 16, 0, 6)] },
  { id: "floating-product", name: "Floating Product", group: msg("Soft & natural"), description: "Long, soft shadow under hero product shots.", box: "#ffffff", stage: "#fdf6ec", radius: 24, layers: [L(0, 40, 60, -20, 30, "#7c5c3b")] },
  { id: "ambient-glow-light", name: "Ambient Light", group: msg("Soft & natural"), description: "Even ambient shadow with no direction.", ...light, radius: 20, layers: [L(0, 0, 40, 0, 10, "#0f172a")] },
  { id: "paper-sheet", name: "Paper Sheet", group: msg("Soft & natural"), description: "Document page lifted off a desk.", box: "#ffffff", stage: "#e7e5e4", radius: 2, layers: [L(0, 1, 3, 0, 12), L(0, 12, 24, -8, 18)] },
  // Coloured
  { id: "brand-violet", name: "Brand Tinted", group: msg("Coloured"), description: "Violet-tinted shadow for primary cards and CTAs.", box: "#7c3aed", stage: "#f5f3ff", radius: 16, layers: [L(0, 12, 28, -6, 45, "#7c3aed")] },
  { id: "sunset-glow", name: "Sunset Glow", group: msg("Coloured"), description: "Warm coral glow for promo tiles.", box: "#fb7185", stage: "#fff1f2", radius: 18, layers: [L(0, 14, 30, -8, 50, "#f43f5e"), L(0, 4, 10, -2, 25, "#fb923c")] },
  { id: "neon-cyan", name: "Neon Cyan", group: msg("Coloured"), description: "Cyan glow ring for dark gaming UIs.", box: "#0b1120", stage: "#030712", radius: 14, layers: [L(0, 0, 0, 2, 100, "#22d3ee"), L(0, 0, 24, 2, 60, "#22d3ee")] },
  { id: "mint-success", name: "Success Mint", group: msg("Coloured"), description: "Green-tinted lift for success toasts.", box: "#ecfdf5", stage: "#ffffff", radius: 12, layers: [L(0, 8, 20, -4, 35, "#10b981")] },
  // States
  { id: "focus-ring", name: "Focus Ring", group: msg("States"), description: "Accessible double ring for focused inputs.", ...light, radius: 10, layers: [L(0, 0, 0, 2, 100, "#ffffff"), L(0, 0, 0, 4, 100, "#4f46e5")] },
  { id: "error-ring", name: "Error Ring", group: msg("States"), description: "Red outline glow for invalid fields.", ...light, radius: 10, layers: [L(0, 0, 0, 3, 35, "#ef4444")] },
  { id: "pressed-inset", name: "Pressed Inset", group: msg("States"), description: "Inner shadow for pressed buttons and wells.", box: "#e2e8f0", stage: "#f8fafc", radius: 12, layers: [L(0, 2, 6, 0, 22, "#0f172a", true)] },
  { id: "input-well", name: "Input Well", group: msg("States"), description: "Subtle inset for search and text fields.", box: "#ffffff", stage: "#f1f5f9", radius: 10, layers: [L(0, 1, 2, 0, 10, "#0f172a", true), L(0, 0, 0, 1, 12, "#0f172a")] },
  // Bold styles
  { id: "hard-offset", name: "Hard Offset", group: msg("Bold styles"), description: "Neo-brutal hard shadow, no blur.", box: "#fde047", stage: "#fffbeb", radius: 8, layers: [L(6, 6, 0, 0, 100, "#111111")] },
  { id: "retro-double", name: "Retro Double", group: msg("Bold styles"), description: "Two offset colour blocks, 80s poster style.", box: "#ffffff", stage: "#fef3c7", radius: 6, layers: [L(5, 5, 0, 0, 100, "#f472b6"), L(10, 10, 0, 0, 100, "#22d3ee")] },
  { id: "paper-stack", name: "Paper Stack", group: msg("Bold styles"), description: "Stacked sheets for 'multiple items' cards.", box: "#ffffff", stage: "#f1f5f9", radius: 10, layers: [L(0, 6, 0, -3, 100, "#e2e8f0"), L(0, 12, 0, -6, 100, "#cbd5e1"), L(0, 14, 16, -6, 15)] },
  { id: "outline-pop", name: "Outline Pop", group: msg("Bold styles"), description: "Solid border-like ring plus a drop.", box: "#ffffff", stage: "#ede9fe", radius: 14, layers: [L(0, 0, 0, 2, 100, "#111111"), L(4, 4, 0, 2, 100, "#111111")] },
  // Dark mode
  { id: "dark-card", name: "Dark Card", group: msg("Dark mode"), description: "Deep shadow plus a hairline highlight for dark UIs.", ...dark, radius: 14, layers: [L(0, 1, 0, 0, 6, "#ffffff", true), L(0, 10, 30, -10, 60)] },
  { id: "dark-modal", name: "Dark Modal", group: msg("Dark mode"), description: "Heavy ambient shadow for dark dialogs.", ...dark, radius: 18, layers: [L(0, 0, 0, 1, 8, "#ffffff"), L(0, 30, 60, -10, 70)] },
];

/* ----------------------------------------------------------------- text-shadow */

export type TextShadowTemplate = TemplateMeta & { text: string; bg: string; layers: TextShadowLayer[]; sample: string; weight: number };

const T = (x: number, y: number, blur: number, color: string, opacity = 100): TextShadowLayer => ({ x, y, blur, color, opacity });

/** Headline effects by use. `sample` is only for the thumbnail. */
export const TEXT_SHADOW_TEMPLATES: TextShadowTemplate[] = [
  // Readability
  { id: "hero-on-photo", name: "Hero on Photo", group: msg("Readability"), description: "Soft dark halo that keeps white text readable on images.", sample: "Explore", weight: 800, text: "#ffffff", bg: "#64748b", layers: [T(0, 1, 2, "#000000", 45), T(0, 2, 12, "#000000", 45)] },
  { id: "subtle-lift", name: "Subtle Lift", group: msg("Readability"), description: "Barely-there depth for headings on light pages.", sample: "Heading", weight: 700, text: "#0f172a", bg: "#f8fafc", layers: [T(0, 1, 2, "#0f172a", 18)] },
  { id: "caption-outline", name: "Caption Outline", group: msg("Readability"), description: "Video-caption style black outline on white text.", sample: "Caption", weight: 800, text: "#ffffff", bg: "#a3a3a3", layers: outline(2, "#000000") },
  // Neon and glow
  { id: "neon-pink", name: "Neon Sign", group: msg("Neon & glow"), description: "Pink tube-light glow for night events.", sample: "Open", weight: 700, text: "#fff0f8", bg: "#0d0b1e", layers: neon("#ff2e93") },
  { id: "neon-cyan", name: "Cyber Cyan", group: msg("Neon & glow"), description: "Cyan glow for gaming and tech headings.", sample: "Play", weight: 800, text: "#ecfeff", bg: "#050816", layers: neon("#00e5ff") },
  { id: "soft-glow-gold", name: "Gold Glow", group: msg("Neon & glow"), description: "Warm gold glow for awards and celebrations.", sample: "Winner", weight: 800, text: "#fff7d6", bg: "#1c1408", layers: [T(0, 0, 8, "#facc15", 80), T(0, 0, 24, "#f59e0b", 60)] },
  { id: "aurora-glow", name: "Aurora Glow", group: msg("Neon & glow"), description: "Two-colour glow, violet and teal.", sample: "Aurora", weight: 800, text: "#ffffff", bg: "#0f172a", layers: [T(-2, 0, 14, "#8b5cf6", 90), T(2, 0, 14, "#14b8a6", 90)] },
  // 3D and retro
  { id: "extruded-3d", name: "Extruded 3D", group: msg("3D & retro"), description: "Solid block extrusion for playful titles.", sample: "Bold", weight: 900, text: "#ffd45c", bg: "#7fdbe0", layers: extrude3d(6, "#c99b1f") },
  { id: "retro-stack", name: "Retro Stack", group: msg("3D & retro"), description: "Two offset colours, 80s poster style.", sample: "Retro", weight: 900, text: "#fff7e6", bg: "#2d2a4a", layers: [T(3, 3, 0, "#ff6b6b"), T(6, 6, 0, "#4ecdc4")] },
  { id: "long-shadow", name: "Long Shadow", group: msg("3D & retro"), description: "Flat-design long shadow at 45 degrees.", sample: "Flat", weight: 900, text: "#ffffff", bg: "#ff8a6b", layers: longShadow(40, "#d9644a", 45) },
  { id: "comic-pop", name: "Comic Pop", group: msg("3D & retro"), description: "Outlined comic-book title with a hard drop.", sample: "POW", weight: 900, text: "#facc15", bg: "#ef4444", layers: [...outline(2, "#111111"), T(5, 5, 0, "#111111")] },
  { id: "anaglyph", name: "Anaglyph 3D", group: msg("3D & retro"), description: "Red-cyan split like old 3D glasses.", sample: "Glitch", weight: 900, text: "#111111", bg: "#f5f5f4", layers: [T(-3, 0, 0, "#ff0040", 85), T(3, 0, 0, "#00e5ff", 85)] },
  // Print effects
  { id: "letterpress", name: "Letterpress", group: msg("Print & emboss"), description: "Pressed-in text on a grey surface.", sample: "Press", weight: 800, text: "#7a7a7a", bg: "#d6d6d6", layers: [T(0, 1, 0, "#ffffff", 70), T(0, -1, 0, "#000000", 25)] },
  { id: "embossed", name: "Embossed", group: msg("Print & emboss"), description: "Raised text on a warm card stock.", sample: "Emboss", weight: 800, text: "#e7dcc7", bg: "#e7dcc7", layers: [T(-1, -1, 1, "#ffffff", 90), T(1, 1, 1, "#8a7a5c", 70)] },
  { id: "engraved-metal", name: "Engraved Metal", group: msg("Print & emboss"), description: "Cut-in look on brushed steel.", sample: "Steel", weight: 800, text: "#6b7280", bg: "#cbd5e1", layers: [T(0, -1, 0, "#1f2937", 60), T(0, 1, 0, "#f8fafc", 80)] },
  { id: "stamp-ink", name: "Rubber Stamp", group: msg("Print & emboss"), description: "Smudgy ink bleed for stamps and labels.", sample: "Paid", weight: 900, text: "#b91c1c", bg: "#fef3c7", layers: [T(0, 0, 1, "#b91c1c", 70), T(1, 1, 2, "#b91c1c", 35)] },
  // Outline styles
  { id: "hollow-outline", name: "Hollow Outline", group: msg("Outline"), description: "Outlined letters that pick up the background.", sample: "Hollow", weight: 900, text: "#9bebc2", bg: "#9bebc2", layers: outline(2, "#111111") },
  { id: "double-outline", name: "Double Outline", group: msg("Outline"), description: "White inner and ink outer stroke, sticker style.", sample: "Sticker", weight: 900, text: "#f472b6", bg: "#fef9c3", layers: [...outline(2, "#ffffff"), ...outline(4, "#111111")] },
  { id: "neo-brutal", name: "Neo-brutal", group: msg("Outline"), description: "Thick outline plus a hard drop shadow.", sample: "Hey!", weight: 900, text: "#ffd45c", bg: "#ffffff", layers: [...outline(2, "#111111"), T(5, 5, 0, "#111111")] },
  // Soft
  { id: "dreamy-pastel", name: "Dreamy Pastel", group: msg("Soft & dreamy"), description: "Pastel blur behind soft headings.", sample: "Dream", weight: 800, text: "#ffffff", bg: "#f5d0fe", layers: [T(0, 4, 18, "#a78bfa", 70), T(0, 2, 6, "#f472b6", 50)] },
  { id: "deep-drop", name: "Deep Drop", group: msg("Soft & dreamy"), description: "Big soft drop that floats the title.", sample: "Float", weight: 800, text: "#ffffff", bg: "#5b3df5", layers: [T(0, 1, 1, "#000000", 30), T(0, 10, 24, "#000000", 40)] },
  { id: "fire-flicker", name: "Fire", group: msg("Soft & dreamy"), description: "Yellow-orange-red flames rising from the letters.", sample: "Hot", weight: 900, text: "#fff7ed", bg: "#1c0a00", layers: [T(0, 0, 4, "#fde047"), T(0, -5, 10, "#f97316"), T(0, -12, 18, "#dc2626", 80)] },
];
