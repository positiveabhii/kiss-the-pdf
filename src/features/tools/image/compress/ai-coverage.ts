import type { AiCoverage } from "@/features/tools/ai-kit/coverage";

/** AI coverage for the image tools in this folder (see ai-kit/coverage.ts). Every tool id here needs an entry. */
export const imageCompressAiCoverage: Record<string, AiCoverage> = {
  "compress-image": { none: "Compression is an exact encoding search on your own photo; a model has nothing to add and the photo should stay on your device." },
};
