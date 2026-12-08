import type { ToolVariant } from "@/config/tool-variants";
import { imagesVariants } from "@/features/tools/social/defs/images";
import { postsVariants } from "@/features/tools/social/defs/posts";
import { profilesVariants } from "@/features/tools/social/defs/profiles";

/** Preset pages of the Social tools. */
export const socialVariants: ToolVariant[] = [...imagesVariants, ...postsVariants, ...profilesVariants];
