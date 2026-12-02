import type { ToolLoaders } from "../../types";

/** Tool id → lazy component import for webdev/format. */
export const formatLoaders: ToolLoaders = {
  "sql-formatter": () => import("./SqlFormatter"),
  "yaml-formatter": () => import("./YamlFormatter"),
  "yaml-to-json": () => import("./YamlJsonConverter"),
  "xml-formatter": () => import("./XmlFormatter"),
  "html-formatter": () => import("./HtmlFormatter"),
  "css-formatter": () => import("./CssFormatter"),
  "javascript-formatter": () => import("./JavascriptFormatter"),
};
