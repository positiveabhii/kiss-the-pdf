/**
 * HTTP security headers, sent by next.config.ts and quoted on /security so
 * the page always shows the policy that is really served. Plain module (no
 * "@/" imports): next.config.ts imports it directly.
 *
 * Why the Content-Security-Policy looks the way it does:
 * - The pages are static HTML with inline bootstrapping scripts (Next.js
 *   hydration data, the theme script, JSON-LD, the analytics snippet), and a
 *   per-request nonce would make every page dynamic, so inline scripts are
 *   allowed. Scripts from other origins are not, except Google Analytics.
 * - 'wasm-unsafe-eval' lets qpdf and Tesseract compile WebAssembly; plain
 *   JavaScript eval stays blocked.
 * - connect-src allows any https origin (and localhost) because the optional
 *   AI features call the provider the user picks, including custom
 *   OpenAI-compatible endpoints and a local Ollama or LM Studio server, and
 *   OCR downloads its language data from a CDN. It also allows any wss:
 *   origin because P2P File Transfer finds the other device through public
 *   Nostr relays (WebSocket) chosen in its code. Files are never sent to any
 *   server by the tools themselves: that tool's file data goes directly
 *   between the two browsers over WebRTC (which CSP doesn't govern),
 *   end-to-end encrypted.
 * - frame-src allows YouTube's privacy-enhanced player, which the Video
 *   Player loads only after a person pastes a YouTube link and agrees. It is
 *   an iframe on YouTube's own origin; no YouTube script runs in our pages.
 * - Workers and downloads use blob: URLs.
 */

const isDev = process.env.NODE_ENV === "development";

type Directives = Record<string, string[]>;

const BASE: Directives = {
  "default-src": ["'self'"],
  "script-src": ["'self'", "'unsafe-inline'", "'wasm-unsafe-eval'", "https://www.googletagmanager.com", ...(isDev ? ["'unsafe-eval'"] : [])],
  "style-src": ["'self'", "'unsafe-inline'"],
  "img-src": ["'self'", "data:", "blob:", "https:"],
  "font-src": ["'self'", "data:"],
  "connect-src": ["'self'", "https:", "wss:", "http://localhost:*", "http://127.0.0.1:*", "data:", "blob:", ...(isDev ? ["ws:"] : [])],
  "worker-src": ["'self'", "blob:"],
  "frame-src": ["'self'", "blob:", "data:", "https://www.youtube-nocookie.com"],
  "media-src": ["'self'", "data:", "blob:"],
  "manifest-src": ["'self'"],
  "object-src": ["'none'"],
  "base-uri": ["'self'"],
  "form-action": ["'self'"],
  "frame-ancestors": ["'self'"],
};

/**
 * Pages whose preview runs code or markup the visitor writes: the HTML/CSS/JS
 * playground (and its presets) and HTML to PDF. A srcdoc preview inherits the
 * page's policy, and these tools promise that CDN scripts, stylesheets and
 * fonts load in the preview, so here scripts, styles and fonts may come from
 * any https origin. security-headers.test.ts keeps this list in sync with the
 * tool config.
 */
export const USER_CODE_PATHS = ["/html-css-js-playground", "/css-playground", "/javascript-playground", "/html-to-pdf"];

const USER_CODE: Directives = {
  ...BASE,
  "script-src": ["'self'", "'unsafe-inline'", "'unsafe-eval'", "'wasm-unsafe-eval'", "https:", "blob:", "data:"],
  "style-src": ["'self'", "'unsafe-inline'", "https:"],
  "font-src": ["'self'", "data:", "https:"],
};

const serialize = (d: Directives) =>
  Object.entries(d)
    .map(([k, v]) => `${k} ${v.join(" ")}`)
    .join("; ");

/** The policy sent with every page. */
export const CONTENT_SECURITY_POLICY = serialize(BASE);
/** The policy sent with the pages in USER_CODE_PATHS. */
export const USER_CODE_CONTENT_SECURITY_POLICY = serialize(USER_CODE);

/** The other security headers, sent with every response. */
export const SECURITY_HEADERS: { key: string; value: string }[] = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  // Camera for the QR scanner, location for the QR generator's "current location", microphone for the
  // mic test, voice recorder and audio editor (recordings stay in the page); everything else off.
  { key: "Permissions-Policy", value: "camera=(self), geolocation=(self), microphone=(self), payment=(), usb=()" },
];
