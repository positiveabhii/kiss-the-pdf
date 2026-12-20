import type { ToolLoaders } from "../../types";

/** Image tools (compose): tool id → lazy component import. One chunk per tool. */
export const imageComposeTools: ToolLoaders = {
  "collage-maker": () => import("./CollageMaker"),
  "combine-images": () => import("./CombineImages"),
  "image-splitter": () => import("./ImageSplitter"),
  "passport-photo-maker": () => import("./PassportPhotoMaker"),
  "screenshot-beautifier": () => import("./ScreenshotBeautifier"),
  "gif-maker": () => import("./GifMaker"),
};
