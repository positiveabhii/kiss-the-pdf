import { NO_TEMPLATES, type TemplateCoverage } from "@/features/tools/kit/templates/coverage-types";

/** Template coverage for the image tools in this folder (see kit/templates/coverage-types.ts). Every tool id here needs an entry. */
export const imageInspectTemplateCoverage: Record<string, TemplateCoverage> = {
  "image-to-text": { none: NO_TEMPLATES.convert },
  "compare-images": { none: NO_TEMPLATES.validator },
  "image-to-svg": { none: NO_TEMPLATES.convert },
  "image-size-checker": { none: NO_TEMPLATES.validator },
};
