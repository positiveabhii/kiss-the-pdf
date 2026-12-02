import { BrainCircuit, FilePen, FileStack, Files, ImageIcon, LayoutTemplate, MonitorPlay, ShieldCheck, Sparkles, type LucideIcon } from "lucide-react";

import { categoryStyle } from "@/config/category-style";

const ICONS: Record<string, LucideIcon> = { Files, LayoutTemplate, ImageIcon, FilePen, ShieldCheck, FileStack, Sparkles, MonitorPlay, BrainCircuit };

/** The category's pastel icon tile (kp-tile), used by guides and articles. */
export function CategoryTile({ category, size = 36 }: { category: string; size?: number }) {
  const style = categoryStyle(category);
  const Icon = ICONS[style.icon] ?? Files;
  return (
    <span className={`kp-tile shrink-0 ${style.tile}`} style={{ width: size, height: size }} aria-hidden="true">
      <Icon size={Math.round(size * 0.5)} strokeWidth={2.2} />
    </span>
  );
}
