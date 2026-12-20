import type { AiCoverage } from "@/features/tools/ai-kit/coverage";
import { NONE } from "@/features/tools/ai-kit/none-reasons";

/** AI coverage for the image tools in this folder (see ai-kit/coverage.ts). Every tool id here needs an entry. */
export const imageInspectAiCoverage: Record<string, AiCoverage> = {
  // Optional clean-up of OCR misreads on the recognised text (the text only, never the image).
  "image-to-text": { ai: ["Clean up recognised text: fix OCR misreads and broken lines without changing names or numbers"] },
  "compare-images": { none: "A pixel-exact comparison: the difference is measured, and a model could only guess at it." },
  "image-to-svg": { none: NONE.visualControls },
  "image-size-checker": { none: NONE.measure },
};
