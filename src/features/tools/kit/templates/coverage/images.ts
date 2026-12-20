import type { TemplateCoverage } from "../coverage-types";
import { imageCompressTemplateCoverage } from "@/features/tools/image/compress/template-coverage";
import { imageConvertTemplateCoverage } from "@/features/tools/image/convert/template-coverage";
import { imageEditTemplateCoverage } from "@/features/tools/image/edit/template-coverage";
import { imageComposeTemplateCoverage } from "@/features/tools/image/compose/template-coverage";
import { imageInspectTemplateCoverage } from "@/features/tools/image/inspect/template-coverage";

/** Template coverage for the Images category; each image subfolder owns its own file. */
export const coverage: Record<string, TemplateCoverage> = {
  ...imageCompressTemplateCoverage,
  ...imageConvertTemplateCoverage,
  ...imageEditTemplateCoverage,
  ...imageComposeTemplateCoverage,
  ...imageInspectTemplateCoverage,
};
