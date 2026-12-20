import type { ToolLoaders } from "../../types";

/** Image tools (edit): tool id → lazy component import. One chunk per tool. */
export const imageEditTools: ToolLoaders = {
  "photo-editor": () => import("./PhotoEditor"),
  "add-watermark-to-image": () => import("./WatermarkTool"),
  "add-text-to-image": () => import("./AddTextToImage"),
  "add-border-to-image": () => import("./AddBorderToImage"),
  "remove-white-background": () => import("./RemoveWhiteBackground"),
  "image-color-picker": () => import("./ImageColorPicker"),
};
