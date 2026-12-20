import type { TemplateCoverage } from "../coverage-types";
import { audioTemplateCoverage } from "@/features/tools/audio/template-coverage";

/** Template coverage for the Audio category (owned by src/features/tools/audio). */
export const coverage: Record<string, TemplateCoverage> = { ...audioTemplateCoverage };
