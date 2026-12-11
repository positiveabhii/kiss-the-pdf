import type { ToolLoaders } from "../types";

export const filesTools: ToolLoaders = {
  "zip-files": () => import("./ZipFiles"),
  "unzip-files": () => import("./UnzipFiles"),
  "gzip-compress": () => import("./GzipCompress"),
  "tar-create": () => import("./TarCreate"),
  "tar-extract": () => import("./TarExtract"),
  "file-splitter": () => import("./FileSplitter"),
  "file-joiner": () => import("./FileJoiner"),
  "file-compare": () => import("./FileCompare"),
  "download-time-calculator": () => import("./DownloadTimeCalculator"),
  "compression-ratio-calculator": () => import("./CompressionRatioCalculator"),
};
