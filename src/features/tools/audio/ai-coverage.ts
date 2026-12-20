import type { AiCoverage } from "@/features/tools/ai-kit/coverage";

const AUDIO_OP = "Processes the sound itself on your device (DSP); there is no text for an AI model to help with.";

/** AI coverage for the Audio category (merged into AI_COVERAGE). Transcription lives in the editor and the recorder. */
export const audioAiCoverage: Record<string, AiCoverage> = {
  "audio-editor": { ai: ["Transcribe with word timestamps", "Edit audio by deleting words", "Remove filler words and pauses", "Chapters, title, summary and show notes", "Translate the transcript or subtitles"] },
  "voice-recorder": { ai: ["Transcribe the recording", "Summary and title from the transcript", "Translate the transcript"] },
  "audio-merger": { none: AUDIO_OP },
  "audio-trimmer": { none: AUDIO_OP },
  "compress-audio": { none: AUDIO_OP },
  "audio-enhancer": { none: AUDIO_OP },
  "audio-converter": { none: "A file conversion: the output is your own audio in another format." },
  "extract-audio-from-video": { none: "A file conversion: the output is the soundtrack already in your video." },
  "change-audio-speed": { none: AUDIO_OP },
  "normalize-audio": { none: "Measures and sets loudness to a standard (ITU-R BS.1770); a number, not something AI improves." },
  "lufs-meter": { none: "A meter: the readings follow ITU-R BS.1770 exactly; AI would add nothing." },
  "free-sound-effects": { none: "A library of ready-made sounds: you search, preview and download; there is no content of yours for AI to process." },
};
