import type { ToolLoaders } from "../types";
import { imageCompressTools } from "./compress/registry";
import { imageConvertTools } from "./convert/registry";
import { imageEditTools } from "./edit/registry";
import { imageComposeTools } from "./compose/registry";
import { imageInspectTools } from "./inspect/registry";

/** Every image tool, by id. Each subfolder owns its own registry. */
export const imageTools: ToolLoaders = {
  ...imageCompressTools,
  ...imageConvertTools,
  ...imageEditTools,
  ...imageComposeTools,
  ...imageInspectTools,
};
