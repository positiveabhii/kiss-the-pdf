import type { ToolLoaders } from "../types";

/** Typography and layout calculators. Merged into registry.ts. */
export const typeRegistry: ToolLoaders = {
  "type-scale-generator": () => import("./TypeScaleGenerator"),
  "spacing-scale-generator": () => import("./SpacingScaleGenerator"),
  "font-pairing": () => import("./FontPairing"),
  "font-viewer": () => import("./FontViewer"),
  "px-to-rem-converter": () => import("./PxToRemConverter"),
  "viewport-unit-calculator": () => import("./ViewportUnitCalculator"),
  "grid-calculator": () => import("./GridCalculator"),
  "golden-ratio-calculator": () => import("./GoldenRatioCalculator"),
  "aspect-ratio-calculator": () => import("./AspectRatioCalculator"),
  "dpi-calculator": () => import("./DpiCalculator"),
  "image-resolution-calculator": () => import("./ImageResolutionCalculator"),
};
