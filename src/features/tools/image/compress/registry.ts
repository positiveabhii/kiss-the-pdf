import type { ToolLoaders } from "../../types";

/** Image tools (compress): tool id → lazy component import. One chunk per tool. */
export const imageCompressTools: ToolLoaders = {
  "compress-image": () => import("./CompressImage"),
};
