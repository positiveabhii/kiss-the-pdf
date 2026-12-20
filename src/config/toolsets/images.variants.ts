import type { ToolVariant } from "../tool-variants";
import { imagesCompressVariants } from "./images-compress.variants";
import { imagesConvertVariants } from "./images-convert.variants";
import { imagesEditVariants } from "./images-edit.variants";
import { imagesComposeVariants } from "./images-compose.variants";
import { imagesInspectVariants } from "./images-inspect.variants";

export const imagesVariants: ToolVariant[] = [
  ...imagesCompressVariants,
  ...imagesConvertVariants,
  ...imagesEditVariants,
  ...imagesComposeVariants,
  ...imagesInspectVariants,
];
