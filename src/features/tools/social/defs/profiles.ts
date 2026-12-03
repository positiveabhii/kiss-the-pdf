import type { ToolDefinition } from "@/types";
import type { ToolVariant } from "@/config/tool-variants";
import type { AiCoverage } from "@/features/tools/ai-kit/coverage";

export const profilesToolDefs: ToolDefinition[] = [];
export const profilesVariants: ToolVariant[] = [];
export const profilesAiCoverage: Record<string, AiCoverage> = {};
