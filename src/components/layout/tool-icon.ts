import { createElement } from "react";
import { SpriteIcon, type SpriteIconProps } from "@/components/icons/sprite-icon";

type IconProps = Omit<SpriteIconProps, "name">;

const components = new Map<string, React.ComponentType<IconProps>>();

/**
 * Resolve a tool's lucide icon name (from src/config/tools.ts) to a component.
 * Icons are drawn from the shared sprite (scripts/gen-icon-sprite.mjs builds it
 * from tool-icon-map.ts), so neither the page nor the browser bundle carries
 * each icon's paths. tool-icon.test.ts checks every name is in the map.
 */
export function toolIcon(name?: string): React.ComponentType<IconProps> {
  const key = name || "File";
  let component = components.get(key);
  if (!component) {
    const Icon = (props: IconProps) => createElement(SpriteIcon, { ...props, name: key });
    Icon.displayName = `ToolIcon(${key})`;
    component = Icon;
    components.set(key, component);
  }
  return component;
}

/** Renders a tool icon by name. Prefer this inside components (keeps the icon lookup out of render). */
export function ToolIcon({ name, ...props }: { name?: string } & IconProps) {
  return createElement(SpriteIcon, { ...props, name: name || "File" });
}
