import type { ToolLoaders } from "../types";

/** Tool id (from src/config/toolsets/prompts.ts) → lazy component import. */
export const promptTools: ToolLoaders = {
  "claude-prompts": () => import("./PromptLibrary"),
};
