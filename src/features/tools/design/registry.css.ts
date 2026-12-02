import type { ToolLoaders } from "../types";

/** Temporary per-group registry while tools are built in parallel; merged into registry.ts at the end. */
export const cssRegistry: ToolLoaders = {
  "box-shadow-generator": () => import("./BoxShadowGenerator"),
  "border-radius-generator": () => import("./BorderRadiusGenerator"),
  "text-shadow-generator": () => import("./TextShadowGenerator"),
  "glassmorphism-generator": () => import("./GlassmorphismGenerator"),
  "neumorphism-generator": () => import("./NeumorphismGenerator"),
  "neo-brutalism-generator": () => import("./NeoBrutalismGenerator"),
  "css-button-generator": () => import("./CssButtonGenerator"),
  "css-clamp-generator": () => import("./ClampGenerator"),
};
