import type { AiCoverage } from "@/features/tools/ai-kit/coverage";
import { imagesAiCoverage } from "./defs/images";
import { postsAiCoverage } from "./defs/posts";
import { profilesAiCoverage } from "./defs/profiles";

/** AI coverage for the Social tools (merged into AI_COVERAGE). Every tool id needs an entry. */
export const socialAiCoverage: Record<string, AiCoverage> = {
  ...imagesAiCoverage,
  ...postsAiCoverage,
  ...profilesAiCoverage,
};
