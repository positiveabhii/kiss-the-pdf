import type { TemplateMeta } from "@/features/tools/kit/templates/TemplateGallery";
import type { NoiseOptions } from "../gen-noise";
import { msg } from "@/i18n/msg";

export type NoiseTemplate = TemplateMeta & {
  engine: "svg" | "grain";
  o: NoiseOptions;
  /** Grain spread (film grain engine only). */
  amount: number;
  /** null = transparent tile (an overlay). */
  base: string | null;
};

type N = Omit<NoiseTemplate, keyof TemplateMeta>;
const svg = (o: Partial<NoiseOptions>, base: string | null): N => ({
  engine: "svg",
  amount: 0.8,
  base,
  o: { frequency: 0.75, octaves: 4, opacity: 0.4, type: "fractalNoise", mono: true, size: 200, seed: 7, ...o },
});
const grain = (o: Partial<NoiseOptions>, amount: number, base: string | null): N => ({
  engine: "grain",
  amount,
  base,
  o: { frequency: 0.75, octaves: 4, opacity: 0.3, type: "fractalNoise", mono: true, size: 256, seed: 11, ...o },
});

/** Ready-made textures: overlays, papers, surfaces and coloured grain. */
export const NOISE_TEMPLATES: NoiseTemplate[] = [
  // Overlays (transparent)
  { id: "fine-film-grain", name: "Fine Film Grain", group: msg("Overlays"), description: "Transparent 35 mm-style grain to lay over gradients.", ...grain({ opacity: 0.12, seed: 3 }, 0.7, null) },
  { id: "heavy-grain", name: "Heavy Grain", group: msg("Overlays"), description: "Strong grain for poster and zine looks.", ...grain({ opacity: 0.28, seed: 19 }, 1, null) },
  { id: "soft-noise-overlay", name: "Soft Noise Overlay", group: msg("Overlays"), description: "Subtle SVG noise that removes gradient banding.", ...svg({ frequency: 0.9, octaves: 3, opacity: 0.18 }, null) },
  { id: "colour-grain", name: "Colour Grain", group: msg("Overlays"), description: "RGB grain overlay for a vintage photo feel.", ...grain({ opacity: 0.16, mono: false, seed: 42 }, 0.85, null) },
  // Paper
  { id: "cream-paper", name: "Cream Paper", group: msg("Paper"), description: "Warm uncoated paper for invitations and menus.", ...svg({ frequency: 0.8, octaves: 5, opacity: 0.22 }, "#f6efe0") },
  { id: "newsprint", name: "Newsprint", group: msg("Paper"), description: "Greyish newsprint for editorial layouts.", ...svg({ frequency: 1.1, octaves: 4, opacity: 0.28 }, "#e9e6dd") },
  { id: "kraft-paper", name: "Kraft Paper", group: msg("Paper"), description: "Brown kraft for packaging mockups and labels.", ...svg({ frequency: 0.65, octaves: 6, opacity: 0.3 }, "#c49a6c") },
  { id: "watercolour-paper", name: "Cold-press Paper", group: msg("Paper"), description: "Soft, larger grain like watercolour paper.", ...svg({ frequency: 0.35, octaves: 5, opacity: 0.2 }, "#fbf8f2") },
  // Surfaces
  { id: "concrete", name: "Concrete", group: msg("Surfaces"), description: "Mid-grey concrete for architecture and industrial brands.", ...svg({ frequency: 0.55, octaves: 6, opacity: 0.35 }, "#9ca3af") },
  { id: "slate-stone", name: "Slate Stone", group: msg("Surfaces"), description: "Dark slate for premium product backdrops.", ...svg({ frequency: 0.45, octaves: 6, opacity: 0.3 }, "#334155") },
  { id: "sandstone", name: "Sandstone", group: msg("Surfaces"), description: "Fine sand texture for travel and outdoor.", ...svg({ frequency: 1.4, octaves: 3, opacity: 0.3 }, "#e7d3ad") },
  { id: "smoke", name: "Smoke", group: msg("Surfaces"), description: "Low-frequency smoke clouds for dark heroes.", ...svg({ frequency: 0.08, octaves: 6, opacity: 0.35, seed: 21 }, "#111827") },
  { id: "marble-veins", name: "Marble Veins", group: msg("Surfaces"), description: "Turbulence veins on white, a marble-like surface.", ...svg({ frequency: 0.06, octaves: 7, opacity: 0.28, type: "turbulence", seed: 5 }, "#f8fafc") },
  // Brand colour grain
  { id: "violet-grain", name: "Violet Grain", group: msg("Colour grain"), description: "Brand violet with fine grain for social posts.", ...grain({ opacity: 0.14, seed: 8 }, 0.8, "#6d28d9") },
  { id: "coral-grain", name: "Coral Grain", group: msg("Colour grain"), description: "Coral with soft grain, warm and tactile.", ...grain({ opacity: 0.12, seed: 13 }, 0.7, "#f97362") },
  { id: "forest-grain", name: "Forest Grain", group: msg("Colour grain"), description: "Deep green grain for eco and outdoor brands.", ...grain({ opacity: 0.16, seed: 31 }, 0.8, "#14532d") },
  { id: "midnight-grain", name: "Midnight Grain", group: msg("Colour grain"), description: "Navy grain for dark UI sections.", ...grain({ opacity: 0.12, seed: 77 }, 0.75, "#0f172a") },
  { id: "butter-grain", name: "Butter Grain", group: msg("Colour grain"), description: "Soft yellow grain for playful packaging.", ...grain({ opacity: 0.1, seed: 4 }, 0.7, "#fde68a") },
  // Effects
  { id: "riso-print", name: "Riso Print", group: msg("Effects"), description: "Colourful coarse noise like a risograph print.", ...svg({ frequency: 1.6, octaves: 2, opacity: 0.4, mono: false, seed: 99 }, "#fef3c7") },
  { id: "tv-static", name: "TV Static", group: msg("Effects"), description: "Harsh mono static for glitch and retro tech.", ...grain({ opacity: 0.85, seed: 2 }, 1, "#000000") },
  { id: "velvet", name: "Velvet", group: msg("Effects"), description: "Soft plum velvet for luxury and beauty.", ...svg({ frequency: 1.9, octaves: 2, opacity: 0.25 }, "#581c87") },
  { id: "dreamy-haze", name: "Dreamy Haze", group: msg("Effects"), description: "Large colour clouds for album and poster backgrounds.", ...svg({ frequency: 0.05, octaves: 4, opacity: 0.45, mono: false, seed: 12 }, "#ddd6fe") },
];
