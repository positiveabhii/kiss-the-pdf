import type { TemplateMeta } from "@/features/tools/kit/templates/TemplateGallery";
import { msg } from "@/i18n/msg";

export type PlaceholderTemplate = TemplateMeta & {
  w: number;
  h: number;
  bg: string;
  fg: string;
  /** Empty = the size label. */
  text: string;
  font: string;
  bold: boolean;
  border: boolean;
  cross: boolean;
};

type P = Omit<PlaceholderTemplate, keyof TemplateMeta>;
const p = (o: Partial<P> & Pick<P, "w" | "h">): P => ({ bg: "#e7e2d6", fg: "#5a5446", text: "", font: "sans", bold: true, border: false, cross: false, ...o });

/**
 * Placeholder sizes and styles for mockups, wireframes and ad slots. Label
 * colours meet WCAG AA on their backgrounds (placeholders.test.ts).
 */
export const PLACEHOLDER_TEMPLATES: PlaceholderTemplate[] = [
  // Web
  { id: "og-card", name: "Social Share Card", group: msg("Web"), description: "1200×630 link preview for blogs and pages.", ...p({ w: 1200, h: 630, bg: "#ede9fe", fg: "#4c1d95", text: "" }) },
  { id: "hero-banner", name: "Hero Banner", group: msg("Web"), description: "Full-width 1920×800 hero image slot.", ...p({ w: 1920, h: 800, bg: "#dbeafe", fg: "#1e3a8a", text: "Hero image" }) },
  { id: "blog-cover", name: "Blog Cover", group: msg("Web"), description: "16:9 article cover at 1600×900.", ...p({ w: 1600, h: 900, bg: "#fef3c7", fg: "#78350f", font: "serif" }) },
  { id: "wireframe-grey", name: "Wireframe Box", group: msg("Web"), description: "Classic grey box with a cross, for wireframes.", ...p({ w: 800, h: 600, bg: "#e5e7eb", fg: "#374151", cross: true, border: true }) },
  { id: "dark-mode-slot", name: "Dark Mode Slot", group: msg("Web"), description: "Dark placeholder that won't flash on dark sites.", ...p({ w: 1280, h: 720, bg: "#18181b", fg: "#a1a1aa" }) },
  { id: "card-thumbnail", name: "Card Thumbnail", group: msg("Web"), description: "4:3 thumbnail for product and article cards.", ...p({ w: 800, h: 600, bg: "#f1f5f9", fg: "#475569", font: "mono", bold: false }) },
  // E-commerce
  { id: "product-square", name: "Product Photo", group: msg("E-commerce"), description: "Square 1080 product image on soft white.", ...p({ w: 1080, h: 1080, bg: "#fafaf9", fg: "#57534e", text: "Product photo", border: true }) },
  { id: "product-portrait", name: "Fashion Portrait", group: msg("E-commerce"), description: "4:5 portrait for apparel listings.", ...p({ w: 1080, h: 1350, bg: "#fce7f3", fg: "#831843", font: "serif" }) },
  { id: "category-banner", name: "Category Banner", group: msg("E-commerce"), description: "Wide 1440×480 collection header.", ...p({ w: 1440, h: 480, bg: "#dcfce7", fg: "#14532d", text: "Collection banner" }) },
  // Social
  { id: "instagram-post", name: "Square Post", group: msg("Social"), description: "1080×1080 feed post slot.", ...p({ w: 1080, h: 1080, bg: "#ffe4e6", fg: "#9f1239" }) },
  { id: "story-reel", name: "Story / Reel", group: msg("Social"), description: "9:16 vertical at 1080×1920.", ...p({ w: 1080, h: 1920, bg: "#e0e7ff", fg: "#3730a3", text: "" }) },
  { id: "video-thumbnail", name: "Video Thumbnail", group: msg("Social"), description: "1280×720 thumbnail slot for video platforms.", ...p({ w: 1280, h: 720, bg: "#fee2e2", fg: "#991b1b", text: "Thumbnail" }) },
  { id: "profile-banner", name: "Profile Banner", group: msg("Social"), description: "1500×500 header for social profiles.", ...p({ w: 1500, h: 500, bg: "#e0f2fe", fg: "#075985" }) },
  // Ads (IAB standard sizes)
  { id: "ad-medium-rectangle", name: "Medium Rectangle", group: msg("Ad slots"), description: "300×250, the most common display ad.", ...p({ w: 300, h: 250, bg: "#fff7ed", fg: "#9a3412", text: "Ad · 300 × 250", border: true }) },
  { id: "ad-leaderboard", name: "Leaderboard", group: msg("Ad slots"), description: "728×90 banner above content.", ...p({ w: 728, h: 90, bg: "#fff7ed", fg: "#9a3412", text: "Ad · 728 × 90", border: true }) },
  { id: "ad-skyscraper", name: "Wide Skyscraper", group: msg("Ad slots"), description: "160×600 sidebar ad.", ...p({ w: 160, h: 600, bg: "#fff7ed", fg: "#9a3412", text: "Ad\n160 × 600", border: true }) },
  { id: "ad-mobile-banner", name: "Mobile Banner", group: msg("Ad slots"), description: "320×50 mobile ad strip.", ...p({ w: 320, h: 50, bg: "#fff7ed", fg: "#9a3412", text: "Ad · 320 × 50", border: true }) },
  { id: "ad-half-page", name: "Half Page", group: msg("Ad slots"), description: "300×600 premium sidebar unit.", ...p({ w: 300, h: 600, bg: "#fff7ed", fg: "#9a3412", text: "Ad\n300 × 600", border: true }) },
  // People and apps
  { id: "avatar", name: "Avatar", group: msg("People & apps"), description: "256×256 profile picture slot.", ...p({ w: 256, h: 256, bg: "#c7d2fe", fg: "#312e81", text: "AB", font: "rounded" }) },
  { id: "team-photo", name: "Team Headshot", group: msg("People & apps"), description: "3:4 portrait for team pages.", ...p({ w: 600, h: 800, bg: "#e7e5e4", fg: "#44403c", text: "Headshot" }) },
  { id: "app-screenshot", name: "App Screenshot", group: msg("People & apps"), description: "1290×2796 phone screenshot slot.", ...p({ w: 1290, h: 2796, bg: "#f5f3ff", fg: "#5b21b6", text: "App screen" }) },
  { id: "logo-slot", name: "Logo Slot", group: msg("People & apps"), description: "400×160 logo area for partner grids.", ...p({ w: 400, h: 160, bg: "#ffffff", fg: "#525252", text: "LOGO", border: true, font: "condensed" }) },
  // Print
  { id: "a4-poster", name: "A4 Poster", group: msg("Print"), description: "A4 at 150 DPI (1240×1754) for print mockups.", ...p({ w: 1240, h: 1754, bg: "#fefce8", fg: "#713f12", text: "A4 poster", font: "slab" }) },
  { id: "business-card", name: "Business Card", group: msg("Print"), description: "3.5×2 in at 300 DPI (1050×600).", ...p({ w: 1050, h: 600, bg: "#f8fafc", fg: "#334155", text: "Business card", border: true }) },
];
