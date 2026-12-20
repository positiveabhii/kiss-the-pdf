import { NO_TEMPLATES, type TemplateCoverage } from "@/features/tools/kit/templates/coverage-types";
import { COLLAGE_TEMPLATES } from "./collage-templates";
import { SHOT_TEMPLATES } from "./screenshot-templates";

/** Template coverage for the image tools in this folder (see kit/templates/coverage-types.ts). Every tool id here needs an entry. */
export const imageComposeTemplateCoverage: Record<string, TemplateCoverage> = {
  "collage-maker": { templates: COLLAGE_TEMPLATES.length, source: "src/features/tools/image/compose/collage-templates.ts" },
  "screenshot-beautifier": { templates: SHOT_TEMPLATES.length, source: "src/features/tools/image/compose/screenshot-templates.ts" },
  "combine-images": { none: "Joins your own images in the order you choose; the layout is a direction and a gap, not a design." },
  "image-splitter": { none: NO_TEMPLATES.viewer },
  "passport-photo-maker": { none: "Official photo sizes are fixed by each authority; decorating an ID photo would make it invalid." },
  "gif-maker": { none: "Encodes your own frames into a GIF; the output is your images, not a layout." },
};
