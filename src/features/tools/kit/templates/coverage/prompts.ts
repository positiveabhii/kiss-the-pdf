import type { TemplateCoverage } from "../coverage-types";

/** Template coverage for the prompt tools (see ../coverage-types.ts): each library prompt is a ready-made template. */
export const coverage: Record<string, TemplateCoverage> = {
  "claude-prompts": { templates: 29, source: "src/features/tools/prompts/prompt-library-data.ts" },
};
