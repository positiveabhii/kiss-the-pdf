import type { ToolSeo } from "./tool-metadata";
import { TOOL_SEO_IMAGES_COMPRESS } from "./tool-metadata.images-compress.data";
import { TOOL_SEO_IMAGES_CONVERT } from "./tool-metadata.images-convert.data";
import { TOOL_SEO_IMAGES_EDIT } from "./tool-metadata.images-edit.data";
import { TOOL_SEO_IMAGES_COMPOSE } from "./tool-metadata.images-compose.data";
import { TOOL_SEO_IMAGES_INSPECT } from "./tool-metadata.images-inspect.data";

export const TOOL_SEO_IMAGES: Record<string, ToolSeo> = {
  ...TOOL_SEO_IMAGES_COMPRESS,
  ...TOOL_SEO_IMAGES_CONVERT,
  ...TOOL_SEO_IMAGES_EDIT,
  ...TOOL_SEO_IMAGES_COMPOSE,
  ...TOOL_SEO_IMAGES_INSPECT,
};
