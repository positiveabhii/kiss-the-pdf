/**
 * A normalised HTTP request, shared by the cURL converter (parsed from a
 * command) and the request code generator (built from a form). Every code
 * generator in request-codegen.ts reads only this shape.
 */
export type Header = { name: string; value: string };

export type MultipartPart = {
  name: string;
  /** Text value, or the file path when `file` is true. */
  value: string;
  file?: boolean;
  /** Optional part content type (curl's `;type=`). */
  contentType?: string;
};

export type RequestBody =
  | { type: "none" }
  /** Raw text body; its content type (if any) is in the headers. */
  | { type: "text"; text: string }
  /** A JSON body that parsed successfully; `text` is the original source. */
  | { type: "json"; text: string; value: unknown }
  | { type: "multipart"; parts: MultipartPart[] };

export type RequestAuth = { type: "none" } | { type: "basic"; user: string; password: string } | { type: "bearer"; token: string };

export type HttpRequest = {
  method: string;
  /** Absolute URL including the query string. */
  url: string;
  headers: Header[];
  body: RequestBody;
  auth: RequestAuth;
  followRedirects: boolean;
  insecure: boolean;
  compressed: boolean;
  /** File paths referenced with `@file` in a non-multipart body (the code reads it inline instead). */
  bodyFromFile?: string;
};

export function emptyRequest(url = ""): HttpRequest {
  return { method: "GET", url, headers: [], body: { type: "none" }, auth: { type: "none" }, followRedirects: false, insecure: false, compressed: false };
}

export function findHeader(req: HttpRequest, name: string): Header | undefined {
  const n = name.toLowerCase();
  return req.headers.find((h) => h.name.toLowerCase() === n);
}

/** Headers minus Content-Type when the body is multipart (the client must set the boundary itself). */
export function effectiveHeaders(req: HttpRequest): Header[] {
  if (req.body.type !== "multipart") return req.headers;
  return req.headers.filter((h) => h.name.toLowerCase() !== "content-type");
}

/** Standard base64 of a UTF-8 string (works in browsers and Node). */
export function base64Utf8(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin);
}

/** Percent-encodes a query/form component (spaces as %20, or + with `plus`). */
export function encodeComponent(value: string, plus = false): string {
  const e = encodeURIComponent(value);
  return plus ? e.replace(/%20/g, "+") : e;
}

/** Appends `query` (already encoded, no leading "?") to a URL, before its fragment. */
export function appendQuery(url: string, query: string): string {
  if (!query) return url;
  const hashAt = url.indexOf("#");
  const base = hashAt >= 0 ? url.slice(0, hashAt) : url;
  const hash = hashAt >= 0 ? url.slice(hashAt) : "";
  const sep = base.includes("?") ? (base.endsWith("?") || base.endsWith("&") ? "" : "&") : "?";
  return base + sep + query + hash;
}
