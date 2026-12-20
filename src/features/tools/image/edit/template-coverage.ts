import { NO_TEMPLATES, type TemplateCoverage } from "@/features/tools/kit/templates/coverage-types";

/** Template coverage for the image tools in this folder (see kit/templates/coverage-types.ts). Every tool id here needs an entry. */
export const imageEditTemplateCoverage: Record<string, TemplateCoverage> = {
  "photo-editor": { templates: 25, source: "src/features/tools/image/edit/filter-presets.ts" },
  "add-watermark-to-image": { none: NO_TEMPLATES.viewer },
  "add-text-to-image": { none: NO_TEMPLATES.viewer },
  "add-border-to-image": { none: NO_TEMPLATES.viewer },
  "remove-white-background": { none: NO_TEMPLATES.viewer },
  "image-color-picker": { none: NO_TEMPLATES.validator },
};
