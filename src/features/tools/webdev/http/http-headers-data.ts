/** HTTP headers reference data: direction, group, plain description, example and notes. */
export type HeaderKind = "request" | "response" | "both";
export type HeaderGroup =
  | "Caching"
  | "Conditional"
  | "CORS"
  | "Security"
  | "Cookies"
  | "Authentication"
  | "Content"
  | "Negotiation"
  | "Range"
  | "Client hints"
  | "Fetch metadata"
  | "Connection"
  | "Redirects"
  | "Proxies"
  | "Request context"
  | "Rate limiting";

export type HeaderInfo = { name: string; kind: HeaderKind; group: HeaderGroup; description: string; example: string; notes?: string; deprecated?: boolean };

export const HEADERS: HeaderInfo[] = [
  // Caching
  { name: "Cache-Control", kind: "both", group: "Caching", description: "Caching rules: who may store the response, for how long, and when to revalidate.", example: "Cache-Control: public, max-age=31536000, immutable", notes: "no-cache = store but revalidate every time; no-store = never store. Use immutable only for fingerprinted file names." },
  { name: "Expires", kind: "response", group: "Caching", description: "Absolute date after which the response is stale.", example: "Expires: Wed, 21 Oct 2026 07:28:00 GMT", notes: "Ignored when Cache-Control max-age is present." },
  { name: "Age", kind: "response", group: "Caching", description: "Seconds the response has been in a shared cache.", example: "Age: 3600" },
  { name: "ETag", kind: "response", group: "Caching", description: "An identifier for this version of the resource, used for revalidation and optimistic locking.", example: 'ETag: "33a64df551425fcc55e4d42a148795d9f25f89d4"', notes: 'Weak validators start with W/ (W/"abc") and only promise semantic equivalence.' },
  { name: "Last-Modified", kind: "response", group: "Caching", description: "When the resource last changed.", example: "Last-Modified: Tue, 01 Dec 2026 10:00:00 GMT" },
  { name: "Vary", kind: "response", group: "Caching", description: "Request headers that change the response, so caches keep separate copies.", example: "Vary: Accept-Encoding, Accept-Language", notes: "Always add Vary: Origin when Access-Control-Allow-Origin depends on the request. Avoid Vary: User-Agent: it fragments caches." },
  { name: "Clear-Site-Data", kind: "response", group: "Caching", description: "Tells the browser to wipe cookies, storage and/or cache for this origin.", example: 'Clear-Site-Data: "cache", "cookies", "storage"', notes: "Useful on logout." },
  { name: "Pragma", kind: "request", group: "Caching", description: "HTTP/1.0 cache directive.", example: "Pragma: no-cache", notes: "Deprecated; use Cache-Control.", deprecated: true },
  { name: "Surrogate-Control", kind: "response", group: "Caching", description: "Caching rules for CDNs only, stripped before the browser.", example: "Surrogate-Control: max-age=86400", notes: "Supported by Fastly and others; Cloudflare uses CDN-Cache-Control." },
  { name: "CDN-Cache-Control", kind: "response", group: "Caching", description: "Cache-Control for CDNs, letting you cache longer at the edge than in browsers.", example: "CDN-Cache-Control: max-age=600", notes: "RFC 9213 (Targeted Cache-Control)." },

  // Conditional
  { name: "If-None-Match", kind: "request", group: "Conditional", description: "Send the body only if the ETag differs; otherwise 304.", example: 'If-None-Match: "33a64df5"' },
  { name: "If-Match", kind: "request", group: "Conditional", description: "Proceed only if the ETag matches, else 412. Prevents lost updates.", example: 'If-Match: "33a64df5"' },
  { name: "If-Modified-Since", kind: "request", group: "Conditional", description: "Send the body only if changed after this date; otherwise 304.", example: "If-Modified-Since: Tue, 01 Dec 2026 10:00:00 GMT" },
  { name: "If-Unmodified-Since", kind: "request", group: "Conditional", description: "Proceed only if not changed since this date, else 412.", example: "If-Unmodified-Since: Tue, 01 Dec 2026 10:00:00 GMT" },
  { name: "If-Range", kind: "request", group: "Conditional", description: "Return the requested range only if the resource is unchanged; otherwise the whole thing.", example: 'If-Range: "33a64df5"' },

  // CORS
  { name: "Origin", kind: "request", group: "CORS", description: "The scheme, host and port that started the request. Sent on cross-origin and POST requests.", example: "Origin: https://app.example.com" },
  { name: "Access-Control-Allow-Origin", kind: "response", group: "CORS", description: "Which origin may read the response in a browser.", example: "Access-Control-Allow-Origin: https://app.example.com", notes: "Either * or a single origin; * is not allowed with credentials. Echoing an allowed origin needs Vary: Origin." },
  { name: "Access-Control-Allow-Credentials", kind: "response", group: "CORS", description: "Allows the browser to expose the response when cookies or auth were sent.", example: "Access-Control-Allow-Credentials: true" },
  { name: "Access-Control-Allow-Methods", kind: "response", group: "CORS", description: "Methods allowed in the actual request (preflight answer).", example: "Access-Control-Allow-Methods: GET, POST, PUT, DELETE" },
  { name: "Access-Control-Allow-Headers", kind: "response", group: "CORS", description: "Request headers allowed in the actual request (preflight answer).", example: "Access-Control-Allow-Headers: Content-Type, Authorization" },
  { name: "Access-Control-Expose-Headers", kind: "response", group: "CORS", description: "Response headers that scripts may read beyond the safe defaults.", example: "Access-Control-Expose-Headers: X-Request-Id, Content-Disposition" },
  { name: "Access-Control-Max-Age", kind: "response", group: "CORS", description: "Seconds the browser may cache the preflight result.", example: "Access-Control-Max-Age: 7200", notes: "Chromium caps it at 2 hours, Firefox at 24 hours." },
  { name: "Access-Control-Request-Method", kind: "request", group: "CORS", description: "Sent in an OPTIONS preflight: the method the real request will use.", example: "Access-Control-Request-Method: PUT" },
  { name: "Access-Control-Request-Headers", kind: "request", group: "CORS", description: "Sent in an OPTIONS preflight: the non-simple headers the real request will send.", example: "Access-Control-Request-Headers: content-type, authorization" },
  { name: "Timing-Allow-Origin", kind: "response", group: "CORS", description: "Lets other origins read detailed Resource Timing data.", example: "Timing-Allow-Origin: *" },

  // Security
  { name: "Content-Security-Policy", kind: "response", group: "Security", description: "Restricts where scripts, styles, images and frames may load from. The main defence against XSS and clickjacking.", example: "Content-Security-Policy: default-src 'self'; script-src 'self' 'nonce-r4nd0m'; frame-ancestors 'none'; base-uri 'self'", notes: "Start with Content-Security-Policy-Report-Only to find breakage before enforcing." },
  { name: "Content-Security-Policy-Report-Only", kind: "response", group: "Security", description: "Same as CSP but only reports violations without blocking.", example: "Content-Security-Policy-Report-Only: default-src 'self'; report-to csp" },
  { name: "Strict-Transport-Security", kind: "response", group: "Security", description: "HSTS: forces HTTPS for this host for max-age seconds.", example: "Strict-Transport-Security: max-age=63072000; includeSubDomains; preload", notes: "Only honoured over HTTPS. preload is hard to undo; be sure every subdomain supports HTTPS." },
  { name: "X-Content-Type-Options", kind: "response", group: "Security", description: "Stops browsers from guessing (sniffing) the content type.", example: "X-Content-Type-Options: nosniff", notes: "The only valid value is nosniff. Send it everywhere." },
  { name: "X-Frame-Options", kind: "response", group: "Security", description: "Blocks or restricts framing of the page (clickjacking).", example: "X-Frame-Options: DENY", notes: "Superseded by CSP frame-ancestors; harmless to keep for old browsers." },
  { name: "Referrer-Policy", kind: "response", group: "Security", description: "How much of the current URL is sent in Referer on outgoing requests.", example: "Referrer-Policy: strict-origin-when-cross-origin", notes: "strict-origin-when-cross-origin is the browser default; no-referrer is the most private." },
  { name: "Permissions-Policy", kind: "response", group: "Security", description: "Turns browser features (camera, geolocation, payment…) on or off for the page and its frames.", example: "Permissions-Policy: camera=(), microphone=(), geolocation=(self), interest-cohort=()" },
  { name: "Cross-Origin-Opener-Policy", kind: "response", group: "Security", description: "COOP: isolates the page's browsing context group from cross-origin popups.", example: "Cross-Origin-Opener-Policy: same-origin", notes: "Together with COEP enables cross-origin isolation (SharedArrayBuffer, precise timers)." },
  { name: "Cross-Origin-Embedder-Policy", kind: "response", group: "Security", description: "COEP: only load cross-origin resources that opt in with CORP or CORS.", example: "Cross-Origin-Embedder-Policy: require-corp", notes: "credentialless is a softer alternative to require-corp." },
  { name: "Cross-Origin-Resource-Policy", kind: "response", group: "Security", description: "CORP: who may embed this resource (same-origin, same-site or cross-origin).", example: "Cross-Origin-Resource-Policy: same-site" },
  { name: "X-XSS-Protection", kind: "response", group: "Security", description: "Old browser XSS filter switch.", example: "X-XSS-Protection: 0", notes: "Deprecated and removed from modern browsers; set 0 or omit, and use CSP.", deprecated: true },
  { name: "Expect-CT", kind: "response", group: "Security", description: "Certificate Transparency enforcement.", example: "Expect-CT: max-age=86400, enforce", notes: "Obsolete: all public certificates must be logged anyway. Don't send it.", deprecated: true },
  { name: "X-Permitted-Cross-Domain-Policies", kind: "response", group: "Security", description: "Policy for Adobe Flash/PDF cross-domain requests.", example: "X-Permitted-Cross-Domain-Policies: none" },
  { name: "Origin-Agent-Cluster", kind: "response", group: "Security", description: "Asks the browser to isolate the origin in its own agent cluster.", example: "Origin-Agent-Cluster: ?1" },
  { name: "Reporting-Endpoints", kind: "response", group: "Security", description: "Named URLs where the browser sends CSP, COOP and other reports.", example: 'Reporting-Endpoints: csp="https://example.com/reports"' },

  // Cookies
  { name: "Set-Cookie", kind: "response", group: "Cookies", description: "Stores a cookie in the browser.", example: "Set-Cookie: session=abc123; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=3600", notes: "Use Secure and HttpOnly for session cookies. SameSite=None requires Secure. Each cookie needs its own Set-Cookie line." },
  { name: "Cookie", kind: "request", group: "Cookies", description: "Cookies the browser sends back to the server.", example: "Cookie: session=abc123; theme=dark" },

  // Authentication
  { name: "Authorization", kind: "request", group: "Authentication", description: "Credentials for the server: Basic, Bearer tokens, Digest and others.", example: "Authorization: Bearer eyJhbGciOiJIUzI1NiJ9...", notes: "Basic is base64 of user:password, not encryption: only send over HTTPS." },
  { name: "WWW-Authenticate", kind: "response", group: "Authentication", description: "Sent with 401: the auth scheme(s) the server accepts.", example: 'WWW-Authenticate: Bearer realm="api", error="invalid_token"' },
  { name: "Proxy-Authorization", kind: "request", group: "Authentication", description: "Credentials for a proxy.", example: "Proxy-Authorization: Basic YWxhZGRpbjpvcGVuc2VzYW1l" },
  { name: "Proxy-Authenticate", kind: "response", group: "Authentication", description: "Sent with 407: how to authenticate to the proxy.", example: 'Proxy-Authenticate: Basic realm="corp-proxy"' },

  // Content
  { name: "Content-Type", kind: "both", group: "Content", description: "Media type of the body, with an optional charset or boundary.", example: "Content-Type: application/json; charset=utf-8", notes: "Don't set multipart/form-data by hand: the boundary must match the body." },
  { name: "Content-Length", kind: "both", group: "Content", description: "Size of the body in bytes.", example: "Content-Length: 348" },
  { name: "Content-Encoding", kind: "both", group: "Content", description: "Compression applied to the body.", example: "Content-Encoding: br", notes: "Values: gzip, br (Brotli), zstd, deflate." },
  { name: "Content-Disposition", kind: "response", group: "Content", description: "Show inline or download as a file, with a suggested name.", example: "Content-Disposition: attachment; filename=\"report.pdf\"; filename*=UTF-8''r%C3%A9sum%C3%A9.pdf", notes: "Use filename* for non-ASCII names." },
  { name: "Content-Language", kind: "response", group: "Content", description: "Language(s) of the content for its intended audience.", example: "Content-Language: en-GB" },
  { name: "Content-Location", kind: "response", group: "Content", description: "Direct URL of the returned representation.", example: "Content-Location: /docs/guide.en.html" },
  { name: "Transfer-Encoding", kind: "both", group: "Content", description: "HTTP/1.1 hop-by-hop encoding, usually chunked streaming.", example: "Transfer-Encoding: chunked", notes: "Not used in HTTP/2 and HTTP/3." },
  { name: "Content-Digest", kind: "both", group: "Content", description: "Checksum of the body so the receiver can verify integrity.", example: "Content-Digest: sha-256=:X48E9qOokqqrvdts8nOJRJN3OWDUoyWxBf7kbu9DBPE=:", notes: "RFC 9530; replaces Digest." },

  // Negotiation
  { name: "Accept", kind: "request", group: "Negotiation", description: "Media types the client can handle, with preferences.", example: "Accept: application/json, text/plain;q=0.8, */*;q=0.1" },
  { name: "Accept-Encoding", kind: "request", group: "Negotiation", description: "Compression formats the client supports.", example: "Accept-Encoding: gzip, deflate, br, zstd" },
  { name: "Accept-Language", kind: "request", group: "Negotiation", description: "Preferred languages, in order.", example: "Accept-Language: en-IN, en;q=0.9, hi;q=0.8" },
  { name: "Accept-Ranges", kind: "response", group: "Range", description: "Says the server supports byte-range requests.", example: "Accept-Ranges: bytes" },
  { name: "Accept-Patch", kind: "response", group: "Negotiation", description: "Patch document formats the server accepts for PATCH.", example: "Accept-Patch: application/merge-patch+json, application/json-patch+json" },

  // Range
  { name: "Range", kind: "request", group: "Range", description: "Asks for part of the resource.", example: "Range: bytes=0-1023", notes: "bytes=-500 means the last 500 bytes." },
  { name: "Content-Range", kind: "response", group: "Range", description: "Which part of the resource the body contains.", example: "Content-Range: bytes 0-1023/146515" },

  // Client hints
  { name: "Accept-CH", kind: "response", group: "Client hints", description: "Asks the browser to send the listed client hints on later requests.", example: "Accept-CH: Sec-CH-UA-Platform-Version, Sec-CH-UA-Model, DPR, Viewport-Width" },
  { name: "Sec-CH-UA", kind: "request", group: "Client hints", description: "Browser brand and major version, as a structured list.", example: 'Sec-CH-UA: "Chromium";v="131", "Google Chrome";v="131", "Not_A Brand";v="24"' },
  { name: "Sec-CH-UA-Mobile", kind: "request", group: "Client hints", description: "Whether the browser is on a mobile device.", example: "Sec-CH-UA-Mobile: ?0" },
  { name: "Sec-CH-UA-Platform", kind: "request", group: "Client hints", description: "Operating system name.", example: 'Sec-CH-UA-Platform: "macOS"' },
  { name: "Sec-CH-Prefers-Color-Scheme", kind: "request", group: "Client hints", description: "The user's light or dark preference.", example: 'Sec-CH-Prefers-Color-Scheme: "dark"' },
  { name: "Save-Data", kind: "request", group: "Client hints", description: "The user asked for reduced data usage.", example: "Save-Data: on" },
  { name: "Critical-CH", kind: "response", group: "Client hints", description: "Hints the page needs on the very first request; the browser retries once with them.", example: "Critical-CH: Sec-CH-Prefers-Color-Scheme" },

  // Fetch metadata
  { name: "Sec-Fetch-Site", kind: "request", group: "Fetch metadata", description: "Relationship between the requester and the target: same-origin, same-site, cross-site or none.", example: "Sec-Fetch-Site: cross-site", notes: "Reject unexpected cross-site requests server-side to block CSRF and XS-leaks." },
  { name: "Sec-Fetch-Mode", kind: "request", group: "Fetch metadata", description: "Request mode: navigate, cors, no-cors, same-origin or websocket.", example: "Sec-Fetch-Mode: navigate" },
  { name: "Sec-Fetch-Dest", kind: "request", group: "Fetch metadata", description: "Where the response will be used: document, image, script, iframe, empty…", example: "Sec-Fetch-Dest: document" },
  { name: "Sec-Fetch-User", kind: "request", group: "Fetch metadata", description: "Sent as ?1 when a navigation was triggered by the user.", example: "Sec-Fetch-User: ?1" },
  { name: "Sec-Purpose", kind: "request", group: "Fetch metadata", description: "Marks prefetch and prerender requests.", example: "Sec-Purpose: prefetch" },

  // Connection
  { name: "Connection", kind: "both", group: "Connection", description: "HTTP/1.1 connection options such as keep-alive or close.", example: "Connection: keep-alive", notes: "Forbidden in HTTP/2 and HTTP/3." },
  { name: "Keep-Alive", kind: "both", group: "Connection", description: "Idle timeout and max requests for a persistent HTTP/1.1 connection.", example: "Keep-Alive: timeout=5, max=1000" },
  { name: "Upgrade", kind: "both", group: "Connection", description: "Asks to switch protocol on the same connection, e.g. to WebSocket.", example: "Upgrade: websocket" },
  { name: "Host", kind: "request", group: "Connection", description: "Host name and port being requested. Required in HTTP/1.1.", example: "Host: api.example.com", notes: "HTTP/2 and HTTP/3 use the :authority pseudo-header." },
  { name: "Expect", kind: "request", group: "Connection", description: "Asks the server to confirm before the body is sent.", example: "Expect: 100-continue" },
  { name: "Alt-Svc", kind: "response", group: "Connection", description: "Advertises the same service on another protocol or port, such as HTTP/3.", example: 'Alt-Svc: h3=":443"; ma=86400' },
  { name: "TE", kind: "request", group: "Connection", description: "Transfer codings the client accepts; in practice only trailers.", example: "TE: trailers" },
  { name: "Trailer", kind: "both", group: "Connection", description: "Lists header fields sent after a chunked body.", example: "Trailer: Server-Timing" },

  // Redirects
  { name: "Location", kind: "response", group: "Redirects", description: "Target URL for a redirect (3xx) or the created resource (201).", example: "Location: https://example.com/new-page" },
  { name: "Refresh", kind: "response", group: "Redirects", description: "Reload or redirect after a delay (non-standard but widely supported).", example: "Refresh: 5; url=https://example.com/" },
  { name: "Link", kind: "response", group: "Redirects", description: "Typed links to related resources: preload, preconnect, canonical, pagination.", example: "Link: </app.css>; rel=preload; as=style, <https://cdn.example.com>; rel=preconnect" },

  // Proxies
  { name: "Forwarded", kind: "request", group: "Proxies", description: "Standard way for proxies to pass the original client IP, host and protocol.", example: "Forwarded: for=203.0.113.7;proto=https;host=example.com", notes: "Only trust it from your own proxies." },
  { name: "X-Forwarded-For", kind: "request", group: "Proxies", description: "De-facto list of client and proxy IPs.", example: "X-Forwarded-For: 203.0.113.7, 70.41.3.18", notes: "The left-most entry can be forged; read from the right, skipping your known proxies." },
  { name: "X-Forwarded-Proto", kind: "request", group: "Proxies", description: "Protocol the client used to reach the proxy.", example: "X-Forwarded-Proto: https" },
  { name: "X-Forwarded-Host", kind: "request", group: "Proxies", description: "Original Host header the client sent.", example: "X-Forwarded-Host: example.com" },
  { name: "Via", kind: "both", group: "Proxies", description: "Proxies the message passed through.", example: "Via: 1.1 varnish, 2 cloudfront" },
  { name: "Server", kind: "response", group: "Proxies", description: "Software that produced the response.", example: "Server: nginx", notes: "Avoid exposing exact versions." },
  { name: "Server-Timing", kind: "response", group: "Proxies", description: "Backend timing metrics shown in DevTools.", example: 'Server-Timing: db;dur=53, cache;desc="hit";dur=2' },

  // Request context
  { name: "User-Agent", kind: "request", group: "Request context", description: "Identifies the client software.", example: "User-Agent: Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36", notes: "Chromium now reduces the UA string; use client hints for details." },
  { name: "Referer", kind: "request", group: "Request context", description: "URL of the page that made the request (the misspelling is standard).", example: "Referer: https://example.com/pricing" },
  { name: "Date", kind: "response", group: "Request context", description: "When the message was generated.", example: "Date: Wed, 02 Dec 2026 10:00:00 GMT" },
  { name: "Allow", kind: "response", group: "Request context", description: "Methods the resource supports; required with 405.", example: "Allow: GET, HEAD, OPTIONS" },
  { name: "Retry-After", kind: "response", group: "Rate limiting", description: "How long to wait before retrying, in seconds or as a date. Sent with 429, 503 and 3xx.", example: "Retry-After: 120" },
  { name: "RateLimit-Policy", kind: "response", group: "Rate limiting", description: "The quota policy: limit and window.", example: 'RateLimit-Policy: "default";q=100;w=60', notes: "IETF draft; many APIs still use X-RateLimit-Limit/Remaining/Reset." },
  { name: "RateLimit", kind: "response", group: "Rate limiting", description: "Remaining quota and seconds until reset.", example: 'RateLimit: "default";r=42;t=18' },
  { name: "X-RateLimit-Remaining", kind: "response", group: "Rate limiting", description: "Common non-standard header: requests left in the window.", example: "X-RateLimit-Remaining: 42" },
  { name: "X-Request-Id", kind: "both", group: "Request context", description: "Correlation ID to trace a request across services and logs.", example: "X-Request-Id: 7f3c9a2e-1b4d-4c8e-9f0a-2d5e6b7c8d9e" },
  { name: "Idempotency-Key", kind: "request", group: "Request context", description: "Unique key so a retried POST is processed only once.", example: "Idempotency-Key: 8e03978e-40d5-43e8-bc93-6894a57f9324", notes: "Used by Stripe and many payment APIs; IETF draft." },
  { name: "DNT", kind: "request", group: "Request context", description: "Do Not Track preference.", example: "DNT: 1", notes: "Deprecated; see Sec-GPC.", deprecated: true },
  { name: "Sec-GPC", kind: "request", group: "Request context", description: "Global Privacy Control: the user opts out of sale or sharing of personal data.", example: "Sec-GPC: 1" },
  { name: "Upgrade-Insecure-Requests", kind: "request", group: "Security", description: "The browser prefers an HTTPS version of the page.", example: "Upgrade-Insecure-Requests: 1" },
  { name: "X-Robots-Tag", kind: "response", group: "Request context", description: "Search engine indexing rules for any file type, like the robots meta tag.", example: "X-Robots-Tag: noindex, nofollow" },
];

export const HEADER_GROUPS: HeaderGroup[] = [...new Set(HEADERS.map((h) => h.group))];

/** Searches name, description, notes and example; all words must match. */
export function searchHeaders(query: string, group: HeaderGroup | "all" = "all", kind: "all" | "request" | "response" = "all"): HeaderInfo[] {
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return HEADERS.filter((h) => (group === "all" || h.group === group) && (kind === "all" || h.kind === kind || h.kind === "both")).filter((h) => {
    if (!terms.length) return true;
    const hay = `${h.name} ${h.group} ${h.description} ${h.notes ?? ""} ${h.example}`.toLowerCase();
    return terms.every((t) => hay.includes(t));
  });
}
