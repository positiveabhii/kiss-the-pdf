import type { ToolLoaders } from "../../types";

/** Tool id → lazy component import (wired into ../registry.ts). */
export const wordsTools: ToolLoaders = {
  "amount-in-words": () => import("./AmountInWords"),
  "number-to-words": () => import("./NumberToWords"),
};
