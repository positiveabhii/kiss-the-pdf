import { NO_TEMPLATES, type TemplateCoverage } from "@/features/tools/kit/templates/coverage-types";

/** Template coverage for the image tools in this folder (see kit/templates/coverage-types.ts). Every tool id here needs an entry. */
export const imageConvertTemplateCoverage: Record<string, TemplateCoverage> = {
  "resize-image": { none: NO_TEMPLATES.convert },
  "image-converter": { none: NO_TEMPLATES.convert },
  "crop-image": { none: NO_TEMPLATES.viewer },
  "rotate-image": { none: NO_TEMPLATES.viewer },
  "image-dpi-changer": { none: NO_TEMPLATES.convert },
};
