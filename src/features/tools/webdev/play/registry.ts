import type { ToolLoaders } from "../../types";

/** Tool id → lazy component import for webdev/play. */
export const playLoaders: ToolLoaders = {
  "html-css-js-playground": () => import("./CodePlayground"),
  "html-to-pdf": () => import("./HtmlToPdf"),
  "hex-viewer": () => import("./HexViewer"),
  "keyboard-event-tester": () => import("./KeyboardEventTester"),
  "browser-info": () => import("./BrowserInfo"),
  "user-agent-parser": () => import("./UserAgentParser"),
};
