import type { AiCoverage } from "@/features/tools/ai-kit/coverage";

/** AI coverage for the focus tools (Book Reader, Video Player). AI runs only when clicked, with your own key. */
export const focusAiCoverage: Record<string, AiCoverage> = {
  "book-reader": { none: "A reading space for your own book: it turns pages and plays focus sound, with nothing for an AI model to do." },
  "video-player": {
    ai: [
      "Captions from speech with timings",
      "Translate captions into another language, kept in sync",
      "Chapters as markers on the seek bar",
      "Summarize the video or answer questions from its captions",
      "Study notes and a quiz from the captions",
    ],
  },
};
