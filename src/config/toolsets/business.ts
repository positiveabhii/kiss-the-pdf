import type { ToolDefinition } from "@/types";
import { docDefinitions } from "@/features/tools/business/doc/definitions";
import { commerceDefinitions } from "@/features/tools/business/commerce/definitions";
import { financeDefinitions } from "@/features/tools/business/finance/definitions";
import { wordsDefinitions } from "@/features/tools/business/words/definitions";

/**
 * Tool definitions (SEO copy included) for this category. See src/features/tools/kit/README.md.
 * The copy lives next to each group of tools (business/<group>/definitions.ts) so it stays
 * beside the formulas it describes.
 */
export const businessTools: ToolDefinition[] = [...docDefinitions, ...commerceDefinitions, ...financeDefinitions, ...wordsDefinitions];
