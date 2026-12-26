/** The sprite scripts/gen-icon-sprite.mjs wrote; next.config.ts passes its content-named URL. */
const SPRITE = process.env.NEXT_PUBLIC_ICON_SPRITE || "/i/icons.svg";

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
 * lucide component, but a page carries a ~100-byte <use> reference instead of
 * the icon's paths. Stroke and fill come from the `svg.i` rule in globals.css.
 * Works in Server and Client Components.
 */
export function SpriteIcon({ name, size = 24, strokeWidth = 2, className, ...aria }: SpriteIconProps) {
  const label = aria["aria-label"];
  return (
    <svg
      width={size}
      height={size}
      className={className ? `i ${className}` : "i"}
      style={Number(strokeWidth) === 2 ? undefined : { strokeWidth }}
      aria-hidden={label ? undefined : true}
      aria-label={label}
      role={label ? "img" : undefined}
    >
      <use href={`${SPRITE}#${name}`} />
    </svg>
  );
}
