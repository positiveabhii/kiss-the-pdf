import { NO_TEMPLATES, type TemplateCoverage } from "@/features/tools/kit/templates/coverage-types";

/** Template coverage for the image tools in this folder (see kit/templates/coverage-types.ts). Every tool id here needs an entry. */
export const imageCompressTemplateCoverage: Record<string, TemplateCoverage> = {
  "compress-image": { none: NO_TEMPLATES.convert },
};
