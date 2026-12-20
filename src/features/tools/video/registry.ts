import type { ToolLoaders } from "../types";

/** The Video category: one editor engine (engine/ + media/), several focused tools. */
export const videoTools: ToolLoaders = {
  "video-editor": () => import("./VideoEditor"),
  "video-trimmer": () => import("./VideoTrimmer"),
  "video-merger": () => import("./VideoMerger"),
  "compress-video": () => import("./CompressVideo"),
  "video-to-gif": () => import("./VideoToGif"),
  "mute-video": () => import("./MuteVideo"),
  "add-music-to-video": () => import("./AddMusicToVideo"),
  "rotate-video": () => import("./RotateVideo"),
  "crop-video": () => import("./CropVideo"),
  "change-video-speed": () => import("./ChangeVideoSpeed"),
  "add-subtitles-to-video": () => import("./AddSubtitlesToVideo"),
  "video-converter": () => import("./VideoConverter"),
};
