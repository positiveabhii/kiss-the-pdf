import type { NextConfig } from "next";
import { CONTENT_SECURITY_POLICY, SECURITY_HEADERS, USER_CODE_CONTENT_SECURITY_POLICY, USER_CODE_PATHS } from "./src/lib/security-headers";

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

const nextConfig: NextConfig = {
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
      ...USER_CODE_PATHS.map((source) => ({
        source,
        headers: [{ key: "Content-Security-Policy", value: USER_CODE_CONTENT_SECURITY_POLICY }],
      })),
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
      // Pages retired when the project stopped being open source.
      { source: "/open-source", destination: "/contact", permanent: true },
      { source: "/docs/contributing", destination: "/contact", permanent: true },
      // AI stopped being a category and became a site-wide feature with its own hub.
      { source: "/tools/ai", destination: "/ai-tools", permanent: true },
      { source: "/docs/tools/ai", destination: "/ai-tools", permanent: true },
      // The /docs section was removed (Dec 2026). Its policies moved to /privacy and
      // /security; category and tool reference pages fall back to the live pages.
      { source: "/docs/privacy", destination: "/privacy", permanent: true },
      { source: "/docs/security", destination: "/security", permanent: true },
      { source: "/docs/how-it-works", destination: "/#how-it-works", permanent: true },
      // The blog was removed (Dec 2026): old post URLs go to the home page.
      { source: "/blog", destination: "/", permanent: true },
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
      // The site is English-only: the former Hindi and Portuguese pages (Dec 2026)
      // go to their English equivalents.
      { source: "/:lang(hi|pt)", destination: "/", permanent: true },
      { source: "/:lang(hi|pt)/:path*", destination: "/:path*", permanent: true },
    ];
  },
};

export default nextConfig;
