import type { ToolLoaders } from "../types";

/** Tool id (from src/config/toolsets/fonts.ts) → lazy component import. One chunk per tool. */
export const fontsTools: ToolLoaders = {
  "free-fonts": () => import("./FontLibrary"),
  "premium-font-alternatives": () => import("./PremiumAlternatives"),
  "font-pairing": () => import("./FontPairingStudio"),
  "fancy-text-generator": () => import("./FancyTextGenerator"),
  "ttf-to-woff": () => import("./FontConverter"),
};
