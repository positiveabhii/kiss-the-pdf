import type { TemplateCoverage } from "../coverage-types";
import { videoTemplateCoverage } from "@/features/tools/video/template-coverage";

/** Template coverage for the Video category (owned by src/features/tools/video). */
export const coverage: Record<string, TemplateCoverage> = { ...videoTemplateCoverage };
