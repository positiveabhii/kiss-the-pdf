import type { AiCoverage } from "@/features/tools/ai-kit/coverage";
import { NONE } from "@/features/tools/ai-kit/none-reasons";

/** AI coverage for the image tools in this folder (see ai-kit/coverage.ts). Every tool id here needs an entry. */
export const imageEditAiCoverage: Record<string, AiCoverage> = {
  "photo-editor": { none: "Sliders and filters with an instant preview on your own photo; a model would only guess values you can see and set directly." },
  "add-watermark-to-image": { none: "You type your own name or choose your own logo; there is nothing for AI to write, and photos never leave the device." },
  "add-text-to-image": { ai: ["Suggest short text for the picture from a description (the image itself is not sent)"] },
  "add-border-to-image": { none: NONE.visualControls },
  "remove-white-background": { none: "Removes a colour you choose with exact, repeatable pixel maths on your device; nothing is sent anywhere." },
  "image-color-picker": { none: NONE.measure },
};
