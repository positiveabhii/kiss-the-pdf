import type { ToolLoaders } from "../../types";

/** Image tools (inspect): tool id → lazy component import. One chunk per tool. */
export const imageInspectTools: ToolLoaders = {
  "image-to-text": () => import("./ImageToText"),
  "compare-images": () => import("./CompareImages"),
  "image-to-svg": () => import("./ImageToSvg"),
  "image-size-checker": () => import("./ImageSizeChecker"),
};
