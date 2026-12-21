import type { ToolSeo } from "./tool-metadata";

/** Search copy for the focus tools: Book Reader and Video Player (rules in tool-metadata.ts). */
export const TOOL_SEO_FOCUS: Record<string, ToolSeo> = {
  "book-reader": {
    title: "PDF & EPUB Book Reader Online – Page Flip View",
    description: "Read PDFs and EPUB e-books as a two-page book with a page-turn animation, focus music and full screen. Free, private, no upload.",
    h1: "Book Reader for PDF & EPUB – Two-Page Flip View",
    subtitle: "Open a PDF or e-book as a calm, full-screen book: two pages side by side, a page that turns at a key press, and optional focus music.",
    aboutHeading: "About Reading PDFs and E-books as a Book",
    h2s: ["How to Read a PDF or EPUB as a Book", "Book Reader: Questions & Answers", "More Reading Tools"],
    primaryKeyword: "book reader",
    secondaryKeywords: ["epub reader online", "pdf flipbook viewer", "read pdf like a book"],
    lead: "This book reader opens a PDF or EPUB as a two-page book in your browser, without uploading it.",
  },
  "video-player": {
    title: "Online Video Player – 8D Audio, 16× Speed",
    description: "Play your own videos with double-tap skip, speeds to 16×, 8D audio, volume boost, captions and AI translation. Free, private, no upload.",
    h1: "Online Video Player with 8D Audio, Speed Control & Captions",
    subtitle: "Play the videos on your device with double-tap skip, speeds up to 16×, 8D sound, captions in two languages and a screen lock. No feed, no upload.",
    aboutHeading: "About Playing Your Own Videos in the Browser",
    h2s: ["How to Play a Video in the Browser", "Video Player: Questions & Answers", "More Video Tools"],
    primaryKeyword: "video player",
    secondaryKeywords: ["play mp4 online", "8d audio player", "video player with subtitles"],
    lead: "This video player plays the videos on your device in your browser, without uploading them.",
  },
};
