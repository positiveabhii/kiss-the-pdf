import type { AiCoverage } from "@/features/tools/ai-kit/coverage";
import { NONE } from "@/features/tools/ai-kit/none-reasons";

/** AI coverage for the image tools in this folder (see ai-kit/coverage.ts). Every tool id here needs an entry. */
export const imageConvertAiCoverage: Record<string, AiCoverage> = {
  "resize-image": { none: "Width, height and percentage are exact numbers you set; a model would only guess them." },
  "image-converter": { none: NONE.imageConvert },
  "crop-image": { none: "You choose the crop by dragging the box; there is nothing for AI to write or decide." },
  "rotate-image": { none: NONE.visualControls },
  "image-dpi-changer": { none: "Writes one exact number into the file header; AI can't improve a byte-level edit." },
};
