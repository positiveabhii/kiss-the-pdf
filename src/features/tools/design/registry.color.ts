import type { ToolLoaders } from "../types";

/** Temporary per-group registry while tools are built in parallel; merged into registry.ts at the end. */
export const colorRegistry: ToolLoaders = {};
