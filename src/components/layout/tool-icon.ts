import { createElement } from "react";
import { File, type LucideProps } from "lucide-react";
import { TOOL_ICONS } from "./tool-icon-map";

/** Resolve a tool's lucide icon name (from src/config/tools.ts) to its component. */
export function toolIcon(name?: string): React.ElementType {
  return (name && TOOL_ICONS[name]) || File;
}

/** Renders a tool icon by name. Prefer this inside components (keeps the icon lookup out of render). */
export function ToolIcon({ name, ...props }: { name?: string } & LucideProps) {
  return createElement(toolIcon(name), props);
}
