import type { ToolLoaders } from "../types";

/** Tool id → lazy component import. One chunk per tool. */
export const textTools: ToolLoaders = {
  "text-cleaner": () => import("./TextCleaner"),
  "sort-lines": () => import("./SortLines"),
  "text-extractor": () => import("./TextExtractor"),
  "find-and-replace": () => import("./FindAndReplace"),
  "add-line-numbers": () => import("./AddLineNumbers"),
  "repeated-phrase-finder": () => import("./RepeatedPhraseFinder"),
  "readability-checker": () => import("./ReadabilityChecker"),
  "markdown-editor": () => import("./MarkdownEditor"),
  "html-to-markdown": () => import("./HtmlToMarkdown"),
  "markdown-toc-generator": () => import("./MarkdownToc"),
  "markdown-link-extractor": () => import("./MarkdownLinkExtractor"),
  "markdown-formatter": () => import("./MarkdownFormatter"),
  "markdown-to-pdf": () => import("./MarkdownToPdf"),
  "text-to-pdf": () => import("./TextToPdf"),
  "upside-down-text": () => import("./UpsideDownText"),
  "strikethrough-text": () => import("./StrikethroughText"),
  "fancy-text-to-plain-text": () => import("./FancyToPlain"),
  "image-to-ascii-art": () => import("./ImageToAscii"),
};
