import type { TemplateCoverage } from "../coverage-types";

/** Template coverage for the resume tools (see ../coverage-types.ts). */
export const coverage: Record<string, TemplateCoverage> = {
  "resume-maker": { templates: 24, source: "src/features/tools/resume/templates.ts" },
};
