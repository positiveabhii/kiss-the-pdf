import * as LucideIcons from "lucide-react";

/** Resolve a tool's lucide icon name (from src/config/tools.ts) to its component. */
export function toolIcon(name?: string): React.ElementType {
  return ((name && (LucideIcons[name as keyof typeof LucideIcons] as React.ElementType)) || LucideIcons.File) as React.ElementType;
}
