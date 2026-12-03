import type { ToolLoaders } from "../types";

/** Tool id → lazy component import. One chunk per tool. */
export const socialTools: ToolLoaders = {
  // Images
  "social-media-image-resizer": () => import("./ImageResizer"),
  "social-media-post-maker": () => import("./PostImageMaker"),
  "profile-picture-maker": () => import("./ProfilePictureMaker"),
  "meme-generator": () => import("./MemeGenerator"),
  "social-media-image-sizes": () => import("./ImageSizeGuide"),
  // Posts
  "caption-formatter": () => import("./CaptionFormatter"),
  "hashtag-generator": () => import("./HashtagGenerator"),
  "thread-splitter": () => import("./ThreadSplitter"),
  "social-post-preview": () => import("./PostPreview"),
  // Profiles and YouTube
  "youtube-tag-generator": () => import("./YoutubeHelper"),
  "bio-generator": () => import("./BioGenerator"),
  "link-in-bio-builder": () => import("./LinkInBioBuilder"),
};
