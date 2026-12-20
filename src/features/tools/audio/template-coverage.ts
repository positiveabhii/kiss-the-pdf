import { NO_TEMPLATES, type TemplateCoverage } from "@/features/tools/kit/templates/coverage-types";

const AUDIO = "Edits or converts your own audio; there is no designed output to template.";

/** Template coverage for the Audio category. */
export const audioTemplateCoverage: Record<string, TemplateCoverage> = {
  "audio-editor": { none: AUDIO },
  "audio-merger": { none: AUDIO },
  "audio-trimmer": { none: AUDIO },
  "compress-audio": { none: NO_TEMPLATES.convert },
  "audio-enhancer": { none: AUDIO },
  "audio-converter": { none: NO_TEMPLATES.convert },
  "extract-audio-from-video": { none: NO_TEMPLATES.convert },
  "change-audio-speed": { none: AUDIO },
  "normalize-audio": { none: AUDIO },
  "voice-recorder": { none: NO_TEMPLATES.timer },
  "lufs-meter": { none: NO_TEMPLATES.validator },
  "free-sound-effects": { none: "The library itself is the set of ready-made assets; each sound is a finished file, not a design to template." },
};
