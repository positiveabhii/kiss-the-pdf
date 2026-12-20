import type { AiCoverage } from "@/features/tools/ai-kit/coverage";
import { imageCompressAiCoverage } from "./compress/ai-coverage";
import { imageConvertAiCoverage } from "./convert/ai-coverage";
import { imageEditAiCoverage } from "./edit/ai-coverage";
import { imageComposeAiCoverage } from "./compose/ai-coverage";
import { imageInspectAiCoverage } from "./inspect/ai-coverage";

/** AI coverage for the Images category (merged into AI_COVERAGE). */
export const imageAiCoverage: Record<string, AiCoverage> = {
  ...imageCompressAiCoverage,
  ...imageConvertAiCoverage,
  ...imageEditAiCoverage,
  ...imageComposeAiCoverage,
  ...imageInspectAiCoverage,
};
