import type { ToolLoaders } from "../types";

/** The Audio category: one editor engine, several focused tools. */
export const audioTools: ToolLoaders = {
  "audio-editor": () => import("./AudioEditor"),
  "audio-merger": () => import("./AudioMerger"),
  "audio-trimmer": () => import("./AudioTrimmer"),
  "compress-audio": () => import("./CompressAudio"),
  "audio-enhancer": () => import("./AudioEnhancer"),
  "audio-converter": () => import("./AudioConverter"),
  "extract-audio-from-video": () => import("./ExtractAudioFromVideo"),
  "change-audio-speed": () => import("./ChangeAudioSpeed"),
  "normalize-audio": () => import("./NormalizeAudio"),
  "voice-recorder": () => import("./VoiceRecorder"),
  "lufs-meter": () => import("./LufsMeter"),
  "free-sound-effects": () => import("./library/FreeSoundEffects"),
};
