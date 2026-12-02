import type { ToolLoaders } from "../types";

/** Temporary per-group registry while tools are built in parallel; merged into registry.ts at the end. */
export const iconsRegistry: ToolLoaders = {
  "favicon-generator": () => import("./FaviconGenerator"),
  "app-icon-generator": () => import("./AppIconGenerator"),
  "sprite-sheet-generator": () => import("./SpriteSheetGenerator"),
  "placeholder-image-generator": () => import("./PlaceholderImageGenerator"),
  "og-image-generator": () => import("./OgImageGenerator"),
  "code-to-image": () => import("./CodeToImage"),
  "signature-extractor": () => import("./SignatureExtractor"),
};
