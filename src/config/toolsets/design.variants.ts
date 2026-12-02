import type { ToolVariant } from "@/config/tool-variants";
import { colorVariants } from "@/features/tools/design/defs.color";
import { cssVariants } from "@/features/tools/design/defs.css";
import { typeVariants } from "@/features/tools/design/defs.type";
import { svgVariants } from "@/features/tools/design/defs.svg";
import { iconsVariants } from "@/features/tools/design/defs.icons";

/**
 * Preset pages of this category's tools: a distinct search phrase that opens a
 * base tool with props pre-set (e.g. /base64-decode → Base64 tool in decode mode).
 */
export const designVariants: ToolVariant[] = [...colorVariants, ...cssVariants, ...typeVariants, ...svgVariants, ...iconsVariants];
