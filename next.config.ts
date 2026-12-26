import type { NextConfig } from "next";
import { readFileSync } from "node:fs";
import { PREFIXED_LOCALES } from "./src/i18n/locales";
import { CONTENT_SECURITY_POLICY, SECURITY_HEADERS, USER_CODE_CONTENT_SECURITY_POLICY, USER_CODE_PATHS } from "./src/lib/security-headers";

/**
 * The blog was removed (Dec 2026). Each post URL goes to the live page closest to
 * its topic (post slug → path, from the posts' former relatedTools), so the
 * search traffic the posts earned lands somewhere relevant instead of on the home page.
 */
const BLOG_PAGE: Record<string, string> = {
  "are-google-fonts-free-for-commercial-use": "free-fonts",
  "are-online-file-converters-safe": "are-online-pdf-tools-safe",
  "best-adobe-acrobat-alternatives": "tools",
  "best-fonts-for-a-resume": "free-fonts",
  "best-free-fonts-for-logos": "free-fonts",
  "best-free-invoice-generators": "invoice-generator",
  "best-free-pdf-editor-for-mac": "edit-pdf",
  "best-free-pdf-reader-windows-11": "pdf-reader",
  "best-ilovepdf-alternatives": "tools",
  "best-open-source-pdf-editors": "open-source",
  "best-pdf-editor-for-chromebook": "edit-pdf",
  "best-pdf-tools-for-linux": "tools",
  "best-sejda-alternatives": "tools",
  "best-smallpdf-alternatives": "tools",
  "cron-expression-examples": "cron-expression-generator",
  "emi-vs-sip-explained": "emi-calculator",
  "free-alternatives-to-gotham-font": "premium-font-alternatives",
  "free-developer-tools-that-run-in-your-browser": "tools/developer",
  "free-helvetica-alternatives": "premium-font-alternatives",
  "free-open-source-pdf-tools": "open-source",
  "free-pdf-editor-no-sign-up": "edit-pdf",
  "free-tools-for-freelancers-in-india": "tools/business",
  "free-tools-for-students": "tools/utilities",
  "how-browser-based-pdf-tools-work": "check-if-pdf-tool-uploads-files",
  "how-many-pages-is-1000-words": "word-counter",
  "how-to-calculate-emi": "emi-calculator",
  "how-to-calculate-freelance-hourly-rate": "freelance-rate-calculator",
  "how-to-calculate-gpa": "gpa-calculator",
  "how-to-calculate-gst-from-total-amount": "gst-calculator",
  "how-to-calculate-percentage": "percentage-calculator",
  "how-to-calculate-working-days-between-dates": "working-days-calculator",
  "how-to-check-color-contrast-for-accessibility": "color-contrast-checker",
  "how-to-combine-pdfs-on-mac-and-windows": "merge-pdf",
  "how-to-compress-pdf-for-email": "compress-pdf",
  "how-to-compress-pdf-to-100kb-for-online-forms": "compress-pdf",
  "how-to-convert-cgpa-to-percentage": "cgpa-to-percentage-calculator",
  "how-to-convert-csv-to-json": "csv-to-json",
  "how-to-convert-curl-to-fetch-and-python": "curl-converter",
  "how-to-create-a-strong-password": "password-generator",
  "how-to-create-a-upi-qr-code": "qr-code-generator",
  "how-to-edit-a-pdf-for-free-without-acrobat": "edit-pdf",
  "how-to-encrypt-a-file-before-sending": "encrypt-file",
  "how-to-fill-out-a-pdf-form-without-acrobat": "fill-pdf-forms",
  "how-to-format-json-safely": "json-formatter",
  "how-to-generate-an-ssh-key": "key-pair-generator",
  "how-to-make-a-favicon": "favicon-generator",
  "how-to-make-a-gst-invoice-for-free": "invoice-generator",
  "how-to-make-a-pdf-fillable": "add-text-field",
  "how-to-make-a-quotation-for-clients": "quotation-generator",
  "how-to-make-a-wifi-qr-code": "qr-code-generator",
  "how-to-make-an-ats-friendly-resume-pdf": "edit-pdf-metadata",
  "how-to-make-fancy-text-for-instagram": "fancy-text-generator",
  "how-to-pair-fonts": "font-pairing",
  "how-to-prepare-pdfs-for-chatgpt-and-ai-tools": "extract-pdf-pages",
  "how-to-redact-a-screenshot": "image-redact",
  "how-to-remove-duplicate-rows-from-csv": "csv-cleaner",
  "how-to-remove-location-from-photos": "exif-remover",
  "how-to-remove-sensitive-information-from-pdf": "whiteout-pdf",
  "how-to-scan-documents-to-pdf-with-your-phone": "images-to-pdf",
  "how-to-schedule-meetings-across-time-zones": "time-zone-converter",
  "how-to-share-files-privately": "encrypt-file",
  "how-to-sign-a-pdf-on-iphone-android-pc": "draw-signature",
  "how-to-verify-a-file-checksum": "file-checksum-calculator",
  "how-two-factor-authentication-codes-work": "totp-generator",
  "is-it-safe-to-upload-pdf-online": "are-online-pdf-tools-safe",
  "oklch-colors-explained": "color-converter",
  "open-source-pdf-libraries-javascript": "open-source",
  "pdf-accessibility-checklist": "edit-pdf-metadata",
  "pdf-page-sizes-explained": "a4-pdf",
  "pdf-password-vs-permissions": "protect-pdf",
  "pdf-vs-word-which-to-send": "edit-pdf",
  "pdf24-vs-kissthepdf": "tools",
  "pomodoro-technique-explained": "pomodoro-timer",
  "profit-margin-vs-markup": "profit-margin-calculator",
  "proforma-invoice-vs-tax-invoice": "proforma-invoice-generator",
  "regex-cheat-sheet-for-beginners": "regex-tester",
  "self-hosted-pdf-tools": "open-source",
  "smallpdf-vs-ilovepdf-vs-kissthepdf": "tools",
  "stirling-pdf-vs-kissthepdf": "open-source",
  "unix-timestamp-explained": "timestamp-converter",
  "what-is-a-jwt": "jwt-decoder",
  "what-is-base64-encoding": "base64-encoder",
  "what-is-exif-data": "exif-viewer",
  "what-is-flattening-a-pdf": "flatten-pdf-form",
  "what-is-pdf-a": "tools/convert",
  "what-your-pdf-metadata-reveals": "remove-pdf-metadata",
};

/**
 * The how-to guides were removed (Dec 2026). Each guide URL goes to the tool
 * it taught (guide slug → tool id, from the former src/content/guides data).
 */
const GUIDE_TOOL: Record<string, string> = {
  "how-to-duplicate-pages-in-pdf": "duplicate-pages",
  "how-to-merge-pdf-files": "merge-pdf",
  "how-to-split-a-pdf": "split-pdf",
  "how-to-extract-pages-from-pdf": "extract-pdf-pages",
  "how-to-resize-pdf-pages": "resize-pdf",
  "how-to-convert-pdf-to-a4": "a4-pdf",
  "how-to-convert-pdf-to-a3": "a3-pdf",
  "how-to-remove-blank-pages-from-pdf": "remove-blank-pages",
  "how-to-add-margins-to-pdf": "add-margins",
  "how-to-convert-jpg-to-pdf": "jpg-to-pdf",
  "how-to-convert-png-to-pdf": "png-to-pdf",
  "how-to-convert-webp-to-pdf": "webp-to-pdf",
  "how-to-convert-gif-to-pdf": "gif-to-pdf",
  "how-to-convert-bmp-to-pdf": "bmp-to-pdf",
  "how-to-convert-tiff-to-pdf": "tiff-to-pdf",
  "how-to-convert-svg-to-pdf": "svg-to-pdf",
  "how-to-combine-images-into-one-pdf": "images-to-pdf",
  "how-to-make-a-photo-album-pdf": "photo-album-pdf",
  "how-to-convert-pdf-to-tiff": "pdf-to-tiff",
  "how-to-convert-pdf-to-png": "pdf-to-png",
  "how-to-convert-pdf-to-word": "pdf-to-word",
  "how-to-make-a-scanned-pdf-searchable": "ocr-pdf",
  "how-to-edit-a-pdf": "edit-pdf",
  "how-to-add-text-to-pdf": "add-text",
  "how-to-add-image-to-pdf": "add-image",
  "how-to-add-shapes-to-pdf": "add-shape",
  "how-to-draw-on-a-pdf": "draw-on-pdf",
  "how-to-use-a-pen-tool-on-pdf": "pen-tool",
  "how-to-erase-in-pdf": "eraser",
  "how-to-highlight-text-in-pdf": "highlight-pdf",
  "how-to-underline-text-in-pdf": "underline-pdf",
  "how-to-strikethrough-text-in-pdf": "strikethrough-pdf",
  "how-to-circle-something-in-pdf": "add-circle",
  "how-to-add-sticky-notes-to-pdf": "sticky-notes",
  "how-to-password-protect-pdf": "protect-pdf",
  "how-to-remove-password-from-pdf": "remove-pdf-password",
  "how-to-encrypt-pdf-with-aes": "encrypt-pdf",
  "how-to-decrypt-pdf": "decrypt-pdf",
  "how-to-set-pdf-permissions": "pdf-permissions",
  "how-to-restrict-printing-pdf": "printing-permissions",
  "how-to-prevent-copying-text-from-pdf": "copy-permissions",
  "how-to-prevent-pdf-editing": "editing-permissions",
  "how-to-restrict-comments-in-pdf": "comment-permissions",
  "how-to-add-checkboxes-to-pdf": "add-checkbox",
  "how-to-add-signature-field-to-pdf": "add-signature-field",
  "how-to-remove-metadata-from-pdf": "remove-pdf-metadata",
  "how-to-edit-pdf-metadata": "edit-pdf-metadata",
  "how-to-view-pdf-in-full-screen": "fullscreen-pdf",
};

/** The competitor comparison pages were removed (Dec 2026): each goes to the closest tool, or the directory. */
const ALTERNATIVE_PAGES: Record<string, string> = {
  "adobe-acrobat-alternative": "/edit-pdf",
  "smallpdf-alternative": "/tools",
  "ilovepdf-alternative": "/tools",
  "pdf24-alternative": "/tools",
  "sejda-alternative": "/tools",
  "stirling-pdf-alternative": "/tools",
};

/**
 * Languages: English pages keep their unprefixed URLs (/merge-pdf) and are
 * served from the /en/... routes under src/app/[lang]; other languages are
 * real paths (/es/merge-pdf). Root-level routes (sitemaps, OG images, API,
 * search data) are not language pages.
 */
const LANG_ALT = PREFIXED_LOCALES.join("|");
const NOT_A_PAGE = `(?!(?:en|${LANG_ALT})(?:/|$)|api/|og/|sitemap/|tool-search/|_next/)`;
/** A first path segment no page can have: one containing a dot, or a common scanner target. */
const PROBE = `(?:[^/]*\\.[^/]*|wp-[^/]*|phpmyadmin|cgi-bin)(?:/.*)?`;

/** The icon sprite's content version (scripts/gen-icon-sprite.mjs writes both files before dev and build). */
function iconSpriteUrl(): string {
  try {
    return `/generated/icons.svg?v=${readFileSync("public/generated/icons.version", "utf8").trim()}`;
  } catch {
    return "/generated/icons.svg";
  }
}

const nextConfig: NextConfig = {
  env: { NEXT_PUBLIC_ICON_SPRITE: iconSpriteUrl() },
  // CI type-checks every push as its own step (`npx tsc --noEmit`, .github/workflows) before
  // building, so `next build` skips its second run. On this project that run needs ~1.9 GB and
  // pushed build containers past Node's default heap (out-of-memory during "Running TypeScript").
  typescript: { ignoreBuildErrors: true },
  turbopack: {
    resolveAlias: {
      // Use JSZip's prebuilt browser bundle. Its source build pulls in Node's
      // stream/util polyfills, whose util probes for generator support with
      // Function("…") at load time, a CSP violation on every PDF tool page.
      jszip: { browser: "jszip/dist/jszip.min.js" },
    },
  },
  async headers() {
    return [
      // Security headers on every page and file. Built JS under /_next/static and the
      // WebAssembly engines under /vendor are excluded from the CSP: a worker script
      // takes its policy from its own response, and those are our own files.
      { source: "/:path*", headers: SECURITY_HEADERS },
      {
        source: "/:path((?!_next/static/|vendor/).*)",
        headers: [{ key: "Content-Security-Policy", value: CONTENT_SECURITY_POLICY }],
      },
      // Tools that preview code the visitor writes (CDN scripts, remote stylesheets) get a looser script/style policy.
      ...USER_CODE_PATHS.flatMap((path) => [path, `/:lang(${LANG_ALT})${path}`]).map((source) => ({
        source,
        headers: [{ key: "Content-Security-Policy", value: USER_CODE_CONTENT_SECURITY_POLICY }],
      })),
      {
        // Files written at build time; their URLs carry a content version, so they never go stale.
        source: "/generated/:file*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      {
        // The service worker must never be served stale, or updates stall.
        source: "/sw.js",
        headers: [
          { key: "Content-Type", value: "application/javascript; charset=utf-8" },
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Content-Security-Policy", value: "default-src 'self'; script-src 'self'" },
        ],
      },
    ];
  },
  async redirects() {
    return [
      // One canonical host: the bare domain always redirects to www (the host also does this at the edge).
      {
        source: "/:path*",
        has: [{ type: "host", value: "kissthepdf.space" }],
        destination: "https://www.kissthepdf.space/:path*",
        permanent: true,
      },
      // The old contributing doc now lives on /open-source (how to run, self-host and contribute).
      { source: "/docs/contributing", destination: "/open-source", permanent: true },
      // AI stopped being a category and became a site-wide feature with its own hub.
      { source: "/tools/ai", destination: "/ai-tools", permanent: true },
      { source: "/docs/tools/ai", destination: "/ai-tools", permanent: true },
      // The /docs section was removed (Dec 2026). Its policies moved to /privacy and
      // /security; category and tool reference pages fall back to the live pages.
      { source: "/docs/privacy", destination: "/privacy", permanent: true },
      { source: "/docs/security", destination: "/security", permanent: true },
      { source: "/docs/how-it-works", destination: "/#how-it-works", permanent: true },
      // The blog was removed (Dec 2026): each post goes to the closest live page, anything else to the home page.
      { source: "/blog", destination: "/", permanent: true },
      ...Object.entries(BLOG_PAGE).map(([slug, page]) => ({ source: `/blog/${slug}`, destination: `/${page}`, permanent: true })),
      { source: "/blog/:path*", destination: "/", permanent: true },
      { source: "/docs/tools", destination: "/tools", permanent: true },
      {
        source: "/docs/tools/:category(organization|pages|convert|edit|security|forms|enhancement|reading|design|developer|data|business|text|social|fonts|utilities)",
        destination: "/tools/:category",
        permanent: true,
      },
      { source: "/docs/tools/:tool", destination: "/:tool", permanent: true },
      { source: "/docs", destination: "/about", permanent: true },
      { source: "/docs/:path*", destination: "/about", permanent: true },
      // The how-to guides were removed (Dec 2026): each guide goes to its tool.
      { source: "/guides", destination: "/tools", permanent: true },
      ...Object.entries(GUIDE_TOOL).map(([slug, tool]) => ({ source: `/guides/${slug}`, destination: `/${tool}`, permanent: true })),
      { source: "/guides/:path*", destination: "/tools", permanent: true },
      // The competitor comparison pages were removed (Dec 2026).
      ...Object.entries(ALTERNATIVE_PAGES).map(([slug, destination]) => ({ source: `/${slug}`, destination, permanent: true })),
      // English has no prefix: /en/... is the internal route, never a public URL.
      { source: "/en", destination: "/", permanent: true },
      { source: "/en/:path*", destination: "/:path*", permanent: true },
    ];
  },
  async rewrites() {
    return {
      // After files, so public/ files, sitemaps and other root routes are served as they are.
      afterFiles: [
        // Bot probes (/wp-login.php, /.env, /es/xmlrpc.php, /wp-admin/…). No page slug has a dot,
        // and real files were matched before these rules, so such paths go straight to the prebuilt
        // 404 page. Otherwise each one renders a tool-route 404 that is cached per URL (ISR writes).
        { source: `/:path(${NOT_A_PAGE}${PROBE})`, destination: "/_not-found" },
        { source: `/:lang(${LANG_ALT})/:path(${PROBE})`, destination: "/_not-found" },
        { source: "/", destination: "/en" },
        { source: `/:path(${NOT_A_PAGE}.+)`, destination: "/en/:path" },
      ],
      beforeFiles: [],
      fallback: [],
    };
  },
};

export default nextConfig;
