import { NO_TEMPLATES, type TemplateCoverage } from "@/features/tools/kit/templates/coverage-types";

const VIDEO = "Edits your own footage; there is no designed output to template.";

/** Template coverage for the Video category. */
export const videoTemplateCoverage: Record<string, TemplateCoverage> = {
  "video-editor": { none: "Edits your own footage; title and caption looks are style presets inside the editor, not document templates." },
  "video-trimmer": { none: VIDEO },
  "video-merger": { none: VIDEO },
  "compress-video": { none: NO_TEMPLATES.convert },
  "video-to-gif": { none: NO_TEMPLATES.convert },
  "mute-video": { none: VIDEO },
  "add-music-to-video": { none: VIDEO },
  "rotate-video": { none: VIDEO },
  "crop-video": { none: VIDEO },
  "change-video-speed": { none: VIDEO },
  "add-subtitles-to-video": { none: "Caption looks are style presets in the tool; the content is your own speech." },
  "video-converter": { none: NO_TEMPLATES.convert },
};
