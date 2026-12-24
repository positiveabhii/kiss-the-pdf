import type { TemplateMeta } from "@/features/tools/kit/templates/TemplateGallery";
import type { PatternOptions } from "../gen-pattern";
import { msg } from "@/i18n/msg";

export type PatternTemplate = TemplateMeta & { o: PatternOptions };

const p = (o: PatternOptions): PatternOptions => o;

/** Seamless pattern presets by use. All original colour/scale combinations. */
export const PATTERN_TEMPLATES: PatternTemplate[] = [
  // Paper and stationery
  { id: "notebook-grid", name: "Notebook Grid", group: msg("Paper & stationery"), description: "Light blue squared paper for planners and notes.", o: p({ kind: "grid", size: 24, stroke: 1, fg: "#93c5fd", bg: "#ffffff", rotation: 0, opacity: 0.8 }) },
  { id: "dot-journal", name: "Dot Journal", group: msg("Paper & stationery"), description: "Bullet-journal dot grid on warm paper.", o: p({ kind: "dots", size: 20, stroke: 1.2, fg: "#a8a29e", bg: "#fdfbf6", rotation: 0, opacity: 0.9 }) },
  { id: "engineering-paper", name: "Engineering Paper", group: msg("Paper & stationery"), description: "Pale green grid for technical sketches.", o: p({ kind: "grid", size: 16, stroke: 0.8, fg: "#4d7c0f", bg: "#f2f7e8", rotation: 0, opacity: 0.35 }) },
  { id: "blueprint", name: "Blueprint", group: msg("Paper & stationery"), description: "White grid lines on blueprint blue.", o: p({ kind: "grid", size: 32, stroke: 1, fg: "#dbeafe", bg: "#1d4ed8", rotation: 0, opacity: 0.35 }) },
  // UI backgrounds
  { id: "hero-dots", name: "Hero Dots", group: msg("Website backgrounds"), description: "Subtle violet dots behind a landing hero.", o: p({ kind: "dots", size: 28, stroke: 1.6, fg: "#7c3aed", bg: "#faf5ff", rotation: 0, opacity: 0.25 }) },
  { id: "dark-mode-grid", name: "Dark Mode Grid", group: msg("Website backgrounds"), description: "Faint grid on near-black for dev and AI sites.", o: p({ kind: "grid", size: 40, stroke: 1, fg: "#e4e4e7", bg: "#09090b", rotation: 0, opacity: 0.08 }) },
  { id: "section-diagonal", name: "Section Hatch", group: msg("Website backgrounds"), description: "Fine diagonal hatch to separate page sections.", o: p({ kind: "diagonal", size: 12, stroke: 1, fg: "#0f172a", bg: "#f8fafc", rotation: 0, opacity: 0.08 }) },
  { id: "tech-hex", name: "Tech Hexagons", group: msg("Website backgrounds"), description: "Teal honeycomb on deep navy for tech brands.", o: p({ kind: "hexagons", size: 36, stroke: 1.2, fg: "#2dd4bf", bg: "#0b1f2e", rotation: 0, opacity: 0.3 }) },
  { id: "soft-rings", name: "Soft Rings", group: msg("Website backgrounds"), description: "Gentle rings on blush for wellness pages.", o: p({ kind: "circles", size: 44, stroke: 1.2, fg: "#be185d", bg: "#fff1f2", rotation: 0, opacity: 0.18 }) },
  // Fashion and textiles
  { id: "picnic-gingham", name: "Picnic Gingham", group: msg("Textile & fashion"), description: "Red checks for food, picnic and bakery packaging.", o: p({ kind: "checks", size: 28, stroke: 1, fg: "#dc2626", bg: "#ffffff", rotation: 0, opacity: 0.55 }) },
  { id: "pinstripe-suit", name: "Pinstripe", group: msg("Textile & fashion"), description: "Navy pinstripes for menswear and finance.", o: p({ kind: "stripes", size: 18, stroke: 1, fg: "#cbd5e1", bg: "#1e293b", rotation: 90, opacity: 0.5 }) },
  { id: "polka-retro", name: "Retro Polka", group: msg("Textile & fashion"), description: "Big cream dots on tomato red, 50s style.", o: p({ kind: "dots", size: 40, stroke: 7, fg: "#fff7e6", bg: "#e4572e", rotation: 45, opacity: 1 }) },
  { id: "deck-chair", name: "Deck Chair", group: msg("Textile & fashion"), description: "Bold sky and white stripes for summer.", o: p({ kind: "stripes", size: 40, stroke: 20, fg: "#38bdf8", bg: "#ffffff", rotation: 90, opacity: 1 }) },
  { id: "argyle-diamonds", name: "Argyle Diamonds", group: msg("Textile & fashion"), description: "Classic diamond lattice in forest and cream.", o: p({ kind: "diamonds", size: 36, stroke: 1.5, fg: "#14532d", bg: "#f5f0e1", rotation: 0, opacity: 0.6 }) },
  // Playful
  { id: "memphis-zigzag", name: "Memphis Zigzag", group: msg("Playful"), description: "Bright zigzags for kids and party invites.", o: p({ kind: "zigzag", size: 30, stroke: 3, fg: "#ec4899", bg: "#fef08a", rotation: 0, opacity: 0.9 }) },
  { id: "confetti-cross", name: "Confetti Plus", group: msg("Playful"), description: "Scattered plus signs for celebrations.", o: p({ kind: "crosses", size: 32, stroke: 2.5, fg: "#7c3aed", bg: "#ecfeff", rotation: 15, opacity: 0.55 }) },
  { id: "candy-triangles", name: "Candy Triangles", group: msg("Playful"), description: "Mint triangles for games and app onboarding.", o: p({ kind: "triangles", size: 34, stroke: 1, fg: "#34d399", bg: "#f0fdf4", rotation: 0, opacity: 0.45 }) },
  { id: "pool-waves", name: "Pool Waves", group: msg("Playful"), description: "Aqua ripples for summer and swim brands.", o: p({ kind: "waves", size: 36, stroke: 2.5, fg: "#0ea5e9", bg: "#e0f7ff", rotation: 0, opacity: 0.5 }) },
  // Premium
  { id: "art-deco", name: "Deco Gold", group: msg("Premium"), description: "Gold diamonds on black for galas and menus.", o: p({ kind: "diamonds", size: 30, stroke: 1, fg: "#d4af37", bg: "#0c0a09", rotation: 0, opacity: 0.6 }) },
  { id: "linen-weave", name: "Linen Weave", group: msg("Premium"), description: "Tight crosshatch for paper-like luxury packaging.", o: p({ kind: "grid", size: 6, stroke: 0.5, fg: "#78716c", bg: "#f5f2ea", rotation: 45, opacity: 0.25 }) },
  { id: "velvet-stripes", name: "Velvet Stripes", group: msg("Premium"), description: "Tone-on-tone burgundy stripes for wine labels.", o: p({ kind: "stripes", size: 22, stroke: 8, fg: "#9f1239", bg: "#4c0519", rotation: 90, opacity: 0.6 }) },
  // Subtle overlays (transparent)
  { id: "overlay-dots-white", name: "White Dot Overlay", group: msg("Overlays"), description: "Transparent white dots to lay over photos or gradients.", o: p({ kind: "dots", size: 18, stroke: 1.2, fg: "#ffffff", bg: "transparent", rotation: 0, opacity: 0.35 }) },
  { id: "overlay-lines-ink", name: "Ink Line Overlay", group: msg("Overlays"), description: "Transparent diagonal lines for print-style shading.", o: p({ kind: "diagonal", size: 8, stroke: 0.8, fg: "#111827", bg: "transparent", rotation: 0, opacity: 0.25 }) },
  { id: "overlay-grid-white", name: "White Grid Overlay", group: msg("Overlays"), description: "Transparent grid for slides and thumbnails.", o: p({ kind: "grid", size: 48, stroke: 1, fg: "#ffffff", bg: "transparent", rotation: 0, opacity: 0.18 }) },
];
