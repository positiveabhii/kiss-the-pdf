import type { ToolLoaders } from "../types";

/** Temporary per-group registry while tools are built in parallel; merged into registry.ts at the end. */
export const svgRegistry: ToolLoaders = {
  "svg-viewer": () => import("./SvgViewer"),
  "svg-optimizer": () => import("./SvgOptimizer"),
  "svg-to-png": () => import("./SvgToPng"),
  "blob-generator": () => import("./BlobGenerator"),
  "noise-texture-generator": () => import("./NoiseTextureGenerator"),
  "pattern-generator": () => import("./PatternGenerator"),
  "mesh-gradient-generator": () => import("./MeshGradientGenerator"),
  "background-generator": () => import("./BackgroundGenerator"),
};
