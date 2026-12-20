import type { ToolCategory } from "@/types";

/**
 * One pastel per tool category (the category's name lives in category-copy.ts), shared by the sidebar, landing page, tool
 * pages, docs and blog so a category looks the same everywhere.
 *
 * `tile` fills the small square icon tile (with `kp-tile`), `band` is the
 * large section background, `soft` a light tint for panels, `hex` the raw
 * colour for SVG/canvas artwork (cover images, illustrations).
 */
export interface CategoryStyle {
  tile: string;
  band: string;
  soft: string;
  hex: string;
  /** lucide-react icon name used for the category itself. */
  icon: string;
}

/** Every category has tools and a page. (AI is a site-wide feature, not a category: see /ai-tools.) */
export type ActiveCategory = ToolCategory;

export const CATEGORY_STYLE: Record<ActiveCategory, CategoryStyle> = {
  Organization: { tile: "bg-sky", band: "bg-sky", soft: "bg-sky-soft", hex: "#A9C8FF", icon: "Files" },
  Pages: { tile: "bg-mint", band: "bg-mint", soft: "bg-mint-soft", hex: "#9BEBC2", icon: "LayoutTemplate" },
  Convert: { tile: "bg-coral", band: "bg-coral", soft: "bg-coral-soft", hex: "#FF8A6B", icon: "ImageIcon" },
  Edit: { tile: "bg-butter", band: "bg-butter", soft: "bg-butter-soft", hex: "#FFD45C", icon: "FilePen" },
  Security: { tile: "bg-lilac", band: "bg-lilac", soft: "bg-lilac-soft", hex: "#C8BCFF", icon: "ShieldCheck" },
  Forms: { tile: "bg-pink", band: "bg-pink", soft: "bg-pink-soft", hex: "#FF9CCF", icon: "FileStack" },
  Enhancement: { tile: "bg-peach", band: "bg-peach", soft: "bg-peach-soft", hex: "#FFBF7A", icon: "Sparkles" },
  Reading: { tile: "bg-teal", band: "bg-teal", soft: "bg-teal-soft", hex: "#7FDBE0", icon: "MonitorPlay" },
  Privacy: { tile: "bg-mist", band: "bg-mist", soft: "bg-mist-soft", hex: "#B7C3E6", icon: "Fingerprint" },
  Images: { tile: "bg-azure", band: "bg-azure", soft: "bg-azure-soft", hex: "#6FC3FF", icon: "Images" },
  Audio: { tile: "bg-aqua", band: "bg-aqua", soft: "bg-aqua-soft", hex: "#4FE3C1", icon: "AudioLines" },
  Video: { tile: "bg-ruby", band: "bg-ruby", soft: "bg-ruby-soft", hex: "#FF5C7A", icon: "Clapperboard" },
  Design: { tile: "bg-lime", band: "bg-lime", soft: "bg-lime-soft", hex: "#C6F07E", icon: "Palette" },
  Developer: { tile: "bg-stone", band: "bg-stone", soft: "bg-stone-soft", hex: "#D9D2C5", icon: "Code2" },
  Data: { tile: "bg-rose", band: "bg-rose", soft: "bg-rose-soft", hex: "#FF8FA3", icon: "Sheet" },
  Business: { tile: "bg-cobalt", band: "bg-cobalt", soft: "bg-cobalt-soft", hex: "#8FA8FF", icon: "BriefcaseBusiness" },
  Fonts: { tile: "bg-plum", band: "bg-plum", soft: "bg-plum-soft", hex: "#E3A5F0", icon: "Type" },
  Text: { tile: "bg-fern", band: "bg-fern", soft: "bg-fern-soft", hex: "#B5E3A1", icon: "TextCursorInput" },
  Social: { tile: "bg-tangerine", band: "bg-tangerine", soft: "bg-tangerine-soft", hex: "#FFAD6B", icon: "Share2" },
  Utilities: { tile: "bg-sand", band: "bg-sand", soft: "bg-sand-soft", hex: "#EAD3A8", icon: "Calculator" },
  Prompts: { tile: "bg-clay", band: "bg-clay", soft: "bg-clay-soft", hex: "#F2B49A", icon: "MessageSquareText" },
};

export function categoryStyle(category: string): CategoryStyle {
  return (CATEGORY_STYLE as Record<string, CategoryStyle>)[category] ?? CATEGORY_STYLE.Organization;
}
