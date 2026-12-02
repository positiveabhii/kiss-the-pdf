import type { ToolVariant } from "@/config/tool-variants";
import { docVariants } from "@/features/tools/business/doc/definitions";
import { commerceVariants } from "@/features/tools/business/commerce/definitions";
import { financeVariants } from "@/features/tools/business/finance/definitions";
import { wordsVariants } from "@/features/tools/business/words/definitions";

/**
 * Preset pages of this category's tools: a distinct search phrase that opens a
 * base tool with props pre-set (e.g. /gst-invoice-generator → invoice generator with GST on).
 */
export const businessVariants: ToolVariant[] = [...docVariants, ...commerceVariants, ...financeVariants, ...wordsVariants];
