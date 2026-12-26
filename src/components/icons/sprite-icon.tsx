import { cn } from "@/lib/utils";

/**
 * Where scripts/gen-icon-sprite.mjs wrote the sprite; next.config.ts adds a
 * content version so the file can be cached for good.
 */
const SPRITE = process.env.NEXT_PUBLIC_ICON_SPRITE || "/generated/icons.svg";

export type SpriteIconProps = {
  /** A lucide icon in the sprite: a tool icon (tool-icon-map.ts) or one of SPRITE_UI_ICONS. */
  name: string;
  size?: number | string;
  strokeWidth?: number | string;
  className?: string;
  "aria-hidden"?: boolean | "true" | "false";
  "aria-label"?: string;
};

/**
 * A lucide icon drawn from the shared sprite: the same look and props as the
 * lucide component, but a page carries a short <use> reference instead of the
 * icon's paths. Works in Server and Client Components.
 */
export function SpriteIcon({ name, size = 24, strokeWidth = 2, className, ...aria }: SpriteIconProps) {
  const slug = name.replace(/([a-z0-9])([A-Z])/g, "$1-$2").replace(/([A-Z])([A-Z][a-z])/g, "$1-$2").toLowerCase();
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("lucide", `lucide-${slug}`, className)}
      aria-hidden={aria["aria-label"] ? undefined : (aria["aria-hidden"] ?? true)}
      aria-label={aria["aria-label"]}
      role={aria["aria-label"] ? "img" : undefined}
    >
      <use href={`${SPRITE}#${name}`} />
    </svg>
  );
}
