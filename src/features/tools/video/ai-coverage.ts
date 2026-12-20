import type { AiCoverage } from "@/features/tools/ai-kit/coverage";

const VIDEO_OP = "Processes the picture and sound themselves on your device; there is no text for an AI model to help with.";

/** AI coverage for the Video category (merged into AI_COVERAGE). Transcription runs only when you click, with your own key. */
export const videoAiCoverage: Record<string, AiCoverage> = {
  "video-editor": { ai: ["Auto-captions from speech with word timing", "Title, description and tags from the captions", "YouTube chapters as timeline markers", "Fix caption spelling and punctuation"] },
  "add-subtitles-to-video": { ai: ["Transcribe speech into timed captions", "Fix caption spelling and punctuation", "Title, description and tags from the captions"] },
  "video-trimmer": { none: VIDEO_OP },
  "video-merger": { none: VIDEO_OP },
  "compress-video": { none: VIDEO_OP },
  "video-to-gif": { none: VIDEO_OP },
  "mute-video": { none: VIDEO_OP },
  "add-music-to-video": { none: VIDEO_OP },
  "rotate-video": { none: VIDEO_OP },
  "crop-video": { none: VIDEO_OP },
  "change-video-speed": { none: VIDEO_OP },
  "video-converter": { none: "A file conversion: the output is your own video in another format." },
};
