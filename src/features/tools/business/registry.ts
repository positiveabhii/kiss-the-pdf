import type { ToolLoaders } from "../types";
import { commerceTools } from "./commerce/registry";
import { financeTools } from "./finance/registry";
import { docTools } from "./doc/registry";
import { wordsTools } from "./words/registry";

/** Tool id (from src/config/toolsets) → lazy component import. One chunk per tool. */
export const businessTools: ToolLoaders = {
  ...docTools,
  ...commerceTools,
  ...financeTools,
  ...wordsTools,
};
