import { createElement } from "react";
import * as LucideIcons from "lucide-react";

/** Resolve a tool's lucide icon name (from src/config/tools.ts) to its component. */
export function toolIcon(name?: string): React.ElementType {
  return ((name && (LucideIcons[name as keyof typeof LucideIcons] as React.ElementType)) || LucideIcons.File) as React.ElementType;
}

/** Renders a tool icon by name. Prefer this inside components (keeps the icon lookup out of render). */
export function ToolIcon({ name, ...props }: { name?: string } & LucideIcons.LucideProps) {
  return createElement(toolIcon(name), props);
}
