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

export const CATEGORY_STYLE: Record<ToolCategory, CategoryStyle> = {
  Organization: { label: "Organize", tile: "bg-sky", band: "bg-sky", soft: "bg-sky-soft", hex: "#A9C8FF", icon: "Files" },
  Pages: { label: "Pages", tile: "bg-mint", band: "bg-mint", soft: "bg-mint-soft", hex: "#9BEBC2", icon: "LayoutTemplate" },
  Convert: { label: "Convert", tile: "bg-coral", band: "bg-coral", soft: "bg-coral-soft", hex: "#FF8A6B", icon: "ImageIcon" },
  Edit: { label: "Edit", tile: "bg-butter", band: "bg-butter", soft: "bg-butter-soft", hex: "#FFD45C", icon: "FilePen" },
  Security: { label: "Security", tile: "bg-lilac", band: "bg-lilac", soft: "bg-lilac-soft", hex: "#C8BCFF", icon: "ShieldCheck" },
  Forms: { label: "Forms", tile: "bg-pink", band: "bg-pink", soft: "bg-pink-soft", hex: "#FF9CCF", icon: "FileStack" },
  Enhancement: { label: "Enhance", tile: "bg-peach", band: "bg-peach", soft: "bg-peach-soft", hex: "#FFBF7A", icon: "Sparkles" },
  Reading: { label: "Read", tile: "bg-teal", band: "bg-teal", soft: "bg-teal-soft", hex: "#7FDBE0", icon: "MonitorPlay" },
  AI: { label: "AI", tile: "bg-violet text-white", band: "bg-violet", soft: "bg-violet-soft", hex: "#5B3DF5", icon: "BrainCircuit" },
};

export function categoryStyle(category: string): CategoryStyle {
  return CATEGORY_STYLE[category as ToolCategory] ?? CATEGORY_STYLE.Organization;
}
