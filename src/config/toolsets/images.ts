import type { ToolDefinition } from "@/types";
import { imagesCompressTools } from "./images-compress";
import { imagesConvertTools } from "./images-convert";
import { imagesEditTools } from "./images-edit";
import { imagesComposeTools } from "./images-compose";
import { imagesInspectTools } from "./images-inspect";

/** Every tool in the Images category. Each group file is owned by one builder. */
export const imagesTools: ToolDefinition[] = [
  ...imagesCompressTools,
  ...imagesConvertTools,
  ...imagesEditTools,
  ...imagesComposeTools,
  ...imagesInspectTools,
];
