import type { ToolDefinition } from "@/types";
import type { ToolVariant } from "@/config/tool-variants";

/** Temporary per-group definitions while tools are built in parallel; merged into config/toolsets/design*.ts at the end. */
export const colorDefs: ToolDefinition[] = [];

export const colorVariants: ToolVariant[] = [];
