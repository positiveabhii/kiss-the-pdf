import type { TemplateMeta } from "@/features/tools/kit/templates/TemplateGallery";
import { msg } from "@/i18n/msg";

export type GradientStop = { color: string; at: number };
export type GradientTemplate = TemplateMeta & { kind: "linear" | "radial" | "conic"; angle: number; stops: GradientStop[] };

const s = (...pairs: [string, number][]): GradientStop[] => pairs.map(([color, at]) => ({ color, at }));

/** Curated CSS gradients, grouped by mood and use. Original colour picks. */
export const GRADIENT_TEMPLATES: GradientTemplate[] = [
  // SaaS and product
  { id: "indigo-launch", name: "Indigo Launch", group: msg("Product & SaaS"), description: "Confident hero background for a SaaS landing page.", kind: "linear", angle: 135, stops: s(["#4f46e5", 0], ["#7c3aed", 55], ["#c026d3", 100]), tags: ["hero", "startup", "purple"] },
  { id: "fintech-calm", name: "Fintech Calm", group: msg("Product & SaaS"), description: "Trustworthy teal-to-navy for banking and finance apps.", kind: "linear", angle: 160, stops: s(["#0f766e", 0], ["#0e4f6e", 60], ["#102a43", 100]), tags: ["bank", "finance", "teal"] },
  { id: "dev-console", name: "Dev Console", group: msg("Product & SaaS"), description: "Dark terminal glow for developer tools and docs headers.", kind: "radial", angle: 0, stops: s(["#1e3a5f", 0], ["#0b1220", 70], ["#05070d", 100]), tags: ["developer", "dark", "code"] },
  { id: "ai-aura", name: "AI Aura", group: msg("Product & SaaS"), description: "Soft violet-cyan aura for AI product pages.", kind: "conic", angle: 210, stops: s(["#a78bfa", 0], ["#22d3ee", 33], ["#f0abfc", 66], ["#a78bfa", 100]), tags: ["ai", "glow", "conic"] },
  // Sunrise & sunset
  { id: "golden-hour", name: "Golden Hour", group: msg("Warm & sunset"), description: "Warm amber-to-rose for lifestyle and travel banners.", kind: "linear", angle: 120, stops: s(["#fbbf24", 0], ["#fb7185", 100]), tags: ["sunset", "warm", "travel"] },
  { id: "desert-dusk", name: "Desert Dusk", group: msg("Warm & sunset"), description: "Terracotta to plum, earthy and editorial.", kind: "linear", angle: 180, stops: s(["#f4a261", 0], ["#e76f51", 45], ["#6d2e46", 100]), tags: ["earthy", "terracotta"] },
  { id: "peach-fizz", name: "Peach Fizz", group: msg("Warm & sunset"), description: "Light, juicy peach for food and drink promos.", kind: "linear", angle: 45, stops: s(["#ffe0c2", 0], ["#ffb38a", 50], ["#ff8fa3", 100]), tags: ["food", "peach", "summer"] },
  { id: "ember", name: "Ember", group: msg("Warm & sunset"), description: "Glowing red-orange core for sale and event graphics.", kind: "radial", angle: 0, stops: s(["#fde047", 0], ["#f97316", 40], ["#991b1b", 100]), tags: ["fire", "sale", "event"] },
  // Cool
  { id: "lagoon", name: "Lagoon", group: msg("Cool & ocean"), description: "Clear turquoise water for wellness and travel.", kind: "linear", angle: 135, stops: s(["#5eead4", 0], ["#38bdf8", 100]), tags: ["ocean", "spa", "blue"] },
  { id: "deep-sea", name: "Deep Sea", group: msg("Cool & ocean"), description: "Low-key navy for dashboards and dark sections.", kind: "linear", angle: 200, stops: s(["#0c4a6e", 0], ["#082f49", 60], ["#020617", 100]), tags: ["navy", "dark"] },
  { id: "glacier", name: "Glacier", group: msg("Cool & ocean"), description: "Icy pale blues for clean, airy backgrounds.", kind: "linear", angle: 180, stops: s(["#f0f9ff", 0], ["#bae6fd", 100]), tags: ["light", "ice", "minimal"] },
  { id: "northern-lights", name: "Northern Lights", group: msg("Cool & ocean"), description: "Green-to-violet aurora for night-sky themes.", kind: "linear", angle: 160, stops: s(["#0f172a", 0], ["#047857", 40], ["#7c3aed", 80], ["#0f172a", 100]), tags: ["aurora", "night"] },
  // Nature
  { id: "fresh-mint", name: "Fresh Mint", group: msg("Nature"), description: "Leafy mint for health, food and eco brands.", kind: "linear", angle: 135, stops: s(["#bbf7d0", 0], ["#4ade80", 100]), tags: ["green", "eco", "health"] },
  { id: "forest-floor", name: "Forest Floor", group: msg("Nature"), description: "Moss and pine for outdoor and organic products.", kind: "linear", angle: 165, stops: s(["#3f6212", 0], ["#14532d", 100]), tags: ["forest", "green", "outdoor"] },
  { id: "matcha-latte", name: "Matcha Latte", group: msg("Nature"), description: "Muted green and cream for cafés and calm apps.", kind: "linear", angle: 90, stops: s(["#d9e4c3", 0], ["#f5efe0", 100]), tags: ["cafe", "calm", "muted"] },
  // Pastel
  { id: "cotton-candy", name: "Cotton Candy", group: msg("Pastel"), description: "Pink-lilac pastel for kids, beauty and baby brands.", kind: "linear", angle: 135, stops: s(["#fbcfe8", 0], ["#ddd6fe", 100]), tags: ["pink", "soft", "beauty"] },
  { id: "lavender-haze", name: "Lavender Haze", group: msg("Pastel"), description: "Dreamy three-stop pastel for wedding and stationery.", kind: "linear", angle: 120, stops: s(["#e0e7ff", 0], ["#f5d0fe", 50], ["#fde68a", 100]), tags: ["wedding", "soft"] },
  { id: "sorbet", name: "Sorbet", group: msg("Pastel"), description: "Lemon, peach and pink scoops for playful promos.", kind: "conic", angle: 45, stops: s(["#fef08a", 0], ["#fdba74", 33], ["#f9a8d4", 66], ["#fef08a", 100]), tags: ["playful", "conic"] },
  // Vibrant
  { id: "electric-pop", name: "Electric Pop", group: msg("Vibrant"), description: "High-energy pink-to-blue for music and gaming.", kind: "linear", angle: 110, stops: s(["#ec4899", 0], ["#8b5cf6", 50], ["#3b82f6", 100]), tags: ["music", "gaming", "neon"] },
  { id: "citrus-burst", name: "Citrus Burst", group: msg("Vibrant"), description: "Lime to orange for sports and energy drinks.", kind: "linear", angle: 60, stops: s(["#a3e635", 0], ["#facc15", 50], ["#fb923c", 100]), tags: ["sport", "energy"] },
  { id: "spectrum-wheel", name: "Spectrum Wheel", group: msg("Vibrant"), description: "Full-hue conic wheel for colour pickers and loaders.", kind: "conic", angle: 0, stops: s(["#ef4444", 0], ["#f59e0b", 17], ["#84cc16", 33], ["#06b6d4", 50], ["#6366f1", 67], ["#d946ef", 83], ["#ef4444", 100]), tags: ["rainbow", "wheel"] },
  // Dark and premium
  { id: "midnight-velvet", name: "Midnight Velvet", group: msg("Dark & premium"), description: "Deep plum-black for luxury and premium tiers.", kind: "linear", angle: 145, stops: s(["#1e1b4b", 0], ["#3b0764", 55], ["#0f0a1f", 100]), tags: ["luxury", "dark", "premium"] },
  { id: "charcoal-gold", name: "Charcoal Gold", group: msg("Dark & premium"), description: "Charcoal with a gold edge for awards and VIP cards.", kind: "linear", angle: 135, stops: s(["#171717", 0], ["#292524", 70], ["#a16207", 100]), tags: ["gold", "award", "vip"] },
  { id: "spotlight", name: "Spotlight", group: msg("Dark & premium"), description: "Centre glow on near-black to frame a product shot.", kind: "radial", angle: 0, stops: s(["#3f3f46", 0], ["#18181b", 60], ["#09090b", 100]), tags: ["product", "stage"] },
  // Neutral
  { id: "paper-fade", name: "Paper Fade", group: msg("Neutral"), description: "Barely-there warm grey for content sections.", kind: "linear", angle: 180, stops: s(["#fafaf9", 0], ["#e7e5e4", 100]), tags: ["subtle", "section", "light"] },
  { id: "slate-steel", name: "Slate Steel", group: msg("Neutral"), description: "Cool slate for enterprise dashboards and footers.", kind: "linear", angle: 135, stops: s(["#64748b", 0], ["#1e293b", 100]), tags: ["enterprise", "grey"] },
];
