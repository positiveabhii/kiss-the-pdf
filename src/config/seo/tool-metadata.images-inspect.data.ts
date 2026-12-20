import type { ToolSeo } from "./tool-metadata";

/** Search copy for the inspect image tools (rules in tool-metadata.ts). */
export const TOOL_SEO_IMAGES_INSPECT: Record<string, ToolSeo> = {
  "image-to-text": {
    title: "Image to Text OCR – Free, No Upload",
    description: "Extract text from images with OCR on your device: photos, scans and pasted screenshots, 8 languages, copy or .txt. Nothing is uploaded.",
    h1: "Image to Text: Extract Text from Photos and Screenshots",
    subtitle: "Drop or paste images, pick the language and copy the recognised text — read by an OCR engine running in your browser.",
    aboutHeading: "About Extracting Text from Images in Your Browser",
    h2s: ["How to Extract Text from an Image", "Image to Text: Questions & Answers", "More Image Tools"],
    primaryKeyword: "image to text",
    secondaryKeywords: ["extract text from image", "ocr online", "copy text from image"],
    lead: "Convert an image to text with OCR that runs in your browser.",
  },
  "compare-images": {
    title: "Compare Images Online – Swipe and Pixel Diff",
    description: "Compare images online: side by side, swipe, onion skin and a pixel difference map with tolerance and % of pixels changed. No upload.",
    h1: "Compare Images: Find Every Difference",
    subtitle: "Put two versions side by side, swipe between them, or see every changed pixel highlighted with the percentage changed.",
    aboutHeading: "About Comparing Two Images Pixel by Pixel",
    h2s: ["How to Compare Two Images", "Compare Images: Questions & Answers", "More Image Tools"],
    primaryKeyword: "compare images",
    secondaryKeywords: ["image diff", "image difference checker", "compare two images online"],
    lead: "Compare images side by side or pixel by pixel, in your browser.",
  },
  "image-to-svg": {
    title: "Image to SVG Converter – Vectorise Free",
    description: "Image to SVG converter that traces logos, icons and drawings into real vector paths, with presets and live preview. Nothing is uploaded.",
    h1: "Image to SVG: Trace Logos and Drawings into Vectors",
    subtitle: "Choose a preset, set colours and smoothing, and download a scalable SVG traced on your own device.",
    aboutHeading: "About Converting Images to SVG Vectors",
    h2s: ["How to Convert an Image to SVG", "Image to SVG: Questions & Answers", "More Image Tools"],
    primaryKeyword: "image to svg",
    secondaryKeywords: ["vectorize image", "raster to vector", "logo to svg"],
    lead: "Convert an image to SVG by tracing it into vector shapes.",
  },
  "image-size-checker": {
    title: "Image Size Checker – KB, Pixels, Format",
    description: "Check image size in KB, pixel dimensions, format and print size, and test photos against a form's upload limits. Runs on your device.",
    h1: "Image Size Checker for Upload Forms",
    subtitle: "See each photo's KB, pixels, format and print size, and get pass or fail against the limits a form gives.",
    aboutHeading: "About Checking Image Size, Pixels and Format",
    h2s: ["How to Check an Image's Size", "Image Size Checker: Questions & Answers", "More Image Tools"],
    primaryKeyword: "image size checker",
    secondaryKeywords: ["check image size in kb", "image dimensions checker", "photo size checker"],
    lead: "Use this image size checker to see an image's KB, pixels and format.",
  },
};
