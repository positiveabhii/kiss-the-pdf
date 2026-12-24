/**
 * HTTP status codes with practical guidance. "retry" is advice for clients:
 * no = fix the request first; yes = safe to retry (with backoff);
 * after = retry later, honouring Retry-After when present; idempotent = retry
 * only idempotent requests (GET, PUT, DELETE…); n/a = not an error.
 * "cacheable" marks codes that are heuristically cacheable by default
 * (RFC 9110 §15.1; 451 per RFC 7725). Unofficial codes name the vendor in `vendor`.
 */
import { msg } from "@/i18n/msg";
export type Retry = "no" | "yes" | "after" | "idempotent" | "n/a";

export type StatusCode = {
  code: number;
  name: string;
  meaning: string;
  use: string;
  retry: Retry;
  cacheable?: boolean;
  spec: string;
  vendor?: string;
};

export const RETRY_LABEL: Record<Retry, string> = {
  no: msg("Don't retry unchanged"),
  yes: msg("Retry with backoff"),
  after: msg("Retry later (honour Retry-After)"),
  idempotent: msg("Retry idempotent requests only"),
  "n/a": msg("Not an error"),
};

export const STATUS_CODES: StatusCode[] = [
  { code: 100, name: "Continue", meaning: "The server received the request headers and the client should send the body.", use: "Sent automatically when a client sends Expect: 100-continue before a large upload; you rarely return it yourself.", retry: "n/a", spec: "RFC 9110 §15.2.1" },
  { code: 101, name: "Switching Protocols", meaning: "The server agrees to switch protocols as asked in the Upgrade header.", use: "Return it when accepting a WebSocket handshake (Upgrade: websocket).", retry: "n/a", spec: "RFC 9110 §15.2.2" },
  { code: 102, name: "Processing", meaning: "WebDAV interim response: the request is still being processed.", use: "Deprecated. Prefer 202 Accepted with a status URL for long operations.", retry: "n/a", spec: "RFC 2518" },
  { code: 103, name: "Early Hints", meaning: "Interim response carrying Link headers so the browser can preload resources while the final response is prepared.", use: "Send Link: </style.css>; rel=preload before a slow server-rendered page.", retry: "n/a", spec: "RFC 8297" },

  { code: 200, name: "OK", meaning: "The request succeeded. The body depends on the method.", use: "Default success for GET, and for POST/PUT/PATCH when you return a body.", retry: "n/a", cacheable: true, spec: "RFC 9110 §15.3.1" },
  { code: 201, name: "Created", meaning: "The request created a new resource.", use: "Return after POST (or PUT) creates something; include a Location header pointing to it.", retry: "n/a", spec: "RFC 9110 §15.3.2" },
  { code: 202, name: "Accepted", meaning: "The request was accepted but processing has not finished.", use: "For queued or asynchronous work; return a URL the client can poll for the result.", retry: "n/a", spec: "RFC 9110 §15.3.3" },
  { code: 203, name: "Non-Authoritative Information", meaning: "The body was modified by a transforming proxy.", use: "Only for proxies that change the origin's response.", retry: "n/a", cacheable: true, spec: "RFC 9110 §15.3.4" },
  { code: 204, name: "No Content", meaning: "Success with no body.", use: "DELETE, PUT or PATCH that returns nothing, or a form save that should keep the user on the page.", retry: "n/a", cacheable: true, spec: "RFC 9110 §15.3.5" },
  { code: 205, name: "Reset Content", meaning: "Success; the client should reset the document view (for example clear a form).", use: "Rarely used.", retry: "n/a", spec: "RFC 9110 §15.3.6" },
  { code: 206, name: "Partial Content", meaning: "Only the byte range(s) requested with a Range header are returned.", use: "Resumable downloads and video seeking; include Content-Range.", retry: "n/a", cacheable: true, spec: "RFC 9110 §15.3.7" },
  { code: 207, name: "Multi-Status", meaning: "WebDAV: the body contains separate status codes for several sub-requests.", use: "Batch operations where each item can succeed or fail independently.", retry: "n/a", spec: "RFC 4918" },
  { code: 208, name: "Already Reported", meaning: "WebDAV: members of a binding were already listed earlier in this response.", use: "Only inside a 207 Multi-Status body.", retry: "n/a", spec: "RFC 5842" },
  { code: 226, name: "IM Used", meaning: "The response is the result of instance manipulations (delta encoding) applied to the resource.", use: "Delta-encoded responses; almost never seen in practice.", retry: "n/a", spec: "RFC 3229" },

  { code: 300, name: "Multiple Choices", meaning: "Several representations are available and the client should choose.", use: "Rare; content negotiation usually picks one automatically.", retry: "n/a", cacheable: true, spec: "RFC 9110 §15.4.1" },
  { code: 301, name: "Moved Permanently", meaning: "The resource has a new permanent URL, given in Location.", use: "Permanent page moves (http to https, old slugs). Clients may change POST to GET when following.", retry: "n/a", cacheable: true, spec: "RFC 9110 §15.4.2" },
  { code: 302, name: "Found", meaning: "Temporary redirect to the URL in Location.", use: "Temporary redirects. Clients may change POST to GET; use 307 if the method must stay.", retry: "n/a", spec: "RFC 9110 §15.4.3" },
  { code: 303, name: "See Other", meaning: "Fetch the result from another URL with GET.", use: "After a form POST, redirect to a result page (Post/Redirect/Get) so refreshing doesn't resubmit.", retry: "n/a", spec: "RFC 9110 §15.4.4" },
  { code: 304, name: "Not Modified", meaning: "The cached copy is still valid; no body is sent.", use: "Return when If-None-Match or If-Modified-Since matches the current ETag or date.", retry: "n/a", spec: "RFC 9110 §15.4.5" },
  { code: 305, name: "Use Proxy", meaning: "Deprecated: the resource must be accessed through a proxy.", use: "Don't use; browsers ignore it for security reasons.", retry: "n/a", spec: "RFC 9110 §15.4.6" },
  { code: 307, name: "Temporary Redirect", meaning: "Temporary redirect; the method and body must not change.", use: "Temporary redirect of POST/PUT requests, and HSTS internal redirects in browsers.", retry: "n/a", spec: "RFC 9110 §15.4.8" },
  { code: 308, name: "Permanent Redirect", meaning: "Permanent redirect; the method and body must not change.", use: "Permanent moves of API endpoints that receive POST, PUT or PATCH.", retry: "n/a", cacheable: true, spec: "RFC 9110 §15.4.9" },

  { code: 400, name: "Bad Request", meaning: "The server can't process the request because it is malformed.", use: "Unparseable JSON, a missing required header, invalid syntax. Explain what is wrong in the body.", retry: "no", spec: "RFC 9110 §15.5.1" },
  { code: 401, name: "Unauthorized", meaning: "Authentication is missing or invalid.", use: "No token, an expired token or bad credentials. Must include a WWW-Authenticate header.", retry: "no", spec: "RFC 9110 §15.5.2" },
  { code: 402, name: "Payment Required", meaning: "Reserved for future use; some APIs use it for billing problems.", use: "Quota exhausted on a paid plan or a failed card, by convention only.", retry: "no", spec: "RFC 9110 §15.5.3" },
  { code: 403, name: "Forbidden", meaning: "The server understood who you are but refuses the action.", use: "Authenticated but not allowed (wrong role, blocked IP). Re-authenticating won't help.", retry: "no", spec: "RFC 9110 §15.5.4" },
  { code: 404, name: "Not Found", meaning: "No resource exists at this URL (or the server won't say it exists).", use: "Unknown IDs and routes. Also used instead of 403 to hide that a private resource exists.", retry: "no", cacheable: true, spec: "RFC 9110 §15.5.5" },
  { code: 405, name: "Method Not Allowed", meaning: "The URL exists but doesn't support this method.", use: "POST to a read-only endpoint. Must include an Allow header listing valid methods.", retry: "no", cacheable: true, spec: "RFC 9110 §15.5.6" },
  { code: 406, name: "Not Acceptable", meaning: "No representation matches the Accept headers.", use: "The client demands a format you can't produce, such as Accept: application/xml on a JSON-only API.", retry: "no", spec: "RFC 9110 §15.5.7" },
  { code: 407, name: "Proxy Authentication Required", meaning: "Like 401, but the proxy needs credentials.", use: "Returned by proxies with a Proxy-Authenticate header.", retry: "no", spec: "RFC 9110 §15.5.8" },
  { code: 408, name: "Request Timeout", meaning: "The server timed out waiting for the client to finish sending the request.", use: "Slow or stalled uploads. Servers usually close the connection afterwards.", retry: "yes", spec: "RFC 9110 §15.5.9" },
  { code: 409, name: "Conflict", meaning: "The request conflicts with the current state of the resource.", use: "Duplicate unique keys, editing a stale version, or a state transition that isn't allowed.", retry: "no", spec: "RFC 9110 §15.5.10" },
  { code: 410, name: "Gone", meaning: "The resource existed but was removed permanently.", use: "Deleted content you want search engines to drop faster than with 404.", retry: "no", cacheable: true, spec: "RFC 9110 §15.5.11" },
  { code: 411, name: "Length Required", meaning: "The server requires a Content-Length header.", use: "Uploads without a declared length when chunked transfer isn't accepted.", retry: "no", spec: "RFC 9110 §15.5.12" },
  { code: 412, name: "Precondition Failed", meaning: "A condition in If-Match or If-Unmodified-Since was false.", use: "Optimistic locking: the client's ETag no longer matches, someone else changed the resource.", retry: "no", spec: "RFC 9110 §15.5.13" },
  { code: 413, name: "Content Too Large", meaning: "The request body is larger than the server allows.", use: "Uploads over your size limit. Add Retry-After only if the limit is temporary.", retry: "no", spec: "RFC 9110 §15.5.14" },
  { code: 414, name: "URI Too Long", meaning: "The URL is longer than the server will handle.", use: "Very long query strings; move the data to a POST body.", retry: "no", cacheable: true, spec: "RFC 9110 §15.5.15" },
  { code: 415, name: "Unsupported Media Type", meaning: "The body's Content-Type isn't supported.", use: "Sending form data to a JSON-only endpoint, or a missing Content-Type.", retry: "no", spec: "RFC 9110 §15.5.16" },
  { code: 416, name: "Range Not Satisfiable", meaning: "The requested byte range is outside the resource.", use: "Range starts past the end of the file; include Content-Range: bytes */length.", retry: "no", spec: "RFC 9110 §15.5.17" },
  { code: 417, name: "Expectation Failed", meaning: "The server can't meet the Expect header.", use: "Rejecting Expect: 100-continue.", retry: "no", spec: "RFC 9110 §15.5.18" },
  { code: 418, name: "I'm a teapot", meaning: "An April Fools' joke from the Hyper Text Coffee Pot Control Protocol, reserved so it is never reused.", use: "Some services use it to refuse bots; don't use it in real APIs.", retry: "no", spec: "RFC 2324, RFC 9110 §15.5.19" },
  { code: 421, name: "Misdirected Request", meaning: "The request reached a server that can't answer for this host.", use: "HTTP/2 connection reuse across hosts sharing a certificate; the client should retry on a new connection.", retry: "yes", spec: "RFC 9110 §15.5.20" },
  { code: 422, name: "Unprocessable Content", meaning: "The request is well-formed but fails semantic validation.", use: "Validation errors: a field has the wrong format or a value is out of range. Return the field errors.", retry: "no", spec: "RFC 9110 §15.5.21" },
  { code: 423, name: "Locked", meaning: "WebDAV: the resource is locked.", use: "Edits to a file someone else has locked.", retry: "after", spec: "RFC 4918" },
  { code: 424, name: "Failed Dependency", meaning: "WebDAV: the action failed because another one it depended on failed.", use: "Inside batch operations.", retry: "no", spec: "RFC 4918" },
  { code: 425, name: "Too Early", meaning: "The server won't process a request sent in TLS 1.3 early data because it might be replayed.", use: "Non-idempotent requests received as 0-RTT data; the client retries after the handshake.", retry: "yes", spec: "RFC 8470" },
  { code: 426, name: "Upgrade Required", meaning: "The client must switch to another protocol, given in Upgrade.", use: "Endpoints that only accept WebSockets or a newer protocol version.", retry: "no", spec: "RFC 9110 §15.5.22" },
  { code: 428, name: "Precondition Required", meaning: "The server requires a conditional request.", use: "Force clients to send If-Match so they can't overwrite others' changes (lost-update protection).", retry: "no", spec: "RFC 6585" },
  { code: 429, name: "Too Many Requests", meaning: "The client sent too many requests in a given time (rate limiting).", use: "Rate limits and quotas. Include Retry-After and, ideally, RateLimit headers.", retry: "after", spec: "RFC 6585" },
  { code: 431, name: "Request Header Fields Too Large", meaning: "A header, or all headers together, are too large.", use: "Oversized cookies are the usual cause; clear them or reduce their size.", retry: "no", spec: "RFC 6585" },
  { code: 451, name: "Unavailable For Legal Reasons", meaning: "Access is blocked for legal reasons such as a court order or sanctions.", use: "Geo-blocked or legally removed content; the body should say why and who demanded it.", retry: "no", cacheable: true, spec: "RFC 7725" },

  { code: 500, name: "Internal Server Error", meaning: "An unexpected error on the server.", use: "Unhandled exceptions. Log the details, don't leak stack traces to clients.", retry: "idempotent", spec: "RFC 9110 §15.6.1" },
  { code: 501, name: "Not Implemented", meaning: "The server doesn't support the method at all.", use: "Unknown HTTP methods server-wide (use 405 for a method one URL doesn't allow).", retry: "no", cacheable: true, spec: "RFC 9110 §15.6.2" },
  { code: 502, name: "Bad Gateway", meaning: "A gateway or proxy got an invalid response from the upstream server.", use: "Returned by load balancers and CDNs when the app crashed, refused the connection or sent garbage.", retry: "yes", spec: "RFC 9110 §15.6.3" },
  { code: 503, name: "Service Unavailable", meaning: "The server is temporarily unable to handle the request.", use: "Maintenance or overload. Include Retry-After; search engines keep the page indexed.", retry: "after", spec: "RFC 9110 §15.6.4" },
  { code: 504, name: "Gateway Timeout", meaning: "A gateway or proxy didn't get an upstream response in time.", use: "Slow upstream queries or a stalled app behind a proxy.", retry: "yes", spec: "RFC 9110 §15.6.5" },
  { code: 505, name: "HTTP Version Not Supported", meaning: "The HTTP version in the request isn't supported.", use: "Very rare.", retry: "no", spec: "RFC 9110 §15.6.6" },
  { code: 506, name: "Variant Also Negotiates", meaning: "Content negotiation is misconfigured and loops.", use: "Server configuration bug; rare.", retry: "no", spec: "RFC 2295" },
  { code: 507, name: "Insufficient Storage", meaning: "WebDAV: the server can't store what is needed to complete the request.", use: "Disk or quota full on the server side.", retry: "after", spec: "RFC 4918" },
  { code: 508, name: "Loop Detected", meaning: "WebDAV: an infinite loop was found while processing the request.", use: "Recursive bindings with Depth: infinity.", retry: "no", spec: "RFC 5842" },
  { code: 510, name: "Not Extended", meaning: "Further extensions to the request are required (obsolete).", use: "Historic; don't use.", retry: "no", spec: "RFC 2774" },
  { code: 511, name: "Network Authentication Required", meaning: "The client must log in to the network (captive portal).", use: "Hotel and airport Wi-Fi portals intercepting requests.", retry: "no", spec: "RFC 6585" },

  { code: 499, name: "Client Closed Request", meaning: "The client closed the connection before the server answered.", use: "Logged by nginx when users or clients give up on slow responses; never sent to a client.", retry: "idempotent", spec: "nginx", vendor: "nginx" },
  { code: 444, name: "No Response", meaning: "nginx closed the connection without sending anything.", use: "Configured to drop unwanted or malicious requests; appears only in logs.", retry: "no", spec: "nginx", vendor: "nginx" },
  { code: 494, name: "Request Header Too Large", meaning: "nginx's own code for oversized request headers.", use: "Logged when headers exceed large_client_header_buffers; clients see 400.", retry: "no", spec: "nginx", vendor: "nginx" },
  { code: 520, name: "Web Server Returned an Unknown Error", meaning: "The origin returned an empty, unknown or unexpected response to Cloudflare.", use: "Origin crashed or reset the connection; check origin error logs.", retry: "yes", spec: "Cloudflare", vendor: "Cloudflare" },
  { code: 521, name: "Web Server Is Down", meaning: "The origin refused Cloudflare's connection.", use: "The web server is stopped or a firewall blocks Cloudflare's IP ranges.", retry: "after", spec: "Cloudflare", vendor: "Cloudflare" },
  { code: 522, name: "Connection Timed Out", meaning: "Cloudflare couldn't complete a TCP connection to the origin.", use: "Origin overloaded, offline or dropping packets.", retry: "yes", spec: "Cloudflare", vendor: "Cloudflare" },
  { code: 523, name: "Origin Is Unreachable", meaning: "Cloudflare can't route to the origin.", use: "Wrong DNS record or a network problem at the host.", retry: "after", spec: "Cloudflare", vendor: "Cloudflare" },
  { code: 524, name: "A Timeout Occurred", meaning: "Cloudflare connected but the origin took more than 100 seconds to respond.", use: "Long-running requests; move them to background jobs and poll.", retry: "idempotent", spec: "Cloudflare", vendor: "Cloudflare" },
  { code: 525, name: "SSL Handshake Failed", meaning: "The TLS handshake between Cloudflare and the origin failed.", use: "Origin certificate or cipher mismatch in Full SSL mode.", retry: "no", spec: "Cloudflare", vendor: "Cloudflare" },
  { code: 526, name: "Invalid SSL Certificate", meaning: "Cloudflare couldn't validate the origin's certificate.", use: "Expired or self-signed origin certificate in Full (strict) mode.", retry: "no", spec: "Cloudflare", vendor: "Cloudflare" },
];

export type StatusClass = "1" | "2" | "3" | "4" | "5" | "x";

export const CLASS_LABEL: Record<StatusClass, string> = {
  "1": msg("1xx Informational"),
  "2": msg("2xx Success"),
  "3": msg("3xx Redirection"),
  "4": msg("4xx Client error"),
  "5": msg("5xx Server error"),
  x: msg("Unofficial"),
};

export function classOf(c: StatusCode): StatusClass {
  return c.vendor ? "x" : (String(c.code)[0] as StatusClass);
}

/** Matches by exact code, class ("4xx"), or words in name, meaning and usage. */
export function searchStatus(query: string, cls: StatusClass | "all" = "all"): StatusCode[] {
  const q = query.trim().toLowerCase();
  const list = STATUS_CODES.filter((c) => cls === "all" || classOf(c) === cls).sort((a, b) => a.code - b.code);
  if (!q) return list;
  if (/^\d{3}$/.test(q)) return list.filter((c) => String(c.code) === q);
  const m = /^([1-5])xx$/.exec(q);
  if (m) return list.filter((c) => String(c.code)[0] === m[1] && !c.vendor);
  if (/^\d{1,2}$/.test(q)) return list.filter((c) => String(c.code).startsWith(q));
  const terms = q.split(/\s+/);
  return list.filter((c) => {
    const hay = `${c.code} ${c.name} ${c.meaning} ${c.use} ${c.vendor ?? ""}`.toLowerCase();
    return terms.every((t) => hay.includes(t));
  });
}
