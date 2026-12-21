import type { ToolLoaders } from "../types";

/** The focus tools: Book Reader (reader/) and Video Player (player/). */
export const focusTools: ToolLoaders = {
  "book-reader": () => import("../reader/BookReader"),
  "video-player": () => import("../player/VideoPlayer"),
};
