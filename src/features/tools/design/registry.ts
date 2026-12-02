import type { ToolLoaders } from "../types";
import { colorRegistry } from "./registry.color";
import { cssRegistry } from "./registry.css";
import { typeRegistry } from "./registry.type";
import { svgRegistry } from "./registry.svg";
import { iconsRegistry } from "./registry.icons";

/** Tool id (from src/config/toolsets) → lazy component import. One chunk per tool. */
export const designTools: ToolLoaders = {
  "gradient-generator": () => import("./GradientGenerator"),
  ...colorRegistry,
  ...cssRegistry,
  ...typeRegistry,
  ...svgRegistry,
  ...iconsRegistry,
};
