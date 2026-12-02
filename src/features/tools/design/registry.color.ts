import type { ToolLoaders } from "../types";

/** Temporary per-group registry while tools are built in parallel; merged into registry.ts at the end. */
export const colorRegistry: ToolLoaders = {
  "color-converter": () => import("./ColorConverter"),
  "color-palette-generator": () => import("./PaletteGenerator"),
  "color-contrast-checker": () => import("./ContrastChecker"),
  "random-color-generator": () => import("./RandomColorGenerator"),
  "color-blindness-simulator": () => import("./ColorBlindnessSimulator"),
  "color-extractor": () => import("./ColorExtractor"),
};
