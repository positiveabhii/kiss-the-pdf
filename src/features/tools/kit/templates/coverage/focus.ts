import type { TemplateCoverage } from "../coverage-types";

/** Template coverage for the focus tools (Book Reader, Video Player). */
export const coverage: Record<string, TemplateCoverage> = {
  "book-reader": { none: "Opens your own book; themes and typography are reading settings, not document templates." },
  "video-player": { none: "Plays your own video; caption looks are style settings, not templates." },
};
