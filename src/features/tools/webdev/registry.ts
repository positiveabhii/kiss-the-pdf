import type { ToolLoaders } from "../types";
import { formatLoaders } from "./format/registry";
import { playLoaders } from "./play/registry";
import { httpLoaders } from "./http/registry";
import { gitLoaders } from "./git/registry";
import { netLoaders } from "./net/registry";
import { seoLoaders } from "./seo/registry";

/** Tool id (from src/config/toolsets/developer-web.ts) → lazy component import. One chunk per tool. */
export const webdevTools: ToolLoaders = {
  ...formatLoaders,
  ...playLoaders,
  ...httpLoaders,
  ...gitLoaders,
  ...netLoaders,
  ...seoLoaders,
};
