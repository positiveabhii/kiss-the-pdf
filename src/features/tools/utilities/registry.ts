import type { ToolLoaders } from "../types";

/** Tool id (from src/config/toolsets) → lazy component import. One chunk per tool. */
export const utilitiesTools: ToolLoaders = {
  "emi-calculator": () => import("./EmiCalculator"),
};
