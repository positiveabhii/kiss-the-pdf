import type { TemplateMeta } from "@/features/tools/kit/templates/TemplateGallery";
import type { Harmony } from "../color-palette";
import { msg } from "@/i18n/msg";

/** A brand palette with named roles, like a UI kit's colour page. */
export type PaletteTemplate = TemplateMeta & {
  harmony: Harmony;
  /** primary, secondary, accent, surface (light background), ink (text). */
  roles: { primary: string; secondary: string; accent: string; surface: string; ink: string };
};

export const PALETTE_ROLES = ["primary", "secondary", "accent", "surface", "ink"] as const;

const r = (primary: string, secondary: string, accent: string, surface: string, ink: string) => ({ primary, secondary, accent, surface, ink });

/**
 * Curated palettes by industry and mood. Every ink colour passes WCAG AA
 * (4.5:1) on its surface colour (checked in palettes.test.ts).
 */
export const PALETTE_TEMPLATES: PaletteTemplate[] = [
  // Tech and SaaS
  { id: "saas-indigo", name: "SaaS Indigo", group: msg("Tech & SaaS"), description: "Trustworthy indigo with a lime call-to-action.", harmony: "complementary", roles: r("#4f46e5", "#0ea5e9", "#a3e635", "#f8fafc", "#0f172a"), tags: ["startup", "b2b", "dashboard"] },
  { id: "dev-tools", name: "Developer Tools", group: msg("Tech & SaaS"), description: "Terminal green on graphite for dev products.", harmony: "analogous", roles: r("#16a34a", "#0d9488", "#facc15", "#f4f4f5", "#18181b"), tags: ["code", "cli", "api"] },
  { id: "ai-product", name: "AI Product", group: msg("Tech & SaaS"), description: "Electric violet and cyan for AI launches.", harmony: "split", roles: r("#7c3aed", "#06b6d4", "#f472b6", "#faf5ff", "#1e1b4b"), tags: ["ai", "ml", "launch"] },
  { id: "cyber-security", name: "Security Suite", group: msg("Tech & SaaS"), description: "Deep navy and signal amber for security brands.", harmony: "complementary", roles: r("#1e3a8a", "#334155", "#f59e0b", "#f1f5f9", "#0b1220"), tags: ["security", "enterprise"] },
  // Finance
  { id: "fintech-teal", name: "Fintech Teal", group: msg("Finance"), description: "Calm teal and navy for banking apps.", harmony: "analogous", roles: r("#0f766e", "#1e40af", "#f97316", "#f0fdfa", "#0f172a"), tags: ["bank", "payments", "wallet"] },
  { id: "wealth-classic", name: "Private Wealth", group: msg("Finance"), description: "Forest green and brass for advisors and wealth firms.", harmony: "complementary", roles: r("#14532d", "#78716c", "#b08d57", "#fafaf9", "#1c1917"), tags: ["wealth", "advisor", "luxury"] },
  // Health
  { id: "clinic-care", name: "Clinic Care", group: msg("Health & wellness"), description: "Reassuring blue and mint for clinics and telehealth.", harmony: "analogous", roles: r("#2563eb", "#14b8a6", "#f43f5e", "#f8fafc", "#0f172a"), tags: ["medical", "hospital", "doctor"] },
  { id: "yoga-studio", name: "Yoga Studio", group: msg("Health & wellness"), description: "Sage, clay and sand for wellness and spa brands.", harmony: "triadic", roles: r("#6b8f71", "#c2410c", "#e9c46a", "#fbf8f1", "#26312a"), tags: ["spa", "yoga", "calm"] },
  { id: "fitness-energy", name: "Fitness Energy", group: msg("Health & wellness"), description: "Volt lime on black for gyms and sport apps.", harmony: "complementary", roles: r("#84cc16", "#0f172a", "#f43f5e", "#f7fee7", "#111827"), tags: ["gym", "sport", "running"] },
  // Food
  { id: "cafe-roast", name: "Café Roast", group: msg("Food & drink"), description: "Espresso, crema and terracotta for coffee shops.", harmony: "analogous", roles: r("#6f4e37", "#c08552", "#d1495b", "#fdf8f0", "#2b1d14"), tags: ["coffee", "bakery", "cafe"] },
  { id: "fresh-market", name: "Fresh Market", group: msg("Food & drink"), description: "Leafy green and tomato red for grocers and salad bars.", harmony: "complementary", roles: r("#15803d", "#ea580c", "#facc15", "#f7fdf4", "#14290f"), tags: ["grocery", "organic", "restaurant"] },
  { id: "spice-route", name: "Spice Route", group: msg("Food & drink"), description: "Saffron, chilli and cardamom for Indian restaurants.", harmony: "triadic", roles: r("#d97706", "#b91c1c", "#4d7c0f", "#fffbeb", "#2b1606"), tags: ["indian", "curry", "masala"] },
  // Fashion and beauty
  { id: "beauty-blush", name: "Beauty Blush", group: msg("Fashion & beauty"), description: "Blush, rose gold and cocoa for skincare.", harmony: "monochrome", roles: r("#be6a7a", "#d4a373", "#8e5572", "#fff7f8", "#3b1f2b"), tags: ["skincare", "cosmetics", "salon"] },
  { id: "noir-boutique", name: "Noir Boutique", group: msg("Fashion & beauty"), description: "Ink black, ivory and champagne for fashion labels.", harmony: "monochrome", roles: r("#1c1917", "#57534e", "#c8a96a", "#fafaf9", "#0c0a09"), tags: ["fashion", "luxury", "minimal"] },
  // Education and kids
  { id: "campus-learning", name: "Campus Learning", group: msg("Education & kids"), description: "Scholarly blue with sunny yellow for e-learning.", harmony: "complementary", roles: r("#1d4ed8", "#7c3aed", "#facc15", "#f8fafc", "#111827"), tags: ["school", "course", "edtech"] },
  { id: "playroom", name: "Playroom", group: msg("Education & kids"), description: "Primary-bright mix for toys and kids' apps.", harmony: "tetradic", roles: r("#ef4444", "#3b82f6", "#facc15", "#fffdf5", "#1f2937"), tags: ["kids", "toys", "games"] },
  // Nature and travel
  { id: "eco-earth", name: "Eco Earth", group: msg("Nature & travel"), description: "Moss, bark and sky for sustainable brands.", harmony: "triadic", roles: r("#4d7c0f", "#92400e", "#0ea5e9", "#f7f7ee", "#1a2e05"), tags: ["eco", "sustainable", "green"] },
  { id: "coastal-escape", name: "Coastal Escape", group: msg("Nature & travel"), description: "Sea blue, sand and coral for travel and hotels.", harmony: "split", roles: r("#0369a1", "#e9c46a", "#f97362", "#f8fbfd", "#0c2a3d"), tags: ["beach", "hotel", "travel"] },
  { id: "alpine-lodge", name: "Alpine Lodge", group: msg("Nature & travel"), description: "Pine, slate and ember for outdoor gear.", harmony: "analogous", roles: r("#166534", "#475569", "#ea580c", "#f8faf8", "#111c16"), tags: ["outdoor", "hiking", "camping"] },
  // Real estate and pro services
  { id: "property-trust", name: "Property Trust", group: msg("Services"), description: "Navy and gold for real estate and law firms.", harmony: "complementary", roles: r("#1e3a5f", "#64748b", "#c9a227", "#f8fafc", "#0f1c2e"), tags: ["real estate", "law", "consulting"] },
  { id: "agency-bold", name: "Creative Agency", group: msg("Services"), description: "Hot coral and ink for studios and agencies.", harmony: "split", roles: r("#f43f5e", "#475569", "#22d3ee", "#fff7f7", "#111827"), tags: ["agency", "studio", "portfolio"] },
  // Mood
  { id: "midnight-gaming", name: "Midnight Gaming", group: msg("Moods"), description: "Neon magenta and cyan on deep purple for gaming.", harmony: "triadic", roles: r("#a21caf", "#0891b2", "#facc15", "#f5f3ff", "#1e0b33"), tags: ["gaming", "esports", "neon"] },
  { id: "pastel-dream", name: "Pastel Dream", group: msg("Moods"), description: "Soft lilac, mint and peach for gentle brands.", harmony: "triadic", roles: r("#8b5cf6", "#10b981", "#fb923c", "#fbf9ff", "#2e1065"), tags: ["pastel", "soft", "wedding"] },
  { id: "retro-70s", name: "Retro 70s", group: msg("Moods"), description: "Mustard, burnt orange and teal with warm cream.", harmony: "split", roles: r("#c2410c", "#ca8a04", "#0f766e", "#fdf6e3", "#3a1f0b"), tags: ["retro", "vintage", "groovy"] },
  { id: "festive-diwali", name: "Festive Glow", group: msg("Moods"), description: "Marigold, magenta and deep teal for festival campaigns.", harmony: "triadic", roles: r("#f59e0b", "#be185d", "#0f766e", "#fffbeb", "#2a0f1d"), tags: ["festival", "diwali", "celebration"] },
];
