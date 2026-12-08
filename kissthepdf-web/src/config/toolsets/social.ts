import type { ToolDefinition } from "@/types";
import { imagesToolDefs } from "@/features/tools/social/defs/images";
import { postsToolDefs } from "@/features/tools/social/defs/posts";
import { profilesToolDefs } from "@/features/tools/social/defs/profiles";

/**
 * Tool definitions (SEO copy included), category "Social". See src/features/tools/kit/README.md.
 * The copy lives next to the tools in src/features/tools/social/defs/, grouped by family.
 */
export const socialTools: ToolDefinition[] = [...imagesToolDefs, ...postsToolDefs, ...profilesToolDefs];
