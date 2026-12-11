import type { ToolVariant } from "@/config/tool-variants";
import { formatVariants } from "@/features/tools/webdev/format/definitions";
import { playVariants } from "@/features/tools/webdev/play/definitions";
import { httpVariants } from "@/features/tools/webdev/http/definitions";
import { gitVariants } from "@/features/tools/webdev/git/definitions";
import { netVariants } from "@/features/tools/webdev/net/definitions";
import { seoVariants } from "@/features/tools/webdev/seo/definitions";

/**
 * Preset pages of this category's tools: a distinct search phrase that opens a
 * base tool with props pre-set (e.g. /sql-minifier → SQL formatter in minify mode).
 */
export const developerWebVariants: ToolVariant[] = [
  ...formatVariants,
  ...playVariants,
  ...httpVariants,
  ...gitVariants,
  ...netVariants,
  ...seoVariants,
];
