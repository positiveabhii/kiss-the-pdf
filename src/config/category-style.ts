import type { ToolCategory } from "@/types";

/**
 * One pastel per tool category, shared by the sidebar, landing page, tool
 * pages, docs and blog so a category looks the same everywhere.
 *
 * `tile` fills the small square icon tile (with `kp-tile`), `band` is the
 * large section background, `soft` a light tint for panels, `hex` the raw
 * colour for SVG/canvas artwork (cover images, illustrations).
 */
export interface CategoryStyle {
  label: string;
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
  Organization: { label: "Organize", tile: "bg-sky", band: "bg-sky", soft: "bg-sky-soft", hex: "#A9C8FF", icon: "Files" },
  Pages: { label: "Pages", tile: "bg-mint", band: "bg-mint", soft: "bg-mint-soft", hex: "#9BEBC2", icon: "LayoutTemplate" },
  Convert: { label: "Convert", tile: "bg-coral", band: "bg-coral", soft: "bg-coral-soft", hex: "#FF8A6B", icon: "ImageIcon" },
  Edit: { label: "Edit", tile: "bg-butter", band: "bg-butter", soft: "bg-butter-soft", hex: "#FFD45C", icon: "FilePen" },
  Security: { label: "Security", tile: "bg-lilac", band: "bg-lilac", soft: "bg-lilac-soft", hex: "#C8BCFF", icon: "ShieldCheck" },
  Forms: { label: "Forms", tile: "bg-pink", band: "bg-pink", soft: "bg-pink-soft", hex: "#FF9CCF", icon: "FileStack" },
  Enhancement: { label: "Enhance", tile: "bg-peach", band: "bg-peach", soft: "bg-peach-soft", hex: "#FFBF7A", icon: "Sparkles" },
  Reading: { label: "Read", tile: "bg-teal", band: "bg-teal", soft: "bg-teal-soft", hex: "#7FDBE0", icon: "MonitorPlay" },
  Design: { label: "Design", tile: "bg-lime", band: "bg-lime", soft: "bg-lime-soft", hex: "#C6F07E", icon: "Palette" },
  Developer: { label: "Developer", tile: "bg-stone", band: "bg-stone", soft: "bg-stone-soft", hex: "#D9D2C5", icon: "Code2" },
  Data: { label: "Data", tile: "bg-rose", band: "bg-rose", soft: "bg-rose-soft", hex: "#FF8FA3", icon: "Sheet" },
  Business: { label: "Business", tile: "bg-cobalt", band: "bg-cobalt", soft: "bg-cobalt-soft", hex: "#8FA8FF", icon: "BriefcaseBusiness" },
  Fonts: { label: "Fonts", tile: "bg-plum", band: "bg-plum", soft: "bg-plum-soft", hex: "#E3A5F0", icon: "Type" },
  Text: { label: "Text", tile: "bg-fern", band: "bg-fern", soft: "bg-fern-soft", hex: "#B5E3A1", icon: "TextCursorInput" },
  Social: { label: "Social", tile: "bg-tangerine", band: "bg-tangerine", soft: "bg-tangerine-soft", hex: "#FFAD6B", icon: "Share2" },
  Utilities: { label: "Utilities", tile: "bg-sand", band: "bg-sand", soft: "bg-sand-soft", hex: "#EAD3A8", icon: "Calculator" },
};

export function categoryStyle(category: string): CategoryStyle {
  return (CATEGORY_STYLE as Record<string, CategoryStyle>)[category] ?? CATEGORY_STYLE.Organization;
}
