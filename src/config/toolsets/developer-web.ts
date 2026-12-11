import type { ToolDefinition } from "@/types";
import { formatDefinitions } from "@/features/tools/webdev/format/definitions";
import { playDefinitions } from "@/features/tools/webdev/play/definitions";
import { httpDefinitions } from "@/features/tools/webdev/http/definitions";
import { gitDefinitions } from "@/features/tools/webdev/git/definitions";
import { netDefinitions } from "@/features/tools/webdev/net/definitions";
import { seoDefinitions } from "@/features/tools/webdev/seo/definitions";

/**
 * Tool definitions (SEO copy included), category "Developer": formatters, web,
 * HTTP, git and network tools. The copy lives next to each group's components
 * in src/features/tools/webdev/<group>/definitions.ts. See src/features/tools/kit/README.md.
 */
export const developerWebTools: ToolDefinition[] = [
  ...formatDefinitions,
  ...playDefinitions,
  ...httpDefinitions,
  ...gitDefinitions,
  ...netDefinitions,
  ...seoDefinitions,
];
