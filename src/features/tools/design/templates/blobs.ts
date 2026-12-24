import type { TemplateMeta } from "@/features/tools/kit/templates/TemplateGallery";
import { msg } from "@/i18n/msg";

export type BlobTemplate = TemplateMeta & {
  seed: number;
  points: number;
  contrast: number;
  fill: "solid" | "gradient";
  from: string;
  to: string;
  angle: number;
  strokeW: number;
  stroke: string;
};

type B = Omit<BlobTemplate, keyof TemplateMeta>;
const b = (o: Partial<B> & Pick<B, "seed" | "from">): B => ({ points: 6, contrast: 0.4, fill: "gradient", to: o.from, angle: 135, strokeW: 0, stroke: "#111111", ...o });

/** Organic blob shapes for heroes, avatars, stickers and section accents. */
export const BLOB_TEMPLATES: BlobTemplate[] = [
  // Hero accents
  { id: "hero-violet", name: "Hero Glow", group: msg("Hero accents"), description: "Large soft violet shape behind a landing headline.", ...b({ seed: 4127, points: 6, contrast: 0.35, from: "#7c3aed", to: "#f472b6" }) },
  { id: "hero-ocean", name: "Ocean Pool", group: msg("Hero accents"), description: "Calm teal-blue pool for product shots.", ...b({ seed: 2741, points: 5, contrast: 0.3, from: "#06b6d4", to: "#3b82f6", angle: 200 }) },
  { id: "hero-sunrise", name: "Sunrise Splash", group: msg("Hero accents"), description: "Warm amber-coral splash for food and lifestyle.", ...b({ seed: 913, points: 7, contrast: 0.45, from: "#fbbf24", to: "#fb7185", angle: 60 }) },
  { id: "hero-mint", name: "Mint Cloud", group: msg("Hero accents"), description: "Fresh mint cloud for health and eco brands.", ...b({ seed: 66012, points: 8, contrast: 0.3, from: "#a7f3d0", to: "#34d399" }) },
  { id: "hero-night", name: "Night Orb", group: msg("Hero accents"), description: "Deep indigo orb for dark-mode heroes.", ...b({ seed: 5150, points: 5, contrast: 0.25, from: "#312e81", to: "#1e1b4b", angle: 90 }) },
  // Avatars
  { id: "avatar-peach", name: "Avatar Peach", group: msg("Avatar backdrops"), description: "Round-ish backdrop for team photos and profile pictures.", ...b({ seed: 120, points: 5, contrast: 0.18, fill: "solid", from: "#fed7aa" }) },
  { id: "avatar-lilac", name: "Avatar Lilac", group: msg("Avatar backdrops"), description: "Lilac backdrop that suits most skin tones.", ...b({ seed: 77, points: 6, contrast: 0.2, fill: "solid", from: "#ddd6fe" }) },
  { id: "avatar-sky", name: "Avatar Sky", group: msg("Avatar backdrops"), description: "Pale sky backdrop for speaker cards.", ...b({ seed: 9090, points: 5, contrast: 0.2, fill: "solid", from: "#bae6fd" }) },
  { id: "avatar-lemon", name: "Avatar Lemon", group: msg("Avatar backdrops"), description: "Sunny backdrop for creators and kids' brands.", ...b({ seed: 3333, points: 6, contrast: 0.22, fill: "solid", from: "#fef08a" }) },
  // Stickers
  { id: "sticker-pop", name: "Pop Sticker", group: msg("Stickers & badges"), description: "Outlined hot-pink sticker for sale badges.", ...b({ seed: 4040, points: 9, contrast: 0.5, fill: "solid", from: "#f472b6", strokeW: 8, stroke: "#111111" }) },
  { id: "sticker-lime", name: "Lime Burst", group: msg("Stickers & badges"), description: "Spiky lime burst for 'New' and 'Free' labels.", ...b({ seed: 812, points: 12, contrast: 0.55, fill: "solid", from: "#bef264", strokeW: 6, stroke: "#14532d" }) },
  { id: "sticker-sun", name: "Sun Badge", group: msg("Stickers & badges"), description: "Outlined sunny badge for price tags.", ...b({ seed: 271, points: 10, contrast: 0.4, fill: "solid", from: "#fde047", strokeW: 7, stroke: "#111111" }) },
  { id: "sticker-cloud", name: "Cloud Label", group: msg("Stickers & badges"), description: "White cloud label with a thin ink outline.", ...b({ seed: 1999, points: 7, contrast: 0.3, fill: "solid", from: "#ffffff", strokeW: 5, stroke: "#1f2937" }) },
  // Section accents
  { id: "section-blush", name: "Blush Corner", group: msg("Section accents"), description: "Soft blush shape for testimonial corners.", ...b({ seed: 6061, points: 6, contrast: 0.45, from: "#ffe4e6", to: "#fecdd3" }) },
  { id: "section-sand", name: "Sand Dune", group: msg("Section accents"), description: "Neutral sand for editorial and interior sites.", ...b({ seed: 4321, points: 5, contrast: 0.5, from: "#f5e6c8", to: "#e7d3ad", angle: 160 }) },
  { id: "section-slate", name: "Slate Pebble", group: msg("Section accents"), description: "Muted slate pebble for enterprise pages.", ...b({ seed: 8008, points: 6, contrast: 0.35, from: "#cbd5e1", to: "#94a3b8" }) },
  { id: "section-sage", name: "Sage Leaf", group: msg("Section accents"), description: "Leafy sage accent for wellness sections.", ...b({ seed: 2468, points: 4, contrast: 0.6, from: "#bbd3b5", to: "#8fb08a", angle: 45 }) },
  // Bold and vivid
  { id: "bold-plasma", name: "Plasma", group: msg("Bold & vivid"), description: "Magenta-to-cyan plasma for music and gaming.", ...b({ seed: 31415, points: 8, contrast: 0.55, from: "#d946ef", to: "#22d3ee", angle: 120 }) },
  { id: "bold-lava", name: "Lava", group: msg("Bold & vivid"), description: "Molten red-orange for sale and event graphics.", ...b({ seed: 2718, points: 7, contrast: 0.6, from: "#ef4444", to: "#f59e0b", angle: 30 }) },
  { id: "bold-electric", name: "Electric Blue", group: msg("Bold & vivid"), description: "Strong blue for tech announcements.", ...b({ seed: 1618, points: 6, contrast: 0.5, from: "#2563eb", to: "#7c3aed", angle: 160 }) },
  { id: "bold-acid", name: "Acid Pop", group: msg("Bold & vivid"), description: "Acid yellow-green with a black outline, poster style.", ...b({ seed: 4242, points: 8, contrast: 0.5, from: "#d9f99d", to: "#facc15", strokeW: 4, stroke: "#0a0a0a" }) },
  { id: "bold-holo", name: "Holo Shell", group: msg("Bold & vivid"), description: "Iridescent pastel shell for premium cards.", ...b({ seed: 7777, points: 7, contrast: 0.4, from: "#a5f3fc", to: "#f5d0fe", angle: 75 }) },
];
