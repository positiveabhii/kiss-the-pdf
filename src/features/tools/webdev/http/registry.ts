import type { ToolLoaders } from "../../types";

/** Tool id → lazy component import for webdev/http. */
export const httpLoaders: ToolLoaders = {
  "curl-converter": () => import("./CurlConverter"),
  "http-request-code-generator": () => import("./HttpRequestCodeGenerator"),
  "url-parser": () => import("./UrlParser"),
  "url-cleaner": () => import("./UrlCleaner"),
  "query-string-builder": () => import("./QueryStringBuilder"),
  "utm-builder": () => import("./UtmBuilder"),
  "http-status-codes": () => import("./HttpStatusCodes"),
  "mime-type-lookup": () => import("./MimeTypeLookup"),
  "http-headers-reference": () => import("./HttpHeadersReference"),
};
