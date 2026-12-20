import type { AiCoverage } from "@/features/tools/ai-kit/coverage";

const LOCAL_PIXELS = "Arranges, crops or encodes your own images on your device; there is no text to write and sending photos to an AI provider would add nothing.";

/** AI coverage for the image tools in this folder (see ai-kit/coverage.ts). Every tool id here needs an entry. */
export const imageComposeAiCoverage: Record<string, AiCoverage> = {
  "collage-maker": { none: LOCAL_PIXELS },
  "combine-images": { none: LOCAL_PIXELS },
  "image-splitter": { none: LOCAL_PIXELS },
  "passport-photo-maker": { none: "Crops an ID photo to an exact size on your device; a face photo should not be sent to a third-party AI provider." },
  "screenshot-beautifier": { none: "Frames a screenshot you already have; screenshots often hold private details that should stay on the device." },
  "gif-maker": { none: LOCAL_PIXELS },
};
