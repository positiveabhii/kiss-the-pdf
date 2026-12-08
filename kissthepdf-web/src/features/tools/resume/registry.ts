import type { ToolLoaders } from "../types";

/** Tool id → lazy component import. */
export const resumeTools: ToolLoaders = {
  "resume-maker": () => import("./ResumeMaker"),
};
