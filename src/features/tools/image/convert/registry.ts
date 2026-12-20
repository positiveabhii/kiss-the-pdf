import type { ToolLoaders } from "../../types";

/** Image tools (convert): tool id → lazy component import. One chunk per tool. */
export const imageConvertTools: ToolLoaders = {
  "resize-image": () => import("./ResizeImage"),
  "image-converter": () => import("./ImageConverter"),
  "crop-image": () => import("./CropImage"),
  "rotate-image": () => import("./RotateImage"),
  "image-dpi-changer": () => import("./ImageDpiChanger"),
};
